export interface EmailSendResult {
  configured: boolean;
  delivered: boolean;
  provider: 'resend' | 'unconfigured';
  status: 'delivered' | 'not_configured' | 'failed';
  messageId?: string;
  error?: string;
}

export interface EmailProviderStatus {
  configured: boolean;
  provider: 'resend' | 'unconfigured';
  fromDomain: string | null;
}

export function getEmailProviderStatus(): EmailProviderStatus {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const fromAddress = process.env.EMAIL_FROM?.trim() || '';
  const configured = Boolean(apiKey && fromAddress);
  let fromDomain: string | null = null;
  if (fromAddress.includes('@')) {
    const match = /@([a-zA-Z0-9.-]+)/.exec(fromAddress);
    fromDomain = match ? match[1].toLowerCase() : null;
  }
  return {
    configured,
    provider: configured ? 'resend' : 'unconfigured',
    fromDomain,
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const from = process.env.EMAIL_FROM?.trim() || '';

  if (!apiKey || !from) {
    return {
      configured: false,
      delivered: false,
      provider: 'unconfigured',
      status: 'not_configured',
      error:
        'Email delivery provider is not configured on this server. Set RESEND_API_KEY and EMAIL_FROM in server environment variables.',
    };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        html:
          params.html ||
          `<div style="font-family:system-ui,sans-serif;line-height:1.6;color:#10241B">${escapeHtml(
            params.text
          ).replace(/\n/g, '<br/>')}</div>`,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        configured: true,
        delivered: false,
        provider: 'resend',
        status: 'failed',
        error: `Email provider rejected request (${response.status}): ${errText.slice(0, 180)}`,
      };
    }

    const body = (await response.json().catch(() => ({}))) as { id?: string };
    return {
      configured: true,
      delivered: true,
      provider: 'resend',
      status: 'delivered',
      messageId: body.id,
    };
  } catch (err) {
    return {
      configured: true,
      delivered: false,
      provider: 'resend',
      status: 'failed',
      error: err instanceof Error ? err.message : 'Network error sending email',
    };
  }
}
