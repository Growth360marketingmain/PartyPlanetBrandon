/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  orderNumber?: string
  carrier?: string
  trackingNumber?: string
  trackingUrl?: string
  estimatedDelivery?: string
}

const OrderShippedEmail = (props: Props) => (
  <EmailLayout preview={`Your Party Planet order has shipped`}>
    <Text style={styles.h1}>
      {props.customerName ? `${props.customerName}, ` : ''}your order is on the way!
    </Text>
    <Text style={styles.p}>
      Great news — order <strong>#{props.orderNumber ?? ''}</strong> has shipped.
    </Text>
    <div style={styles.callout}>
      {props.carrier && (<><strong>Carrier:</strong> {props.carrier}<br /></>)}
      {props.trackingNumber && (<><strong>Tracking #:</strong> {props.trackingNumber}<br /></>)}
      {props.estimatedDelivery && (
        <span style={{ color: '#64748b' }}>Estimated delivery: {props.estimatedDelivery}</span>
      )}
    </div>
    {props.trackingUrl && (
      <div style={{ textAlign: 'center', margin: '18px 0 4px' }}>
        <Button href={props.trackingUrl} style={styles.button}>Track your package</Button>
      </div>
    )}
    <Text style={styles.p}>Thanks for shopping with Party Planet!</Text>
  </EmailLayout>
)

export const template = {
  component: OrderShippedEmail,
  subject: (d: Props) => `Shipped · Order #${d?.orderNumber ?? ''}`,
  displayName: 'Shipped (customer)',
  previewData: {
    orderNumber: '10248',
    customerName: 'Alex',
    carrier: 'USPS',
    trackingNumber: '9400 1234 5678 9012 3456 78',
    trackingUrl: 'https://tools.usps.com/go/TrackConfirmAction?tLabels=9400123456789012345678',
    estimatedDelivery: 'Tue, Jul 15',
  },
} satisfies TemplateEntry