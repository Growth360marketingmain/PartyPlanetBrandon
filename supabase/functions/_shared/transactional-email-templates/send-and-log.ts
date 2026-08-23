import { createClient } from 'npm:@supabase/supabase-js@2'
import { TEMPLATES } from './registry.ts'
import { sendTemplateEmail, type SendTemplateEmailOptions } from './send-email.ts'

/**
 * Sends a registered app email through Lovable's managed delivery and records
 * the outcome in public.email_send_log (append-only audit trail the admin
 * tooling reads). Delivery, retries, suppression, and unsubscribe are handled
 * by Lovable — this log row is a notification-only record and never gates a
 * send.
 *
 * Never throws: callers treat email as best-effort side work.
 */
export type SendAndLogResult =
  | { sent: true }
  | { sent: false; reason: 'recipient_suppressed' }
  | { sent: false; reason: 'error'; error: string }

async function logSend(
  templateName: string,
  recipient: string,
  status: 'sent' | 'suppressed' | 'failed',
  errorMessage?: string,
): Promise<void> {
  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) return
  const { error } = await createClient(url, key).from('email_send_log').insert({
    template_name: templateName,
    recipient_email: recipient,
    status,
    error_message: errorMessage ? errorMessage.slice(0, 1000) : null,
  })
  if (error) {
    console.error('Failed to write email_send_log row', {
      code: error.code,
      message: error.message,
      templateName,
      status,
    })
  }
}

export async function sendAppEmail(
  templateName: string,
  recipientEmail: string,
  options: SendTemplateEmailOptions = {},
): Promise<SendAndLogResult> {
  const recipient = TEMPLATES[templateName]?.to || recipientEmail
  try {
    const result = await sendTemplateEmail(templateName, recipientEmail, options)
    if (result.sent) {
      await logSend(templateName, recipient, 'sent')
      return { sent: true }
    }
    await logSend(templateName, recipient, 'suppressed', 'Recipient is suppressed')
    return { sent: false, reason: 'recipient_suppressed' }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('App email send failed', { templateName, message })
    await logSend(templateName, recipient, 'failed', message)
    return { sent: false, reason: 'error', error: message }
  }
}
