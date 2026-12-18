import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/db/db';
import { orders as ordersTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

// In-memory store for processed webhook IDs to handle duplicates
// In production, use a persistent store like Redis or a database table
const processedWebhookIds = new Set<string>();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-11-18.endive',
});

// Verify webhook signature
async function verifyWebhookSignature(
  req: NextRequest,
  secret: string
): Promise<{ stripeEvent: Stripe.Event | null; isValid: boolean }> {
  // Get raw body as text for signature verification
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return { stripeEvent: null, isValid: false };
  }

  let event: Stripe.Event | null = null;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      secret
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error(`Webhook signature verification failed: ${errorMessage}`);
    return { stripeEvent: null, isValid: false };
  }

  return { stripeEvent: event, isValid: true };
}

// Check if webhook has already been processed
function isWebhookProcessed(eventId: string): boolean {
  return processedWebhookIds.has(eventId);
}

// Mark webhook as processed
function markWebhookProcessed(eventId: string): void {
  processedWebhookIds.add(eventId);
  // Clean up old webhook IDs to prevent memory growth
  // Keep only the most recent 1000 IDs
  if (processedWebhookIds.size > 1000) {
    const entries = Array.from(processedWebhookIds);
    // Remove oldest 500 entries
    const toRemove = entries.slice(0, 500);
    toRemove.forEach(id => processedWebhookIds.delete(id));
  }
}

export async function POST(request: NextRequest) {
  try {
    const { stripeEvent, isValid } = await verifyWebhookSignature(
      request,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 400 }
      );
    }

    if (!stripeEvent) {
      return NextResponse.json(
        { error: 'Invalid webhook event' },
        { status: 400 }
      );
    }

    // Handle duplicate webhook delivery safely
    const eventId = stripeEvent.id;
    if (isWebhookProcessed(eventId)) {
      console.log(`Webhook already processed: ${eventId}`);
      return NextResponse.json({ received: true, duplicate: true });
    }

    markWebhookProcessed(eventId);

    // Handle the event
    switch (stripeEvent.type) {
      case 'checkout.session.completed': {
        const session = stripeEvent.data.object as Stripe.Checkout.Session;

        // Get metadata
        const userId = session.metadata?.userId;
        const orderId = session.metadata?.orderId;

        if (!userId) {
          return NextResponse.json(
            { error: 'Missing metadata in checkout session' },
            { status: 400 }
          );
        }

        // Update order status to succeeded - idempotent: check current status first
        const existingOrders = await db
          .select()
          .from(ordersTable)
          .where(
            orderId
              ? eq(ordersTable.id, orderId)
              : eq(ordersTable.stripeSessionId, session.id)
          );

        if (existingOrders.length > 0 && existingOrders[0].status !== 'succeeded') {
          await db
            .update(ordersTable)
            .set({
              status: 'succeeded',
              paidAt: new Date(),
            })
            .where(eq(ordersTable.id, existingOrders[0].id));
        } else if (existingOrders.length === 0) {
          // Order might not exist yet if webhook arrives before order creation
          // This can happen due to race conditions; log and continue
          console.log(`Order for Stripe session ${session.id} not found when processing checkout.session.completed`);
        }
        // If already succeeded, do nothing (idempotent)

        // TODO: Fulfillment - could trigger email, inventory updates, etc.
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = stripeEvent.data.object as Stripe.PaymentIntent;

        // Find and update order to failed status - idempotent
        const metadata = paymentIntent.metadata;
        if (metadata?.orderId) {
          const existingOrder = await db
            .select()
            .from(ordersTable)
            .where(eq(ordersTable.id, metadata.orderId));

          if (existingOrder.length > 0 && existingOrder[0].status !== 'failed') {
            await db
              .update(ordersTable)
              .set({
                status: 'failed',
                failureMessage: paymentIntent.last_payment_error?.message,
              })
              .where(eq(ordersTable.id, metadata.orderId));
          } else if (existingOrder.length === 0) {
            console.log(`Order ${metadata.orderId} not found when processing payment_intent.payment_failed`);
          }
          // If already failed, do nothing (idempotent)
        }
        break;
      }

      case 'checkout.session.expired': {
        const session = stripeEvent.data.object as Stripe.Checkout.Session;

        // Mark order as cancelled - idempotent
        const orderId = session.metadata?.orderId;
        const existingOrders = await db
          .select()
          .from(ordersTable)
          .where(
            orderId
              ? eq(ordersTable.id, orderId)
              : eq(ordersTable.stripeSessionId, session.id)
          );

        if (existingOrders.length > 0 && existingOrders[0].status !== 'cancelled') {
          await db
            .update(ordersTable)
            .set({
              status: 'cancelled',
            })
            .where(eq(ordersTable.id, existingOrders[0].id));
        }
        // If already cancelled, do nothing (idempotent)
        break;
      }

      default:
        console.log(`Unhandled event type: ${stripeEvent.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Stripe webhook error:', errorMessage);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ status: 'ok' });
}