import { saveInquiryToFirestore } from './inquiriesService';

export const OFFICIAL_INQUIRY_EMAIL = 'jawaiconnect@gmail.com';

export interface InquirySubmissionPayload {
  type?: 'visitor' | 'property_listing' | 'correction' | 'driver_registration';
  name: string;
  city?: string;
  mobile?: string;
  email?: string;
  requestType?: string;
  query: string;
  lang: 'en' | 'hi';
  company?: string;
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

export interface InquiryDeliveryResult {
  ok: boolean;
  referenceId?: string;
  error?: string;
  needsActivation?: boolean;
  mailtoHref?: string;
}

function planLabel(plan?: 'free' | 'featured' | 'claim'): string {
  if (plan === 'featured') return 'Featured / Verified Partner Inquiry';
  if (plan === 'claim') return 'Claim & Verify Existing Map Listing';
  return 'Free Directory Listing';
}

function createReferenceId(
  type?: 'visitor' | 'property_listing' | 'correction' | 'driver_registration'
): string {
  const prefix =
    type === 'driver_registration'
      ? 'JD'
      : type === 'property_listing'
        ? 'JP'
        : type === 'correction'
          ? 'CR'
          : 'JC';
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function formatSubject(payload: InquirySubmissionPayload, referenceId: string): string {
  if (payload.type === 'driver_registration') {
    const areaTitle = payload.locationArea || payload.city || 'Jawai';
    return `[JAWAI CONNECT DRIVER] ${payload.name} (${areaTitle}) - ${referenceId}`;
  }
  if (payload.type === 'property_listing') {
    const tag = payload.listingPlan === 'claim' ? 'PROPERTY CLAIM' : 'HOTEL PARTNER';
    const propTitle = payload.propertyName || payload.name;
    const areaTitle = payload.locationArea || payload.city || 'Jawai';
    return `[JAWAI CONNECT ${tag}] ${propTitle} (${areaTitle}) - ${referenceId}`;
  }
  if (payload.type === 'correction') {
    const placeTitle = payload.propertyName || 'General Inquiry';
    const kind = payload.requestType || 'Map Correction';
    return `[JAWAI CONNECT CORRECTION] ${placeTitle} (${kind}) - ${referenceId}`;
  }
  return `[JAWAI CONNECT] New Inquiry from ${payload.name} (${payload.city || ''}) - ${referenceId}`;
}

export function buildInquiryMailtoHref(
  payload: InquirySubmissionPayload,
  referenceId?: string
): string {
  const ref = referenceId || createReferenceId(payload.type);
  const subject = formatSubject(payload, ref);

  const lines =
    payload.type === 'driver_registration'
      ? [
          `Reference ID: ${ref}`,
          `Request Type: Local Safari Driver / Guide Registration`,
          `Driver Name: ${payload.name}`,
          `Service Category: ${payload.driverRole || ''}`,
          `Base Village / Zone: ${payload.locationArea || payload.city || ''}`,
          `Vehicle / Specialty: ${payload.vehicleModel || ''}`,
          `Experience: ${payload.experienceYears ?? 0} years`,
          `Languages Spoken: ${payload.languagesSpoken || ''}`,
          `Mobile / Phone: ${payload.mobile || ''}`,
          `WhatsApp Available: ${payload.whatsappEnabled ? 'Yes' : 'No'}`,
          ...(payload.email ? [`Email: ${payload.email}`] : []),
          '',
          'Driver Bio & Safari Notes:',
          payload.query,
        ]
      : payload.type === 'property_listing'
        ? [
            `Reference ID: ${ref}`,
            `Request Type: ${planLabel(payload.listingPlan)}`,
            `Property Name: ${payload.propertyName || ''}`,
            `Category: ${payload.propertyType || ''}`,
            `Village / Area: ${payload.locationArea || payload.city || ''}`,
            `Owner / Manager: ${payload.name}`,
            `Mobile / WhatsApp: ${payload.mobile || ''}`,
            ...(payload.email ? [`Owner Email: ${payload.email}`] : []),
            ...(payload.websiteOrSocial ? [`Website / Social: ${payload.websiteOrSocial}`] : []),
            ...(payload.osmUrl ? [`OSM Link: ${payload.osmUrl}`] : []),
            '',
            'Property Details:',
            payload.query,
          ]
        : payload.type === 'correction'
          ? [
              `Reference ID: ${ref}`,
              `Request Type: ${payload.requestType || 'Map Correction'}`,
              `Place Name: ${payload.propertyName || 'General Inquiry'}`,
              `Name: ${payload.name}`,
              `Email: ${payload.email || ''}`,
              ...(payload.osmUrl ? [`OSM Reference: ${payload.osmUrl}`] : []),
              '',
              'Details:',
              payload.query,
            ]
          : [
              `Reference ID: ${ref}`,
              `Name: ${payload.name}`,
              `City / Country: ${payload.city || ''}`,
              ...(payload.email ? [`Email: ${payload.email}`] : []),
              `Mobile / WhatsApp: ${payload.mobile || ''}`,
              '',
              'Query:',
              payload.query,
            ];

  return `mailto:${OFFICIAL_INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines.join('\n')
  )}`;
}

async function fetchJsonWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: response.ok, status: response.status, data };
  } finally {
    window.clearTimeout(timer);
  }
}

async function sendViaBrowserFormSubmit(
  payload: InquirySubmissionPayload,
  referenceId: string
): Promise<{ delivered: boolean; needsActivation?: boolean }> {
  const submittedAt = new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const subject = formatSubject(payload, referenceId);

  const relayBody: Record<string, string> =
    payload.type === 'driver_registration'
      ? {
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          Reference_ID: referenceId,
          Request_Type: 'Local Safari Driver / Guide Registration',
          Driver_Name: payload.name,
          Service_Category: payload.driverRole || '',
          Base_Village: payload.locationArea || payload.city || '',
          Vehicle_Model: payload.vehicleModel || '',
          Experience_Years: String(payload.experienceYears ?? 0),
          Languages_Spoken: payload.languagesSpoken || '',
          Mobile_Phone: payload.mobile || '',
          WhatsApp_Available: payload.whatsappEnabled ? 'Yes' : 'No',
          ...(payload.email ? { Email: payload.email } : {}),
          Bio_Details: payload.query,
          Submitted_IST: submittedAt,
        }
      : payload.type === 'property_listing'
        ? {
            _subject: subject,
            _template: 'table',
            _captcha: 'false',
            Reference_ID: referenceId,
            Request_Type: planLabel(payload.listingPlan),
            Property_Name: payload.propertyName || '',
            Category: payload.propertyType || '',
            Village_Area: payload.locationArea || payload.city || '',
            Owner_Manager: payload.name,
            Mobile_WhatsApp: payload.mobile || '',
            ...(payload.email ? { Owner_Email: payload.email } : {}),
            ...(payload.websiteOrSocial ? { Website_Social: payload.websiteOrSocial } : {}),
            ...(payload.osmUrl ? { OSM_Record: payload.osmUrl } : {}),
            Details: payload.query,
            Submitted_IST: submittedAt,
          }
        : payload.type === 'correction'
          ? {
              _subject: subject,
              _template: 'table',
              _captcha: 'false',
              Reference_ID: referenceId,
              Request_Type: payload.requestType || 'Map Correction',
              Place_Name: payload.propertyName || 'General Inquiry',
              Name: payload.name,
              Email: payload.email || '',
              ...(payload.osmUrl ? { OSM_Record: payload.osmUrl } : {}),
              Details: payload.query,
              Submitted_IST: submittedAt,
            }
          : {
              _subject: subject,
              _template: 'table',
              _captcha: 'false',
              Reference_ID: referenceId,
              Name: payload.name,
              City_Country: payload.city || '',
              ...(payload.email ? { Email: payload.email } : {}),
              Mobile_WhatsApp: payload.mobile || '',
              Query: payload.query,
              Submitted_IST: submittedAt,
            };

  try {
    const res = await fetchJsonWithTimeout(
      `https://formsubmit.co/ajax/${encodeURIComponent(OFFICIAL_INQUIRY_EMAIL)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(relayBody),
      },
      15000
    );

    const successFlag = res.data.success;
    const messageText = typeof res.data.message === 'string' ? res.data.message : '';

    if (res.ok && (successFlag === true || successFlag === 'true')) {
      return { delivered: true };
    }
    if (/activat/i.test(messageText)) {
      return { delivered: false, needsActivation: true };
    }
  } catch {
    // Browser could be offline or an ad-blocker blocked formsubmit.co
  }

  return { delivered: false };
}

export async function submitInquiryWithFallback(
  payload: InquirySubmissionPayload
): Promise<InquiryDeliveryResult> {
  const isHi = payload.lang === 'hi';
  let referenceId = createReferenceId(payload.type);
  let serverNeedsActivation = false;
  let savedToAdminInbox = false;

  const persistToInboxOnce = async (ref: string) => {
    if (savedToAdminInbox || (payload.company && payload.company.trim().length > 0)) return;
    const savedId = await saveInquiryToFirestore(payload, ref);
    if (savedId) {
      savedToAdminInbox = true;
    }
  };

  // Step 1: Submit through server-side /api/inquiry (validates, rate-limits, delivers email to jawaiconnect@gmail.com)
  try {
    const serverRes = await fetchJsonWithTimeout(
      '/api/inquiry',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      8000
    );

    if (typeof serverRes.data.referenceId === 'string' && serverRes.data.referenceId) {
      referenceId = serverRes.data.referenceId;
    }

    // Never bypass genuine client validation or rate-limit errors
    if (serverRes.status === 400 || serverRes.status === 429) {
      return {
        ok: false,
        error:
          (typeof serverRes.data.error === 'string' && serverRes.data.error) ||
          (isHi
            ? 'कृपया सभी आवश्यक जानकारी सही से भरें।'
            : 'Please check your entered details and try again.'),
      };
    }

    // Mirror validated submission into private Firestore /inquiries for the Admin Panel
    await persistToInboxOnce(referenceId);

    if (serverRes.ok && serverRes.data.ok === true) {
      return { ok: true, referenceId };
    }

    if (serverRes.data.needsActivation === true) {
      serverNeedsActivation = true;
    }
  } catch {
    // Server route timed out or temporarily unreachable — persist to Admin Panel and fall through to direct browser email relay
    await persistToInboxOnce(referenceId);
  }

  // Step 2: Direct browser CORS submission to FormSubmit (delivers email to jawaiconnect@gmail.com)
  if (!serverNeedsActivation) {
    const browserResult = await sendViaBrowserFormSubmit(payload, referenceId);
    if (browserResult.delivered) {
      return { ok: true, referenceId };
    }
    if (browserResult.needsActivation) {
      serverNeedsActivation = true;
    }
  }

  // If saved cleanly to the Admin Panel inbox even when email relay was throttled, confirm receipt cleanly
  if (savedToAdminInbox && !serverNeedsActivation) {
    return {
      ok: true,
      referenceId,
      mailtoHref: buildInquiryMailtoHref(payload, referenceId),
    };
  }

  // Step 3: Provide clear status + one-tap email fallback so the visitor is never stuck
  const mailtoHref = buildInquiryMailtoHref(payload, referenceId);

  if (serverNeedsActivation) {
    return {
      ok: savedToAdminInbox,
      needsActivation: true,
      referenceId,
      mailtoHref,
      error: isHi
        ? `${OFFICIAL_INQUIRY_EMAIL} पर नया एक्टिवेशन ईमेल भेजा गया है। कृपया पुराने FormSubmit ईमेल डिलीट करके सबसे नए ईमेल में 'Activate Form' पर क्लिक करें (लाइव साइट jawaiconnect.vercel.app से)। तब तक नीचे दिए बटन से सीधे ईमेल भेजें।`
        : `A fresh activation email was sent to ${OFFICIAL_INQUIRY_EMAIL}. Delete any older FormSubmit emails and click 'Activate Form' in the newest email from your live domain, or send directly via email below.`,
    };
  }

  return {
    ok: false,
    referenceId,
    mailtoHref,
    error: isHi
      ? 'ऑटोमैटिक मेल सेवा अभी व्यस्त है। आप नीचे दिए बटन से सीधे ईमेल ऐप द्वारा अपनी पूछताछ भेज सकते हैं।'
      : 'Automatic mail delivery is temporarily busy. You can send your inquiry directly via your email app using the button below.',
  };
}
