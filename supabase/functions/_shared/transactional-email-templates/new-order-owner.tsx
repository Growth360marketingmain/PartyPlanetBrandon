/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import { ItemList, OrderMeta, Totals, type OrderSummary } from './OrderBlocks.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props extends OrderSummary {
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  notes?: string
}

const NewOrderOwnerEmail = (props: Props) => (
  <EmailLayout preview={`New order #${props.orderNumber ?? ''} received`}>
    <Text style={styles.h1}>New order received</Text>
    <Text style={styles.p}>A new order just came in through the storefront.</Text>
    <OrderMeta order={props} />
    <Text style={styles.label}>Customer</Text>
    <Text style={styles.value}>
      {props.customerName || '—'}
      {props.customerEmail ? ` · ${props.customerEmail}` : ''}
      {props.customerPhone ? ` · ${props.customerPhone}` : ''}
    </Text>
    {props.notes ? (
      <>
        <Text style={styles.label}>Customer note</Text>
        <Text style={styles.value}>{props.notes}</Text>
      </>
    ) : null}
    <ItemList items={props.items} />
    <Totals order={props} />
  </EmailLayout>
)

export const template = {
  component: NewOrderOwnerEmail,
  subject: (d: Props) => `🎉 New order #${d?.orderNumber ?? ''} · $${(d?.total ?? 0).toFixed(2)}`,
  displayName: 'New order alert (owner)',
  to: Deno.env.get('OWNER_EMAIL') ?? 'partyplanetbrandon@gmail.com',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@example.com',
    customerPhone: '(813) 555-0123',
    fulfillment: 'pickup',
    pickupDate: 'Sat, Jul 12',
    pickupTime: '11:00 AM',
    items: [{ name: 'Custom balloon bouquet', quantity: 1, price: 45 }],
    subtotal: 45,
    shipping: 0,
    tax: 3.15,
    total: 48.15,
  },
} satisfies TemplateEntry