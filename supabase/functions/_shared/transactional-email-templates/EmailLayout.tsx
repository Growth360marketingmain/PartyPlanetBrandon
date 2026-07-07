/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

const main = {
  backgroundColor: '#ffffff',
  fontFamily: '-apple-system, "Segoe UI", Roboto, sans-serif',
  color: '#0f172a',
  margin: 0,
  padding: '24px 0',
}

const container = {
  maxWidth: '560px',
  margin: '0 auto',
  padding: '0 20px',
}

const header = {
  padding: '20px 24px',
  borderRadius: '16px 16px 0 0',
  background: 'linear-gradient(90deg, #1e40af 0%, #0ea5e9 100%)',
  color: '#ffffff',
  textAlign: 'center' as const,
}

const brand = {
  margin: 0,
  fontFamily: 'Georgia, "Times New Roman", serif',
  fontStyle: 'italic' as const,
  fontSize: '26px',
  lineHeight: '1',
  color: '#ffffff',
}

const card = {
  padding: '28px 28px 24px',
  border: '1px solid #e6ebf1',
  borderTop: 'none',
  borderRadius: '0 0 16px 16px',
  background: '#ffffff',
}

const footerText = {
  fontSize: '12px',
  color: '#64748b',
  textAlign: 'center' as const,
  lineHeight: '1.6',
  margin: '18px 8px 0',
}

const link = { color: '#1e40af', textDecoration: 'underline' }

export interface EmailLayoutProps {
  preview: string
  children: React.ReactNode
}

export const EmailLayout: React.FC<EmailLayoutProps> = ({ preview, children }) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{preview}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brand}>Party Planet</Text>
        </Section>
        <Section style={card}>{children}</Section>
        <Hr style={{ border: 'none', margin: '20px 0 0' }} />
        <Text style={footerText}>
          Party Planet · 704 W Lumsden Rd, Brandon, FL 33511 ·{' '}
          <a href="mailto:info@partyplanetbrandon.com" style={link}>
            info@partyplanetbrandon.com
          </a>
          <br />
          (813) 324-7325 ·{' '}
          <a href="https://partyplanetbrandon.com" style={link}>
            partyplanetbrandon.com
          </a>
        </Text>
      </Container>
    </Body>
  </Html>
)

export const styles = {
  h1: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontStyle: 'italic' as const,
    fontSize: '26px',
    lineHeight: '1.15',
    margin: '0 0 6px',
    color: '#0f172a',
  },
  p: {
    fontSize: '15px',
    lineHeight: '1.6',
    margin: '0 0 12px',
    color: '#334155',
  },
  label: {
    fontSize: '11px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.14em',
    color: '#64748b',
    margin: '18px 0 4px',
    fontWeight: 600,
  },
  value: {
    fontSize: '14px',
    color: '#0f172a',
    margin: 0,
  },
  totalRow: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#0f172a',
    margin: '10px 0 0',
  },
  hr: { borderColor: '#e6ebf1', margin: '18px 0' },
  button: {
    display: 'inline-block',
    padding: '12px 22px',
    borderRadius: '999px',
    background: '#1e40af',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 700,
    textDecoration: 'none',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
  },
  callout: {
    padding: '14px 16px',
    borderRadius: '12px',
    background: '#eff6ff',
    border: '1px solid #dbeafe',
    color: '#0f172a',
    fontSize: '14px',
    lineHeight: '1.55',
    margin: '14px 0',
  },
  itemName: {
    fontSize: '14px',
    color: '#0f172a',
    margin: 0,
    fontWeight: 600,
  },
  itemMeta: {
    fontSize: '12px',
    color: '#64748b',
    margin: '2px 0 0',
  },
}