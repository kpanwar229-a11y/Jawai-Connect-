import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Binoculars,
  Check,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  Shield,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';
import { getRouteSeoData, SIGHTINGS_FAQS } from '../data/seoRoutes';
import {
  deleteWildlifeSighting,
  fetchAllSightingsForAdmin,
  fetchApprovedSightings,
  fetchMySightings,
  moderateWildlifeSighting,
  REPORTER_ROLES,
  SIGHTING_BOUNDS,
  SIGHTING_SPECIES,
  SIGHTING_ZONES,
  submitWildlifeSighting,
  validateSightingInput,
  type SightingReporterRole,
  type SightingSession,
  type SightingSpecies,
  type SightingZone,
  type WildlifeSighting,
} from '../services/sightingsService';

interface SightingsPageProps {
  onNavigate: (path: string) => void;
}

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function SightingsPage({ onNavigate }: SightingsPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const { user, isAdmin, authReady, authBusy, authError, signInWithGoogle, signOutUser } =
    useAuth();

  useSeo(getRouteSeoData('/sightings', window.location.origin, lang));

  const [approvedSightings, setApprovedSightings] = useState<WildlifeSighting[]>([]);
  const [mySightings, setMySightings] = useState<WildlifeSighting[]>([]);
  const [adminSightings, setAdminSightings] = useState<WildlifeSighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [speciesFilter, setSpeciesFilter] = useState<SightingSpecies | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState<SightingZone | 'all'>('all');
  const [sessionFilter, setSessionFilter] = useState<SightingSession | 'all'>('all');

  // Form State
  const [reporterName, setReporterName] = useState('');
  const [reporterRole, setReporterRole] = useState<SightingReporterRole>('traveler');
  const [zone, setZone] = useState<SightingZone>('bera');
  const [species, setSpecies] = useState<SightingSpecies>('leopard');
  const [session, setSession] = useState<SightingSession>('morning');
  const [sightingDate, setSightingDate] = useState<string>(() => getTodayIso());
  const [count, setCount] = useState<number>(1);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !reporterName) {
      setReporterName(user.displayName.slice(0, SIGHTING_BOUNDS.reporterNameMax));
    }
  }, [user, reporterName]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const approved = await fetchApprovedSightings();
      setApprovedSightings(approved);
      if (user) {
        const mine = await fetchMySightings(user.uid);
        setMySightings(mine);
      } else {
        setMySightings([]);
      }
      if (isAdmin) {
        const all = await fetchAllSightingsForAdmin();
        setAdminSightings(all);
      } else {
        setAdminSightings([]);
      }
    } catch {
      setLoadError(
        isHi
          ? 'अभी साइटिंग्स डेटा लोड नहीं हो सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।'
          : 'Could not load sightings right now. Please try again in a moment.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, isHi]);

  useEffect(() => {
    if (!authReady) return;
    void loadData();
  }, [authReady, loadData]);

  const zoneStats = useMemo(() => {
    return SIGHTING_ZONES.map((z) => {
      const items = approvedSightings.filter((s) => s.zone === z.id);
      const leopardCount = items.filter((s) => s.species === 'leopard').length;
      const latestDate = items[0]?.sightingDate || null;
      return {
        ...z,
        total: items.length,
        leopardCount,
        latestDate,
      };
    });
  }, [approvedSightings]);

  const maxZoneCount = useMemo(
    () => Math.max(1, ...zoneStats.map((z) => z.total)),
    [zoneStats]
  );

  const filteredSightings = useMemo(() => {
    return approvedSightings.filter((item) => {
      if (speciesFilter !== 'all' && item.species !== speciesFilter) return false;
      if (zoneFilter !== 'all' && item.zone !== zoneFilter) return false;
      if (sessionFilter !== 'all' && item.session !== sessionFilter) return false;
      return true;
    });
  }, [approvedSightings, speciesFilter, zoneFilter, sessionFilter]);

  const zoneLabel = (id: SightingZone) => {
    const match = SIGHTING_ZONES.find((z) => z.id === id);
    return match ? (isHi ? match.hi : match.en) : id;
  };

  const speciesLabel = (id: SightingSpecies) => {
    const match = SIGHTING_SPECIES.find((s) => s.id === id);
    return match ? (isHi ? match.hi : match.en) : id;
  };

  const roleLabel = (id: SightingReporterRole) => {
    const match = REPORTER_ROLES.find((r) => r.id === id);
    return match ? (isHi ? match.hi : match.en) : id;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!user) {
      setFormError(
        isHi ? 'साइटिंग लॉग करने के लिए कृपया Google से साइन इन करें।' : 'Please sign in with Google to log a sighting.'
      );
      return;
    }

    const validationMsg = validateSightingInput(
      {
        reporterName,
        reporterRole,
        zone,
        species,
        session,
        sightingDate,
        count,
        note,
      },
      isHi
    );
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    setSubmitting(true);
    try {
      await submitWildlifeSighting({
        authorUid: user.uid,
        reporterName,
        reporterRole,
        zone,
        species,
        session,
        sightingDate,
        count,
        note,
        autoApprove: isAdmin,
      });
      setNote('');
      setCount(1);
      setFormSuccess(
        isAdmin
          ? isHi
            ? 'साइटिंग सीधे लाइव बोर्ड पर प्रकाशित हो गई है।'
            : 'Sighting published directly to the live board.'
          : isHi
            ? 'धन्यवाद! आपकी साइटिंग प्राप्त हुई है और एडमिन सत्यापन के बाद सार्वजनिक बोर्ड पर दिखेगी।'
            : 'Thank you! Your sighting has been submitted and will appear publicly after quick admin verification.'
      );
      await loadData();
    } catch {
      setFormError(
        isHi
          ? 'साइटिंग सेव नहीं हो सकी। कृपया जानकारी जाँचकर पुनः प्रयास करें।'
          : 'Could not save your sighting. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (id: string, nextStatus: 'approved' | 'rejected') => {
    setBusyId(id);
    setActionError(null);
    try {
      await moderateWildlifeSighting(id, nextStatus);
      await loadData();
    } catch {
      setActionError(
        isHi
          ? 'साइटिंग स्टेटस अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Could not update sighting status. Please try again.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await deleteWildlifeSighting(id);
      await loadData();
    } catch {
      setActionError(
        isHi
          ? 'साइटिंग हटाई नहीं जा सकी। कृपया पुनः प्रयास करें।'
          : 'Could not delete this sighting entry. Please try again.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const pendingAdminCount = adminSightings.filter((s) => s.status === 'pending').length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: isHi ? 'जवाई वाइल्डलाइफ साइटिंग्स बोर्ड' : 'Zone-Wise Wildlife Sightings' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Hero */}
      <section className="border-b border-[#DDD6C9] pb-10 space-y-5">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi
              ? 'ज़ोन-वार सामुदायिक लॉग · वन्यजीव सुरक्षा हेतु कोई सटीक GPS नहीं'
              : 'Zone-Wise Community Log · Zero Exact GPS for Wildlife Safety'}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई में हालिया लेपर्ड व वाइल्डलाइफ साइटिंग्स बोर्ड'
              : 'Recent Jawai Leopard & Wildlife Sightings by Hill Zone'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed">
            {isHi
              ? 'यात्रियों और स्थानीय गाइड्स द्वारा साझा किए गए सत्यापित ज़ोन-वार अनुभव देखें — बेरा, पेरवा, सेणा, कांबेश्वर, देवगिरी और जवाई बांध किनारों पर सुबह या शाम की हालिया गतिविधियां।'
              : 'Track admin-verified community sightings across Bera, Perwa, Sena, Kambeshwar, Devgiri, and Jawai Dam banks—strictly aggregated by broad zone and morning/evening session so granite dens stay undisturbed.'}
          </p>
        </div>

        {/* Ethical Conservation Note */}
        <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-[#4C524E] leading-relaxed">
              <strong className="text-[#1A1D1B]">
                {isHi ? 'ज़िम्मेदार वन्यजीव नियम: ' : 'Wildlife Protection Policy: '}
              </strong>
              {isHi
                ? 'तेंदुओं और शावकों की सुरक्षा के लिए यहाँ केवल बड़े ज़ोन का नाम और समय (सुबह/शाम) दिखाया जाता है — सटीक गुफा या GPS पिन कभी प्रकाशित नहीं किए जाते।'
                : 'To protect leopards and cubs from crowding, only broad hill zones and session windows are published—never exact den pins or live GPS.'}
            </p>
          </div>
          <a
            href="/drivers"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/drivers');
            }}
            className="text-xs font-semibold text-[#1C3B2E] hover:underline whitespace-nowrap shrink-0"
          >
            {isHi ? 'स्थानीय जिप्सी गाइड देखें →' : 'Meet Local Safari Guides →'}
          </a>
        </div>
      </section>

      {/* 6-Zone Activity Heatmap Board */}
      <section aria-labelledby="zone-board-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#1C3B2E]">
              {isHi ? '6 प्रमुख जवाई क्षेत्र · सत्यापित लॉग सारांश' : '6 Jawai Wildlife Zones · Verified Log Summary'}
            </p>
            <h2 id="zone-board-heading" className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1">
              {isHi ? 'किस ज़ोन में कितनी साइटिंग्स दर्ज हैं' : 'Zone-Wise Sighting Activity'}
            </h2>
          </div>
          <p className="text-xs text-[#4C524E] tabular-nums">
            {isHi
              ? `कुल सत्यापित रिपोर्ट: ${approvedSightings.length}`
              : `Total verified reports: ${approvedSightings.length}`}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {zoneStats.map((z) => {
            const active = zoneFilter === z.id;
            const barWidth = z.total > 0 ? Math.max(12, Math.round((z.total / maxZoneCount) * 100)) : 0;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setZoneFilter(active ? 'all' : z.id)}
                className={`text-left rounded-xl border p-5 transition-colors cursor-pointer space-y-3 ${
                  active
                    ? 'border-[#1C3B2E] bg-[#E8EFEA]/55'
                    : 'border-[#DDD6C9] bg-[#FDFCF9] hover:border-[#1C3B2E]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                      {isHi ? z.hi : z.en}
                    </h3>
                    <p className="text-xs text-[#4C524E] mt-0.5">
                      {isHi ? z.habitatHi : z.habitatEn}
                    </p>
                  </div>
                  <span className="font-mono text-xl font-semibold text-[#1C3B2E] tabular-nums shrink-0">
                    {z.total}
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                  <div
                    className="h-full bg-[#1C3B2E] transition-all duration-300"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#4C524E] tabular-nums">
                  <span>
                    {isHi ? `लेपर्ड: ${z.leopardCount}` : `Leopards: ${z.leopardCount}`}
                  </span>
                  <span>
                    {z.latestDate
                      ? isHi
                        ? `अंतिम: ${z.latestDate}`
                        : `Latest: ${z.latestDate}`
                      : isHi
                        ? 'फ़िल्टर करने के लिए टैप करें'
                        : 'Tap to filter'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Verified Feed + Submit Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Feed Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Filters */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSpeciesFilter('all')}
                className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  speciesFilter === 'all'
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                {isHi ? 'सभी वन्यजीव' : 'All Wildlife'}
              </button>
              {SIGHTING_SPECIES.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpeciesFilter(sp.id)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    speciesFilter === sp.id
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? sp.hi : sp.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFEAE0]">
              <div className="flex items-center gap-2">
                {(['all', 'morning', 'evening'] as const).map((sess) => (
                  <button
                    key={sess}
                    type="button"
                    onClick={() => setSessionFilter(sess)}
                    className={`h-8 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      sessionFilter === sess
                        ? 'bg-[#1A1D1B] text-[#FDFCF9]'
                        : 'text-[#4C524E] hover:text-[#1A1D1B]'
                    }`}
                  >
                    {sess === 'all'
                      ? isHi
                        ? 'सुबह व शाम दोनों'
                        : 'Both Sessions'
                      : sess === 'morning'
                        ? isHi
                          ? 'सुबह की सफारी'
                          : 'Morning Drive'
                        : isHi
                          ? 'शाम की सफारी'
                          : 'Evening Drive'}
                  </button>
                ))}
              </div>
              {zoneFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setZoneFilter('all')}
                  className="text-xs font-medium text-[#1C3B2E] hover:underline cursor-pointer"
                >
                  {isHi ? `ज़ोन फ़िल्टर हटाएँ (${zoneLabel(zoneFilter)})` : `Clear zone (${zoneLabel(zoneFilter)})`}
                </button>
              )}
            </div>
          </div>

          {loadError && (
            <div className="rounded-xl border border-[#7A3E2D]/30 bg-[#FDFCF9] p-4 text-sm text-[#7A3E2D]">
              {loadError}
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center text-sm text-[#4C524E]">
              {isHi ? 'सत्यापित साइटिंग्स लोड हो रही हैं…' : 'Loading verified sightings…'}
            </div>
          ) : filteredSightings.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-8 space-y-2 text-center">
              <Binoculars className="w-7 h-7 text-[#1C3B2E] mx-auto opacity-75" aria-hidden="true" />
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi ? 'इस फ़िल्टर में अभी कोई सत्यापित साइटिंग नहीं है' : 'No Verified Sightings in This Filter Yet'}
              </h3>
              <p className="text-sm text-[#4C524E] max-w-md mx-auto leading-relaxed">
                {isHi
                  ? 'यदि आप अभी जवाई सफारी करके लौटे हैं या स्थानीय गाइड हैं, तो दाईं ओर दिए फॉर्म से पहली वास्तविक साइटिंग लॉग करें।'
                  : 'Just returned from a Jawai drive or guiding locally? Use the form beside this feed to submit the first verified zone report.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSightings.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C524E]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-[#1C3B2E]">{speciesLabel(item.species)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                        {zoneLabel(item.zone)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {item.session === 'morning'
                          ? isHi
                            ? 'सुबह सफारी'
                            : 'Morning'
                          : isHi
                            ? 'शाम सफारी'
                            : 'Evening'}
                      </span>
                    </div>
                    <time className="font-mono tabular-nums text-[#1A1D1B]" dateTime={item.sightingDate}>
                      {item.sightingDate}
                    </time>
                  </div>

                  <p className="text-sm text-[#1A1D1B] leading-relaxed">{item.note}</p>

                  <div className="pt-2 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C524E]">
                    <span>
                      {item.reporterName} · {roleLabel(item.reporterRole)}
                    </span>
                    <span className="font-mono tabular-nums text-[#1C3B2E]">
                      {isHi ? `संख्या: ${item.count}` : `Observed: ${item.count}`}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Signed-in User's Own Pending / Submitted Logs */}
          {user && mySightings.some((s) => s.status !== 'approved') && (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/50 p-5 space-y-3">
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                {isHi ? 'आपकी सबमिट की गई रिपोर्ट्स' : 'Your Submitted Sightings'}
              </h3>
              <div className="space-y-2.5">
                {mySightings
                  .filter((s) => s.status !== 'approved')
                  .map((s) => (
                    <div
                      key={s.id}
                      className="rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-[#4C524E]">
                          <strong className="text-[#1A1D1B]">{speciesLabel(s.species)}</strong> · {zoneLabel(s.zone)} ·{' '}
                          <span className="font-mono tabular-nums">{s.sightingDate}</span> ·{' '}
                          <span className="text-[#7A3E2D] font-medium">
                            {s.status === 'pending'
                              ? isHi
                                ? 'सत्यापन लंबित'
                                : 'Pending Review'
                              : isHi
                                ? 'अस्वीकृत'
                                : 'Rejected'}
                          </span>
                        </p>
                        <p className="text-xs text-[#4C524E]">{s.note}</p>
                      </div>
                      {s.status === 'pending' && (
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => void handleDelete(s.id)}
                          className="text-xs text-[#7A3E2D] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isHi ? 'हटाएँ' : 'Remove'}</span>
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Submission Form Column */}
        <aside className="lg:col-span-5 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1C3B2E]">
              {isHi ? 'समुदाय में योगदान दें' : 'Log a Verified Sighting'}
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              {isHi ? 'आज जवाई में क्या देखा? रिपोर्ट करें' : 'Report a Recent Jawai Sighting'}
            </h2>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              {isHi
                ? 'स्पैम रोकने और वन्यजीव सुरक्षा के लिए सभी रिपोर्ट्स एडमिन जाँच के बाद लाइव होती हैं।'
                : 'To keep sightings authentic and wildlife safe, entries are reviewed briefly by our admin before publishing.'}
            </p>
          </div>

          {authError && (
            <div className="rounded-lg border border-[#7A3E2D]/30 bg-[#FBF2EF] p-3 text-xs text-[#7A3E2D]">
              {authError}
            </div>
          )}

          {!user ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-5 space-y-3 text-center">
              <p className="text-sm text-[#4C524E]">
                {isHi
                  ? 'साइटिंग दर्ज करने के लिए अपने Google खाते से साइन इन करें।'
                  : 'Sign in with Google to log your zone-wise wildlife observation.'}
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="w-full h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{isHi ? 'Google से साइन इन करें' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-[#4C524E] pb-3 border-b border-[#EFEAE0]">
                <span className="truncate">
                  {isHi ? 'साइन इन:' : 'Signed in:'} <strong className="text-[#1A1D1B]">{user.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1 text-[#1C3B2E] hover:underline shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isHi ? 'खाता बदलें' : 'Switch'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sgt-name" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'आपका नाम' : 'Your Name'}
                  </label>
                  <input
                    id="sgt-name"
                    type="text"
                    required
                    maxLength={SIGHTING_BOUNDS.reporterNameMax}
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder={isHi ? 'जैसे: राकेश सिंह' : 'e.g. Rakesh Singh'}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
                <div>
                  <label htmlFor="sgt-role" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'आपकी भूमिका' : 'Your Role'}
                  </label>
                  <select
                    id="sgt-role"
                    value={reporterRole}
                    onChange={(e) => setReporterRole(e.target.value as SightingReporterRole)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  >
                    {REPORTER_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {isHi ? r.hi : r.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sgt-zone" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'जवाई ज़ोन (केवल क्षेत्र)' : 'Broad Hill Zone'}
                  </label>
                  <select
                    id="sgt-zone"
                    value={zone}
                    onChange={(e) => setZone(e.target.value as SightingZone)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  >
                    {SIGHTING_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {isHi ? z.hi : z.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sgt-species" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'वन्यजीव' : 'Species Observed'}
                  </label>
                  <select
                    id="sgt-species"
                    value={species}
                    onChange={(e) => setSpecies(e.target.value as SightingSpecies)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  >
                    {SIGHTING_SPECIES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {isHi ? s.hi : s.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="sgt-session" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'सत्र' : 'Session'}
                  </label>
                  <select
                    id="sgt-session"
                    value={session}
                    onChange={(e) => setSession(e.target.value as SightingSession)}
                    className="w-full h-10 px-2.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  >
                    <option value="morning">{isHi ? 'सुबह' : 'Morning'}</option>
                    <option value="evening">{isHi ? 'शाम' : 'Evening'}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sgt-date" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'तारीख' : 'Date'}
                  </label>
                  <input
                    id="sgt-date"
                    type="date"
                    required
                    value={sightingDate}
                    max={getTodayIso()}
                    onChange={(e) => setSightingDate(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs text-[#1A1D1B] font-mono tabular-nums focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
                <div>
                  <label htmlFor="sgt-count" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'संख्या' : 'Count'}
                  </label>
                  <input
                    id="sgt-count"
                    type="number"
                    min={SIGHTING_BOUNDS.countMin}
                    max={SIGHTING_BOUNDS.countMax}
                    value={count}
                    onChange={(e) => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-mono tabular-nums text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sgt-note" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                  {isHi ? 'संक्षिप्त अवलोकन (सटीक गुफा/GPS न लिखें)' : 'Observation Note (No Exact GPS/Den Details)'}
                </label>
                <textarea
                  id="sgt-note"
                  rows={3}
                  required
                  minLength={SIGHTING_BOUNDS.noteMin}
                  maxLength={SIGHTING_BOUNDS.noteMax}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    isHi
                      ? 'जैसे: सुबह हल्की धूप में ग्रेनाइट चट्टान पर आराम करता हुआ तेंदुआ दिखा, लगभग 20 मिनट शांत दृश्य रहा।'
                      : 'e.g. Calm adult leopard basking on high granite ridge in early golden light for about 20 minutes.'
                  }
                  className="w-full p-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                />
                <p className="text-[11px] text-[#4C524E] mt-1 tabular-nums text-right">
                  {note.length} / {SIGHTING_BOUNDS.noteMax}
                </p>
              </div>

              {formError && <p className="text-xs text-[#7A3E2D]">{formError}</p>}
              {formSuccess && (
                <p className="text-xs text-[#1C3B2E] flex items-start gap-1.5">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formSuccess}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? isHi
                    ? 'सेव हो रहा है…'
                    : 'Submitting…'
                  : isHi
                    ? 'साइटिंग लॉग भेजें'
                    : 'Submit Sighting Report'}
              </button>
            </form>
          )}
        </aside>
      </section>

      {/* Admin Moderation Queue */}
      {isAdmin && (
        <section className="rounded-xl border border-[#1C3B2E]/40 bg-[#FDFCF9] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFEAE0]">
            <div className="flex items-center gap-2 text-[#1C3B2E]">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi
                  ? `एडमिन मॉडरेशन पैनल (लंबित: ${pendingAdminCount})`
                  : `Admin Moderation Queue (Pending: ${pendingAdminCount})`}
              </h2>
            </div>
            <span className="text-xs text-[#4C524E] font-mono tabular-nums">
              {adminSightings.length} total
            </span>
          </div>

          {actionError && (
            <div className="rounded-lg border border-[#7A3E2D]/30 bg-[#FBF2EF] p-3 text-xs text-[#7A3E2D]">
              {actionError}
            </div>
          )}

          {adminSightings.length === 0 ? (
            <p className="text-sm text-[#4C524E]">
              {isHi ? 'अभी कोई साइटिंग रिपोर्ट नहीं आई है।' : 'No sightings submitted yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {adminSightings.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#4C524E]">
                      <strong className="text-[#1A1D1B]">{speciesLabel(item.species)}</strong> ·{' '}
                      {zoneLabel(item.zone)} · {item.sightingDate} · {item.reporterName} ·{' '}
                      <span className="font-semibold text-[#1C3B2E]">{item.status}</span>
                    </p>
                    <p className="text-sm text-[#1A1D1B]">{item.note}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleModerate(item.id, 'approved')}
                        className="h-9 px-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'स्वीकृत' : 'Approve'}</span>
                      </button>
                    )}
                    {item.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleModerate(item.id, 'rejected')}
                        className="h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'अस्वीकृत' : 'Reject'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleDelete(item.id)}
                      className="h-9 px-3 rounded-lg border border-[#7A3E2D]/30 text-[#7A3E2D] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isHi ? 'हटाएँ' : 'Delete'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* Bilingual SEO FAQ */}
      <section className="border-t border-[#DDD6C9] pt-10 space-y-4">
        <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
          {isHi ? 'जवाई लेपर्ड साइटिंग्स से जुड़े सामान्य प्रश्न' : 'Frequently Asked Questions About Jawai Sightings'}
        </h2>
        <div className="divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9]">
          {SIGHTINGS_FAQS.map((faq, idx) => (
            <details key={idx} className="group p-5">
              <summary className="cursor-pointer list-none font-medium text-sm sm:text-base text-[#1A1D1B] flex items-center justify-between gap-4">
                <span>{isHi ? faq.questionHi : faq.questionEn}</span>
                <span className="text-[#1C3B2E] font-mono text-sm shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-[#4C524E] leading-relaxed">
                {isHi ? faq.answerHi : faq.answerEn}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
