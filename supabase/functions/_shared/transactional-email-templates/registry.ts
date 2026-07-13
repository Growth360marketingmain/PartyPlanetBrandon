import type { ComponentType, ReactElement } from 'npm:react@18.3.1'
import { template as orderConfirmation } from './order-confirmation.tsx'
import { template as newOrderOwner } from './new-order-owner.tsx'
import { template as pickupReady } from './pickup-ready.tsx'
import { template as outForDelivery } from './out-for-delivery.tsx'
import { template as orderShipped } from './order-shipped.tsx'
import { template as orderCompleted } from './order-completed.tsx'
import { template as contactConfirmation } from './contact-confirmation.tsx'
import { template as newContactOwner } from './new-contact-owner.tsx'
import { template as orderCancelled } from './order-cancelled.tsx'
import { template as orderCancelledOwner } from './order-cancelled-owner.tsx'
import { template as refundIssued } from './refund-issued.tsx'
import { template as refundIssuedOwner } from './refund-issued-owner.tsx'
import { template as paymentFailed } from './payment-failed.tsx'
import { template as paymentFailedOwner } from './payment-failed-owner.tsx'

export interface TemplateEntry {
  component: ComponentType<any> | ((props: any) => ReactElement)
  subject: string | ((data: any) => string)
  displayName?: string
  previewData?: Record<string, unknown>
  /** When set, always send to this address regardless of caller's recipientEmail. */
  to?: string
}

export const TEMPLATES: Record<string, TemplateEntry> = {
  'order-confirmation': orderConfirmation,
  'new-order-owner': newOrderOwner,
  'pickup-ready': pickupReady,
  'out-for-delivery': outForDelivery,
  'order-shipped': orderShipped,
  'order-completed': orderCompleted,
  'contact-confirmation': contactConfirmation,
  'new-contact-owner': newContactOwner,
  'order-cancelled': orderCancelled,
  'order-cancelled-owner': orderCancelledOwner,
  'refund-issued': refundIssued,
  'refund-issued-owner': refundIssuedOwner,
  'payment-failed': paymentFailed,
  'payment-failed-owner': paymentFailedOwner,
}