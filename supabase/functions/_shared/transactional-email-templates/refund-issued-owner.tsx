/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  orderNumber?: string
  customerName?: string
  customerEmail?: string
  refundAmount?: number
  refundMethod?: string
  partial?: boolean
  reason?: string
  issuedBy?: string
}

const RefundIssuedOwnerEmail = (props: Props) => {
  const amount = typeof props.refundAmount === 'number' ? `$${props.refundAmount.toFixed(2)}` : '—'
  return (
    <EmailLayout preview={`Refund issued for #${props.orderNumber ?? ''}`}>
      <Text style={styles.h1}>Refund issued</Text>
      <Text style={styles.p}>
        A {props.partial ? 'partial refund' : 'full refund'} of <strong>{amount}</strong> was issued for order <strong>#{props.orderNumber ?? ''}</strong>
        {props.issuedBy ? ` by ${props.issuedBy}` : ''}.
      </Text>
      <Text style={styles.label}>Customer</Text>
      <Text style={styles.value}>
        {props.customerName || '—'}{props.customerEmail ? ` · ${props.customerEmail}` : ''}
      </Text>
      {props.refundMethod ? (
        <>
          <Text style={styles.label}>Method</Text>
          <Text style={styles.value}>{props.refundMethod}</Text>
        </>
      ) : null}
      {props.reason ? (
        <>
          <Text style={styles.label}>Reason</Text>
          <Text style={styles.value}>{props.reason}</Text>
        </>
      ) : null}
    </EmailLayout>
  )
}

export const template = {
  component: RefundIssuedOwnerEmail,
  subject: (d: Props) => `💸 ${d?.partial ? 'Partial refund' : 'Refund'} issued · #${d?.orderNumber ?? ''} · $${(d?.refundAmount ?? 0).toFixed(2)}`,
  displayName: 'Refund issued alert (owner)',
  to: Deno.env.get('OWNER_EMAIL') ?? 'info@partyplanetbrandon.com',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@example.com',
    refundAmount: 48.15,
    refundMethod: 'original card',
    partial: false,
    reason: 'Order cancelled',
    issuedBy: 'admin',
  },
} satisfies TemplateEntry