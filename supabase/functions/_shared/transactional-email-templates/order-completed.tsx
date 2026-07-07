/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'

const REVIEW_URL = 'https://www.google.com/search?hl=en-US&gl=us&q=PARTY+PLANET,+939+Oakfield+Dr,+Brandon,+FL+33511&ludocid=13500831952818351520&lsig=AB86z5UQFRFGFEfEuAKvRnK_6iUc&source=g.page.m._&utm_source=gbp&laa=merchant-review-solicitation#lrd='
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  orderNumber?: string
}

const OrderCompletedEmail = (props: Props) => (
  <EmailLayout preview={`Order #${props.orderNumber ?? ''} is complete`}>
    <Text style={styles.h1}>All wrapped up!</Text>
    <Text style={styles.p}>
      {props.customerName ? `${props.customerName}, your` : 'Your'} order <strong>#{props.orderNumber ?? ''}</strong> is officially complete. We hope everything was picture-perfect for your celebration.
    </Text>
    <Text style={styles.p}>
      If you loved it, we'd be so grateful for a quick review — it truly helps a small local shop like ours.
    </Text>
    <div style={{ textAlign: 'center', margin: '18px 0 4px' }}>
      <Button href={REVIEW_URL} style={styles.button}>
        Leave a review
      </Button>
    </div>
    <Text style={styles.p}>Thanks for celebrating with Party Planet!</Text>
  </EmailLayout>
)

export const template = {
  component: OrderCompletedEmail,
  subject: (d: Props) => `Order complete · #${d?.orderNumber ?? ''}`,
  displayName: 'Order completed (customer)',
  previewData: { orderNumber: '10248', customerName: 'Alex' },
} satisfies TemplateEntry