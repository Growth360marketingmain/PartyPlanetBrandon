/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  orderNumber?: string
  deliveryWindow?: string
  deliveryAddress?: string
  driverNote?: string
}

const OutForDeliveryEmail = (props: Props) => (
  <EmailLayout preview={`Order #${props.orderNumber ?? ''} is out for delivery today`}>
    <Text style={styles.h1}>
      {props.customerName ? `${props.customerName}, ` : ''}your order is on the way!
    </Text>
    <Text style={styles.p}>
      Order <strong>#{props.orderNumber ?? ''}</strong> just left the shop with our delivery team.
    </Text>
    {props.deliveryWindow && (
      <div style={styles.callout}>
        <strong>Estimated arrival:</strong> {props.deliveryWindow}
        {props.deliveryAddress && (
          <>
            <br />
            <span style={{ color: '#64748b' }}>{props.deliveryAddress}</span>
          </>
        )}
      </div>
    )}
    {props.driverNote && (
      <Text style={styles.p}>
        <strong>Note from our team:</strong> {props.driverNote}
      </Text>
    )}
    <Text style={styles.p}>If you need to reach us, call (813) 324-7325 or reply to this email.</Text>
  </EmailLayout>
)

export const template = {
  component: OutForDeliveryEmail,
  subject: (d: Props) => `Out for delivery · Order #${d?.orderNumber ?? ''}`,
  displayName: 'Out for delivery (customer)',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex',
    deliveryWindow: 'Today, 2:00 – 4:00 PM',
    deliveryAddress: '123 Main St, Brandon, FL',
  },
} satisfies TemplateEntry