/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  orderNumber?: string
  refundAmount?: number
  refundMethod?: string
  partial?: boolean
  reason?: string
}

const RefundIssuedEmail = (props: Props) => {
  const amount = typeof props.refundAmount === 'number' ? `$${props.refundAmount.toFixed(2)}` : ''
  const kind = props.partial ? 'partial refund' : 'refund'
  return (
    <EmailLayout preview={`Your ${kind} for order #${props.orderNumber ?? ''} has been issued`}>
      <Text style={styles.h1}>Your refund is on its way</Text>
      <Text style={styles.p}>
        {props.customerName ? `Hi ${props.customerName},` : 'Hi there,'} we've issued a {kind}{amount ? ` of ${amount}` : ''} for order <strong>#{props.orderNumber ?? ''}</strong>
        {props.refundMethod ? ` back to your ${props.refundMethod}` : ''}.
      </Text>
      <Text style={styles.p}>
        It usually shows up on your statement within 5–10 business days, depending on your bank.
      </Text>
      {props.reason ? (
        <>
          <Text style={styles.label}>Reason</Text>
          <Text style={styles.value}>{props.reason}</Text>
        </>
      ) : null}
      <Text style={styles.p}>
        Questions? Just reply to this email — we're happy to help.
      </Text>
      <Text style={styles.p}>— The Party Planet team</Text>
    </EmailLayout>
  )
}

export const template = {
  component: RefundIssuedEmail,
  subject: (d: Props) => {
    const kind = d?.partial ? 'Partial refund' : 'Refund'
    return `${kind} issued · #${d?.orderNumber ?? ''}`
  },
  displayName: 'Refund issued (customer)',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex',
    refundAmount: 48.15,
    refundMethod: 'original card',
    partial: false,
    reason: 'Order cancelled',
  },
} satisfies TemplateEntry