import { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Download,
  MapPin,
  SlidersHorizontal,
  Ticket,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { useLanguage } from '../context/LanguageContext';
import { useSeo } from '../hooks/useSeo';
import { TRIP_PASS_FAQS, getRouteSeoData } from '../data/seoRoutes';
import {
  JAWAI_STAY_ZONES,
  TRIP_PASS_HIGHLIGHTS,
  type StayZoneProfile,
} from '../data/tripPassAndZonesData';
import type { SearchArea } from '../types/osm';

interface TripPassPageProps {
  onNavigate: (path: string) => void;
  onOpenMapFocus: (area: SearchArea) => void;
}

type PosterFormat = 'story' | 'card';
type PosterTheme = 'forest' | 'parchment';

function drawPosterCanvas(params: {
  travelerName: string;
  dates: string;
  zoneLabel: string;
  styleLabel: string;
  highlights: string[];
  format: PosterFormat;
  theme: PosterTheme;
}): HTMLCanvasElement {
  const width = 1080;
  const height = params.format === 'story' ? 1920 : 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isDark = params.theme === 'forest';
  const bg = isDark ? '#162F25' : '#F7F4EE';
  const cardBg = isDark ? '#1C3B2E' : '#FDFCF9';
  const border = isDark ? '#325847' : '#D4CBB9';
  const ink = isDark ? '#FDFCF9' : '#1A1D1B';
  const muted = isDark ? '#C5D3CA' : '#4C524E';
  const accent = isDark ? '#D6A461' : '#1C3B2E';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle archival topographic contour lines
  ctx.strokeStyle = isDark ? 'rgba(214, 164, 97, 0.12)' : 'rgba(28, 59, 46, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(
      width * 0.85,
      height * 0.14,
      180 + i * 75,
      110 + i * 48,
      -0.25,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(
      width * 0.15,
      height * 0.88,
      200 + i * 70,
      120 + i * 45,
      0.2,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Outer Ticket Frame
  const pad = 74;
  const cardX = pad;
  const cardY = params.format === 'story' ? 140 : 88;
  const cardW = width - pad * 2;
  const cardH = height - cardY * 2;

  ctx.fillStyle = cardBg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.stroke();

  // Inner editorial hairline frame
  ctx.strokeStyle = isDark ? 'rgba(214, 164, 97, 0.28)' : 'rgba(28, 59, 46, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 24, cardY + 24, cardW - 48, cardH - 48, 22);
  ctx.stroke();

  // Header kicker
  const innerX = cardX + 76;
  let y = cardY + 115;

  ctx.fillStyle = accent;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('JAWAI CONNECT  ·  FIELD SAFARI PASS', innerX, y);

  y += 42;
  ctx.fillStyle = muted;
  ctx.font = '500 23px "IBM Plex Mono", monospace';
  ctx.fillText('25.0938° N  ·  73.1518° E  ·  PALI, RAJASTHAN', innerX, y);

  // Divider
  y += 46;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerX, y);
  ctx.lineTo(cardX + cardW - 76, y);
  ctx.stroke();

  // Main Headline
  y += 94;
  ctx.fillStyle = ink;
  ctx.font = '600 66px Georgia, serif';
  ctx.fillText('Jawai Leopard Hills', innerX, y);

  y += 58;
  ctx.fillStyle = accent;
  ctx.font = 'italic 40px Georgia, serif';
  ctx.fillText(params.zoneLabel, innerX, y);

  // Traveler Details Grid
  y += 96;
  const col2X = innerX + 410;

  ctx.fillStyle = muted;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('EXPLORER', innerX, y);
  ctx.fillText('TRAVEL DATES', col2X, y);

  y += 44;
  ctx.fillStyle = ink;
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((params.travelerName || 'Jawai Traveler').slice(0, 22), innerX, y);
  ctx.fillText((params.dates || 'Upcoming Season').slice(0, 22), col2X, y);

  y += 78;
  ctx.fillStyle = muted;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('EXPEDITION STYLE', innerX, y);
  ctx.fillText('PASS SERIAL', col2X, y);

  y += 44;
  ctx.fillStyle = ink;
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(params.styleLabel.slice(0, 24), innerX, y);
  ctx.font = '500 30px "IBM Plex Mono", monospace';
  ctx.fillText('JC-RJ22-BERA', col2X, y);

  // Perforation Divider with Ticket Notches
  y += params.format === 'story' ? 110 : 72;
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 32, y);
  ctx.lineTo(cardX + cardW - 32, y);
  ctx.stroke();
  ctx.restore();

  // Semi-circle ticket punch notches
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cardX, y, 26, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cardX + cardW, y, 26, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.fill();

  // Selected Highlights Checklist
  y += params.format === 'story' ? 92 : 68;
  ctx.fillStyle = accent;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PLANNED SAFARI HIGHLIGHTS', innerX, y);

  const list = params.highlights.length > 0 ? params.highlights : ['Dawn Leopard Safari', 'Jawai Dam Crocodile Shore'];
  list.slice(0, 4).forEach((item, idx) => {
    y += params.format === 'story' ? 76 : 56;
    ctx.fillStyle = accent;
    ctx.font = '600 28px "IBM Plex Mono", monospace';
    ctx.fillText(`0${idx + 1}.`, innerX, y);

    ctx.fillStyle = ink;
    ctx.font = '500 34px Georgia, serif';
    ctx.fillText(item.slice(0, 34), innerX + 70, y);
  });

  // Footer Attribution Band
  const footerY = cardY + cardH - 84;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(innerX, footerY - 54);
  ctx.lineTo(cardX + cardW - 76, footerY - 54);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Plan your live map, dam gauge & trip free at', innerX, footerY - 12);

  ctx.fillStyle = accent;
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillText('jawaiconnect.vercel.app', innerX, footerY + 28);

  return canvas;
}

export function TripPassPage({ onNavigate, onOpenMapFocus }: TripPassPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';

  useSeo(getRouteSeoData('/trip-pass', window.location.origin, lang));

  // Trip Pass Builder State
  const [travelerName, setTravelerName] = useState('');
  const [travelDates, setTravelDates] = useState('Nov 2026');
  const [zoneId, setZoneId] = useState<StayZoneProfile['id']>('bera');
  const [tripStyle, setTripStyle] = useState('Wildlife Photography');
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([
    'leopard-drive',
    'dam-crocs',
    'devgiri',
  ]);
  const [posterFormat, setPosterFormat] = useState<PosterFormat>('story');
  const [posterTheme, setPosterTheme] = useState<PosterTheme>('forest');
  const [downloaded, setDownloaded] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Stay Zone Comparator State (select 2 to 3 zones)
  const [comparedIds, setComparedIds] = useState<StayZoneProfile['id'][]>([
    'bera',
    'perwa',
    'jawai-bandh',
  ]);

  const activeZone =
    JAWAI_STAY_ZONES.find((z) => z.id === zoneId) ?? JAWAI_STAY_ZONES[0];

  const highlightLabelsEn = useMemo(
    () =>
      TRIP_PASS_HIGHLIGHTS.filter((h) => selectedHighlights.includes(h.id)).map((h) => h.en),
    [selectedHighlights]
  );

  const toggleHighlight = (id: string) => {
    setSelectedHighlights((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const toggleComparedZone = (id: StayZoneProfile['id']) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleDownloadPng = () => {
    const canvas = drawPosterCanvas({
      travelerName: travelerName.trim() || 'Jawai Explorer',
      dates: travelDates.trim() || 'Upcoming Season',
      zoneLabel: `${activeZone.nameEn} · Jawai, Rajasthan`,
      styleLabel: tripStyle,
      highlights: highlightLabelsEn,
      format: posterFormat,
      theme: posterTheme,
    });
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `jawai-connect-safari-pass-${posterFormat}.png`;
    link.href = dataUrl;
    link.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3000);
  };

  const handleCopyCaption = async () => {
    const caption = isHi
      ? `मेरा जवाई लेपर्ड सफारी पास तैयार है! 🐆 ${activeZone.nameHi}, जवाई बांध (राजस्थान) · ${travelDates || 'आगामी ट्रिप'}। लाइव मैप और फ्री ट्रिप प्लानर: https://jawaiconnect.vercel.app #Jawai #JawaiLeopardSafari #RajasthanTravel`
      : `My Jawai Safari Pass is ready! Exploring ${activeZone.nameEn}, Jawai Dam (Rajasthan) · ${travelDates || 'Upcoming Trip'}. Live map, dam gauge & free planner: https://jawaiconnect.vercel.app #Jawai #JawaiLeopardSafari #RajasthanTravel`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      // Clipboard fallback ignored quietly
    }
  };

  const comparedZones = JAWAI_STAY_ZONES.filter((z) => comparedIds.includes(z.id));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-16">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          {
            label: isHi
              ? 'जवाई ट्रिप पास व स्टे ज़ोन तुलना'
              : 'Jawai Safari Trip Pass & Stay Zone Comparator',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Header */}
      <section className="max-w-3xl space-y-4 border-b border-[#DDD6C9] pb-10">
        <p className="text-xs font-medium text-[#1C3B2E]">
          {isHi
            ? 'शेयर करने योग्य पोस्टर मेकर · स्टे ज़ोन मैट्रिक्स'
            : 'Shareable Safari Poster Maker · Stay Zone Comparator'}
        </p>
        <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
          {isHi
            ? 'अपना जवाई सफारी ट्रिप पास बनाएं और ठहरने का बेस्ट ज़ोन चुनें'
            : 'Design Your Jawai Safari Trip Pass & Compare Where to Stay'}
        </h1>
        <p className="text-base text-[#4C524E] leading-relaxed">
          {isHi
            ? 'इंस्टाग्राम स्टोरी, व्हाट्सएप स्टेटस और पिनटेरेस्ट के लिए 1 क्लिक में अपना कस्टम जवाई सफारी पोस्टर डाउनलोड करें — और बेरा, पेरवा, सेना, बिसलपुर व जवाई बांध की सीधी तुलना देखें।'
            : 'Generate a vintage-style downloadable PNG Jawai Safari Pass ready for Instagram Stories, WhatsApp Status, or Pinterest—then compare Bera, Perwa, Sena, Bisalpur, and Jawai Bandh side-by-side.'}
        </p>
      </section>

      {/* SECTION 1: SHAREABLE JAWAI TRIP PASS GENERATOR */}
      <section aria-labelledby="pass-builder-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Controls */}
        <div className="lg:col-span-7 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 space-y-6">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
            <Ticket className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'कस्टम सफारी पास स्टूडियो' : 'Custom Safari Pass Studio'}</span>
          </div>
          <h2
            id="pass-builder-heading"
            className="font-serif text-2xl font-medium text-[#1A1D1B] -mt-3"
          >
            {isHi ? 'अपने ट्रिप की जानकारी भरें' : 'Personalize Your Jawai Pass'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
              <span>{isHi ? 'आपका नाम / ग्रुप नाम' : 'Traveler / Group Name'}</span>
              <input
                type="text"
                maxLength={28}
                value={travelerName}
                onChange={(e) => setTravelerName(e.target.value)}
                placeholder={isHi ? 'उदा: आरव एंड फैमिली' : 'e.g. Aarav & Family'}
                className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
              <span>{isHi ? 'यात्रा की तारीखें' : 'Trip Dates'}</span>
              <input
                type="text"
                maxLength={24}
                value={travelDates}
                onChange={(e) => setTravelDates(e.target.value)}
                placeholder="14–16 Nov 2026"
                className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
              <span>{isHi ? 'पसंदीदा जवाई ज़ोन' : 'Preferred Stay Zone'}</span>
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value as StayZoneProfile['id'])}
                className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
              >
                {JAWAI_STAY_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {isHi ? `${z.nameHi} (${z.nameEn})` : z.nameEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
              <span>{isHi ? 'ट्रिप स्टाइल' : 'Expedition Style'}</span>
              <select
                value={tripStyle}
                onChange={(e) => setTripStyle(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
              >
                <option value="Wildlife Photography">
                  {isHi ? 'वाइल्डलाइफ फ़ोटोग्राफ़ी' : 'Wildlife Photography'}
                </option>
                <option value="Family Safari Escape">
                  {isHi ? 'फैमिली सफारी ट्रिप' : 'Family Safari Escape'}
                </option>
                <option value="Weekend Road-Trip">
                  {isHi ? 'वीकेंड रोड-ट्रिप' : 'Weekend Road-Trip'}
                </option>
                <option value="Solo Heritage Trail">
                  {isHi ? 'सोलो हेरिटेज यात्रा' : 'Solo Heritage Trail'}
                </option>
              </select>
            </label>
          </div>

          {/* Highlight Pickers */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#1A1D1B]">
              {isHi
                ? 'अपने पास के लिए 1 से 4 प्रमुख अनुभव चुनें:'
                : 'Select 1 to 4 highlights for your pass:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TRIP_PASS_HIGHLIGHTS.map((opt) => {
                const active = selectedHighlights.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleHighlight(opt.id)}
                    aria-pressed={active}
                    className={`h-11 px-3.5 rounded-lg border text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E]'
                        : 'border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:border-[#1C3B2E]/50'
                    }`}
                  >
                    <span className="truncate">{isHi ? opt.hi : opt.en}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format & Theme Segmented Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#1A1D1B]">
                {isHi ? 'पोस्टर साइज' : 'Export Aspect Ratio'}
              </p>
              <div className="inline-flex w-full rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] p-1">
                <button
                  type="button"
                  onClick={() => setPosterFormat('story')}
                  className={`flex-1 h-9 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    posterFormat === 'story'
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? 'स्टोरी (9:16)' : 'Story (9:16)'}
                </button>
                <button
                  type="button"
                  onClick={() => setPosterFormat('card')}
                  className={`flex-1 h-9 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    posterFormat === 'card'
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? 'पोस्ट / पिन (4:5)' : 'Pin / Card (4:5)'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#1A1D1B]">
                {isHi ? 'कलर थीम' : 'Card Aesthetic'}
              </p>
              <div className="inline-flex w-full rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] p-1">
                <button
                  type="button"
                  onClick={() => setPosterTheme('forest')}
                  className={`flex-1 h-9 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    posterTheme === 'forest'
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? 'फ़ॉरेस्ट ग्रीन' : 'Forest Archival'}
                </button>
                <button
                  type="button"
                  onClick={() => setPosterTheme('parchment')}
                  className={`flex-1 h-9 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    posterTheme === 'parchment'
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? 'वॉर्म पार्चमेंट' : 'Desert Parchment'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 cursor-pointer"
            >
              {downloaded ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {downloaded
                  ? isHi
                    ? 'PNG डाउनलोड हो गया!'
                    : 'PNG Pass Downloaded!'
                  : isHi
                    ? 'हाई-क्वालिटी PNG डाउनलोड करें'
                    : 'Download High-Res PNG'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedCaption ? (
                <Check className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              )}
              <span>
                {copiedCaption
                  ? isHi
                    ? 'कैप्शन कॉपी हुआ'
                    : 'Caption Copied'
                  : isHi
                    ? 'शेयर कैप्शन कॉपी करें'
                    : 'Copy Share Caption'}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Live Vintage Pass Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 sm:p-7 space-y-5 transition-colors ${
              posterTheme === 'forest'
                ? 'border-[#325847] bg-[#1C3B2E] text-[#FDFCF9]'
                : 'border-[#D4CBB9] bg-[#FDFCF9] text-[#1A1D1B]'
            }`}
          >
            <div className="space-y-1 border-b border-current/15 pb-4">
              <p
                className={`text-[11px] font-semibold tracking-[0.14em] ${
                  posterTheme === 'forest' ? 'text-[#D6A461]' : 'text-[#1C3B2E]'
                }`}
              >
                JAWAI CONNECT · FIELD SAFARI PASS
              </p>
              <p className="font-mono text-[11px] opacity-75 tabular-nums">
                25.0938°N · 73.1518°E · PALI, RAJASTHAN
              </p>
            </div>

            <div>
              <h3 className="font-serif text-2xl font-medium">Jawai Leopard Hills</h3>
              <p
                className={`font-serif italic text-base mt-0.5 ${
                  posterTheme === 'forest' ? 'text-[#D6A461]' : 'text-[#1C3B2E]'
                }`}
              >
                {activeZone.nameEn} · Jawai, Rajasthan
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="opacity-70 text-[10px] tracking-wider">EXPLORER</dt>
                <dd className="font-semibold text-sm mt-0.5 truncate">
                  {travelerName.trim() || 'Jawai Explorer'}
                </dd>
              </div>
              <div>
                <dt className="opacity-70 text-[10px] tracking-wider">TRAVEL DATES</dt>
                <dd className="font-semibold text-sm mt-0.5 truncate">
                  {travelDates.trim() || 'Upcoming Season'}
                </dd>
              </div>
              <div>
                <dt className="opacity-70 text-[10px] tracking-wider">STYLE</dt>
                <dd className="font-medium mt-0.5 truncate">{tripStyle}</dd>
              </div>
              <div>
                <dt className="opacity-70 text-[10px] tracking-wider">FORMAT</dt>
                <dd className="font-mono mt-0.5">
                  {posterFormat === 'story' ? '1080×1920' : '1080×1350'}
                </dd>
              </div>
            </dl>

            <div className="border-t border-dashed border-current/25 pt-4 space-y-2">
              <p
                className={`text-[10px] font-semibold tracking-[0.12em] ${
                  posterTheme === 'forest' ? 'text-[#D6A461]' : 'text-[#1C3B2E]'
                }`}
              >
                PLANNED SAFARI HIGHLIGHTS
              </p>
              <ol className="space-y-1.5 font-serif text-sm">
                {highlightLabelsEn.map((label, idx) => (
                  <li key={label} className="flex items-baseline gap-2">
                    <span className="font-mono text-xs opacity-70 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border-t border-current/15 pt-3 flex items-center justify-between text-[11px]">
              <span className="opacity-75">Free Live Map & Guide</span>
              <span
                className={`font-mono font-semibold ${
                  posterTheme === 'forest' ? 'text-[#D6A461]' : 'text-[#1C3B2E]'
                }`}
              >
                jawaiconnect.vercel.app
              </span>
            </div>
          </div>
        </div>
      </section>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* SECTION 2: STAY ZONE COMPARATOR (BERA vs PERWA vs SENA vs BISALPUR vs JAWAI BANDH) */}
      <section
        aria-labelledby="zone-comparator-heading"
        className="border-t border-[#DDD6C9] pt-12 space-y-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>
                {isHi ? 'कहाँ रुकें? सीधी तुलना' : 'Where Should You Stay in Jawai?'}
              </span>
            </div>
            <h2
              id="zone-comparator-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              {isHi
                ? 'बेरा vs पेरवा vs सेना vs बिसलपुर vs जवाई बांध — स्टे ज़ोन तुलना'
                : 'Bera vs Perwa vs Sena vs Bisalpur vs Jawai Bandh Comparator'}
            </h2>
            <p className="text-sm text-[#4C524E]">
              {isHi
                ? 'नीचे से कोई भी 2 या 3 क्षेत्र चुनें और लेपर्ड पहाड़ियों, जवाई बांध दृश्य, रेलवे स्टेशन व सड़क पहुंच की तुलना करें।'
                : 'Select any 2 or 3 Jawai areas below to compare leopard hill proximity, dam shoreline access, railway stations, and road quality side-by-side.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {JAWAI_STAY_ZONES.map((zone) => {
              const selected = comparedIds.includes(zone.id);
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => toggleComparedZone(zone.id)}
                  aria-pressed={selected}
                  className={`h-10 px-3.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? zone.nameHi : zone.nameEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#DDD6C9] bg-[#EFEAE0]/70">
                  <th className="py-4 px-5 text-xs font-semibold text-[#4C524E] w-48">
                    {isHi ? 'तुलना मानदंड' : 'Comparison Factor'}
                  </th>
                  {comparedZones.map((z) => (
                    <th key={z.id} className="py-4 px-5 align-top">
                      <div className="font-serif text-lg font-medium text-[#1A1D1B]">
                        {isHi ? z.nameHi : z.nameEn}
                      </div>
                      <p className="text-xs font-normal text-[#4C524E] mt-0.5">
                        {isHi ? z.taglineHi : z.taglineEn}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] text-sm">
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'जवाई बांध से दूरी' : 'Distance to Jawai Dam'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 font-mono text-xs text-[#1C3B2E] tabular-nums">
                      ~{z.damDistanceKm} km
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'लेपर्ड पहाड़ियों से निकटता' : 'Leopard Hill Proximity'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? z.leopardProximityHi : z.leopardProximityEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'जलाशय / बांध दृश्य' : 'Dam & Birding Access'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? z.damViewHi : z.damViewEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'नज़दीकी रेलवे स्टेशन' : 'Nearest Railway Station'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? z.nearestStationHi : z.nearestStationEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'सड़क स्थिति' : 'Road Access'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? z.roadAccessHi : z.roadAccessEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'माहौल व भीड़' : 'Vibe & Atmosphere'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? z.crowdVibeHi : z.crowdVibeEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'किसके लिए सर्वश्रेष्ठ' : 'Best Suited For'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5 text-xs sm:text-sm font-medium text-[#1A1D1B] leading-relaxed">
                      {isHi ? z.bestForHi : z.bestForEn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-5 text-xs font-semibold text-[#1A1D1B]">
                    {isHi ? 'लाइव मैप खोज' : 'Inspect Listings'}
                  </td>
                  {comparedZones.map((z) => (
                    <td key={z.id} className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenMapFocus({
                            label: `${z.nameEn}, Pali, Rajasthan`,
                            lat: z.lat,
                            lng: z.lng,
                            zoom: 13,
                            radiusMeters: 25000,
                          })
                        }
                        className="h-9 px-3.5 rounded-lg border border-[#1C3B2E]/35 bg-[#F7F4EE] text-[#1C3B2E] text-xs font-medium hover:bg-[#1C3B2E] hover:text-[#FDFCF9] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'मैप पर देखें' : 'Open on Live Map'}</span>
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Helpful Cross Links */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/dam-status')}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>
              {isHi
                ? 'जवाई बांध जलस्तर व आज का सफारी समय देखें'
                : 'Check Jawai Dam Water Level & Safari Clock'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/rabari-heritage')}
            className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] cursor-pointer"
          >
            {isHi ? 'रबारी विरासत व मारवाड़ी शब्दकोश' : 'Rabari Heritage & Marwari Phrasebook'}
          </button>
        </div>
        {/* Visible Bilingual FAQs matching FAQPage JSON-LD */}
        <div className="pt-8 border-t border-[#DDD6C9] space-y-4">
          <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
            {isHi ? 'जवाई में ठहरने से जुड़े प्रमुख सवाल' : 'Where to Stay in Jawai – Common Questions'}
          </h3>
          <div className="divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9]">
            {TRIP_PASS_FAQS.map((faq) => (
              <details key={faq.questionEn} className="group p-5">
                <summary className="list-none flex items-center justify-between gap-4 cursor-pointer text-sm font-medium text-[#1A1D1B]">
                  <span>{isHi ? faq.questionHi : faq.questionEn}</span>
                  <span className="font-mono text-xs text-[#1C3B2E] shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-[#4C524E] leading-relaxed">
                  {isHi ? faq.answerHi : faq.answerEn}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
