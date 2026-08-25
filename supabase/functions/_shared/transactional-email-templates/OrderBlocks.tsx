/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Hr, Row, Column, Section, Text } from 'npm:@react-email/components@0.0.22'
import { styles } from './EmailLayout.tsx'

export interface OrderItem {
  name: string
  quantity: number
  price: number
  variantSummary?: string
}

export interface OrderSummary {
  orderNumber: string
  items?: OrderItem[]
  subtotal?: number
  discount?: number
  shipping?: number
  tax?: number
  total?: number
  fulfillment?: 'pickup' | 'delivery' | 'shipping' | string
  pickupDate?: string
  pickupTime?: string
  deliveryDate?: string
  deliveryTime?: string
  shippingAddress?: string
  shippingMethod?: string
  policyAcceptedAt?: string
}

export const PolicyStamp: React.FC<{ order: OrderSummary }> = ({ order }) => {
  if (!order.policyAcceptedAt) return null
  return (
    <Text style={{ ...styles.p, fontSize: '12px', color: '#6b7280', marginTop: '14px' }}>
      Return &amp; refund policy accepted on {order.policyAcceptedAt}. Balloons, costumes, wigs, masks,
      props, animatronics, fog machines, fog juice, fake blood, and custom items are final sale; all
      other items may be returned within 10 days of pickup, delivery, or receipt, unused and in
      original packaging.
    </Text>
  )
}

const fmt = (v: number | undefined) =>
  typeof v === 'number' ? `$${v.toFixed(2)}` : '—'

export const OrderMeta: React.FC<{ order: OrderSummary }> = ({ order }) => (
  <Section>
    <Row>
      <Column>
        <Text style={styles.label}>Order</Text>
        <Text style={styles.value}>#{order.orderNumber}</Text>
      </Column>
      <Column>
        <Text style={styles.label}>Fulfillment</Text>
        <Text style={styles.value}>
          {order.fulfillment === 'pickup'
            ? 'In-store pickup'
            : order.fulfillment === 'delivery'
            ? 'Local delivery'
            : order.fulfillment === 'shipping'
            ? 'Shipping'
            : order.fulfillment || '—'}
        </Text>
      </Column>
    </Row>
    {order.fulfillment === 'pickup' && (order.pickupDate || order.pickupTime) && (
      <>
        <Text style={styles.label}>Pickup</Text>
        <Text style={styles.value}>
          {[order.pickupDate, order.pickupTime].filter(Boolean).join(' · ')}
        </Text>
      </>
    )}
    {(order.deliveryDate || order.deliveryTime) && (
      <>
        <Text style={styles.label}>Delivery</Text>
        <Text style={styles.value}>
          {[order.deliveryDate, order.deliveryTime].filter(Boolean).join(' · ')}
        </Text>
      </>
    )}
    {order.shippingMethod && (
      <>
        <Text style={styles.label}>Shipping method</Text>
        <Text style={styles.value}>{order.shippingMethod}</Text>
      </>
    )}
    {order.shippingAddress && order.fulfillment !== 'pickup' && (
      <>
        <Text style={styles.label}>
          {order.fulfillment === 'delivery' ? 'Deliver to' : 'Ship to'}
        </Text>
        <Text style={styles.value}>{order.shippingAddress}</Text>
      </>
    )}
  </Section>
)

export const ItemList: React.FC<{ items?: OrderItem[] }> = ({ items }) => {
  if (!items || items.length === 0) return null
  return (
    <Section>
      <Hr style={styles.hr} />
      <Text style={styles.label}>Items</Text>
      {items.map((item, idx) => (
        <Row key={idx} style={{ margin: '6px 0' }}>
          <Column>
            <Text style={styles.itemName}>
              {item.name}
              <span style={{ color: '#64748b', fontWeight: 400 }}>
                {' × '}
                {item.quantity}
              </span>
            </Text>
            {item.variantSummary && (
              <Text style={styles.itemMeta}>{item.variantSummary}</Text>
            )}
          </Column>
          <Column align="right" style={{ width: '90px' }}>
            <Text style={styles.value}>
              ${(item.price * item.quantity).toFixed(2)}
            </Text>
          </Column>
        </Row>
      ))}
    </Section>
  )
}

export const Totals: React.FC<{ order: OrderSummary }> = ({ order }) => {
  const hasAny =
    order.subtotal !== undefined ||
    order.total !== undefined ||
    order.shipping !== undefined ||
    order.tax !== undefined
  if (!hasAny) return null
  return (
    <Section>
      <Hr style={styles.hr} />
      {order.subtotal !== undefined && (
        <Row>
          <Column>
            <Text style={styles.value}>Subtotal</Text>
          </Column>
          <Column align="right">
            <Text style={styles.value}>{fmt(order.subtotal)}</Text>
          </Column>
        </Row>
      )}
      {order.discount ? (
        <Row>
          <Column>
            <Text style={styles.value}>Discount</Text>
          </Column>
          <Column align="right">
            <Text style={styles.value}>−{fmt(order.discount)}</Text>
          </Column>
        </Row>
      ) : null}
      {order.shipping !== undefined && (
        <Row>
          <Column>
            <Text style={styles.value}>Shipping</Text>
          </Column>
          <Column align="right">
            <Text style={styles.value}>
              {order.shipping > 0 ? fmt(order.shipping) : 'Free'}
            </Text>
          </Column>
        </Row>
      )}
      {order.tax ? (
        <Row>
          <Column>
            <Text style={styles.value}>Tax</Text>
          </Column>
          <Column align="right">
            <Text style={styles.value}>{fmt(order.tax)}</Text>
          </Column>
        </Row>
      ) : null}
      {order.total !== undefined && (
        <Row style={{ marginTop: 8 }}>
          <Column>
            <Text style={styles.totalRow}>Total</Text>
          </Column>
          <Column align="right">
            <Text style={styles.totalRow}>{fmt(order.total)}</Text>
          </Column>
        </Row>
      )}
    </Section>
  )
}