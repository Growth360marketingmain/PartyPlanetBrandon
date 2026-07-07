/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { EmailLayout, styles } from './EmailLayout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  name?: string
  email?: string
  phone?: string
  message?: string
}

const NewContactOwnerEmail = (props: Props) => (
  <EmailLayout preview={`New contact form submission from ${props.name ?? 'a visitor'}`}>
    <Text style={styles.h1}>New contact form message</Text>
    <Text style={styles.label}>From</Text>
    <Text style={styles.value}>
      {props.name || '—'}
      {props.email ? ` · ${props.email}` : ''}
    </Text>
    {props.phone && (
      <>
        <Text style={styles.label}>Phone</Text>
        <Text style={styles.value}>{props.phone}</Text>
      </>
    )}
    <Text style={styles.label}>Message</Text>
    <div style={styles.callout}>{props.message ?? ''}</div>
    <Text style={styles.p}>
      Reply directly to <a href={`mailto:${props.email ?? ''}`}>{props.email}</a> to respond.
    </Text>
  </EmailLayout>
)

export const template = {
  component: NewContactOwnerEmail,
  subject: (d: Props) => `New contact form: ${d?.name ?? 'visitor'}`,
  displayName: 'Contact form notification (owner)',
  to: Deno.env.get('OWNER_EMAIL') ?? 'partyplanetbrandon@gmail.com',
  previewData: {
    name: 'Alex Rivera',
    email: 'alex@example.com',
    phone: '(813) 555-0123',
    message: 'Can you do a rose-gold bouquet for a Sweet 16 on 8/10?',
  },
} satisfies TemplateEntry