import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  orders as ordersTable,
  products as productsTable,
  orderItems as orderItemsTable,
  images as imagesTable,
} from '@/db/schema';
import { eq, or, inArray } from 'drizzle-orm';
import Stripe from 'stripe';
import { auth } from '@/lib/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-11-18.endive',
});

interface CartItem {
  productId: string;
  name?: string;
  quantity: number;
  size?: string;
  imageUrl?: string;
}

const isUuid = (id: string) =>
  id.length === 36 &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

async function findProductByIdOrSlug(productId: string) {
  if (isUuid(productId)) {
    return db
      .select({
        id: productsTable.id,
        slug: productsTable.slug,
        name: productsTable.name,
        priceCents: productsTable.priceCents,
      })
      .from(productsTable)
      .where(eq(productsTable.id, productId))
      .limit(1);
  } else {
    return db
      .select({
        id: productsTable.id,
        slug: productsTable.slug,
        name: productsTable.name,
        priceCents: productsTable.priceCents,
      })
      .from(productsTable)
      .where(eq(productsTable.slug, productId))
      .limit(1);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cartItems, shippingAddress, billingAddress } = body as { cartItems: CartItem[]; shippingAddress?: string; billingAddress?: string };

    // Resolve userId from authenticated session instead of trusting client-supplied value
    const authSession = await auth.api.getSession({ headers: request.headers });
    if (!authSession?.user) {
      return NextResponse.json(
        { error: 'Unauthorized: must be signed in to checkout' },
        { status: 401 }
      );
    }
    const userId = authSession.user.id;

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // 1. Revalidate stock for all cart items server-side
    const baseUrl = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    for (const item of cartItems) {
      const stockValid = await fetch(`${baseUrl}/api/cart/validate-stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        }),
      });

      if (!stockValid.ok) {
        const err = await stockValid.json();
        return NextResponse.json(
          { error: err.message || 'Stock validation failed' },
          { status: 400 }
        );
      }

      const data = await stockValid.json();
      if (!data.valid) {
        return NextResponse.json(
          { error: `Insufficient stock for ${item.productId}: ${data.error}` },
          { status: 400 }
        );
      }
    }

    // 2. Calculate total from trusted PostgreSQL product data
    let totalCents = 0;
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    // Pre-fetch all products to avoid N+1 queries
    const uuids = cartItems.filter((i) => isUuid(i.productId)).map((i) => i.productId);
    const slugs = cartItems.filter((i) => !isUuid(i.productId)).map((i) => i.productId);

    const conditions = [];
    if (slugs.length > 0) {
      conditions.push(inArray(productsTable.slug, slugs));
    }
    if (uuids.length > 0) {
      conditions.push(inArray(productsTable.id, uuids));
    }

    const whereClause = conditions.length > 1 ? or(...conditions) : conditions[0];

    const matchedProducts = whereClause
      ? await db
          .select({
            id: productsTable.id,
            slug: productsTable.slug,
            name: productsTable.name,
            priceCents: productsTable.priceCents,
          })
          .from(productsTable)
          .where(whereClause)
      : [];

    // Create a map for quick lookup
    const productMap = new Map<string, { id: string; slug: string; name: string; priceCents: number }>();
    for (const p of matchedProducts) {
      productMap.set(p.id, p);
      productMap.set(p.slug, p);
    }

    for (const item of cartItems) {
      const product = productMap.get(item.productId);

      if (!product) {
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 404 }
        );
      }

      const priceCents = product.priceCents;
      const quantity = item.quantity;

      totalCents += priceCents * quantity;

      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name || product.name,
            images: item.imageUrl ? [item.imageUrl] : undefined,
            metadata: {
              productId: product.id,
              sku: product.id,
            },
          },
          unit_amount: priceCents,
        },
        quantity,
      });
    }

    // 3. Create checkout session
    const orderId = crypto.randomUUID();
    const stripeSession = await stripe.checkout.sessions.create(
      {
        mode: 'payment' as const,
        line_items: lineItems,
        success_url: `${request.headers.get('origin')}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${request.headers.get('origin')}/checkout/cancel`,
        metadata: {
        orderId,
        userId,
        totalCents: totalCents.toString(),
        ...cartItems.reduce((acc: Record<string, string>, item: CartItem, idx: number) => {
          acc[`item_${idx}_productId`] = item.productId;
          acc[`item_${idx}_quantity`] = item.quantity.toString();
          acc[`item_${idx}_size`] = item.size || '';
          return acc;
        }, {} as Record<string, string>),
      },
      payment_intent_data: {
        metadata: { orderId, userId },
      },
    },
      { idempotencyKey: orderId }
    );

    // 4. Create order record in database BEFORE redirecting to Stripe
    const orderResult = await db
      .insert(ordersTable)
      .values({
        id: orderId,
        userId,
        status: 'pending',
        stripeCustomerId: stripeSession.customer as string | null,
        stripeSessionId: stripeSession.id,
        totalCents,
        currency: 'usd',
        shippingAddress,
        billingAddress,
        metadata: JSON.stringify({
          ...stripeSession.metadata,
          cartItems: cartItems.map((c: CartItem) => ({
            productId: c.productId,
            quantity: c.quantity,
            size: c.size,
          })),
        }),
      })
      .returning();

    const order = orderResult[0];

    // 5. Create order items
    for (const item of cartItems) {
      const product = productMap.get(item.productId);

      if (product) {
        // Get primary image for this product
        const productImages = await db
          .select({ url: imagesTable.url })
          .from(imagesTable)
          .where(eq(imagesTable.productId, product.id))
          .limit(1);

        const imageUrl = productImages[0]?.url || item.imageUrl || '';

        await db.insert(orderItemsTable).values({
          id: crypto.randomUUID(),
          orderId: order.id,
          productId: product.id,
          priceCents: product.priceCents,
          quantity: item.quantity,
          size: item.size,
          name: product.name || `Product ${item.productId}`,
          imageUrl,
        });
      }
    }

    return NextResponse.json({
      sessionId: stripeSession.id,
      url: stripeSession.url,
      orderId: order.id,
    });
  } catch (error) {
    if (error instanceof Stripe.errors.StripeAuthenticationError) {
      console.error('Stripe authentication failed while creating checkout session.');
      return NextResponse.json(
        { error: 'Checkout is temporarily unavailable because payment configuration needs attention.' },
        { status: 503 }
      );
    }

    console.error('Checkout creation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}