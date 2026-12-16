import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/db/db';
import { orders as ordersTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-09-30',
});

// Verify webhook signature
function verifyWebhookSignature(
  req: NextRequest,
  secret: string
): { stripeEvent: Stripe.Event; isValid: boolean } {
  const body = req.body;
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return { stripeEvent, isValid: false };
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      secret
    );
  } catch (err) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return { stripeEvent, isValid: false };
  }

  return { stripeEvent: event, isValid: true };
}

export async function POST(request: NextRequest) {
  try {
    const { stripeEvent, isValid } = verifyWebhookSignature(
      request,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 400 }
      );
    }

    // Handle the event
    switch (stripeEvent.type) {
      case 'checkout.session.completed': {
        const session = stripeEvent.data.object as Stripe.Checkout.Session;

        // Get metadata
        const userId = session.metadata?.userId;
        const orderId = session.metadata?.orderId;

        if (!orderId || !userId) {
          return NextResponse.json(
            { error: 'Missing metadata in checkout session' },
            { status: 400 }
          );
        }

        // Update order status to succeeded
        await db
          .update(ordersTable)
          .set({
            status: 'succeeded',
            paidAt: new Date(),
          })
          .where(eq(ordersTable.id, orderId));

        // TODO: Fulfillment - could trigger email, inventory updates, etc.
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = stripeEvent.data.object as Stripe.PaymentIntent;

        // Find and update order to failed status
        const metadata = paymentIntent.metadata;
        if (metadata?.orderId) {
          await db
            .update(ordersTable)
            .set({
              status: 'failed',
              failureMessage: paymentIntent.last_payment_error?.message,
            })
            .where(eq(ordersTable.id, metadata.orderId));
        }
        break;
      }

      case 'checkout.session.expired': {
        const session = stripeEvent.data.object as Stripe.Checkout.Session;

        // Mark order as cancelled
        const orderId = session.metadata?.orderId;
        if (orderId) {
          await db
            .update(ordersTable)
            .set({
              status: 'cancelled',
            })
            .where(eq(ordersTable.id, orderId));
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${stripeEvent.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ status: 'ok' });
}