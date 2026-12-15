import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Car,
  Check,
  CheckCircle2,
  Languages,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';
import { DRIVERS_FAQS, getRouteSeoData } from '../data/seoRoutes';
import {
  OFFICIAL_INQUIRY_EMAIL,
  submitInquiryWithFallback,
} from '../services/inquiryDelivery';
import {
  deleteLocalGuide,
  fetchAllLocalGuidesForAdmin,
  fetchApprovedLocalGuides,
  fetchMyLocalGuides,
  GUIDE_ROLE_TYPES,
  GUIDE_VILLAGE_ZONES,
  LOCAL_GUIDE_BOUNDS,
  moderateLocalGuide,
  normalizeIndianPhone,
  submitLocalGuideProfile,
  validateLocalGuideInput,
  type GuideRoleType,
  type GuideVillageZone,
  type LocalSafariGuide,
} from '../services/localGuidesService';

interface LocalDriversPageProps {
  onNavigate: (path: string) => void;
}

export function LocalDriversPage({ onNavigate }: LocalDriversPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const { user, isAdmin, authReady, authBusy, authError, signInWithGoogle, signOutUser } =
    useAuth();

  useSeo(getRouteSeoData('/drivers', window.location.origin, lang));

  const [approvedGuides, setApprovedGuides] = useState<LocalSafariGuide[]>([]);
  const [myGuides, setMyGuides] = useState<LocalSafariGuide[]>([]);
  const [adminGuides, setAdminGuides] = useState<LocalSafariGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [zoneFilter, setZoneFilter] = useState<GuideVillageZone | 'all'>('all');
  const [roleFilter, setRoleFilter] = useState<GuideRoleType | 'all'>('all');

  // Form State
  const [fullName, setFullName] = useState('');
  const [villageZone, setVillageZone] = useState<GuideVillageZone>('bera');
  const [roleType, setRoleType] = useState<GuideRoleType>('gypsy-driver');
  const [vehicleModel, setVehicleModel] = useState('4x4 Open Maruti Gypsy');
  const [experienceYears, setExperienceYears] = useState<number>(5);
  const [languages, setLanguages] = useState('Hindi, Marwari, English');
  const [businessPhone, setBusinessPhone] = useState('');
  const [driverEmail, setDriverEmail] = useState('');
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [bio, setBio] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const approved = await fetchApprovedLocalGuides();
      setApprovedGuides(approved);
      if (user) {
        const mine = await fetchMyLocalGuides(user.uid);
        setMyGuides(mine);
      } else {
        setMyGuides([]);
      }
      if (isAdmin) {
        const all = await fetchAllLocalGuidesForAdmin();
        setAdminGuides(all);
      } else {
        setAdminGuides([]);
      }
    } catch {
      setLoadError(
        isHi
          ? 'डायरेक्टरी लोड नहीं हो सकी। कृपया थोड़ी देर बाद प्रयास करें।'
          : 'Could not load the local drivers directory right now. Please try again shortly.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, isHi]);

  useEffect(() => {
    if (!authReady) return;
    void loadData();
  }, [authReady, loadData]);

  const filteredGuides = useMemo(() => {
    return approvedGuides.filter((g) => {
      if (zoneFilter !== 'all' && g.villageZone !== zoneFilter) return false;
      if (roleFilter !== 'all' && g.roleType !== roleFilter) return false;
      return true;
    });
  }, [approvedGuides, zoneFilter, roleFilter]);

  const zoneLabel = (id: GuideVillageZone) => {
    const m = GUIDE_VILLAGE_ZONES.find((z) => z.id === id);
    return m ? (isHi ? m.hi : m.en) : id;
  };

  const roleLabel = (id: GuideRoleType) => {
    const m = GUIDE_ROLE_TYPES.find((r) => r.id === id);
    return m ? (isHi ? m.hi : m.en) : id;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setFallbackMailto(null);

    const validationMsg = validateLocalGuideInput(
      {
        fullName,
        villageZone,
        roleType,
        vehicleModel,
        experienceYears,
        languages,
        businessPhone,
        whatsappEnabled,
        bio,
      },
      isHi
    );
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    const trimmedEmail = (driverEmail || user?.email || '').trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError(
        isHi ? 'कृपया सही ईमेल पता लिखें।' : 'Please enter a valid email address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      let savedToDirectory = false;
      if (user) {
        try {
          await submitLocalGuideProfile({
            authorUid: user.uid,
            fullName,
            villageZone,
            roleType,
            vehicleModel,
            experienceYears,
            languages,
            businessPhone,
            whatsappEnabled,
            bio,
            autoApprove: isAdmin,
          });
          savedToDirectory = true;
        } catch {
          // Continue sending email notification to jawaiconnect@gmail.com
        }
      }

      const emailResult = await submitInquiryWithFallback({
        type: 'driver_registration',
        name: fullName.trim(),
        city: zoneLabel(villageZone),
        locationArea: zoneLabel(villageZone),
        mobile: businessPhone.trim(),
        email: trimmedEmail || undefined,
        driverRole: roleLabel(roleType),
        vehicleModel: vehicleModel.trim(),
        experienceYears,
        languagesSpoken: languages.trim(),
        whatsappEnabled,
        query: bio.trim(),
        lang,
        company: honeypot,
      });

      if (!emailResult.ok && !savedToDirectory) {
        setFormError(
          emailResult.error ||
            'Could not send your driver listing right now. Please try again or send directly via email below.'
        );
        if (emailResult.mailtoHref) {
          setFallbackMailto(emailResult.mailtoHref);
        }
        return;
      }

      if (!emailResult.ok && emailResult.mailtoHref) {
        setFallbackMailto(emailResult.mailtoHref);
      }

      setFullName('');
      setBusinessPhone('');
      setDriverEmail('');
      setBio('');
      setHoneypot('');
      const refTag = emailResult.referenceId ? ` (Ref: ${emailResult.referenceId})` : '';
      setFormSuccess(
        isAdmin && savedToDirectory
          ? `Driver/guide profile published live to the directory and emailed to ${OFFICIAL_INQUIRY_EMAIL}${refTag}.`
          : `Thank you! Your driver/guide details have been sent to ${OFFICIAL_INQUIRY_EMAIL}${refTag} for quick verification and listing.`
      );
      if (savedToDirectory) {
        await loadData();
      }
    } catch {
      setFormError(
        'Could not submit your profile. Please verify your mobile number and details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (id: string, nextStatus: 'approved' | 'rejected') => {
    setBusyId(id);
    setActionError(null);
    try {
      await moderateLocalGuide(id, nextStatus);
      await loadData();
    } catch {
      setActionError(
        isHi
          ? 'लिस्टिंग स्टेटस अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Could not update listing status. Please try again.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await deleteLocalGuide(id);
      await loadData();
    } catch {
      setActionError(
        isHi
          ? 'लिस्टिंग हटाई नहीं जा सकी। कृपया पुनः प्रयास करें।'
          : 'Could not delete this listing. Please try again.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = adminGuides.filter((g) => g.status === 'pending').length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: isHi ? 'स्थानीय जिप्सी ड्राइवर व गाइड' : 'Local Gypsy Drivers & Guides' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Hero */}
      <section className="border-b border-[#DDD6C9] pb-10 space-y-5">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi
              ? '0% कमीशन · सीधा स्थानीय संपर्क · बिचौलियों से मुक्त'
              : '0% Commission · Direct Local Contact · No Middlemen'}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई के सत्यापित स्थानीय 4x4 जिप्सी ड्राइवर और ग्राम गाइड'
              : 'Verified Local 4x4 Gypsy Drivers & Village Guides in Jawai'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed">
            {isHi
              ? 'बेरा, पेरवा, सेणा, जवाई बांध, सुमेरपुर और फालना स्टेशन से सीधे स्थानीय 4x4 सफारी ड्राइवरों और नेचुरलिस्ट गाइड्स से बात करें। JAWAI CONNECT कोई कमीशन या बुकिंग शुल्क नहीं लेता।'
              : 'Connect directly with local 4x4 Gypsy drivers, Thar safari operators, and village naturalists across Bera, Perwa, Sena, Jawai Bandh, Sumerpur, and Falna station. Zero booking fees—confirm timings and fair rates directly.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#4C524E]">
          <p className="leading-relaxed">
            <strong className="text-[#1A1D1B]">
              {isHi ? 'सीधा व पारदर्शी नियम: ' : 'Transparent Directory Notice: '}
            </strong>
            {isHi
              ? 'हम केवल स्थानीय ड्राइवरों का सत्यापित संपर्क उपलब्ध कराते हैं। कृपया सफारी समय, वाहन प्रकार और किराया सीधे ड्राइवर से तय करें।'
              : 'JAWAI CONNECT does not process payments or set tariffs—always agree on safari hours, pickup point, and vehicle fare directly with the driver.'}
          </p>
          <a
            href="/articles/jawai-leopard-safari-price-timings-booking-guide"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/articles/jawai-leopard-safari-price-timings-booking-guide');
            }}
            className="text-xs font-semibold text-[#1C3B2E] hover:underline whitespace-nowrap shrink-0"
          >
            {isHi ? 'सफारी समय व खर्च गाइड पढ़ें →' : 'Read Safari Price & Timings Guide →'}
          </a>
        </div>
      </section>

      {/* Main Layout: Directory + Free Registration Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Filters */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setZoneFilter('all')}
                className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  zoneFilter === 'all'
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                {isHi ? 'सभी गाँव / स्टेशन' : 'All Villages & Stations'}
              </button>
              {GUIDE_VILLAGE_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZoneFilter(z.id)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    zoneFilter === z.id
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? z.hi : z.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFEAE0]">
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                className={`h-8 px-3 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  roleFilter === 'all' ? 'bg-[#1A1D1B] text-[#FDFCF9]' : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                {isHi ? 'सभी वाहन / गाइड' : 'All Vehicles & Guides'}
              </button>
              {GUIDE_ROLE_TYPES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleFilter(r.id)}
                  className={`h-8 px-3 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                    roleFilter === r.id ? 'bg-[#1A1D1B] text-[#FDFCF9]' : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? r.hi : r.en}
                </button>
              ))}
            </div>
          </div>

          {loadError && (
            <div className="rounded-xl border border-[#7A3E2D]/30 bg-[#FDFCF9] p-4 text-sm text-[#7A3E2D]">
              {loadError}
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center text-sm text-[#4C524E]">
              {isHi ? 'स्थानीय ड्राइवर डायरेक्टरी लोड हो रही है…' : 'Loading verified local guides…'}
            </div>
          ) : filteredGuides.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-8 space-y-2 text-center">
              <Car className="w-7 h-7 text-[#1C3B2E] mx-auto opacity-75" aria-hidden="true" />
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi
                  ? 'इस क्षेत्र में अभी कोई सत्यापित ड्राइवर सूचीबद्ध नहीं है'
                  : 'No Verified Drivers Listed in This Zone Yet'}
              </h3>
              <p className="text-sm text-[#4C524E] max-w-md mx-auto leading-relaxed">
                {isHi
                  ? 'क्या आप बेरा, सेणा, जवाई बांध या सुमेरपुर में 4x4 जिप्सी चलाते हैं या सफारी गाइड हैं? दाईं ओर दिए फॉर्म से बिल्कुल मुफ़्त (0% कमीशन) जुड़ें।'
                  : 'Operate a 4x4 Gypsy, Thar, or guiding service around Bera, Sena, Jawai Bandh, or Sumerpur? Register free on the right to receive direct tourist calls.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredGuides.map((g) => {
                const waText = encodeURIComponent(
                  isHi
                    ? `खम्मा घणी ${g.fullName} जी, मुझे JAWAI CONNECT से आपका नंबर मिला। क्या आप जवाई सफारी की जानकारी और समय बता सकते हैं?`
                    : `Khamma Ghani ${g.fullName}, I found your profile on JAWAI CONNECT. Could you share availability and details for a Jawai safari drive?`
                );
                return (
                  <article
                    key={g.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#1C3B2E] font-medium">
                          {roleLabel(g.roleType)} · {zoneLabel(g.villageZone)}
                        </p>
                        <h3 className="font-serif text-xl font-medium text-[#1A1D1B] mt-0.5">
                          {g.fullName}
                        </h3>
                      </div>
                      <span className="font-mono text-xs text-[#4C524E] tabular-nums">
                        {isHi ? `${g.experienceYears} वर्ष अनुभव` : `${g.experienceYears} yrs exp`}
                      </span>
                    </div>

                    <p className="text-sm text-[#4C524E] leading-relaxed">{g.bio}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4C524E] pt-2 border-t border-[#EFEAE0]">
                      <span className="inline-flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                        <span>{g.vehicleModel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Languages className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                        <span>{g.languages}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                        <span>{zoneLabel(g.villageZone)}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <a
                        href={`tel:+91${g.businessPhone}`}
                        className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-mono tabular-nums">+91 {g.businessPhone}</span>
                      </a>
                      {g.whatsappEnabled && (
                        <a
                          href={`https://wa.me/91${g.businessPhone}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-10 px-4 rounded-lg border border-[#1C3B2E]/35 bg-[#E8EFEA] text-[#1C3B2E] text-xs font-medium hover:bg-[#DCE7E0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isHi ? 'व्हाट्सऐप संदेश' : 'WhatsApp Direct'}</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Signed-in Driver's Own Pending Profile */}
          {user && myGuides.some((g) => g.status !== 'approved') && (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/50 p-5 space-y-3">
              <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                {isHi ? 'आपका सबमिट किया गया प्रोफ़ाइल' : 'Your Submitted Listing'}
              </h3>
              {myGuides
                .filter((g) => g.status !== 'approved')
                .map((g) => (
                  <div
                    key={g.id}
                    className="rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#4C524E]">
                        <strong className="text-[#1A1D1B]">{g.fullName}</strong> · {zoneLabel(g.villageZone)} ·{' '}
                        <span className="font-mono">+91 {g.businessPhone}</span> ·{' '}
                        <span className="text-[#7A3E2D] font-medium">
                          {g.status === 'pending'
                            ? isHi
                              ? 'सत्यापन लंबित'
                              : 'Pending Verification'
                            : isHi
                              ? 'अस्वीकृत'
                              : 'Rejected'}
                        </span>
                      </p>
                      <p className="text-xs text-[#4C524E]">{g.bio}</p>
                    </div>
                    {g.status === 'pending' && (
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => void handleDelete(g.id)}
                        className="text-xs text-[#7A3E2D] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'हटाएँ' : 'Remove'}</span>
                      </button>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Free Driver Registration Sidebar */}
        <aside className="lg:col-span-5 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1C3B2E]">
              {isHi ? 'स्थानीय ड्राइवर व गाइड पंजीकरण (100% मुफ़्त)' : 'Local Driver & Guide Listing (100% Free)'}
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
              {isHi ? 'अपनी 4x4 जिप्सी या गाइड प्रोफ़ाइल जोड़ें' : 'Register as a Local Safari Driver or Guide'}
            </h2>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              {isHi
                ? 'सीधे यात्रियों से कॉल और व्हाट्सऐप पाएं — 0% कमीशन। सत्यापन के बाद आपका कार्ड लाइव हो जाएगा।'
                : 'Get direct calls and WhatsApp inquiries from Jawai travelers with 0% commission. Listings go live after quick admin verification.'}
            </p>
          </div>

          {authError && (
            <div className="rounded-lg border border-[#7A3E2D]/30 bg-[#FBF2EF] p-3 text-xs text-[#7A3E2D]">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden spam honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="drv-company-hp">Company</label>
              <input
                id="drv-company-hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {user ? (
              <div className="flex items-center justify-between gap-2 text-xs text-[#4C524E] pb-3 border-b border-[#EFEAE0]">
                <span className="truncate">
                  Signed in: <strong className="text-[#1A1D1B]">{user.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1 text-[#1C3B2E] hover:underline shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Switch</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#4C524E]">
                <span>Submissions go directly to <strong className="text-[#1A1D1B]">{OFFICIAL_INQUIRY_EMAIL}</strong>.</span>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-1 font-medium text-[#1C3B2E] hover:underline cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Optional Google Sign-In</span>
                </button>
              </div>
            )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="drv-name" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'पूरा नाम' : 'Full Name'}
                  </label>
                  <input
                    id="drv-name"
                    type="text"
                    required
                    maxLength={LOCAL_GUIDE_BOUNDS.fullNameMax}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isHi ? 'जैसे: भूपेंद्र सिंह बेरा' : 'e.g. Bhupendra Singh'}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
                <div>
                  <label htmlFor="drv-zone" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'मुख्य गाँव / क्षेत्र' : 'Base Village / Town'}
                  </label>
                  <select
                    id="drv-zone"
                    value={villageZone}
                    onChange={(e) => setVillageZone(e.target.value as GuideVillageZone)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  >
                    {GUIDE_VILLAGE_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {isHi ? z.hi : z.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="drv-role" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'सेवा / वाहन श्रेणी' : 'Service Category'}
                  </label>
                  <select
                    id="drv-role"
                    value={roleType}
                    onChange={(e) => setRoleType(e.target.value as GuideRoleType)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  >
                    {GUIDE_ROLE_TYPES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {isHi ? r.hi : r.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="drv-vehicle" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'वाहन मॉडल / विशेषज्ञता' : 'Vehicle / Specialty'}
                  </label>
                  <input
                    id="drv-vehicle"
                    type="text"
                    required
                    maxLength={LOCAL_GUIDE_BOUNDS.vehicleModelMax}
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="4x4 Open Maruti Gypsy"
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="drv-exp" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'अनुभव (वर्ष)' : 'Experience (yrs)'}
                  </label>
                  <input
                    id="drv-exp"
                    type="number"
                    min={0}
                    max={50}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-mono tabular-nums text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="drv-lang" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'भाषाएँ' : 'Languages Spoken'}
                  </label>
                  <input
                    id="drv-lang"
                    type="text"
                    required
                    maxLength={LOCAL_GUIDE_BOUNDS.languagesMax}
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                    placeholder="Hindi, Marwari, English"
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label htmlFor="drv-phone" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                    {isHi ? 'सार्वजनिक मोबाइल नंबर (10 अंक)' : 'Public Business Mobile (10 digits)'}
                  </label>
                  <input
                    id="drv-phone"
                    type="tel"
                    required
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(normalizeIndianPhone(e.target.value))}
                    placeholder="98XXXXXXXX"
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-mono tabular-nums text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                  />
                </div>
                <label className="h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] flex items-center gap-2 text-xs font-medium text-[#1A1D1B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappEnabled}
                    onChange={(e) => setWhatsappEnabled(e.target.checked)}
                    className="accent-[#1C3B2E]"
                  />
                  <span>{isHi ? 'व्हाट्सऐप उपलब्ध है' : 'WhatsApp Available'}</span>
                </label>
              </div>

              <div>
                <label htmlFor="drv-email" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                  Email Address (optional)
                </label>
                <input
                  id="drv-email"
                  type="email"
                  maxLength={120}
                  value={driverEmail}
                  onChange={(e) => setDriverEmail(e.target.value)}
                  placeholder="driver@example.com"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                />
              </div>

              <div>
                <label htmlFor="drv-bio" className="block text-xs font-semibold text-[#1A1D1B] mb-1">
                  Short Bio (Safari zones, station pickup, etc.)
                </label>
                <textarea
                  id="drv-bio"
                  rows={3}
                  required
                  minLength={LOCAL_GUIDE_BOUNDS.bioMin}
                  maxLength={LOCAL_GUIDE_BOUNDS.bioMax}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="e.g. 8 years tracking leopards across Bera & Perwa hills; Falna station pickup and private morning/evening 4x4 Gypsy safaris."
                  className="w-full p-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
                />
                <p className="text-[11px] text-[#4C524E] mt-1 tabular-nums text-right">
                  {bio.length} / {LOCAL_GUIDE_BOUNDS.bioMax}
                </p>
              </div>

              {formError && (
                <div className="rounded-lg border border-[#7A3E2D]/30 bg-[#7A3E2D]/5 p-3 space-y-2" role="alert">
                  <p className="text-xs text-[#7A3E2D]">{formError}</p>
                  {fallbackMailto && (
                    <a
                      href={fallbackMailto}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#1C3B2E] bg-[#FDFCF9] text-xs font-semibold text-[#1C3B2E] hover:bg-[#E8EFEA] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Send Directly via Email ({OFFICIAL_INQUIRY_EMAIL})</span>
                    </a>
                  )}
                </div>
              )}
              {formSuccess && (
                <div className="rounded-lg border border-[#1C3B2E]/25 bg-[#E8EFEA]/60 p-3 space-y-2">
                  <p className="text-xs text-[#1C3B2E] flex items-start gap-1.5">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formSuccess}</span>
                  </p>
                  {fallbackMailto && (
                    <a
                      href={fallbackMailto}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E] underline underline-offset-4"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Also send a copy via your email app ({OFFICIAL_INQUIRY_EMAIL})</span>
                    </a>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Free Listing'}
              </button>
            </form>
        </aside>
      </section>

      {/* Admin Moderation Panel */}
      {isAdmin && (
        <section className="rounded-xl border border-[#1C3B2E]/40 bg-[#FDFCF9] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFEAE0]">
            <div className="flex items-center gap-2 text-[#1C3B2E]">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi
                  ? `एडमिन सत्यापन पैनल (लंबित: ${pendingCount})`
                  : `Admin Verification Queue (Pending: ${pendingCount})`}
              </h2>
            </div>
            <span className="text-xs text-[#4C524E] font-mono tabular-nums">
              {adminGuides.length} total
            </span>
          </div>

          {actionError && (
            <div className="rounded-lg border border-[#7A3E2D]/30 bg-[#FBF2EF] p-3 text-xs text-[#7A3E2D]">
              {actionError}
            </div>
          )}

          {adminGuides.length === 0 ? (
            <p className="text-sm text-[#4C524E]">
              {isHi ? 'अभी कोई ड्राइवर आवेदन प्राप्त नहीं हुआ है।' : 'No driver or guide submissions yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {adminGuides.map((g) => (
                <div
                  key={g.id}
                  className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#4C524E]">
                      <strong className="text-[#1A1D1B]">{g.fullName}</strong> · {zoneLabel(g.villageZone)} ·{' '}
                      {g.vehicleModel} · <span className="font-mono">+91 {g.businessPhone}</span> ·{' '}
                      <span className="font-semibold text-[#1C3B2E]">{g.status}</span>
                    </p>
                    <p className="text-sm text-[#1A1D1B]">{g.bio}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {g.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => void handleModerate(g.id, 'approved')}
                        className="h-9 px-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'स्वीकृत' : 'Approve'}</span>
                      </button>
                    )}
                    {g.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busyId === g.id}
                        onClick={() => void handleModerate(g.id, 'rejected')}
                        className="h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'अस्वीकृत' : 'Reject'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === g.id}
                      onClick={() => void handleDelete(g.id)}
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
          {isHi ? 'स्थानीय जिप्सी सफारी ड्राइवर से जुड़े प्रश्न' : 'Frequently Asked Questions About Local Jawai Drivers'}
        </h2>
        <div className="divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9]">
          {DRIVERS_FAQS.map((faq, idx) => (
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
