import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Droplets,
  Loader2,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';
import { DAM_STATUS_FAQS, getRouteSeoData } from '../data/seoRoutes';
import {
  JAWAI_DAM_SPECS,
  JAWAI_GATE_HISTORY,
  estimateJawaiSunMinutesIst,
  estimateMcftFromFeet,
  formatMinutesAsClock,
  getMoonPhaseForDate,
  parseIsoTimeToMinutes,
  type DamStatusRecord,
  type InflowStatus,
} from '../data/damStatusData';
import {
  DEFAULT_DAM_BASELINE,
  saveDamStatusAdmin,
  subscribeDamStatus,
} from '../services/damStatusService';

interface DamStatusPageProps {
  onNavigate: (path: string) => void;
}

interface LiveSkyConditions {
  tempC: number | null;
  cloudPct: number | null;
  windKmh: number | null;
  sunriseMinutesIst: number;
  sunsetMinutesIst: number;
  isLiveApi: boolean;
}

export function DamStatusPage({ onNavigate }: DamStatusPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const { user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOutUser } = useAuth();

  useSeo(getRouteSeoData('/dam-status', window.location.origin, lang));

  const [damStatus, setDamStatus] = useState<DamStatusRecord>(DEFAULT_DAM_BASELINE);
  const [now, setNow] = useState<Date>(() => new Date());

  // Admin editor state
  const [adminOpen, setAdminOpen] = useState(false);
  const [editFeet, setEditFeet] = useState(String(DEFAULT_DAM_BASELINE.currentFeet));
  const [editGates, setEditGates] = useState(String(DEFAULT_DAM_BASELINE.gatesOpen));
  const [editInflow, setEditInflow] = useState<InflowStatus>(DEFAULT_DAM_BASELINE.inflowStatus);
  const [editSource, setEditSource] = useState('Irrigation Dept Pali / Local Update');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fallbackSun = useMemo(() => estimateJawaiSunMinutesIst(now), [now]);
  const [sky, setSky] = useState<LiveSkyConditions>(() => ({
    tempC: null,
    cloudPct: null,
    windKmh: null,
    sunriseMinutesIst: fallbackSun.sunriseMinutesIst,
    sunsetMinutesIst: fallbackSun.sunsetMinutesIst,
    isLiveApi: false,
  }));

  // Live IST clock tick (every 30s — light on battery)
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Subscribe to Firestore /dam_status/latest
  useEffect(() => {
    const unsub = subscribeDamStatus(
      (record) => {
        setDamStatus(record);
        setEditFeet(String(record.currentFeet));
        setEditGates(String(record.gatesOpen));
        setEditInflow(record.inflowStatus);
        if (record.isLiveAdminRecord) {
          setEditSource(record.sourceLabel);
          setEditNote(record.rainfallNote);
        }
      },
      () => {
        // Keep baseline silently if offline
      }
    );
    return () => unsub();
  }, []);

  // Fetch exact sunrise/sunset & sky conditions from Open-Meteo (free, no key)
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${JAWAI_DAM_SPECS.lat}&longitude=${JAWAI_DAM_SPECS.lng}&current=temperature_2m,cloud_cover,wind_speed_10m&daily=sunrise,sunset&timezone=Asia%2FKolkata&forecast_days=1`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        const srIso = data?.daily?.sunrise?.[0];
        const ssIso = data?.daily?.sunset?.[0];
        const srMins = typeof srIso === 'string' ? parseIsoTimeToMinutes(srIso) : null;
        const ssMins = typeof ssIso === 'string' ? parseIsoTimeToMinutes(ssIso) : null;
        setSky({
          tempC:
            typeof data?.current?.temperature_2m === 'number'
              ? Math.round(data.current.temperature_2m)
              : null,
          cloudPct:
            typeof data?.current?.cloud_cover === 'number'
              ? Math.round(data.current.cloud_cover)
              : null,
          windKmh:
            typeof data?.current?.wind_speed_10m === 'number'
              ? Math.round(data.current.wind_speed_10m)
              : null,
          sunriseMinutesIst: srMins ?? fallbackSun.sunriseMinutesIst,
          sunsetMinutesIst: ssMins ?? fallbackSun.sunsetMinutesIst,
          isLiveApi: true,
        });
      })
      .catch(() => {
        // Offline PWA fallback stays active cleanly
      });
    return () => controller.abort();
  }, [fallbackSun.sunriseMinutesIst, fallbackSun.sunsetMinutesIst]);

  const moon = useMemo(() => getMoonPhaseForDate(now), [now]);

  const istClockLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      }).format(now);
    } catch {
      return '';
    }
  }, [now]);

  const fillPercent = Math.max(
    0,
    Math.min(100, Math.round((damStatus.currentFeet / JAWAI_DAM_SPECS.maxGaugeFeet) * 1000) / 10)
  );
  const estimatedMcft = estimateMcftFromFeet(damStatus.currentFeet);

  const inflowLabel = (status: InflowStatus) => {
    if (status === 'gates-open') return isHi ? 'फाटक खुले हैं (ओवरफ़्लो)' : 'Spillway Gates Open';
    if (status === 'rising') return isHi ? 'जलस्तर बढ़ रहा है (आवक जारी)' : 'Rising Inflow';
    if (status === 'dry-season') return isHi ? 'ग्रीष्मकालीन स्थिर स्तर' : 'Dry Season Drawdown';
    return isHi ? 'स्थिर जलस्तर' : 'Steady Reservoir Level';
  };

  // Compute safari & photography clarity verdict from real Open-Meteo data
  const safariVerdict = useMemo(() => {
    if (sky.tempC === null || sky.cloudPct === null) {
      return {
        labelEn: 'Good Visibility Window',
        labelHi: 'सामान्य सफारी दृश्यता',
        detailEn:
          'Plan your drive around sunrise and late afternoon when granite hills stay cool and leopards move onto exposed boulders.',
        detailHi:
          'सूर्योदय और शाम को सफारी प्लान करें जब ग्रेनाइट चट्टानें ठंडी होती हैं और लेपर्ड बाहर दिखाई देते हैं।',
      };
    }
    const isMild = sky.tempC >= 12 && sky.tempC <= 33;
    const isClear = sky.cloudPct <= 45;
    if (isMild && isClear) {
      return {
        labelEn: 'Prime Safari & Golden Hour Light',
        labelHi: 'सर्वोत्तम सफारी व गोल्डन आवर लाइट',
        detailEn: `Comfortable ${sky.tempC}°C temperature with ${sky.cloudPct}% cloud cover — crisp golden directional light across Bera granite outcrops.`,
        detailHi: `${sky.tempC}°C अनुकूल तापमान और ${sky.cloudPct}% बादल — बेरा की ग्रेनाइट पहाड़ियों पर स्पष्ट सुनहरी रोशनी और बेहतर दृश्यता।`,
      };
    }
    if (sky.tempC > 34) {
      return {
        labelEn: 'Early Dawn & Late Dusk Recommended',
        labelHi: 'केवल सुबह व देर शाम सफारी श्रेष्ठ',
        detailEn: `Warm daytime heat (${sky.tempC}°C). Leopards rest inside cool granite caves by 8:30 AM and re-emerge closer to sunset.`,
        detailHi: `दिन में गर्मी (${sky.tempC}°C) है। लेपर्ड सुबह 8:30 के बाद ठंडी गुफाओं में आराम करते हैं और सूर्यास्त के पास बाहर आते हैं।`,
      };
    }
    return {
      labelEn: 'Dramatic Skies · Soft Diffused Light',
      labelHi: 'बादलों भरा मौसम · सॉफ्ट लाइट',
      detailEn: `${sky.tempC}°C with ${sky.cloudPct}% cloud cover — soft shadowless light ideal for wildlife portraits and dam landscapes.`,
      detailHi: `${sky.tempC}°C तापमान व ${sky.cloudPct}% बादल — वाइल्डलाइफ पोर्ट्रेट और जवाई बांध के नज़ारों के लिए कोमल रोशनी।`,
    };
  }, [sky.cloudPct, sky.tempC]);

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);
    setSaving(true);
    try {
      await saveDamStatusAdmin({
        currentFeet: Number(editFeet),
        gatesOpen: Number(editGates),
        inflowStatus: editInflow,
        sourceLabel: editSource,
        rainfallNote: editNote,
      });
      setSaveMessage(
        isHi
          ? 'जवाई बांध का नया जलस्तर सफलतापूर्वक लाइव अपडेट हो गया है।'
          : 'Live Jawai Dam gauge status updated successfully.'
      );
      setAdminOpen(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save update.');
    } finally {
      setSaving(false);
    }
  };

  const formattedUpdatedAt = useMemo(() => {
    if (!damStatus.isLiveAdminRecord || !damStatus.updatedAtMs) {
      return isHi ? 'संदर्भ डेटा (एडमिन अपडेट प्रतीक्षित)' : 'Seasonal reference baseline';
    }
    try {
      return new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(damStatus.updatedAtMs));
    } catch {
      return '';
    }
  }, [damStatus.isLiveAdminRecord, damStatus.updatedAtMs, isHi]);

  const waterHeightSvg = Math.round((fillPercent / 100) * 150);
  const waterYSvg = 175 - waterHeightSvg;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          {
            label: isHi
              ? 'जवाई बांध जलस्तर व लाइव सफारी समय'
              : 'Jawai Dam Water Level & Safari Clock',
          },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#DDD6C9] pb-10">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi
              ? 'पाली ज़िला · 25.0938°N, 73.1518°E · पश्चिमी राजस्थान का सबसे बड़ा बांध'
              : 'Pali District · 25.0938°N, 73.1518°E · Largest Dam in Western Rajasthan'}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई बांध का जलस्तर, फाटक इतिहास और आज का सफारी-गोल्डन आवर समय'
              : 'Jawai Dam Water Level Gauge, Gate History & Today’s Safari Clock'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            {isHi
              ? 'जवाई बांध की 61.25 फीट पूर्ण भराव क्षमता, 13 फाटकों की स्थिति, 1957 से फाटक खुलने का ऐतिहासिक रिकॉर्ड, और जवाई के सटीक जीपीएस के अनुसार आज का सूर्योदय, गोल्डन आवर व चंद्रमा चरण देखें।'
              : 'Track Jawai Dam’s 61.25 ft reservoir gauge, 13 spillway gates, historical overflow years since 1957, plus today’s exact morning/evening safari windows, golden hour light, and moon phase.'}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-2">
          <p className="text-xs text-[#4C524E]">
            {isHi ? 'जवाई बांध स्थानीय समय (IST)' : 'Local Time at Jawai Dam (IST)'}
          </p>
          <p className="font-mono text-2xl font-medium text-[#1C3B2E] tabular-nums">
            {istClockLabel || '—'}
          </p>
          <p className="text-xs text-[#4C524E]">{formattedUpdatedAt}</p>
        </div>
      </section>

      {/* SECTION 1: JAWAI DAM VISUAL GAUGE & SPILLWAY MONITOR */}
      <section aria-labelledby="dam-gauge-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1C3B2E]">
              {isHi ? 'जवाई बांध जलस्तर मॉनिटर' : 'Reservoir Gauge Monitor'}
            </p>
            <h2
              id="dam-gauge-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              {isHi ? 'वर्तमान गेज और 13 फाटकों की स्थिति' : 'Current Gauge & 13 Spillway Gates'}
            </h2>
          </div>

          {!authReady ? (
            <span className="text-xs text-[#4C524E] inline-flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{isHi ? 'जाँच हो रही है…' : 'Checking…'}</span>
            </span>
          ) : isAdmin ? (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  setSaveMessage(null);
                  setSaveError(null);
                  setAdminOpen((prev) => !prev);
                }}
                className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {adminOpen
                    ? isHi
                      ? 'एडमिन पैनल बंद करें'
                      : 'Close Admin Update'
                    : isHi
                      ? 'एडमिन: जलस्तर अपडेट करें'
                      : 'Admin: Update Dam Gauge'}
                </span>
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                className="h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] text-xs font-medium hover:border-[#1C3B2E] hover:text-[#1A1D1B] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHi ? 'लॉग-आउट' : 'Sign Out'}</span>
              </button>
            </div>
          ) : user ? (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="text-xs text-[#4C524E]">
                {isHi
                  ? `${user.displayName || 'यूज़र'} (सामान्य खाता)`
                  : `${user.displayName || 'User'} (Non-admin)`}
              </span>
              <button
                type="button"
                disabled={authBusy}
                onClick={async () => {
                  await signOutUser();
                  await signInWithGoogle();
                }}
                className="h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E] text-xs font-medium hover:border-[#1C3B2E] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHi ? 'एडमिन खाता बदलें' : 'Switch to Admin Account'}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] text-xs font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] disabled:opacity-60 inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              {authBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isHi ? 'एडमिन लॉगिन' : 'Admin Sign-In'}</span>
            </button>
          )}
        </div>

        {authError && (
          <div
            role="alert"
            className="rounded-xl border border-[#8C3B2B]/30 bg-[#FDF3F0] px-4 py-3 text-xs text-[#7A3E2D] leading-relaxed"
          >
            {authError}
          </div>
        )}

        {saveMessage && (
          <div className="rounded-xl border border-[#1C3B2E]/30 bg-[#E8EFEA] px-4 py-3 text-sm text-[#1C3B2E] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        {/* Admin 1-Click Update Form */}
        {isAdmin && adminOpen && (
          <form
            onSubmit={handleSaveAdmin}
            className="rounded-xl border border-[#1C3B2E]/35 bg-[#FDFCF9] p-6 space-y-5"
          >
            <div className="space-y-1">
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi ? 'लाइव जवाई बांध गेज अपडेट करें' : 'Publish Live Jawai Dam Reading'}
              </h3>
              <p className="text-xs text-[#4C524E]">
                {isHi
                  ? 'यह अपडेट तुरंत सभी वेबसाइट व PWA विज़िटर्स को लाइव दिखाई देगा।'
                  : 'Changes sync immediately via Firestore for all Website & PWA visitors.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
                <span>{isHi ? 'वर्तमान जलस्तर (फीट, 0–61.25)' : 'Current Level (ft, 0–61.25)'}</span>
                <input
                  type="number"
                  step="0.05"
                  min={0}
                  max={62}
                  required
                  value={editFeet}
                  onChange={(e) => setEditFeet(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] font-mono text-sm tabular-nums focus:outline-none focus:border-[#1C3B2E]"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
                <span>{isHi ? 'खुले फाटक (0–13)' : 'Open Gates (0–13)'}</span>
                <input
                  type="number"
                  step={1}
                  min={0}
                  max={13}
                  required
                  value={editGates}
                  onChange={(e) => setEditGates(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] font-mono text-sm tabular-nums focus:outline-none focus:border-[#1C3B2E]"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
                <span>{isHi ? 'आवक स्थिति' : 'Inflow Status'}</span>
                <select
                  value={editInflow}
                  onChange={(e) => setEditInflow(e.target.value as InflowStatus)}
                  className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
                >
                  <option value="steady">{isHi ? 'स्थिर जलस्तर' : 'Steady Level'}</option>
                  <option value="rising">{isHi ? 'आवक जारी (बढ़ रहा है)' : 'Rising Inflow'}</option>
                  <option value="gates-open">{isHi ? 'फाटक खुले हैं' : 'Spillway Gates Open'}</option>
                  <option value="dry-season">{isHi ? 'ग्रीष्मकालीन स्तर' : 'Dry Season'}</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
                <span>{isHi ? 'स्रोत लेबल' : 'Source Label'}</span>
                <input
                  type="text"
                  maxLength={80}
                  required
                  value={editSource}
                  onChange={(e) => setEditSource(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-medium text-[#1A1D1B]">
              <span>{isHi ? 'संक्षिप्त बुलेटिन नोट (अधिकतम 280 अक्षर)' : 'Short Bulletin Note (max 280 chars)'}</span>
              <textarea
                rows={2}
                maxLength={280}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder={
                  isHi
                    ? 'उदाहरण: सेई बांध से पानी की आवक जारी है, शाम तक जलस्तर 58 फीट पहुंचने की संभावना।'
                    : 'Example: Steady inflow from Sai Dam feeder tunnel after Aravalli rain.'
                }
                className="w-full p-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm focus:outline-none focus:border-[#1C3B2E]"
              />
            </label>

            {saveError && <p className="text-xs text-[#8C3B2B]">{saveError}</p>}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="h-11 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 cursor-pointer"
              >
                {saving
                  ? isHi
                    ? 'सेव हो रहा है…'
                    : 'Publishing…'
                  : isHi
                    ? 'लाइव अपडेट प्रकाशित करें'
                    : 'Publish Live Update'}
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                className="h-11 px-4 rounded-lg border border-[#DDD6C9] text-sm text-[#4C524E] hover:text-[#1A1D1B] cursor-pointer"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          </form>
        )}

        {/* Main Gauge Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Visual SVG Reservoir Gauge */}
          <div className="lg:col-span-5 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#4C524E]">
                  {damStatus.isLiveAdminRecord
                    ? isHi
                      ? 'एडमिन सत्यापित रीडिंग'
                      : 'Admin-Verified Reading'
                    : isHi
                      ? 'मौसमी संदर्भ स्तर'
                      : 'Seasonal Reference Level'}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1D1B] tabular-nums">
                    {damStatus.currentFeet.toFixed(2)}
                  </span>
                  <span className="text-sm font-mono text-[#4C524E]">
                    / {JAWAI_DAM_SPECS.maxGaugeFeet} ft
                  </span>
                </div>
              </div>
              <Droplets className="w-6 h-6 text-[#1C3B2E] shrink-0" aria-hidden="true" />
            </div>

            {/* Archival Cross-Section Reservoir SVG */}
            <div className="rounded-lg border border-[#E3DDD1] bg-[#F7F4EE] p-4">
              <svg
                viewBox="0 0 360 190"
                className="w-full h-auto"
                role="img"
                aria-label={`Jawai Dam gauge at ${damStatus.currentFeet.toFixed(2)} feet out of 61.25 feet`}
              >
                {/* Sky / basin background */}
                <rect x="0" y="0" width="360" height="190" fill="#F7F4EE" />
                {/* Gauge tick marks */}
                {[
                  { ft: '61.25 ft (Full)', y: 25 },
                  { ft: '45 ft', y: 65 },
                  { ft: '30 ft', y: 102 },
                  { ft: '15 ft', y: 138 },
                ].map((mark) => (
                  <g key={mark.ft}>
                    <line
                      x1="8"
                      y1={mark.y}
                      x2="265"
                      y2={mark.y}
                      stroke="#DDD6C9"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text x="10" y={mark.y - 4} fill="#6B706B" fontSize="10" fontFamily="monospace">
                      {mark.ft}
                    </text>
                  </g>
                ))}
                {/* Reservoir Water Body */}
                <rect
                  x="8"
                  y={waterYSvg}
                  width="257"
                  height={waterHeightSvg}
                  fill="#1C3B2E"
                  fillOpacity="0.82"
                  rx="2"
                />
                {/* Water surface crest line */}
                <line
                  x1="8"
                  y1={waterYSvg}
                  x2="265"
                  y2={waterYSvg}
                  stroke="#D6A461"
                  strokeWidth="2.5"
                />
                {/* Granite Masonry Dam Wall */}
                <polygon points="265,18 298,18 332,175 265,175" fill="#CFC7B8" stroke="#8C8578" strokeWidth="1.5" />
                {/* Spillway overflow flow if gates open */}
                {damStatus.gatesOpen > 0 && (
                  <path
                    d="M 296 28 Q 325 40 348 175 L 332 175 Q 312 60 292 42 Z"
                    fill="#2D6A4F"
                    fillOpacity="0.7"
                  />
                )}
                {/* Basin floor */}
                <line x1="8" y1="175" x2="352" y2="175" stroke="#8C8578" strokeWidth="2" />
              </svg>
            </div>

            <div className="space-y-1.5 text-xs text-[#4C524E]">
              <p className="font-medium text-[#1A1D1B]">{inflowLabel(damStatus.inflowStatus)}</p>
              <p className="leading-relaxed">{damStatus.rainfallNote}</p>
              <p className="text-[11px] text-[#6B706B]">
                {isHi ? 'स्रोत: ' : 'Source: '}
                {damStatus.sourceLabel}
              </p>
            </div>
          </div>

          {/* Right: 4 Key Hydrological Metrics + 13 Gates Strip */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                {
                  labelEn: 'Reservoir Fill',
                  labelHi: 'भराव प्रतिशत',
                  val: `${fillPercent}%`,
                },
                {
                  labelEn: 'Est. Storage',
                  labelHi: 'अनुमानित जल भंडारण',
                  val: `${estimatedMcft.toLocaleString('en-US')} MCFT`,
                },
                {
                  labelEn: 'Gates Open',
                  labelHi: 'खुले फाटक',
                  val: `${damStatus.gatesOpen} / ${JAWAI_DAM_SPECS.totalGates}`,
                },
                {
                  labelEn: 'Full Capacity',
                  labelHi: 'पूर्ण क्षमता',
                  val: '7,327.5 MCFT',
                },
              ].map((stat) => (
                <div
                  key={stat.labelEn}
                  className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-1.5"
                >
                  <dt className="text-xs text-[#4C524E]">
                    {isHi ? stat.labelHi : stat.labelEn}
                  </dt>
                  <dd className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] tabular-nums">
                    {stat.val}
                  </dd>
                </div>
              ))}
            </dl>

            {/* 13 Spillway Gates Visual Board */}
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                  {isHi ? 'जवाई बांध के 13 स्पिलवे फाटक' : '13 Spillway Gate Status Board'}
                </h3>
                <span className="text-xs text-[#4C524E] tabular-nums">
                  {damStatus.gatesOpen === 0
                    ? isHi
                      ? 'सभी 13 फाटक बंद'
                      : 'All 13 gates closed'
                    : isHi
                      ? `${damStatus.gatesOpen} फाटक खुले`
                      : `${damStatus.gatesOpen} gates releasing`}
                </span>
              </div>

              <div className="grid grid-cols-7 sm:grid-cols-13 gap-2">
                {Array.from({ length: JAWAI_DAM_SPECS.totalGates }, (_, idx) => {
                  const gateNum = idx + 1;
                  const isOpen = gateNum <= damStatus.gatesOpen;
                  return (
                    <div
                      key={gateNum}
                      className={`rounded-lg border px-1 py-2.5 text-center transition-colors ${
                        isOpen
                          ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                          : 'border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E]'
                      }`}
                    >
                      <div className="font-mono text-xs font-semibold tabular-nums">
                        {String(gateNum).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] mt-0.5">
                        {isOpen ? (isHi ? 'खुला' : 'Open') : isHi ? 'बंद' : 'Shut'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-[#4C524E] leading-relaxed">
                {isHi
                  ? '1946 में जोधपुर के महाराजा उम्मेद सिंह द्वारा शुरू किया गया और 1957 में पूरा हुआ जवाई बांध पाली व जोधपुर के लाखों लोगों की पेयजल जीवनरेखा है। इसमें सेई बांध सुरंग के ज़रिये भी पानी आता है।'
                  : 'Initiated by Maharaja Umaid Singh of Jodhpur in 1946 and completed in 1957, Jawai Dam is the primary drinking water lifeline for Pali and Jodhpur, supplemented by the Sai Dam feeder tunnel.'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Facts & Distance Summary Table (matches Google Featured Snippet schema) */}
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DDD6C9] bg-[#EFEAE0]/50 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                {isHi
                  ? 'जवाई बांध: प्रमुख जानकारी, एंट्री फीस और शहरों से दूरी'
                  : 'Jawai Dam Quick Facts, Free Entry & City Distances'}
              </h3>
              <p className="text-xs text-[#4C524E]">
                {isHi
                  ? 'पाली ज़िला, राजस्थान · जवाई नदी (लूनी की सहायक नदी)'
                  : 'Pali District, Rajasthan · Built across the Jawai River (Luni tributary)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/guide/jawai-dam-travel-guide')}
              className="text-xs font-medium text-[#1C3B2E] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{isHi ? 'पूरा जवाई बांध गाइड पढ़ें' : 'Full Jawai Dam Travel Guide'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <tbody className="divide-y divide-[#EFEAE0]">
                {[
                  {
                    kEn: 'River & Completion Year',
                    kHi: 'नदी व निर्माण वर्ष',
                    vEn: 'Jawai River · Built 1946–1957 (Maharaja Umaid Singh)',
                    vHi: 'जवाई नदी · निर्माण 1946–1957 (महाराजा उम्मेद सिंह)',
                  },
                  {
                    kEn: 'Full Gauge & Storage',
                    kHi: 'पूर्ण जलस्तर व क्षमता',
                    vEn: '61.25 ft · 7,327.5 MCFT · 13 Spillway Gates',
                    vHi: '61.25 फीट · 7,327.5 MCFT · 13 स्पिलवे फाटक',
                  },
                  {
                    kEn: 'Entry Fee & Best Timings',
                    kHi: 'एंट्री फीस व श्रेष्ठ समय',
                    vEn: 'Free public entry ($0 / ₹0) · 6:00–9:00 AM & 4:00–6:30 PM',
                    vHi: 'निःशुल्क ($0 / ₹0) · सुबह 6:00–9:00 व शाम 4:00–6:30 बजे',
                  },
                  {
                    kEn: 'Nearest Town & Station',
                    kHi: 'नज़दीकी कस्बा व स्टेशन',
                    vEn: 'Sumerpur 10 km · Jawai Bandh (JWB) 5 km · Falna (FA) 25 km',
                    vHi: 'सुमेरपुर 10 किमी · जवाई बांध स्टेशन 5 किमी · फालना 25 किमी',
                  },
                  {
                    kEn: 'Nearest Airports & Cities',
                    kHi: 'नज़दीकी एयरपोर्ट व प्रमुख शहर',
                    vEn: 'Udaipur Airport (UDR) 145 km (3 hrs) · Jodhpur Airport (JDH) 165 km (3 hrs) · Jaipur 365 km',
                    vHi: 'उदयपुर (UDR) 145 किमी · जोधपुर (JDH) 165 किमी · जयपुर 365 किमी',
                  },
                ].map((item) => (
                  <tr key={item.kEn} className="hover:bg-[#F7F4EE]/60 transition-colors">
                    <th className="py-3 px-5 font-medium text-[#1A1D1B] whitespace-nowrap w-48 sm:w-56">
                      {isHi ? item.kHi : item.kEn}
                    </th>
                    <td className="py-3 px-5 text-[#4C524E]">
                      {isHi ? item.vHi : item.vEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 2: TODAY'S LIVE SAFARI & GOLDEN HOUR CLOCK + MOON PHASE */}
      <section
        aria-labelledby="safari-clock-heading"
        className="border-t border-[#DDD6C9] pt-12 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1C3B2E]">
              {isHi
                ? 'आज का लाइव सफारी शेड्यूल · गोल्डन आवर · चंद्रमा चरण'
                : 'Today’s Live Safari Schedule · Golden Hour · Moon Phase'}
            </p>
            <h2
              id="safari-clock-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              {isHi
                ? 'जवाई सफारी और वाइल्डलाइफ फ़ोटोग्राफ़ी लाइट क्लॉक'
                : 'Live Safari Windows, Golden Hour & Night Sky Clock'}
            </h2>
          </div>
          <div className="text-xs text-[#4C524E] flex items-center gap-3">
            {sky.tempC !== null && (
              <span className="font-mono tabular-nums">{sky.tempC}°C</span>
            )}
            {sky.windKmh !== null && (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Wind className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                {sky.windKmh} km/h
              </span>
            )}
            <span>{sky.isLiveApi ? (isHi ? 'लाइव स्काई डेटा' : 'Live Sky Data') : 'IST Estimate'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Morning Safari */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1C3B2E]">
                {isHi ? 'सुबह की सफारी' : 'Morning Safari Drive'}
              </span>
              <Sunrise className="w-4 h-4 text-[#B87D32]" aria-hidden="true" />
            </div>
            <p className="font-serif text-xl font-medium text-[#1A1D1B] tabular-nums">
              {formatMinutesAsClock(sky.sunriseMinutesIst - 30)} –{' '}
              {formatMinutesAsClock(sky.sunriseMinutesIst + 165)}
            </p>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              {isHi
                ? `सूर्योदय: ${formatMinutesAsClock(sky.sunriseMinutesIst)} · गोल्डन आवर: ${formatMinutesAsClock(sky.sunriseMinutesIst)} से ${formatMinutesAsClock(sky.sunriseMinutesIst + 65)} तक।`
                : `Sunrise at ${formatMinutesAsClock(sky.sunriseMinutesIst)}. Golden hour light runs ${formatMinutesAsClock(sky.sunriseMinutesIst)}–${formatMinutesAsClock(sky.sunriseMinutesIst + 65)}.`}
            </p>
          </div>

          {/* Evening Safari */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1C3B2E]">
                {isHi ? 'शाम की सफारी' : 'Evening Safari Drive'}
              </span>
              <Sunset className="w-4 h-4 text-[#B87D32]" aria-hidden="true" />
            </div>
            <p className="font-serif text-xl font-medium text-[#1A1D1B] tabular-nums">
              {formatMinutesAsClock(sky.sunsetMinutesIst - 150)} –{' '}
              {formatMinutesAsClock(sky.sunsetMinutesIst + 30)}
            </p>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              {isHi
                ? `सूर्यास्त: ${formatMinutesAsClock(sky.sunsetMinutesIst)} · शाम का गोल्डन आवर: ${formatMinutesAsClock(sky.sunsetMinutesIst - 65)} से सूर्यास्त तक।`
                : `Sunset at ${formatMinutesAsClock(sky.sunsetMinutesIst)}. Warm rim-light golden hour peaks ${formatMinutesAsClock(sky.sunsetMinutesIst - 65)} to sunset.`}
            </p>
          </div>

          {/* Moon Phase & Stargazing */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1C3B2E]">
                {isHi ? 'चंद्रमा चरण व स्टारगेज़िंग' : 'Moon Phase & Stargazing'}
              </span>
              <Moon className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
            </div>
            <p className="font-serif text-xl font-medium text-[#1A1D1B]">
              {isHi ? moon.phaseNameHi : moon.phaseNameEn}
            </p>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              <span className="font-mono tabular-nums text-[#1A1D1B]">
                {moon.illuminationPct}% {isHi ? 'रोशनी' : 'lit'}
              </span>{' '}
              · {isHi ? moon.stargazingHi : moon.stargazingEn}
            </p>
          </div>

          {/* Today's Visibility Conditions */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1C3B2E]">
                {isHi ? 'आज की दृश्यता स्थिति' : 'Today’s Field Light'}
              </span>
              <Sun className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
            </div>
            <p className="font-serif text-xl font-medium text-[#1A1D1B]">
              {isHi ? safariVerdict.labelHi : safariVerdict.labelEn}
            </p>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              {isHi ? safariVerdict.detailHi : safariVerdict.detailEn}
            </p>
          </div>
        </div>
      </section>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* SECTION 3: HISTORICAL GATE-OPENING ARCHIVE */}
      <section
        aria-labelledby="gate-history-heading"
        className="border-t border-[#DDD6C9] pt-12 space-y-6"
      >
        <div className="max-w-2xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'ऐतिहासिक अभिलेख (1957–वर्तमान)' : 'Hydrological Archive (1957–Present)'}</span>
          </div>
          <h2
            id="gate-history-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            {isHi
              ? 'जवाई बांध के फाटक कब-कब खुले?'
              : 'Notable Jawai Dam Gate-Opening Years'}
          </h2>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DDD6C9] bg-[#EFEAE0]/70 text-xs font-semibold text-[#1A1D1B]">
                  <th className="py-3.5 px-5 whitespace-nowrap">{isHi ? 'वर्ष' : 'Year'}</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">
                    {isHi ? 'अधिकतम खुले फाटक' : 'Peak Spillway Gates'}
                  </th>
                  <th className="py-3.5 px-5">{isHi ? 'विवरण' : 'Monsoon Event Note'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] text-sm">
                {JAWAI_GATE_HISTORY.map((row) => (
                  <tr key={row.year} className="hover:bg-[#F7F4EE]/60 transition-colors">
                    <td className="py-4 px-5 font-mono font-semibold text-[#1C3B2E] tabular-nums whitespace-nowrap">
                      {row.year}
                    </td>
                    <td className="py-4 px-5 font-mono text-xs text-[#1A1D1B] tabular-nums whitespace-nowrap">
                      {row.maxGatesOpened}
                    </td>
                    <td className="py-4 px-5 text-xs sm:text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? row.noteHi : row.noteEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cross Links to New Tools */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/trip-pass')}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 cursor-pointer"
          >
            <span>
              {isHi
                ? 'अपना जवाई सफारी ट्रिप पास बनाएं'
                : 'Create Shareable Jawai Trip Pass'}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
            {isHi ? 'जवाई बांध व सफारी से जुड़े प्रमुख सवाल' : 'Frequently Asked Questions'}
          </h3>
          <div className="divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9]">
            {DAM_STATUS_FAQS.map((faq) => (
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
