/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

const REVIEW_URL = 'https://www.google.com/search?hl=en-US&gl=us&q=PARTY+PLANET,+939+Oakfield+Dr,+Brandon,+FL+33511&ludocid=13500831952818351520&lsig=AB86z5UQFRFGFEfEuAKvRnK_6iUc&source=g.page.m._&utm_source=gbp&laa=merchant-review-solicitation#lrd='

interface Props {
  customerName?: string
  orderNumber?: string
  storeName?: string
  storeAddress?: string
  storeHours?: string
}

const PickupReadyEmail = (props: Props) => (
  <EmailLayout preview={`Your order #${props.orderNumber ?? ''} is ready for pickup`}>
    <Text style={styles.h1}>
      {props.customerName ? `${props.customerName}, ` : ''}your order is ready!
    </Text>
    <Text style={styles.p}>
      Order <strong>#{props.orderNumber ?? ''}</strong> is packed and waiting at our shop. Come by whenever we're open — no rush.
    </Text>
    <div style={styles.callout}>
      <strong>{props.storeName ?? 'Party Planet — Brandon'}</strong>
      <br />
      {props.storeAddress ?? '704 W Lumsden Rd, Brandon, FL 33511'}
      <br />
      <span style={{ color: '#64748b' }}>
        {props.storeHours ?? 'Mon–Fri 10a–7p · Sat 10a–6p · Sun 11a–4p'}
      </span>
    </div>
    <Text style={styles.p}>Please bring your order number and a photo ID. See you soon!</Text>
    <Text style={styles.p}>
      Once you've picked up, we'd love a quick Google review — it means the world to our small shop.
    </Text>
    <div style={{ textAlign: 'center', margin: '18px 0 4px' }}>
      <Button href={REVIEW_URL} style={styles.button}>
        Leave a review
      </Button>
    </div>
  </EmailLayout>
)

export const template = {
  component: PickupReadyEmail,
  subject: (d: Props) => `Your order is ready for pickup · #${d?.orderNumber ?? ''}`,
  displayName: 'Pickup ready (customer)',
  previewData: { orderNumber: '10248', customerName: 'Alex' },
} satisfies TemplateEntry