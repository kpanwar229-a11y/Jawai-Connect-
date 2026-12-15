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
  type: 'visitor' | 'property_listing' | 'correction' | 'driver_registration';
  name: string;
  city: string;
  mobile: string;
  email?: string;
  requestType?: string;
  query: string;
  lang: 'en' | 'hi';
  propertyName?: string;
  propertyType?: string;
  locationArea?: string;
  listingPlan?: 'free' | 'featured' | 'claim';
  websiteOrSocial?: string;
  osmUrl?: string;
  driverRole?: string;
  vehicleModel?: string;
  experienceYears?: number;
  languagesSpoken?: string;
  whatsappEnabled?: boolean;
}

// Recipient address is strictly server-side and NEVER returned to the browser.
const DEFAULT_INQUIRY_RECIPIENT = 'jawaiconnect@gmail.com';
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const MAX_RATE_LIMIT_ENTRIES = 500;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkInquiryRateLimit(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size >= MAX_RATE_LIMIT_ENTRIES) {
    for (const [key, value] of ipHits.entries()) {
      if (now > value.resetAt) {
        ipHits.delete(key);
      }
    }
    if (ipHits.size >= MAX_RATE_LIMIT_ENTRIES) {
      const oldestKey = ipHits.keys().next().value;
      if (oldestKey !== undefined) ipHits.delete(oldestKey);
    }
  }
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

function cleanOptionalUrl(raw: unknown, maxLen: number): string {
  const cleaned = cleanSingleLine(raw, maxLen);
  if (!cleaned) return '';
  if (/^javascript:/i.test(cleaned) || /^data:/i.test(cleaned)) return '';
  return cleaned;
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

function planLabel(plan?: 'free' | 'featured' | 'claim'): string {
  if (plan === 'featured') return 'Featured / Verified Partner Inquiry';
  if (plan === 'claim') return 'Claim & Verify Existing Map Listing';
  return 'Free Directory Listing';
}

function buildEmailContent(inquiry: ValidatedInquiry, referenceId: string) {
  const submittedAt = new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  if (inquiry.type === 'driver_registration') {
    const areaTitle = inquiry.locationArea || inquiry.city || 'Jawai';
    const roleTitle = inquiry.driverRole || 'Safari Driver / Guide';
    const subject = `[JAWAI CONNECT DRIVER] ${inquiry.name} (${areaTitle}) - ${referenceId}`;

    const textLines = [
      'New Local Driver / Safari Guide Registration - JAWAI CONNECT',
      '------------------------------------------------------------',
      `Reference ID     : ${referenceId}`,
      `Driver Name      : ${inquiry.name}`,
      `Service Category : ${roleTitle}`,
      `Base Village     : ${areaTitle}`,
      `Vehicle / Model  : ${inquiry.vehicleModel || 'Not specified'}`,
      `Experience       : ${inquiry.experienceYears ?? 0} years`,
      `Languages        : ${inquiry.languagesSpoken || 'Not specified'}`,
      `Mobile / Phone   : ${inquiry.mobile}`,
      `WhatsApp Active  : ${inquiry.whatsappEnabled ? 'Yes' : 'No'}`,
      ...(inquiry.email ? [`Email            : ${inquiry.email}`] : []),
      `Submitted At     : ${submittedAt} IST`,
      '',
      'Driver Bio & Safari Notes:',
      inquiry.query,
    ];

    const emailRow = inquiry.email
      ? `<tr><td style="padding: 6px 0; color: #4C524E;"><strong>Email</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.email)}</td></tr>`
      : '';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 620px; color: #1A1D1B; border: 1px solid #DDD6C9; border-radius: 12px; overflow: hidden;">
        <div style="background: #1C3B2E; color: #FDFCF9; padding: 18px 22px;">
          <h2 style="margin: 0; font-size: 18px;">New Safari Driver / Guide Registration</h2>
          <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">JAWAI CONNECT Local Directory · Ref ${escapeHtml(referenceId)}</p>
        </div>
        <div style="padding: 20px 22px; background: #FDFCF9;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #4C524E; width: 150px;"><strong>Driver / Guide Name</strong></td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(inquiry.name)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Service Category</strong></td><td style="padding: 6px 0;">${escapeHtml(roleTitle)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Base Village / Zone</strong></td><td style="padding: 6px 0;">${escapeHtml(areaTitle)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Vehicle / Specialty</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.vehicleModel || 'Not specified')}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Experience</strong></td><td style="padding: 6px 0;">${escapeHtml(String(inquiry.experienceYears ?? 0))} years</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Languages</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.languagesSpoken || 'Not specified')}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Mobile / Phone</strong></td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(inquiry.mobile)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>WhatsApp</strong></td><td style="padding: 6px 0;">${inquiry.whatsappEnabled ? 'Available' : 'Calls only'}</td></tr>
            ${emailRow}
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Time (IST)</strong></td><td style="padding: 6px 0;">${escapeHtml(submittedAt)}</td></tr>
          </table>
          <div style="margin-top: 16px; padding: 14px; background: #F7F4EE; border: 1px solid #DDD6C9; border-radius: 8px;">
            <p style="margin: 0 0 6px; font-size: 12px; font-weight: bold; color: #1C3B2E;">Driver Bio &amp; Routes</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(inquiry.query)}</p>
          </div>
        </div>
      </div>
    `.trim();

    return { subject, text: textLines.join('\n'), html, submittedAt };
  }

  if (inquiry.type === 'property_listing') {
    const tag = inquiry.listingPlan === 'claim' ? 'PROPERTY CLAIM' : 'HOTEL PARTNER';
    const propTitle = inquiry.propertyName || inquiry.name;
    const areaTitle = inquiry.locationArea || inquiry.city;
    const subject = `[JAWAI CONNECT ${tag}] ${propTitle} (${areaTitle}) - ${referenceId}`;

    const textLines = [
      'New Property Partner / Listing Request - JAWAI CONNECT',
      '------------------------------------------------------',
      `Reference ID  : ${referenceId}`,
      `Request Type  : ${planLabel(inquiry.listingPlan)}`,
      `Property Name : ${inquiry.propertyName || 'Not specified'}`,
      `Category      : ${inquiry.propertyType || 'Not specified'}`,
      `Village/Area  : ${areaTitle}`,
      `Owner/Manager : ${inquiry.name}`,
      `Mobile/WA     : ${inquiry.mobile}`,
      ...(inquiry.email ? [`Owner Email   : ${inquiry.email}`] : []),
      ...(inquiry.websiteOrSocial ? [`Website/Insta : ${inquiry.websiteOrSocial}`] : []),
      ...(inquiry.osmUrl ? [`OSM Record    : ${inquiry.osmUrl}`] : []),
      `Submitted At  : ${submittedAt} IST`,
      '',
      'Property Details & Message:',
      inquiry.query,
    ];

    const extraRows = [
      inquiry.email
        ? `<tr><td style="padding: 6px 0; color: #4C524E;"><strong>Owner Email</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.email)}</td></tr>`
        : '',
      inquiry.websiteOrSocial
        ? `<tr><td style="padding: 6px 0; color: #4C524E;"><strong>Website / Social</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.websiteOrSocial)}</td></tr>`
        : '',
      inquiry.osmUrl
        ? `<tr><td style="padding: 6px 0; color: #4C524E;"><strong>OSM Link</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.osmUrl)}</td></tr>`
        : '',
    ].join('');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 620px; color: #1A1D1B; border: 1px solid #DDD6C9; border-radius: 12px; overflow: hidden;">
        <div style="background: #1C3B2E; color: #FDFCF9; padding: 18px 22px;">
          <h2 style="margin: 0; font-size: 18px;">${escapeHtml(planLabel(inquiry.listingPlan))}</h2>
          <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">JAWAI CONNECT Partner Desk · Ref ${escapeHtml(referenceId)}</p>
        </div>
        <div style="padding: 20px 22px; background: #FDFCF9;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #4C524E; width: 140px;"><strong>Property Name</strong></td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(inquiry.propertyName || '')}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Category</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.propertyType || '')}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Village / Area</strong></td><td style="padding: 6px 0;">${escapeHtml(areaTitle)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Owner / Manager</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.name)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Mobile / WhatsApp</strong></td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(inquiry.mobile)}</td></tr>
            ${extraRows}
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Time (IST)</strong></td><td style="padding: 6px 0;">${escapeHtml(submittedAt)}</td></tr>
          </table>
          <div style="margin-top: 16px; padding: 14px; background: #F7F4EE; border: 1px solid #DDD6C9; border-radius: 8px;">
            <p style="margin: 0 0 6px; font-size: 12px; font-weight: bold; color: #1C3B2E;">Property Highlights &amp; Request</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(inquiry.query)}</p>
          </div>
        </div>
      </div>
    `.trim();

    return { subject, text: textLines.join('\n'), html, submittedAt };
  }

  if (inquiry.type === 'correction') {
    const reqKind = inquiry.requestType || 'Map Correction';
    const placeTitle = inquiry.propertyName || 'General Inquiry';
    const subject = `[JAWAI CONNECT CORRECTION] ${placeTitle} (${reqKind}) - ${referenceId}`;

    const textLines = [
      'New Map Correction / Removal Request - JAWAI CONNECT',
      '----------------------------------------------------',
      `Reference ID : ${referenceId}`,
      `Request Type : ${reqKind}`,
      `Place Name   : ${placeTitle}`,
      `Contact Name : ${inquiry.name}`,
      `Contact Email: ${inquiry.email || 'Not specified'}`,
      ...(inquiry.osmUrl ? [`OSM Reference: ${inquiry.osmUrl}`] : []),
      `Submitted At : ${submittedAt} IST`,
      '',
      'Details:',
      inquiry.query,
    ];

    const osmRow = inquiry.osmUrl
      ? `<tr><td style="padding: 6px 0; color: #4C524E;"><strong>OSM Link</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.osmUrl)}</td></tr>`
      : '';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 620px; color: #1A1D1B; border: 1px solid #DDD6C9; border-radius: 12px; overflow: hidden;">
        <div style="background: #1C3B2E; color: #FDFCF9; padding: 18px 22px;">
          <h2 style="margin: 0; font-size: 18px;">Map Correction / Removal Request</h2>
          <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">JAWAI CONNECT · Ref ${escapeHtml(referenceId)}</p>
        </div>
        <div style="padding: 20px 22px; background: #FDFCF9;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #4C524E; width: 130px;"><strong>Request Type</strong></td><td style="padding: 6px 0;">${escapeHtml(reqKind)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Place Name</strong></td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(placeTitle)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Name</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.name)}</td></tr>
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Email</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.email || '')}</td></tr>
            ${osmRow}
            <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Time (IST)</strong></td><td style="padding: 6px 0;">${escapeHtml(submittedAt)}</td></tr>
          </table>
          <div style="margin-top: 16px; padding: 14px; background: #F7F4EE; border: 1px solid #DDD6C9; border-radius: 8px;">
            <p style="margin: 0 0 6px; font-size: 12px; font-weight: bold; color: #1C3B2E;">Correction Details</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(inquiry.query)}</p>
          </div>
        </div>
      </div>
    `.trim();

    return { subject, text: textLines.join('\n'), html, submittedAt };
  }

  const subject = `[JAWAI CONNECT] New Inquiry from ${inquiry.name} (${inquiry.city}) - ${referenceId}`;

  const text = [
    'New Visitor Inquiry - JAWAI CONNECT',
    '-----------------------------------',
    `Reference ID : ${referenceId}`,
    `Name         : ${inquiry.name}`,
    `City/Country : ${inquiry.city}`,
    ...(inquiry.email ? [`Email        : ${inquiry.email}`] : []),
    `Mobile/WA    : ${inquiry.mobile}`,
    `Submitted At : ${submittedAt} IST`,
    '',
    'Query:',
    inquiry.query,
  ].join('\n');

  const visitorEmailRow = inquiry.email
    ? `<tr><td style="padding: 6px 0; color: #4C524E;"><strong>Email</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.email)}</td></tr>`
    : '';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1A1D1B; border: 1px solid #DDD6C9; border-radius: 12px; overflow: hidden;">
      <div style="background: #1C3B2E; color: #FDFCF9; padding: 18px 22px;">
        <h2 style="margin: 0; font-size: 18px;">New Jawai Visitor Inquiry</h2>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">JAWAI CONNECT · Ref ${escapeHtml(referenceId)}</p>
      </div>
      <div style="padding: 20px 22px; background: #FDFCF9;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #4C524E; width: 120px;"><strong>Name</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.name)}</td></tr>
          <tr><td style="padding: 6px 0; color: #4C524E;"><strong>City / Country</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.city)}</td></tr>
          ${visitorEmailRow}
          <tr><td style="padding: 6px 0; color: #4C524E;"><strong>Mobile / WA</strong></td><td style="padding: 6px 0;">${escapeHtml(inquiry.mobile)}</td></tr>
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

interface DeliveryOutcome {
  delivered: boolean;
  useClientRelay?: boolean;
  needsActivation?: boolean;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function deliverInquiryEmail(
  inquiry: ValidatedInquiry,
  referenceId: string
): Promise<DeliveryOutcome> {
  const recipient = (process.env.INQUIRY_TO_EMAIL || '').trim() || DEFAULT_INQUIRY_RECIPIENT;
  const { subject, text, html } = buildEmailContent(inquiry, referenceId);

  // 1. Resend HTTPS API (instant server-side delivery when RESEND_API_KEY is configured)
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const res = await fetchWithTimeout(
        'https://api.resend.com/emails',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from:
              (process.env.RESEND_FROM_EMAIL || '').trim() ||
              'JAWAI CONNECT <onboarding@resend.dev>',
            to: [recipient],
            subject,
            text,
            html,
          }),
        },
        7000
      );
      if (res.ok) return { delivered: true };
    } catch {
      // Fall through to secondary email providers
    }
  }

  // 2. Web3Forms HTTPS API (instant server-side delivery when WEB3FORMS_ACCESS_KEY is configured)
  const web3FormsKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (web3FormsKey) {
    try {
      const res = await fetchWithTimeout(
        'https://api.web3forms.com/submit',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject,
            from_name: 'JAWAI CONNECT',
            request_type:
              inquiry.type === 'driver_registration'
                ? 'Local Safari Driver / Guide Registration'
                : inquiry.type === 'property_listing'
                  ? planLabel(inquiry.listingPlan)
                  : inquiry.type === 'correction'
                    ? inquiry.requestType || 'Map Correction'
                    : 'Visitor Inquiry',
            property_name: inquiry.propertyName || undefined,
            property_category: inquiry.propertyType || undefined,
            driver_role: inquiry.driverRole || undefined,
            vehicle_model: inquiry.vehicleModel || undefined,
            experience_years:
              typeof inquiry.experienceYears === 'number'
                ? String(inquiry.experienceYears)
                : undefined,
            languages_spoken: inquiry.languagesSpoken || undefined,
            whatsapp_available:
              typeof inquiry.whatsappEnabled === 'boolean'
                ? inquiry.whatsappEnabled
                  ? 'Yes'
                  : 'No'
                : undefined,
            name: inquiry.name,
            email: inquiry.email || undefined,
            city: inquiry.locationArea || inquiry.city || undefined,
            mobile: inquiry.mobile || undefined,
            website_or_social: inquiry.websiteOrSocial || undefined,
            osm_url: inquiry.osmUrl || undefined,
            message: inquiry.query,
            reference_id: referenceId,
          }),
        },
        7000
      );
      if (res.ok) {
        const parsed = (await res.json().catch(() => ({}))) as { success?: boolean };
        if (parsed.success !== false) return { delivered: true };
      }
    } catch {
      // Fall through to browser-direct relay
    }
  }

  // 3. No server-side API key configured (or provider failed): hand off immediately to the
  // browser's direct CORS submission so we NEVER fire a duplicate datacenter request to
  // FormSubmit (which causes timeouts and invalidates pending activation links).
  return { delivered: false, useClientRelay: true };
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

  const type: 'visitor' | 'property_listing' | 'correction' | 'driver_registration' =
    rawBody.type === 'driver_registration'
      ? 'driver_registration'
      : rawBody.type === 'property_listing'
        ? 'property_listing'
        : rawBody.type === 'correction'
          ? 'correction'
          : 'visitor';
  const lang: 'en' | 'hi' = rawBody.lang === 'hi' ? 'hi' : 'en';
  const name = cleanSingleLine(rawBody.name, 80);
  const locationArea = cleanSingleLine(rawBody.locationArea, 80);
  const city = cleanSingleLine(rawBody.city, 80) || locationArea;
  const mobile = cleanSingleLine(rawBody.mobile, 24);
  const email = cleanSingleLine(rawBody.email, 120);
  const requestType = cleanSingleLine(rawBody.requestType, 60);
  const query = cleanMultiLine(rawBody.query, 1500);
  const propertyName = cleanSingleLine(rawBody.propertyName, 120);
  const propertyType = cleanSingleLine(rawBody.propertyType, 60);
  const websiteOrSocial = cleanOptionalUrl(rawBody.websiteOrSocial, 200);
  const osmUrl = cleanOptionalUrl(rawBody.osmUrl, 240);
  const driverRole = cleanSingleLine(rawBody.driverRole, 80);
  const vehicleModel = cleanSingleLine(rawBody.vehicleModel, 80);
  const rawExp = Number(rawBody.experienceYears);
  const experienceYears = Number.isFinite(rawExp)
    ? Math.max(0, Math.min(50, Math.round(rawExp)))
    : undefined;
  const languagesSpoken = cleanSingleLine(rawBody.languagesSpoken, 100);
  const whatsappEnabled =
    typeof rawBody.whatsappEnabled === 'boolean' ? rawBody.whatsappEnabled : undefined;
  const listingPlan: 'free' | 'featured' | 'claim' =
    rawBody.listingPlan === 'featured' || rawBody.listingPlan === 'claim'
      ? rawBody.listingPlan
      : 'free';

  const mobileDigits = mobile.replace(/\D/g, '');
  if (type === 'property_listing' && propertyName.length < 2) {
    res.status(400).json({
      ok: false,
      error:
        lang === 'hi'
          ? 'कृपया अपने होटल, रिसॉर्ट या कैंप का नाम लिखें।'
          : 'Please enter your hotel, resort, camp, or business name.',
    });
    return;
  }
  if (name.length < 2) {
    res.status(400).json({
      ok: false,
      error: lang === 'hi' ? 'कृपया अपना नाम लिखें।' : 'Please enter your name.',
    });
    return;
  }
  if (type === 'correction') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        ok: false,
        error:
          lang === 'hi'
            ? 'कृपया सही ईमेल पता लिखें।'
            : 'Please enter a valid email address.',
      });
      return;
    }
  } else {
    if (city.length < 2) {
      res.status(400).json({
        ok: false,
        error:
          lang === 'hi'
            ? 'कृपया अपने गांव या शहर का नाम लिखें।'
            : 'Please enter your village or city.',
      });
      return;
    }
    if (mobileDigits.length < 10 || mobileDigits.length > 15 || !/^[0-9+\-\s()]+$/.test(mobile)) {
      res.status(400).json({
        ok: false,
        error:
          lang === 'hi'
            ? 'कृपया सही मोबाइल या व्हाट्सएप नंबर लिखें।'
            : 'Please enter a valid mobile or WhatsApp number.',
      });
      return;
    }
  }
  if (query.length < 8) {
    res.status(400).json({
      ok: false,
      error:
        lang === 'hi'
          ? 'कृपया कम से कम 8 अक्षरों में विवरण लिखें।'
          : 'Please enter details (at least 8 characters).',
    });
    return;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({
      ok: false,
      error: lang === 'hi' ? 'कृपया सही ईमेल पता लिखें।' : 'Please enter a valid email address.',
    });
    return;
  }

  const prefix =
    type === 'driver_registration'
      ? 'JD'
      : type === 'property_listing'
        ? 'JP'
        : type === 'correction'
          ? 'CR'
          : 'JC';
  const referenceId = `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const delivery = await deliverInquiryEmail(
    {
      type,
      name,
      city,
      mobile,
      email: email || undefined,
      requestType: requestType || undefined,
      query,
      lang,
      propertyName: propertyName || undefined,
      propertyType: propertyType || undefined,
      locationArea: locationArea || undefined,
      listingPlan: type === 'property_listing' ? listingPlan : undefined,
      websiteOrSocial: websiteOrSocial || undefined,
      osmUrl: osmUrl || undefined,
      driverRole: driverRole || undefined,
      vehicleModel: vehicleModel || undefined,
      experienceYears: type === 'driver_registration' ? experienceYears : undefined,
      languagesSpoken: languagesSpoken || undefined,
      whatsappEnabled: type === 'driver_registration' ? whatsappEnabled : undefined,
    },
    referenceId
  );

  if (!delivery.delivered) {
    res.status(delivery.useClientRelay ? 202 : 503).json({
      ok: false,
      useClientRelay: Boolean(delivery.useClientRelay && !delivery.needsActivation),
      needsActivation: Boolean(delivery.needsActivation),
      referenceId,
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
