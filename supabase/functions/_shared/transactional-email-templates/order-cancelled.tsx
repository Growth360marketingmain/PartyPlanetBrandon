/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  orderNumber?: string
  reason?: string
  refundExpected?: boolean
  refundAmount?: number
  refundMethod?: string
}

const OrderCancelledEmail = (props: Props) => (
  <EmailLayout preview={`Order #${props.orderNumber ?? ''} has been cancelled`}>
    <Text style={styles.h1}>Your order has been cancelled</Text>
    <Text style={styles.p}>
      {props.customerName ? `Hi ${props.customerName},` : 'Hi there,'} we're writing to confirm that your order <strong>#{props.orderNumber ?? ''}</strong> has been cancelled.
    </Text>
    {props.reason ? (
      <>
        <Text style={styles.label}>Reason</Text>
        <Text style={styles.value}>{props.reason}</Text>
      </>
    ) : null}
    {props.refundExpected ? (
      <Text style={styles.p}>
        A refund{typeof props.refundAmount === 'number' ? ` of $${props.refundAmount.toFixed(2)}` : ''} is being processed
        {props.refundMethod ? ` to your ${props.refundMethod}` : ''}. Please allow 5–10 business days for it to appear on your statement.
      </Text>
    ) : (
      <Text style={styles.p}>
        No charge was captured, so there's nothing more you need to do.
      </Text>
    )}
    <Text style={styles.p}>
      If this wasn't expected, just reply to this email and we'll sort it out right away.
    </Text>
    <Text style={styles.p}>— The Party Planet team</Text>
  </EmailLayout>
)

export const template = {
  component: OrderCancelledEmail,
  subject: (d: Props) => `Your order has been cancelled · #${d?.orderNumber ?? ''}`,
  displayName: 'Order cancelled (customer)',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex',
    reason: 'Item out of stock at time of fulfillment',
    refundExpected: true,
    refundAmount: 48.15,
    refundMethod: 'original card',
  },
} satisfies TemplateEntry