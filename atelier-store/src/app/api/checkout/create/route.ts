import { NextResponse } from 'next/server';
import { db } from '@/db/db';
import {
  orders as ordersTable,
  products as productsTable,
  orderItems as orderItemsTable,
  images as imagesTable,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import Stripe from 'stripe';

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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { cartItems, userId, shippingAddress, billingAddress } = body as { cartItems: CartItem[]; userId: string; shippingAddress?: string; billingAddress?: string };

    if (!cartItems || cartItems.length === 0 || !userId) {
      return NextResponse.json(
        { error: 'Cart is empty or user not provided' },
        { status: 400 }
      );
    }

    // 1. Revalidate stock for all cart items server-side
    for (const item of cartItems) {
      const stockValid = await fetch('/api/cart/validate-stock', {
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

    for (const item of cartItems) {
      const products = await db
        .select({ priceCents: productsTable.priceCents })
        .from(productsTable)
        .where(eq(productsTable.id, item.productId))
        .limit(1);

      if (products.length === 0) {
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 404 }
        );
      }

      const priceCents = products[0].priceCents;
      const quantity = item.quantity;

      totalCents += priceCents * quantity;

      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name || `Product ${item.productId}`,
            images: item.imageUrl ? [item.imageUrl] : undefined,
            metadata: {
              productId: item.productId,
              sku: item.productId,
            },
          },
          unit_amount: priceCents,
        },
        quantity,
      });
    }

    // 3. Create checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'payment' as const,
      line_items: lineItems,
      success_url: `${request.headers.get('origin')}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.headers.get('origin')}/checkout/cancel`,
      metadata: {
        userId,
        totalCents: totalCents.toString(),
        ...cartItems.reduce((acc: Record<string, string>, item: CartItem, idx: number) => {
          acc[`item_${idx}_productId`] = item.productId;
          acc[`item_${idx}_quantity`] = item.quantity.toString();
          acc[`item_${idx}_size`] = item.size || '';
          return acc;
        }, {} as Record<string, string>),
      },
    });

    // 4. Create order record in database BEFORE redirecting to Stripe
    const orderResult = await db
      .insert(ordersTable)
      .values({
        id: session.id,
        userId,
        status: 'pending',
        stripeCustomerId: session.customer as string | null,
        stripeSessionId: session.id,
        totalCents,
        currency: 'usd',
        shippingAddress,
        billingAddress,
        metadata: JSON.stringify({
          ...session.metadata,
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
      const products = await db
        .select({ priceCents: productsTable.priceCents, name: productsTable.name })
        .from(productsTable)
        .where(eq(productsTable.id, item.productId))
        .limit(1);

      if (products.length > 0) {
        // Get primary image for this product
        const productImages = await db
          .select({ url: imagesTable.url })
          .from(imagesTable)
          .where(eq(imagesTable.productId, item.productId))
          .limit(1);

        const imageUrl = productImages[0]?.url || item.imageUrl || '';

        await db.insert(orderItemsTable).values({
          id: crypto.randomUUID(),
          orderId: order.id,
          productId: item.productId,
          priceCents: products[0].priceCents,
          quantity: item.quantity,
          size: item.size,
          name: products[0].name || `Product ${item.productId}`,
          imageUrl,
        });
      }
    }

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
      orderId: order.id,
    });
  } catch (error) {
    console.error('Checkout creation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}