/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  name?: string
  message?: string
}

const ContactConfirmationEmail = (props: Props) => (
  <EmailLayout preview="Thanks for reaching out to Party Planet!">
    <Text style={styles.h1}>Thanks{props.name ? `, ${props.name}` : ''}!</Text>
    <Text style={styles.p}>
      We got your message and one of our team will get back to you within one business day.
    </Text>
    {props.message && (
      <>
        <Text style={styles.label}>Your message</Text>
        <div style={styles.callout}>{props.message}</div>
      </>
    )}
    <Text style={styles.p}>
      Need us sooner? Give us a ring at (813) 324-7325 or stop by the shop — 704 W Lumsden Rd, Brandon, FL.
    </Text>
  </EmailLayout>
)

export const template = {
  component: ContactConfirmationEmail,
  subject: 'We got your message — Party Planet',
  displayName: 'Contact form auto-reply (customer)',
  previewData: {
    name: 'Alex',
    message: 'Hi! Can you do a rose-gold bouquet for a Sweet 16 on 8/10?',
  },
} satisfies TemplateEntry