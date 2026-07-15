// Pure mapping from a Stripe event to the target WooCommerce status.
// Extracted so it can be unit-tested and reused by admin tooling.

export type StripeEventShape = {
  type: string;
  data: { object: any };
};

export type MappedOutcome = {
  /** Woo status to move the order to, or null to leave untouched. */
  targetStatus: 'processing' | 'failed' | 'on-hold' | 'refunded' | null;
  /** Whether to mark the order as fully paid on Woo. */
  setPaid: boolean;
  /** Human-readable reason, used in Woo meta + email templates. */
  reason?: string;
  /** Amount captured (in cents), when known. */
  amountCents?: number;
  /** Reference id to store on the order (payment_intent or refund id). */
  ref?: string;
  /** Extra meta keys to write on the Woo order. */
  extraMeta?: Array<{ key: string; value: string }>;
  /** Whether this event indicates a customer-facing failure email. */
  customerFailedEmail?: boolean;
  /** Whether this event indicates a customer-facing success email. */
  customerSuccessEmail?: boolean;
};

function reasonFor(obj: any, fallback: string): string {
  return (
    obj?.last_payment_error?.message
    ?? obj?.failure_message
    ?? obj?.cancellation_reason
    ?? obj?.outcome?.seller_message
    ?? fallback
  );
}

function paymentReference(obj: any): string | undefined {
  if (typeof obj?.payment_intent === 'string') return obj.payment_intent;
  if (typeof obj?.payment_intent?.id === 'string') return obj.payment_intent.id;
  return String(obj?.id ?? '') || undefined;
}

export function mapStripeEventToWooOutcome(event: StripeEventShape): MappedOutcome {
  const obj = event.data?.object ?? {};
  const ref = paymentReference(obj);

  switch (event.type) {
    case 'transaction.completed':
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
    case 'payment_intent.succeeded': {
      const paymentStatus = obj?.payment_status;
      if (paymentStatus && paymentStatus !== 'paid' && paymentStatus !== 'no_payment_required') {
        return { targetStatus: null, setPaid: false, reason: `payment_status=${paymentStatus}`, ref };
      }
      return {
        targetStatus: 'processing',
        setPaid: true,
        amountCents: Number(obj?.amount_received ?? obj?.amount_total ?? obj?.amount ?? 0) || undefined,
        ref,
        customerSuccessEmail: true,
      };
    }
    case 'payment_intent.processing':
      // ACH / bank debit clearing — mark on-hold so admins don't ship yet.
      return {
        targetStatus: 'on-hold',
        setPaid: false,
        reason: 'payment_processing_async',
        ref,
        extraMeta: [{ key: '_pp_stripe_pending', value: 'true' }],
      };
    case 'transaction.payment_failed':
    case 'checkout.session.async_payment_failed':
    case 'payment_intent.payment_failed':
    case 'payment_intent.canceled': {
      const reason = reasonFor(obj, event.type === 'payment_intent.canceled' ? 'payment_canceled' : 'payment_failed');
      return {
        targetStatus: 'failed',
        setPaid: false,
        reason,
        ref,
        customerFailedEmail: true,
      };
    }
    case 'charge.refunded': {
      const refunded = Number(obj?.amount_refunded ?? 0);
      const total = Number(obj?.amount ?? 0);
      const fully = refunded > 0 && refunded >= total;
      return {
        targetStatus: fully ? 'refunded' : 'on-hold',
        setPaid: false,
        reason: fully ? 'fully_refunded' : 'partially_refunded',
        amountCents: refunded,
        ref,
        extraMeta: [{ key: '_pp_refund_amount_cents', value: String(refunded) }],
      };
    }
    case 'charge.dispute.created':
      return {
        targetStatus: 'on-hold',
        setPaid: false,
        reason: 'stripe_dispute_opened',
        ref,
        extraMeta: [
          { key: '_pp_stripe_dispute_id', value: String(obj?.id ?? '') },
          { key: '_pp_stripe_dispute_reason', value: String(obj?.reason ?? 'unknown') },
        ],
      };
    default:
      return { targetStatus: null, setPaid: false, ref };
  }
}

/**
 * Guard against illegal status transitions driven by stale/duplicate webhook
 * events. Once an order is completed or refunded, we never regress it to
 * processing / failed / on-hold. Cancelled is terminal too.
 */
export function isAllowedTransition(from: string | null | undefined, to: string): boolean {
  const terminal = new Set(['completed', 'refunded', 'cancelled']);
  if (from && terminal.has(from)) return false;
  // Never bounce a paid order back to failed on a late-arriving failure event.
  if (from === 'processing' && to === 'failed') return false;
  return true;
}

export function extractWooOrderId(obj: any): string | undefined {
  return (
    obj?.metadata?.woo_order_id
    ?? obj?.payment_intent?.metadata?.woo_order_id
    ?? obj?.charges?.data?.[0]?.metadata?.woo_order_id
    ?? obj?.charge?.metadata?.woo_order_id
    ?? undefined
  );
}