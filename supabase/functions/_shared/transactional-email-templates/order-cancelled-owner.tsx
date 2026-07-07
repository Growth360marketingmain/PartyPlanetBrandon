/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import { OrderMeta, Totals, type OrderSummary } from './OrderBlocks.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props extends OrderSummary {
  customerName?: string
  customerEmail?: string
  reason?: string
  cancelledBy?: string
}

const OrderCancelledOwnerEmail = (props: Props) => (
  <EmailLayout preview={`Order #${props.orderNumber ?? ''} cancelled`}>
    <Text style={styles.h1}>Order cancelled</Text>
    <Text style={styles.p}>
      Order <strong>#{props.orderNumber ?? ''}</strong> was cancelled{props.cancelledBy ? ` by ${props.cancelledBy}` : ''}.
    </Text>
    <OrderMeta order={props} />
    <Text style={styles.label}>Customer</Text>
    <Text style={styles.value}>
      {props.customerName || '—'}{props.customerEmail ? ` · ${props.customerEmail}` : ''}
    </Text>
    {props.reason ? (
      <>
        <Text style={styles.label}>Reason</Text>
        <Text style={styles.value}>{props.reason}</Text>
      </>
    ) : null}
    <Totals order={props} />
  </EmailLayout>
)

export const template = {
  component: OrderCancelledOwnerEmail,
  subject: (d: Props) => `❌ Order cancelled · #${d?.orderNumber ?? ''}`,
  displayName: 'Order cancelled alert (owner)',
  to: Deno.env.get('OWNER_EMAIL') ?? 'info@partyplanetbrandon.com',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@example.com',
    cancelledBy: 'customer',
    reason: 'Changed mind about party date',
    fulfillment: 'pickup',
    subtotal: 45,
    tax: 3.15,
    total: 48.15,
  },
} satisfies TemplateEntry