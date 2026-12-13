import { useState } from 'react';
import { Check, Copy, Download, WifiOff } from 'lucide-react';
import { EMERGENCY_CONTACTS, NEAREST_UTILITY_HUBS } from '../data/essentialsData';
import { useLanguage } from '../context/LanguageContext';

const OFFLINE_GPS_PINS = [
  { name: 'Jawai Dam Main Embankment', coords: '25.0938° N, 73.1518° E', note: 'Main reservoir viewpoint' },
  { name: 'Bera Village (Leopard Hills)', coords: '25.0169° N, 73.1640° E', note: '10 km S of Dam · Safari hub' },
  { name: 'Sumerpur (24x7 Fuel, ATM, Hospital)', coords: '25.1517° N, 73.0819° E', note: '10 km NW · NH 62' },
  { name: 'Falna Junction Railway (FA)', coords: '25.2392° N, 73.2370° E', note: '19 km NE · Express trains' },
  { name: 'Jawai Bandh Station (JWB)', coords: '25.1056° N, 73.1496° E', note: '2 km from Dam · Local trains' },
  { name: 'Mori Bera Station (MOI)', coords: '25.0398° N, 73.1456° E', note: '4 km from Bera village' },
];

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

export function OfflinePocketCardGenerator() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [downloaded, setDownloaded] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Archival warm paper background
    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, 1080, 1920);

    // Outer frame
    ctx.strokeStyle = '#1C3B2E';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 1008, 1848);
    ctx.strokeStyle = '#DDD6C9';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, 976, 1816);

    // Top Forest Banner
    ctx.fillStyle = '#1C3B2E';
    ctx.fillRect(52, 52, 976, 198);

    ctx.fillStyle = '#D6A461';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText('NO-NETWORK SURVIVAL CARD · SAVE TO PHOTOS', 92, 102);

    ctx.fillStyle = '#FDFCF9';
    ctx.font = '700 50px Georgia, serif';
    ctx.fillText('JAWAI OFFLINE POCKET CARD', 92, 164);

    ctx.fillStyle = '#E8EFEA';
    ctx.font = '400 23px system-ui, -apple-system, sans-serif';
    ctx.fillText('Emergency Helplines · Fuel & ATMs · Hospital Hubs · Exact GPS Pins', 92, 214);

    let y = 300;

    // Section 1: Emergency Numbers
    ctx.fillStyle = '#1C3B2E';
    ctx.font = '700 29px Georgia, serif';
    ctx.fillText('1. EMERGENCY & ROADSIDE HELPLINES', 92, y);
    y += 14;
    ctx.fillStyle = '#DDD6C9';
    ctx.fillRect(92, y, 896, 2);
    y += 24;

    for (let i = 0; i < EMERGENCY_CONTACTS.length; i++) {
      const c = EMERGENCY_CONTACTS[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const boxX = 92 + col * 458;
      const boxY = y + row * 98;

      ctx.fillStyle = '#FDFCF9';
      ctx.fillRect(boxX, boxY, 438, 86);
      ctx.strokeStyle = '#DDD6C9';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, 438, 86);

      ctx.fillStyle = '#1A1D1B';
      ctx.font = '600 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(c.labelEn.slice(0, 32), boxX + 18, boxY + 32, 402);

      ctx.fillStyle = '#1C3B2E';
      ctx.font = '700 34px monospace';
      ctx.fillText(c.number, boxX + 18, boxY + 72);
    }

    y += Math.ceil(EMERGENCY_CONTACTS.length / 2) * 98 + 42;

    // Section 2: Fuel, ATM & Hospitals
    ctx.fillStyle = '#1C3B2E';
    ctx.font = '700 29px Georgia, serif';
    ctx.fillText('2. NEAREST PETROL PUMPS, ATMs & HOSPITALS', 92, y);
    y += 14;
    ctx.fillStyle = '#DDD6C9';
    ctx.fillRect(92, y, 896, 2);
    y += 32;

    for (const hub of NEAREST_UTILITY_HUBS) {
      ctx.fillStyle = '#1A1D1B';
      ctx.font = '700 23px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${hub.townEn}  —  ${hub.distanceEn}`, 92, y, 896);
      y += 27;
      ctx.fillStyle = '#4C524E';
      ctx.font = '400 19px system-ui, -apple-system, sans-serif';
      y = wrapText(ctx, hub.servicesEn, 92, y, 896, 25);
      y += 14;
    }

    y += 18;

    // Section 3: Exact GPS & Railway Codes
    ctx.fillStyle = '#1C3B2E';
    ctx.font = '700 29px Georgia, serif';
    ctx.fillText('3. EXACT GPS COORDINATES & RAILWAY CODES', 92, y);
    y += 14;
    ctx.fillStyle = '#DDD6C9';
    ctx.fillRect(92, y, 896, 2);
    y += 32;

    for (const pin of OFFLINE_GPS_PINS) {
      if (y > 1730) break;
      ctx.fillStyle = '#1A1D1B';
      ctx.font = '600 21px system-ui, -apple-system, sans-serif';
      ctx.fillText(pin.name, 92, y, 500);

      ctx.fillStyle = '#1C3B2E';
      ctx.font = '600 21px monospace';
      ctx.fillText(pin.coords, 620, y, 368);

      y += 23;
      ctx.fillStyle = '#4C524E';
      ctx.font = '400 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(pin.note, 92, y, 896);
      y += 34;
    }

    // Footer Strip
    ctx.fillStyle = '#EFEAE0';
    ctx.fillRect(52, 1768, 976, 100);
    ctx.fillStyle = '#1C3B2E';
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText('JAWAI CONNECT  ·  jawaiconnect.vercel.app', 92, 1815);
    ctx.fillStyle = '#4C524E';
    ctx.font = '400 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('Keep cash handy in Bera/Perwa · Download offline Google Maps for Pali district', 92, 1848);

    const link = document.createElement('a');
    link.download = 'jawai-offline-pocket-card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  const handleCopyOfflineText = async () => {
    const lines = [
      'JAWAI OFFLINE POCKET CARD (JAWAI CONNECT)',
      '=========================================',
      'EMERGENCY HELPLINES:',
      ...EMERGENCY_CONTACTS.map((c) => `• ${c.labelEn}: ${c.number}`),
      '',
      'FUEL, ATM & HOSPITALS:',
      ...NEAREST_UTILITY_HUBS.map((h) => `• ${h.townEn} (${h.distanceEn}): ${h.servicesEn}`),
      '',
      'EXACT GPS & RAILWAY STATIONS:',
      ...OFFLINE_GPS_PINS.map((p) => `• ${p.name}: ${p.coords} (${p.note})`),
      '',
      'Full guide: https://jawaiconnect.vercel.app/essentials',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedNote(true);
      setTimeout(() => setCopiedNote(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      aria-labelledby="offline-pocket-card-heading"
      className="rounded-xl border border-[#1C3B2E]/35 bg-[#FDFCF9] p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <WifiOff className="w-4 h-4" aria-hidden="true" />
            <span>
              {isHi
                ? 'बिना नेटवर्क के काम करने वाला कार्ड · फ़ोन गैलरी में सेव करें'
                : 'Works Without 4G/5G Signal · Save Directly to Phone Photos'}
            </span>
          </div>
          <h2
            id="offline-pocket-card-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            {isHi
              ? '1-टैप ऑफ़लाइन जवाई पॉकेट सर्वाइवल कार्ड'
              : '1-Tap Offline Jawai Pocket Survival Card'}
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            {isHi
              ? 'बेरा और पेरवा की ग्रेनाइट पहाड़ियों में मोबाइल नेटवर्क कमज़ोर हो सकता है। इस एक PNG कार्ड में सभी आपातकालीन नंबर, सुमेरपुर/फालना पेट्रोल पंप-अस्पताल, रेलवे स्टेशन कोड (FA / JWB / MOI) और सटीक GPS पिन सेव हो जाते हैं।'
              : 'Mobile signal often drops inside Bera and Perwa granite hills. Download this single 1080×1920 phone card to keep emergency helplines, Sumerpur & Falna fuel/hospital hubs, rail station codes (FA / JWB / MOI), and GPS coordinates right inside your phone Photos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>
              {downloaded
                ? isHi
                  ? 'कार्ड डाउनलोड हो गया'
                  : 'Pocket Card Saved'
                : isHi
                  ? 'ऑफ़लाइन कार्ड PNG डाउनलोड करें'
                  : 'Download Offline PNG Card'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleCopyOfflineText}
            className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            {copiedNote ? <Check className="w-4 h-4 text-[#1C3B2E]" /> : <Copy className="w-4 h-4" />}
            <span>
              {copiedNote
                ? isHi
                  ? 'नोट कॉपी हो गया'
                  : 'Copied to Notes'
                : isHi
                  ? 'नोट्स के लिए टेक्स्ट कॉपी करें'
                  : 'Copy Offline Note'}
            </span>
          </button>
        </div>
      </div>

      {/* Compact GPS & Station Reference Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-[#EFEAE0]">
        {OFFLINE_GPS_PINS.map((pin) => (
          <div key={pin.name} className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/70 px-3.5 py-2.5">
            <p className="text-xs font-semibold text-[#1A1D1B]">{pin.name}</p>
            <p className="text-xs font-mono text-[#1C3B2E] tabular-nums mt-0.5">{pin.coords}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
