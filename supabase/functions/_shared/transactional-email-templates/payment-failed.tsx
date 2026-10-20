/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text, Button, Section } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  orderNumber?: string
  amount?: number
  reason?: string
  retryUrl?: string
  supportPhone?: string
}

const PaymentFailedEmail = (props: Props) => (
  <EmailLayout preview={`We couldn't process your payment for order #${props.orderNumber ?? ''}`}>
    <Text style={styles.h1}>Payment couldn't be processed</Text>
    <Text style={styles.p}>
      {props.customerName ? `Hi ${props.customerName},` : 'Hi there,'} we tried to charge your card for order{' '}
      <strong>#{props.orderNumber ?? ''}</strong>
      {typeof props.amount === 'number' ? ` (${'$'}${props.amount.toFixed(2)})` : ''} but the payment didn't go through.
    </Text>
    {props.reason ? (
      <>
        <Text style={styles.label}>Reason from your bank</Text>
        <Text style={styles.value}>{props.reason}</Text>
      </>
    ) : null}
    <Text style={styles.p}>
      Your order is on hold — no funds were captured. You can retry checkout with a different card or contact your bank to
      approve the charge, then try again.
    </Text>
    {props.retryUrl ? (
      <Section style={{ textAlign: 'center', margin: '24px 0' }}>
        <Button href={props.retryUrl} style={styles.button}>Retry payment</Button>
      </Section>
    ) : null}
    <Text style={styles.p}>
      Questions? Call us at {props.supportPhone ?? '(813) 324-7325'} or reply to this email.
    </Text>
    <Text style={styles.p}>— The Party Planet team</Text>
  </EmailLayout>
)

export const template = {
  component: PaymentFailedEmail,
  subject: (d: Props) => `We couldn't process your payment · Order #${d?.orderNumber ?? ''}`,
  displayName: 'Payment failed (customer)',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex',
    amount: 42.5,
    reason: 'Your card was declined.',
    retryUrl: 'https://partyplanetbrandon.com/checkout?order=10248',
  },
} satisfies TemplateEntry