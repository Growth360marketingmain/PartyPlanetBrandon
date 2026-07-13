/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  orderNumber?: string
  amount?: number
  reason?: string
  customerEmail?: string
  paymentIntentId?: string
}

const PaymentFailedOwnerEmail = (props: Props) => (
  <EmailLayout preview={`Payment failed on order #${props.orderNumber ?? ''}`}>
    <Text style={styles.h1}>Payment failed</Text>
    <Text style={styles.p}>Order <strong>#{props.orderNumber ?? ''}</strong> was placed but the payment did not go through.</Text>
    <Text style={styles.label}>Amount</Text>
    <Text style={styles.value}>{typeof props.amount === 'number' ? `$${props.amount.toFixed(2)}` : '—'}</Text>
    <Text style={styles.label}>Reason</Text>
    <Text style={styles.value}>{props.reason ?? 'unknown'}</Text>
    {props.customerEmail ? (<><Text style={styles.label}>Customer</Text><Text style={styles.value}>{props.customerEmail}</Text></>) : null}
    {props.paymentIntentId ? (<><Text style={styles.label}>Stripe PaymentIntent</Text><Text style={styles.value}>{props.paymentIntentId}</Text></>) : null}
  </EmailLayout>
)

export const template = {
  component: PaymentFailedOwnerEmail,
  subject: (d: Props) => `Payment failed · Order #${d?.orderNumber ?? ''}`,
  displayName: 'Payment failed (owner)',
  previewData: { orderNumber: '10248', amount: 42.5, reason: 'card_declined', customerEmail: 'alex@example.com', paymentIntentId: 'pi_123' },
} satisfies TemplateEntry