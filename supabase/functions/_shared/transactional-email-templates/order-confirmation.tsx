/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import { ItemList, OrderMeta, PolicyStamp, Totals, type OrderSummary } from './OrderBlocks.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props extends OrderSummary {
  customerName?: string
}

const OrderConfirmationEmail = (props: Props) => (
  <EmailLayout preview={`Thanks for your order #${props.orderNumber ?? ''} — we're on it!`}>
    <Text style={styles.h1}>Thanks for your order!</Text>
    <Text style={styles.p}>
      {props.customerName ? `Hi ${props.customerName}, we` : 'We'} received your order and it's being prepared. Here's a quick summary — hold on to this email for your records.
    </Text>
    <OrderMeta order={props} />
    <ItemList items={props.items} />
    <Totals order={props} />
    <PolicyStamp order={props} />
    <Text style={{ ...styles.p, marginTop: '18px' }}>
      Questions? Just reply to this email — we're here to help.
    </Text>
  </EmailLayout>
)

export const template = {
  component: OrderConfirmationEmail,
  subject: (d: Props) => `Order confirmation · #${d?.orderNumber ?? ''}`,
  displayName: 'Order confirmation (customer)',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex',
    fulfillment: 'pickup',
    pickupDate: 'Sat, Jul 12',
    pickupTime: '11:00 AM',
    items: [
      { name: 'Custom balloon bouquet', quantity: 1, price: 45 },
      { name: 'Number "5" mylar', quantity: 1, price: 8.5 },
    ],
    subtotal: 53.5,
    shipping: 0,
    tax: 3.75,
    total: 57.25,
    policyAcceptedAt: '2026-07-11 14:32 UTC',
  },
} satisfies TemplateEntry