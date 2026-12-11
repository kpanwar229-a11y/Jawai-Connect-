import nodemailer from 'nodemailer';

interface MinimalRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  setHeader?: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

interface ValidatedInquiry {
  name: string;
  city: string;
  mobile: string;
  query: string;
  lang: 'en' | 'hi';
}

// Recipient address is strictly server-side and NEVER returned to the browser.
const DEFAULT_INQUIRY_RECIPIENT = 'kpanwar229@gmail.com';
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkInquiryRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function cleanSingleLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultiLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveClientIp(req: MinimalRequest): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  if (first) {
    return first.split(',')[0].trim().slice(0, 64);
  }
  return req.socket?.remoteAddress || 'unknown';
}

function buildEmailContent(inquiry: ValidatedInquiry, referenceId: string) {
  const submittedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const subject = `[JAWAI CONNECT] New Inquiry from ${inquiry.name} (${inquiry.city}) - ${referenceId}`;

  const text = [
    'New Visitor Inquiry - JAWAI CONNECT',
    '-----------------------------------',
    `Reference ID : ${referenceId}`,
    `Name         : ${inquiry.name}`,
    `City         : ${inquiry.city}`,
    `Mobile       : ${inquiry.mobile}`,
    `Submitted At : ${submittedAt} IST`,
    '',
    'Query:',
    inquiry.query,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1A1D1B; border: 1px solid #DDD6C9; border-radius: 12px; overflow: hidden;">
      <div style="background: #1C3B2E; color: #FDFCF9; padding: 18px 22px;">
        <h2 style="margin: 0; font-size: 18px;">New Jawai Visitor Inquiry</h2>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">JAWAI CONNECT · Ref ${escapeHtml(referenceId)}</p>
      </div>
      <div style="padding: 20px 22px; background: #FDFCF9;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #4C524E; width: 110px;"><strong>Name</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.name)}</td></tr>
          <tr><td style="padding: 6px 0; color: #4C524E;"><strong>City</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.city)}</td></tr>
          <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Mobile</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.mobile)}</td></tr>
          <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Time (IST)</strong></td><td style="padding: 6px 0;">${escapeHtml(submittedAt)}</td></tr>
        </table>
        <div style="margin-top: 16px; padding: 14px; background: #F7F4EE; border: 1px solid #DDD6C9; border-radius: 8px;">
          <p style="margin: 0 0 6px; font-size: 12px; font-weight: bold; color: #1C3B2E;">Visitor Query</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(inquiry.query)}</p>
        </div>
      </div>
    </div>
  `.trim();

  return { subject, text, html, submittedAt };
}

async function deliverInquiryEmail(inquiry: ValidatedInquiry, referenceId: string): Promise<boolean> {
  const recipient = (process.env.INQUIRY_TO_EMAIL || '').trim() || DEFAULT_INQUIRY_RECIPIENT;
  const { subject, text, html, submittedAt } = buildEmailContent(inquiry, referenceId);

  // 1. Direct Gmail or Custom SMTP via nodemailer (when server env vars are configured)
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();

  if (gmailPass || (smtpHost && smtpUser && smtpPass)) {
    try {
      const transporter = gmailPass
        ? nodemailer.createTransport({
            service: 'gmail',
            auth: {
              user: smtpUser || recipient,
              pass: gmailPass,
            },
          })
        : nodemailer.createTransport({
            host: smtpHost,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          });

      await transporter.sendMail({
        from: `"JAWAI CONNECT Inquiries" <${smtpUser || recipient}>`,
        to: recipient,
        subject,
        text,
        html,
      });
      return true;
    } catch {
      // Fall through to secondary email providers
    }
  }

  // 2. Resend HTTPS API (when RESEND_API_KEY is configured)
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: (process.env.RESEND_FROM_EMAIL || '').trim() || 'JAWAI CONNECT <onboarding@resend.dev>',
          to: [recipient],
          subject,
          text,
          html,
        }),
      });
      if (res.ok) return true;
    } catch {
      // Fall through to FormSubmit server-side relay
    }
  }

  // 3. Zero-config server-to-server FormSubmit AJAX relay (recipient remains completely hidden from browser)
  const siteOrigin = (process.env.SITE_URL || 'https://jawaiconnect.vercel.app').replace(/\/+$/, '');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const relayRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: siteOrigin,
          Referer: `${siteOrigin}/`,
          'User-Agent': 'JawaiConnect-Server/1.0',
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          Reference_ID: referenceId,
          Name: inquiry.name,
          City: inquiry.city,
          Mobile: inquiry.mobile,
          Query: inquiry.query,
          Submitted_IST: submittedAt,
        }),
        signal: controller.signal,
      }
    );
    if (relayRes.ok) {
      return true;
    }
  } catch {
    // Delivery attempt failed
  } finally {
    clearTimeout(timeout);
  }

  return false;
}

export default async function handler(req: MinimalRequest, res: MinimalResponse) {
  if (res.setHeader) {
    res.setHeader('Cache-Control', 'no-store');
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const clientIp = resolveClientIp(req);
  if (!checkInquiryRateLimit(clientIp)) {
    res.status(429).json({
      ok: false,
      error: 'Too many inquiries sent recently. Please wait a few minutes and try again.',
    });
    return;
  }

  let rawBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      rawBody = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      res.status(400).json({ ok: false, error: 'Invalid request format.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    rawBody = req.body as Record<string, unknown>;
  }

  // Silently accept honeypot bot submissions without dispatching mail
  if (typeof rawBody.company === 'string' && rawBody.company.trim().length > 0) {
    res.status(200).json({
      ok: true,
      referenceId: `JC-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    });
    return;
  }

  const name = cleanSingleLine(rawBody.name, 80);
  const city = cleanSingleLine(rawBody.city, 80);
  const mobile = cleanSingleLine(rawBody.mobile, 24);
  const query = cleanMultiLine(rawBody.query, 1200);
  const lang: 'en' | 'hi' = rawBody.lang === 'hi' ? 'hi' : 'en';

  const mobileDigits = mobile.replace(/\D/g, '');
  if (name.length < 2) {
    res.status(400).json({
      ok: false,
      error: lang === 'hi' ? 'कृपया अपना नाम लिखें।' : 'Please enter your name.',
    });
    return;
  }
  if (city.length < 2) {
    res.status(400).json({
      ok: false,
      error: lang === 'hi' ? 'कृपया अपने शहर का नाम लिखें।' : 'Please enter your city.',
    });
    return;
  }
  if (mobileDigits.length < 10 || mobileDigits.length > 15 || !/^[0-9+\-\s()]+$/.test(mobile)) {
    res.status(400).json({
      ok: false,
      error:
        lang === 'hi'
          ? 'कृपया सही मोबाइल नंबर लिखें।'
          : 'Please enter a valid mobile number.',
    });
    return;
  }
  if (query.length < 8) {
    res.status(400).json({
      ok: false,
      error:
        lang === 'hi'
          ? 'कृपया अपना प्रश्न कम से कम 8 अक्षरों में लिखें।'
          : 'Please enter your query (at least 8 characters).',
    });
    return;
  }

  const referenceId = `JC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const delivered = await deliverInquiryEmail({ name, city, mobile, query, lang }, referenceId);

  if (!delivered) {
    res.status(503).json({
      ok: false,
      error:
        lang === 'hi'
          ? 'मेल सेवा अभी व्यस्त है। कृपया कुछ समय बाद फिर प्रयास करें।'
          : 'Our inquiry mail service is temporarily busy. Please try again shortly.',
    });
    return;
  }

  res.status(200).json({
    ok: true,
    referenceId,
  });
}
