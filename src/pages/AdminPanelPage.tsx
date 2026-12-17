import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Binoculars,
  Building2,
  Car,
  Check,
  CheckCircle2,
  Droplets,
  Edit3,
  Inbox,
  Lock,
  LogOut,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  deleteInquiryAdmin,
  fetchAllInquiriesForAdmin,
  updateInquiryAdmin,
  type AdminInquiryRecord,
  type InquiryRecordStatus,
  type InquiryRecordType,
} from '../services/inquiriesService';
import {
  deleteTravelerReview,
  fetchAllReviewsForAdmin,
  moderateTravelerReview,
  SPOT_TAGS,
  updateTravelerReviewAdmin,
  type ReviewSpotTag,
  type ReviewStatus,
  type TravelerReview,
} from '../services/reviewsService';
import {
  deleteWildlifeSighting,
  fetchAllSightingsForAdmin,
  moderateWildlifeSighting,
  REPORTER_ROLES,
  SIGHTING_SPECIES,
  SIGHTING_ZONES,
  updateWildlifeSightingAdmin,
  type SightingReporterRole,
  type SightingSession,
  type SightingSpecies,
  type SightingStatus,
  type SightingZone,
  type WildlifeSighting,
} from '../services/sightingsService';
import {
  deleteLocalGuide,
  fetchAllLocalGuidesForAdmin,
  GUIDE_ROLE_TYPES,
  GUIDE_VILLAGE_ZONES,
  moderateLocalGuide,
  normalizeIndianPhone,
  submitLocalGuideProfile,
  updateLocalGuideAdmin,
  type GuideRoleType,
  type GuideStatus,
  type GuideVillageZone,
  type LocalSafariGuide,
} from '../services/localGuidesService';
import {
  DEFAULT_DAM_BASELINE,
  saveDamStatusAdmin,
  subscribeDamStatus,
} from '../services/damStatusService';
import type { DamStatusRecord, InflowStatus } from '../data/damStatusData';
import { OFFICIAL_INQUIRY_EMAIL } from '../services/inquiryDelivery';

interface AdminPanelPageProps {
  onNavigate: (path: string) => void;
}

type AdminTab = 'inquiries' | 'drivers' | 'reviews' | 'sightings' | 'dam';

function formatDateTime(ms: number): string {
  if (!ms) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

function inquiryTypeLabel(type: InquiryRecordType): string {
  switch (type) {
    case 'property_listing':
      return 'Property Listing';
    case 'driver_registration':
      return 'Safari Driver';
    case 'correction':
      return 'Map Correction';
    default:
      return 'Visitor Inquiry';
  }
}

function mapAreaToGuideZone(area: string): GuideVillageZone {
  const lower = area.toLowerCase();
  if (lower.includes('perwa')) return 'perwa';
  if (lower.includes('sena')) return 'sena';
  if (lower.includes('jawai') || lower.includes('bandh') || lower.includes('dam')) return 'jawai-bandh';
  if (lower.includes('sumerpur')) return 'sumerpur';
  if (lower.includes('falna')) return 'falna';
  if (lower.includes('bijapur')) return 'bijapur';
  if (lower.includes('jeewada')) return 'jeewada';
  if (lower.includes('bhagli')) return 'bhagli';
  if (lower.includes('bhatund')) return 'bhatund';
  if (lower.includes('sokda')) return 'sokda';
  if (lower.includes('velar')) return 'velar';
  if (lower.includes('kothar')) return 'kothar';
  if (lower.includes('chamundery')) return 'chamundery';
  if (lower.includes('varaval')) return 'varaval';
  if (lower.includes('nana')) return 'nana';
  return 'bera';
}

function mapRoleToGuideRole(role: string): GuideRoleType {
  const lower = role.toLowerCase();
  if (lower.includes('thar')) return 'thar-driver';
  if (lower.includes('bolero')) return 'bolero-driver';
  if (lower.includes('naturalist') || lower.includes('village')) return 'village-naturalist';
  return 'gypsy-driver';
}

function statusChipClass(status: string): string {
  if (status === 'approved' || status === 'resolved') {
    return 'border-[#1C3B2E]/30 bg-[#E8EFEA] text-[#1C3B2E]';
  }
  if (status === 'rejected' || status === 'archived') {
    return 'border-[#7A3E2D]/30 bg-[#F8ECE8] text-[#7A3E2D]';
  }
  if (status === 'contacted') {
    return 'border-[#8C6239]/30 bg-[#F7EFE4] text-[#785028]';
  }
  return 'border-[#B47A2D]/40 bg-[#FDF5E6] text-[#8A5A19]';
}

export function AdminPanelPage({ onNavigate }: AdminPanelPageProps) {
  const { user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOutUser } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [loadingData, setLoadingData] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Collections state
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [drivers, setDrivers] = useState<LocalSafariGuide[]>([]);
  const [reviews, setReviews] = useState<TravelerReview[]>([]);
  const [sightings, setSightings] = useState<WildlifeSighting[]>([]);
  const [damRecord, setDamRecord] = useState<DamStatusRecord>(DEFAULT_DAM_BASELINE);

  // Filters
  const [inquiryTypeFilter, setInquiryTypeFilter] = useState<'all' | InquiryRecordType>('all');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | InquiryRecordStatus>('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const [driverStatusFilter, setDriverStatusFilter] = useState<'all' | GuideStatus>('all');
  const [reviewStatusFilter, setReviewStatusFilter] = useState<'all' | ReviewStatus>('all');
  const [sightingStatusFilter, setSightingStatusFilter] = useState<'all' | SightingStatus>('all');

  // Inline editing state
  const [editingInquiry, setEditingInquiry] = useState<AdminInquiryRecord | null>(null);
  const [editingDriver, setEditingDriver] = useState<LocalSafariGuide | null>(null);
  const [editingReview, setEditingReview] = useState<TravelerReview | null>(null);
  const [editingSighting, setEditingSighting] = useState<WildlifeSighting | null>(null);

  // Dam status form state
  const [damFeet, setDamFeet] = useState('48.5');
  const [damGates, setDamGates] = useState('0');
  const [damInflow, setDamInflow] = useState<InflowStatus>('steady');
  const [damNote, setDamNote] = useState('');
  const [damSource, setDamSource] = useState('Irrigation Dept Pali / Local Update');

  // Keep /admin strictly noindex/nofollow so search engines never index it
  useEffect(() => {
    const prevTitle = document.title;
    document.title = isAdmin ? 'Admin Console — JAWAI CONNECT' : 'Private Area — JAWAI CONNECT';
    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !robotsMeta;
    const prevContent = robotsMeta?.getAttribute('content') ?? '';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = prevTitle;
      if (robotsMeta) {
        if (created) {
          robotsMeta.remove();
        } else {
          robotsMeta.setAttribute('content', prevContent);
        }
      }
    };
  }, [isAdmin]);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setBannerError(null);
    try {
      const [inqList, drvList, revList, sgtList] = await Promise.all([
        fetchAllInquiriesForAdmin(),
        fetchAllLocalGuidesForAdmin(),
        fetchAllReviewsForAdmin(),
        fetchAllSightingsForAdmin(),
      ]);
      setInquiries(inqList);
      setDrivers(drvList);
      setReviews(revList);
      setSightings(sgtList);
    } catch (err) {
      setBannerError(
        err instanceof Error
          ? err.message
          : 'Could not load admin data. Please verify your connection and try again.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    void loadAllAdminData();
    const unsub = subscribeDamStatus((rec) => {
      setDamRecord(rec);
      setDamFeet(String(rec.currentFeet));
      setDamGates(String(rec.gatesOpen));
      setDamInflow(rec.inflowStatus);
      setDamNote(rec.rainfallNote);
      setDamSource(rec.sourceLabel);
    });
    return () => unsub();
  }, [authReady, isAdmin, loadAllAdminData]);

  const notify = (msg: string) => {
    setBannerError(null);
    setBannerSuccess(msg);
  };

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (inquiryTypeFilter !== 'all' && item.type !== inquiryTypeFilter) return false;
      if (inquiryStatusFilter !== 'all' && item.status !== inquiryStatusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.propertyName.toLowerCase().includes(q) ||
        item.locationArea.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.query.toLowerCase().includes(q)
      );
    });
  }, [inquiries, inquiryTypeFilter, inquiryStatusFilter, inquirySearch]);

  const filteredDrivers = useMemo(
    () =>
      driverStatusFilter === 'all'
        ? drivers
        : drivers.filter((d) => d.status === driverStatusFilter),
    [drivers, driverStatusFilter]
  );

  const filteredReviews = useMemo(
    () =>
      reviewStatusFilter === 'all'
        ? reviews
        : reviews.filter((r) => r.status === reviewStatusFilter),
    [reviews, reviewStatusFilter]
  );

  const filteredSightings = useMemo(
    () =>
      sightingStatusFilter === 'all'
        ? sightings
        : sightings.filter((s) => s.status === sightingStatusFilter),
    [sightings, sightingStatusFilter]
  );

  const counts = useMemo(
    () => ({
      newInquiries: inquiries.filter((i) => i.status === 'new').length,
      pendingDrivers: drivers.filter((d) => d.status === 'pending').length,
      pendingReviews: reviews.filter((r) => r.status === 'pending').length,
      pendingSightings: sightings.filter((s) => s.status === 'pending').length,
    }),
    [inquiries, drivers, reviews, sightings]
  );

  // Inquiry Actions
  const handleInquiryStatus = async (item: AdminInquiryRecord, status: InquiryRecordStatus) => {
    setBusyKey(`inq:${item.id}`);
    setBannerError(null);
    try {
      await updateInquiryAdmin(item.id, { status });
      setInquiries((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status, updatedAtMs: Date.now() } : row))
      );
      notify(`Inquiry ${item.referenceId} marked as ${status}.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to update inquiry.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveInquiryEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInquiry) return;
    setBusyKey(`inq:${editingInquiry.id}`);
    setBannerError(null);
    try {
      await updateInquiryAdmin(editingInquiry.id, {
        name: editingInquiry.name,
        city: editingInquiry.city,
        mobile: editingInquiry.mobile,
        email: editingInquiry.email,
        propertyName: editingInquiry.propertyName,
        locationArea: editingInquiry.locationArea,
        vehicleModel: editingInquiry.vehicleModel,
        query: editingInquiry.query,
        status: editingInquiry.status,
        adminNote: editingInquiry.adminNote,
      });
      setInquiries((prev) =>
        prev.map((row) =>
          row.id === editingInquiry.id ? { ...editingInquiry, updatedAtMs: Date.now() } : row
        )
      );
      setEditingInquiry(null);
      notify(`Inquiry ${editingInquiry.referenceId} updated.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not save inquiry edits.');
    } finally {
      setBusyKey(null);
    }
  };

  const handlePublishDriverFromInquiry = async (item: AdminInquiryRecord) => {
    if (!user) return;
    const phone = normalizeIndianPhone(item.mobile);
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      setBannerError(
        `Cannot auto-publish driver "${item.name}": valid 10-digit Indian mobile number is required (current: "${item.mobile || 'empty'}"). Edit the mobile number first.`
      );
      return;
    }
    const safeBio =
      item.query.trim().length >= 15
        ? item.query.trim()
        : `${item.name} — verified local Jawai 4x4 safari driver & guide based in ${item.locationArea || item.city || 'Jawai'}.`;
    setBusyKey(`pub:${item.id}`);
    setBannerError(null);
    try {
      await submitLocalGuideProfile({
        authorUid: user.uid,
        fullName: item.name,
        villageZone: mapAreaToGuideZone(item.locationArea || item.city),
        roleType: mapRoleToGuideRole(item.driverRole),
        vehicleModel: item.vehicleModel || '4x4 Open Gypsy',
        experienceYears: item.experienceYears || 2,
        languages: item.languagesSpoken || 'English, Marwari',
        businessPhone: phone,
        whatsappEnabled: item.whatsappEnabled,
        bio: safeBio,
        autoApprove: true,
      });
      await updateInquiryAdmin(item.id, {
        status: 'resolved',
        adminNote: item.adminNote || 'Published to live Local Drivers directory.',
      });
      await loadAllAdminData();
      notify(`${item.name} published live to Local Drivers directory and inquiry marked resolved.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to publish driver profile.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteInquiry = async (item: AdminInquiryRecord) => {
    setBusyKey(`inq:${item.id}`);
    setBannerError(null);
    try {
      await deleteInquiryAdmin(item.id);
      setInquiries((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteKey(null);
      notify(`Inquiry ${item.referenceId} permanently deleted.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to delete inquiry.');
    } finally {
      setBusyKey(null);
    }
  };

  // Driver Actions
  const handleDriverModerate = async (item: LocalSafariGuide, nextStatus: GuideStatus) => {
    setBusyKey(`drv:${item.id}`);
    setBannerError(null);
    try {
      await moderateLocalGuide(item.id, nextStatus, item.adminNote);
      setDrivers((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
      notify(`Driver "${item.fullName}" set to ${nextStatus}.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to moderate driver.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveDriverEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDriver) return;
    setBusyKey(`drv:${editingDriver.id}`);
    setBannerError(null);
    try {
      await updateLocalGuideAdmin(editingDriver.id, {
        fullName: editingDriver.fullName,
        villageZone: editingDriver.villageZone,
        roleType: editingDriver.roleType,
        vehicleModel: editingDriver.vehicleModel,
        experienceYears: editingDriver.experienceYears,
        languages: editingDriver.languages,
        businessPhone: editingDriver.businessPhone,
        whatsappEnabled: editingDriver.whatsappEnabled,
        bio: editingDriver.bio,
        status: editingDriver.status,
        adminNote: editingDriver.adminNote,
      });
      setDrivers((prev) =>
        prev.map((row) =>
          row.id === editingDriver.id ? { ...editingDriver, updatedAtMs: Date.now() } : row
        )
      );
      setEditingDriver(null);
      notify(`Driver "${editingDriver.fullName}" updated.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update driver profile.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteDriver = async (item: LocalSafariGuide) => {
    setBusyKey(`drv:${item.id}`);
    setBannerError(null);
    try {
      await deleteLocalGuide(item.id);
      setDrivers((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteKey(null);
      notify(`Driver "${item.fullName}" deleted.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to delete driver.');
    } finally {
      setBusyKey(null);
    }
  };

  // Review Actions
  const handleReviewModerate = async (item: TravelerReview, nextStatus: ReviewStatus) => {
    setBusyKey(`rev:${item.id}`);
    setBannerError(null);
    try {
      await moderateTravelerReview(item.id, nextStatus, item.adminNote);
      setReviews((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
      notify(`Review by "${item.authorName}" set to ${nextStatus}.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to moderate review.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveReviewEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    setBusyKey(`rev:${editingReview.id}`);
    setBannerError(null);
    try {
      await updateTravelerReviewAdmin(editingReview.id, {
        authorName: editingReview.authorName,
        city: editingReview.city,
        visitMonth: editingReview.visitMonth,
        rating: editingReview.rating,
        spotTag: editingReview.spotTag,
        safariTip: editingReview.safariTip,
        story: editingReview.story,
        photoUrl: editingReview.photoUrl,
        photoCaption: editingReview.photoCaption,
        status: editingReview.status,
        adminNote: editingReview.adminNote,
      });
      setReviews((prev) =>
        prev.map((row) =>
          row.id === editingReview.id ? { ...editingReview, updatedAtMs: Date.now() } : row
        )
      );
      setEditingReview(null);
      notify(`Review by "${editingReview.authorName}" updated.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update review.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteReview = async (item: TravelerReview) => {
    setBusyKey(`rev:${item.id}`);
    setBannerError(null);
    try {
      await deleteTravelerReview(item.id);
      setReviews((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteKey(null);
      notify(`Review by "${item.authorName}" deleted.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to delete review.');
    } finally {
      setBusyKey(null);
    }
  };

  // Sighting Actions
  const handleSightingModerate = async (item: WildlifeSighting, nextStatus: SightingStatus) => {
    setBusyKey(`sgt:${item.id}`);
    setBannerError(null);
    try {
      await moderateWildlifeSighting(item.id, nextStatus, item.adminNote);
      setSightings((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
      notify(`Sighting report by "${item.reporterName}" set to ${nextStatus}.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to moderate sighting.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveSightingEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSighting) return;
    setBusyKey(`sgt:${editingSighting.id}`);
    setBannerError(null);
    try {
      await updateWildlifeSightingAdmin(editingSighting.id, {
        reporterName: editingSighting.reporterName,
        reporterRole: editingSighting.reporterRole,
        zone: editingSighting.zone,
        species: editingSighting.species,
        session: editingSighting.session,
        sightingDate: editingSighting.sightingDate,
        count: editingSighting.count,
        note: editingSighting.note,
        status: editingSighting.status,
        adminNote: editingSighting.adminNote,
      });
      setSightings((prev) =>
        prev.map((row) =>
          row.id === editingSighting.id ? { ...editingSighting, updatedAtMs: Date.now() } : row
        )
      );
      setEditingSighting(null);
      notify(`Sighting by "${editingSighting.reporterName}" updated.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update sighting.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteSighting = async (item: WildlifeSighting) => {
    setBusyKey(`sgt:${item.id}`);
    setBannerError(null);
    try {
      await deleteWildlifeSighting(item.id);
      setSightings((prev) => prev.filter((row) => row.id !== item.id));
      setConfirmDeleteKey(null);
      notify(`Sighting by "${item.reporterName}" deleted.`);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to delete sighting.');
    } finally {
      setBusyKey(null);
    }
  };

  // Dam Status Save
  const handleSaveDamStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyKey('dam');
    setBannerError(null);
    try {
      await saveDamStatusAdmin({
        currentFeet: Number(damFeet),
        gatesOpen: Number(damGates),
        inflowStatus: damInflow,
        rainfallNote: damNote,
        sourceLabel: damSource,
      });
      notify('Jawai Dam live gauge updated successfully.');
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to save dam gauge.');
    } finally {
      setBusyKey(null);
    }
  };

  // 1. Loading Auth Gate
  if (!authReady) {
    return (
      <main className="max-w-xl mx-auto px-4 py-24 text-center">
        <p className="text-sm text-[#4C524E]">Checking access…</p>
      </main>
    );
  }

  // 2. Unauthenticated Gate (Zero admin preview exposed)
  if (!user) {
    return (
      <main className="max-w-md mx-auto px-4 py-20">
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#E8EFEA] text-[#1C3B2E] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-medium text-[#1A1D1B]">Private Owner Access</h1>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              Sign in with the authorized owner Google account to continue.
            </p>
          </div>
          {authError && (
            <p className="text-xs text-[#7A3E2D] bg-[#F8ECE8] border border-[#7A3E2D]/25 rounded-lg p-3">
              {authError}
            </p>
          )}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={authBusy}
              className="jc-btn-hover w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] cursor-pointer disabled:opacity-60"
            >
              {authBusy ? 'Signing in…' : 'Sign in with Google'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full h-10 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#4C524E] hover:text-[#1A1D1B] cursor-pointer transition-colors"
            >
              Return to JAWAI CONNECT
            </button>
          </div>
        </div>
      </main>
    );
  }

  // 3. Signed-in Non-Admin Gate (Strict denial — zero admin panel visibility)
  if (!isAdmin) {
    return (
      <main className="max-w-md mx-auto px-4 py-20">
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#F8ECE8] text-[#7A3E2D] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl font-medium text-[#1A1D1B]">Access Not Available</h1>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              This private page is restricted to the site owner and is not accessible from your
              current account.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="jc-btn-hover flex-1 h-10 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] cursor-pointer"
            >
              Go to Homepage
            </button>
            <button
              type="button"
              onClick={signOutUser}
              disabled={authBusy}
              className="flex-1 h-10 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#4C524E] hover:text-[#1A1D1B] cursor-pointer transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    );
  }

  // 4. Verified Sole-Owner Admin Console
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Top Bar */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#DDD6C9]">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1C3B2E]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Owner Admin Console</span>
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B]">
            JAWAI CONNECT Management
          </h1>
          <p className="text-xs text-[#4C524E]">
            Signed in as <span className="font-medium text-[#1A1D1B]">{user.email}</span> · Email
            alerts also deliver to{' '}
            <span className="font-medium text-[#1C3B2E]">{OFFICIAL_INQUIRY_EMAIL}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAllAdminData()}
            disabled={loadingData}
            className="jc-btn-hover h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>{loadingData ? 'Refreshing…' : 'Refresh All'}</span>
          </button>
          <button
            type="button"
            onClick={signOutUser}
            disabled={authBusy}
            className="jc-btn-hover h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#EFEAE0] text-xs font-medium text-[#1A1D1B] hover:border-[#7A3E2D] hover:text-[#7A3E2D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* KPI Summary Strip */}
      <section aria-label="Pending queue summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            tab: 'inquiries' as AdminTab,
            label: 'New Inquiries & Listings',
            value: counts.newInquiries,
            total: inquiries.length,
            icon: Inbox,
          },
          {
            tab: 'drivers' as AdminTab,
            label: 'Pending Safari Drivers',
            value: counts.pendingDrivers,
            total: drivers.length,
            icon: Car,
          },
          {
            tab: 'reviews' as AdminTab,
            label: 'Pending Reviews',
            value: counts.pendingReviews,
            total: reviews.length,
            icon: MessageSquareText,
          },
          {
            tab: 'sightings' as AdminTab,
            label: 'Pending Sightings',
            value: counts.pendingSightings,
            total: sightings.length,
            icon: Binoculars,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          const active = activeTab === kpi.tab;
          return (
            <button
              key={kpi.tab}
              type="button"
              onClick={() => setActiveTab(kpi.tab)}
              className={`jc-card-hover text-left rounded-xl border p-4 cursor-pointer ${
                active
                  ? 'border-[#1C3B2E] bg-[#E8EFEA]/65'
                  : 'border-[#DDD6C9] bg-[#FDFCF9]'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[#4C524E]">
                <span className="font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-serif text-3xl font-medium text-[#1A1D1B] tabular-nums">
                  {kpi.value}
                </span>
                <span className="text-xs text-[#4C524E]">of {kpi.total} total</span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Feedback Banners */}
      {bannerError && (
        <div className="rounded-xl border border-[#7A3E2D]/30 bg-[#F8ECE8] px-4 py-3 text-sm text-[#7A3E2D] flex items-start justify-between gap-3">
          <span>{bannerError}</span>
          <button
            type="button"
            onClick={() => setBannerError(null)}
            aria-label="Dismiss error"
            className="cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {bannerSuccess && (
        <div className="rounded-xl border border-[#1C3B2E]/30 bg-[#E8EFEA] px-4 py-3 text-sm text-[#1C3B2E] flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{bannerSuccess}</span>
          </span>
          <button
            type="button"
            onClick={() => setBannerSuccess(null)}
            aria-label="Dismiss notice"
            className="cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Admin Navigation Tabs */}
      <nav
        aria-label="Admin sections"
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#DDD6C9]"
      >
        {[
          { id: 'inquiries' as AdminTab, label: `Inquiries & Listings (${inquiries.length})`, icon: Inbox },
          { id: 'drivers' as AdminTab, label: `Safari Drivers (${drivers.length})`, icon: Car },
          { id: 'reviews' as AdminTab, label: `Reviews (${reviews.length})`, icon: MessageSquareText },
          { id: 'sightings' as AdminTab, label: `Sightings (${sightings.length})`, icon: Binoculars },
          { id: 'dam' as AdminTab, label: 'Dam Live Gauge', icon: Droplets },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'jc-chip-hover border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: INQUIRIES, PROPERTY LISTINGS, DRIVER APPLICATIONS & MAP CORRECTIONS */}
      {activeTab === 'inquiries' && (
        <section className="space-y-5">
          {/* Filters */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Types' },
                  { id: 'visitor', label: 'Visitor' },
                  { id: 'property_listing', label: 'Property Listings' },
                  { id: 'driver_registration', label: 'Driver Apps' },
                  { id: 'correction', label: 'Corrections' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setInquiryTypeFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    inquiryTypeFilter === f.id
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'jc-chip-hover border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={inquiryStatusFilter}
                onChange={(e) =>
                  setInquiryStatusFilter(e.target.value as 'all' | InquiryRecordStatus)
                }
                aria-label="Filter inquiries by status"
                className="h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs text-[#1A1D1B]"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="resolved">Resolved</option>
                <option value="archived">Archived</option>
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#4C524E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search name, ref, mobile…"
                  className="h-9 pl-8 pr-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs text-[#1A1D1B] w-52 focus:outline-none focus:border-[#1C3B2E]"
                />
              </div>
            </div>
          </div>

          {filteredInquiries.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center space-y-2">
              <p className="font-serif text-lg text-[#1A1D1B]">No inquiries found yet</p>
              <p className="text-xs text-[#4C524E] max-w-md mx-auto">
                Every new visitor inquiry, hotel/property listing, safari driver registration, and
                map correction submitted on JAWAI CONNECT will appear here automatically and also
                deliver to {OFFICIAL_INQUIRY_EMAIL}.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInquiries.map((item) => {
                const isEditing = editingInquiry?.id === item.id;
                const deleteKey = `inq:${item.id}`;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-[#1C3B2E]">
                            {item.referenceId}
                          </span>
                          <span className="px-2 py-0.5 rounded border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] font-medium">
                            {inquiryTypeLabel(item.type)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase tracking-wide ${statusChipClass(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                          <span className="text-[#4C524E]">{formatDateTime(item.createdAtMs)}</span>
                        </div>
                        <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                          {item.propertyName ? `${item.propertyName} — ${item.name}` : item.name}
                        </h2>
                      </div>

                      {/* Quick Contact Buttons */}
                      <div className="flex flex-wrap items-center gap-2">
                        {item.mobile && (
                          <a
                            href={`tel:${item.mobile.replace(/[^\d+]/g, '')}`}
                            className="jc-chip-hover inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1C3B2E]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{item.mobile}</span>
                          </a>
                        )}
                        {item.email && (
                          <a
                            href={`mailto:${item.email}`}
                            className="jc-chip-hover inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1C3B2E]"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{item.email}</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs bg-[#F7F4EE]/80 rounded-lg p-3 border border-[#EFEAE0]">
                      {(item.locationArea || item.city) && (
                        <div>
                          <span className="text-[#4C524E]">Location / City: </span>
                          <span className="font-medium text-[#1A1D1B]">
                            {item.locationArea || item.city}
                          </span>
                        </div>
                      )}
                      {item.propertyType && (
                        <div>
                          <span className="text-[#4C524E]">Property Type: </span>
                          <span className="font-medium text-[#1A1D1B]">{item.propertyType}</span>
                        </div>
                      )}
                      {item.listingPlan && (
                        <div>
                          <span className="text-[#4C524E]">Listing Plan: </span>
                          <span className="font-medium text-[#1C3B2E] uppercase">
                            {item.listingPlan}
                          </span>
                        </div>
                      )}
                      {item.driverRole && (
                        <div>
                          <span className="text-[#4C524E]">Driver Role: </span>
                          <span className="font-medium text-[#1A1D1B]">{item.driverRole}</span>
                        </div>
                      )}
                      {item.vehicleModel && (
                        <div>
                          <span className="text-[#4C524E]">Vehicle: </span>
                          <span className="font-medium text-[#1A1D1B]">
                            {item.vehicleModel} ({item.experienceYears} yrs)
                          </span>
                        </div>
                      )}
                      {item.languagesSpoken && (
                        <div>
                          <span className="text-[#4C524E]">Languages: </span>
                          <span className="font-medium text-[#1A1D1B]">{item.languagesSpoken}</span>
                        </div>
                      )}
                      {item.requestType && (
                        <div>
                          <span className="text-[#4C524E]">Request: </span>
                          <span className="font-medium text-[#1A1D1B]">{item.requestType}</span>
                        </div>
                      )}
                      {item.websiteOrSocial && (
                        <div className="truncate">
                          <span className="text-[#4C524E]">Website/Social: </span>
                          <span className="font-medium text-[#1A1D1B]">{item.websiteOrSocial}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-[#1A1D1B]/90 leading-relaxed whitespace-pre-line">
                      {item.query}
                    </p>

                    {item.adminNote && !isEditing && (
                      <p className="text-xs text-[#1C3B2E] bg-[#E8EFEA]/60 border border-[#1C3B2E]/20 rounded-lg px-3 py-2">
                        <span className="font-semibold">Admin Note:</span> {item.adminNote}
                      </p>
                    )}

                    {/* Inline Edit Form */}
                    {isEditing && editingInquiry && (
                      <form
                        onSubmit={handleSaveInquiryEdit}
                        className="rounded-xl border border-[#1C3B2E]/30 bg-[#F7F4EE] p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Name</span>
                            <input
                              type="text"
                              value={editingInquiry.name}
                              onChange={(e) =>
                                setEditingInquiry({ ...editingInquiry, name: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Mobile / WhatsApp</span>
                            <input
                              type="text"
                              value={editingInquiry.mobile}
                              onChange={(e) =>
                                setEditingInquiry({ ...editingInquiry, mobile: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Status</span>
                            <select
                              value={editingInquiry.status}
                              onChange={(e) =>
                                setEditingInquiry({
                                  ...editingInquiry,
                                  status: e.target.value as InquiryRecordStatus,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="resolved">Resolved</option>
                              <option value="archived">Archived</option>
                            </select>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Email</span>
                            <input
                              type="text"
                              value={editingInquiry.email}
                              onChange={(e) =>
                                setEditingInquiry({ ...editingInquiry, email: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Location / City</span>
                            <input
                              type="text"
                              value={editingInquiry.locationArea || editingInquiry.city}
                              onChange={(e) =>
                                setEditingInquiry({
                                  ...editingInquiry,
                                  locationArea: e.target.value,
                                  city: e.target.value,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                        </div>
                        <label className="block space-y-1 text-xs">
                          <span className="font-medium text-[#4C524E]">Message / Details</span>
                          <textarea
                            rows={3}
                            value={editingInquiry.query}
                            onChange={(e) =>
                              setEditingInquiry({ ...editingInquiry, query: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            required
                          />
                        </label>
                        <label className="block space-y-1 text-xs">
                          <span className="font-medium text-[#4C524E]">Private Admin Note</span>
                          <input
                            type="text"
                            value={editingInquiry.adminNote}
                            onChange={(e) =>
                              setEditingInquiry({ ...editingInquiry, adminNote: e.target.value })
                            }
                            placeholder="Follow-up note, quoted rate, verification status…"
                            className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                          />
                        </label>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="submit"
                            disabled={busyKey === `inq:${item.id}`}
                            className="jc-btn-hover h-9 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingInquiry(null)}
                            className="h-9 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs font-medium text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.status !== 'contacted' && (
                          <button
                            type="button"
                            disabled={busyKey === `inq:${item.id}`}
                            onClick={() => void handleInquiryStatus(item, 'contacted')}
                            className="jc-chip-hover h-8 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1A1D1B] cursor-pointer"
                          >
                            Mark Contacted
                          </button>
                        )}
                        {item.status !== 'resolved' && (
                          <button
                            type="button"
                            disabled={busyKey === `inq:${item.id}`}
                            onClick={() => void handleInquiryStatus(item, 'resolved')}
                            className="jc-btn-hover h-8 px-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mark Resolved</span>
                          </button>
                        )}
                        {item.type === 'driver_registration' && item.status !== 'resolved' && (
                          <button
                            type="button"
                            disabled={busyKey === `pub:${item.id}`}
                            onClick={() => void handlePublishDriverFromInquiry(item)}
                            className="jc-btn-hover h-8 px-3 rounded-lg border border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Approve &amp; Publish to Drivers</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingInquiry(isEditing ? null : { ...item })}
                          className="jc-chip-hover h-8 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      {confirmDeleteKey === deleteKey ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyKey === `inq:${item.id}`}
                            onClick={() => void handleDeleteInquiry(item)}
                            className="h-8 px-3 rounded-lg bg-[#7A3E2D] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="h-8 px-2.5 rounded-lg border border-[#DDD6C9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(deleteKey)}
                          className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: LOCAL SAFARI DRIVERS DIRECTORY */}
      {activeTab === 'drivers' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDriverStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    driverStatusFilter === st
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'jc-chip-hover border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/drivers')}
              className="text-xs font-medium text-[#1C3B2E] hover:underline cursor-pointer"
            >
              View Public Drivers Page →
            </button>
          </div>

          {filteredDrivers.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center text-sm text-[#4C524E]">
              No safari driver profiles match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDrivers.map((drv) => {
                const isEditing = editingDriver?.id === drv.id;
                const deleteKey = `drv:${drv.id}`;
                return (
                  <article
                    key={drv.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${statusChipClass(
                              drv.status
                            )}`}
                          >
                            {drv.status}
                          </span>
                          <span className="text-[#4C524E]">{drv.villageZone}</span>
                          <span>·</span>
                          <span className="text-[#4C524E]">{drv.roleType}</span>
                          <span>·</span>
                          <span className="font-mono text-[#1C3B2E]">+91 {drv.businessPhone}</span>
                        </div>
                        <h3 className="font-serif text-xl font-medium text-[#1A1D1B] mt-1">
                          {drv.fullName}
                        </h3>
                        <p className="text-xs text-[#4C524E]">
                          {drv.vehicleModel} · {drv.experienceYears} yrs · {drv.languages}
                        </p>
                      </div>
                      <span className="text-xs text-[#4C524E]">
                        {formatDateTime(drv.createdAtMs)}
                      </span>
                    </div>

                    <p className="text-sm text-[#1A1D1B]/90 leading-relaxed">{drv.bio}</p>

                    {isEditing && editingDriver && (
                      <form
                        onSubmit={handleSaveDriverEdit}
                        className="rounded-xl border border-[#1C3B2E]/30 bg-[#F7F4EE] p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Full Name</span>
                            <input
                              type="text"
                              value={editingDriver.fullName}
                              onChange={(e) =>
                                setEditingDriver({ ...editingDriver, fullName: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Village Zone</span>
                            <select
                              value={editingDriver.villageZone}
                              onChange={(e) =>
                                setEditingDriver({
                                  ...editingDriver,
                                  villageZone: e.target.value as GuideVillageZone,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              {GUIDE_VILLAGE_ZONES.map((z) => (
                                <option key={z.id} value={z.id}>
                                  {z.en}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Role</span>
                            <select
                              value={editingDriver.roleType}
                              onChange={(e) =>
                                setEditingDriver({
                                  ...editingDriver,
                                  roleType: e.target.value as GuideRoleType,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              {GUIDE_ROLE_TYPES.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.en}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Vehicle</span>
                            <input
                              type="text"
                              value={editingDriver.vehicleModel}
                              onChange={(e) =>
                                setEditingDriver({ ...editingDriver, vehicleModel: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">10-Digit Mobile</span>
                            <input
                              type="text"
                              value={editingDriver.businessPhone}
                              onChange={(e) =>
                                setEditingDriver({
                                  ...editingDriver,
                                  businessPhone: e.target.value,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Experience (yrs)</span>
                            <input
                              type="number"
                              min={0}
                              max={50}
                              value={editingDriver.experienceYears}
                              onChange={(e) =>
                                setEditingDriver({
                                  ...editingDriver,
                                  experienceYears: Number(e.target.value) || 0,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Status</span>
                            <select
                              value={editingDriver.status}
                              onChange={(e) =>
                                setEditingDriver({
                                  ...editingDriver,
                                  status: e.target.value as GuideStatus,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Languages</span>
                            <input
                              type="text"
                              value={editingDriver.languages}
                              onChange={(e) =>
                                setEditingDriver({ ...editingDriver, languages: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Admin Note</span>
                            <input
                              type="text"
                              value={editingDriver.adminNote}
                              onChange={(e) =>
                                setEditingDriver({ ...editingDriver, adminNote: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                        </div>
                        <label className="block space-y-1 text-xs">
                          <span className="font-medium text-[#4C524E]">Bio</span>
                          <textarea
                            rows={2}
                            value={editingDriver.bio}
                            onChange={(e) =>
                              setEditingDriver({ ...editingDriver, bio: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            required
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={busyKey === `drv:${drv.id}`}
                            className="jc-btn-hover h-9 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Save Driver
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDriver(null)}
                            className="h-9 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {drv.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={busyKey === `drv:${drv.id}`}
                            onClick={() => void handleDriverModerate(drv, 'approved')}
                            className="jc-btn-hover h-8 px-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {drv.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={busyKey === `drv:${drv.id}`}
                            onClick={() => void handleDriverModerate(drv, 'rejected')}
                            className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 bg-[#FDFCF9] text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingDriver(isEditing ? null : { ...drv })}
                          className="jc-chip-hover h-8 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      {confirmDeleteKey === deleteKey ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteDriver(drv)}
                            className="h-8 px-3 rounded-lg bg-[#7A3E2D] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="h-8 px-2.5 rounded-lg border border-[#DDD6C9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(deleteKey)}
                          className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: TRAVELER REVIEWS */}
      {activeTab === 'reviews' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setReviewStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    reviewStatusFilter === st
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'jc-chip-hover border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/reviews')}
              className="text-xs font-medium text-[#1C3B2E] hover:underline cursor-pointer"
            >
              View Public Reviews Page →
            </button>
          </div>

          {filteredReviews.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center text-sm text-[#4C524E]">
              No reviews match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((rev) => {
                const isEditing = editingReview?.id === rev.id;
                const deleteKey = `rev:${rev.id}`;
                return (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${statusChipClass(
                              rev.status
                            )}`}
                          >
                            {rev.status}
                          </span>
                          <span className="font-medium text-[#1C3B2E]">{rev.rating}/5 ★</span>
                          <span>·</span>
                          <span className="text-[#4C524E]">{rev.spotTag}</span>
                          <span>·</span>
                          <span className="text-[#4C524E]">{rev.visitMonth}</span>
                        </div>
                        <h3 className="font-serif text-xl font-medium text-[#1A1D1B] mt-1">
                          {rev.authorName}{' '}
                          <span className="text-sm font-sans text-[#4C524E]">({rev.city})</span>
                        </h3>
                      </div>
                      <span className="text-xs text-[#4C524E]">
                        {formatDateTime(rev.createdAtMs)}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#1C3B2E]">Tip: {rev.safariTip}</p>
                    <p className="text-sm text-[#1A1D1B]/90 leading-relaxed whitespace-pre-line">
                      {rev.story}
                    </p>

                    {isEditing && editingReview && (
                      <form
                        onSubmit={handleSaveReviewEdit}
                        className="rounded-xl border border-[#1C3B2E]/30 bg-[#F7F4EE] p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Author</span>
                            <input
                              type="text"
                              value={editingReview.authorName}
                              onChange={(e) =>
                                setEditingReview({ ...editingReview, authorName: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">City</span>
                            <input
                              type="text"
                              value={editingReview.city}
                              onChange={(e) =>
                                setEditingReview({ ...editingReview, city: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Spot Tag</span>
                            <select
                              value={editingReview.spotTag}
                              onChange={(e) =>
                                setEditingReview({
                                  ...editingReview,
                                  spotTag: e.target.value as ReviewSpotTag,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              {SPOT_TAGS.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.en}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Status</span>
                            <select
                              value={editingReview.status}
                              onChange={(e) =>
                                setEditingReview({
                                  ...editingReview,
                                  status: e.target.value as ReviewStatus,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Safari Tip</span>
                            <input
                              type="text"
                              value={editingReview.safariTip}
                              onChange={(e) =>
                                setEditingReview({ ...editingReview, safariTip: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Admin Note</span>
                            <input
                              type="text"
                              value={editingReview.adminNote}
                              onChange={(e) =>
                                setEditingReview({ ...editingReview, adminNote: e.target.value })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                        </div>
                        <label className="block space-y-1 text-xs">
                          <span className="font-medium text-[#4C524E]">Story</span>
                          <textarea
                            rows={3}
                            value={editingReview.story}
                            onChange={(e) =>
                              setEditingReview({ ...editingReview, story: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            required
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={busyKey === `rev:${rev.id}`}
                            className="jc-btn-hover h-9 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Save Review
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingReview(null)}
                            className="h-9 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {rev.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={busyKey === `rev:${rev.id}`}
                            onClick={() => void handleReviewModerate(rev, 'approved')}
                            className="jc-btn-hover h-8 px-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {rev.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={busyKey === `rev:${rev.id}`}
                            onClick={() => void handleReviewModerate(rev, 'rejected')}
                            className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 bg-[#FDFCF9] text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingReview(isEditing ? null : { ...rev })}
                          className="jc-chip-hover h-8 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      {confirmDeleteKey === deleteKey ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteReview(rev)}
                            className="h-8 px-3 rounded-lg bg-[#7A3E2D] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="h-8 px-2.5 rounded-lg border border-[#DDD6C9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(deleteKey)}
                          className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: WILDLIFE SIGHTINGS */}
      {activeTab === 'sightings' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSightingStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    sightingStatusFilter === st
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'jc-chip-hover border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/sightings')}
              className="text-xs font-medium text-[#1C3B2E] hover:underline cursor-pointer"
            >
              View Public Sightings Board →
            </button>
          </div>

          {filteredSightings.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center text-sm text-[#4C524E]">
              No wildlife sightings match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSightings.map((sgt) => {
                const isEditing = editingSighting?.id === sgt.id;
                const deleteKey = `sgt:${sgt.id}`;
                return (
                  <article
                    key={sgt.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${statusChipClass(
                              sgt.status
                            )}`}
                          >
                            {sgt.status}
                          </span>
                          <span className="font-medium text-[#1C3B2E]">{sgt.species}</span>
                          <span>·</span>
                          <span className="text-[#4C524E]">{sgt.zone}</span>
                          <span>·</span>
                          <span className="text-[#4C524E]">
                            {sgt.sightingDate} ({sgt.session}) · Count: {sgt.count}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-medium text-[#1A1D1B] mt-1">
                          Reported by {sgt.reporterName} ({sgt.reporterRole})
                        </h3>
                      </div>
                      <span className="text-xs text-[#4C524E]">
                        {formatDateTime(sgt.createdAtMs)}
                      </span>
                    </div>

                    <p className="text-sm text-[#1A1D1B]/90 leading-relaxed">{sgt.note}</p>

                    {isEditing && editingSighting && (
                      <form
                        onSubmit={handleSaveSightingEdit}
                        className="rounded-xl border border-[#1C3B2E]/30 bg-[#F7F4EE] p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Reporter</span>
                            <input
                              type="text"
                              value={editingSighting.reporterName}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  reporterName: e.target.value,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Zone</span>
                            <select
                              value={editingSighting.zone}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  zone: e.target.value as SightingZone,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              {SIGHTING_ZONES.map((z) => (
                                <option key={z.id} value={z.id}>
                                  {z.en}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Species</span>
                            <select
                              value={editingSighting.species}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  species: e.target.value as SightingSpecies,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              {SIGHTING_SPECIES.map((sp) => (
                                <option key={sp.id} value={sp.id}>
                                  {sp.en}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Status</span>
                            <select
                              value={editingSighting.status}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  status: e.target.value as SightingStatus,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Role</span>
                            <select
                              value={editingSighting.reporterRole}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  reporterRole: e.target.value as SightingReporterRole,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              {REPORTER_ROLES.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.en}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Session</span>
                            <select
                              value={editingSighting.session}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  session: e.target.value as SightingSession,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            >
                              <option value="morning">Morning</option>
                              <option value="evening">Evening</option>
                            </select>
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Date</span>
                            <input
                              type="date"
                              value={editingSighting.sightingDate}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  sightingDate: e.target.value,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                              required
                            />
                          </label>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium text-[#4C524E]">Count</span>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={editingSighting.count}
                              onChange={(e) =>
                                setEditingSighting({
                                  ...editingSighting,
                                  count: Number(e.target.value) || 1,
                                })
                              }
                              className="w-full h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            />
                          </label>
                        </div>
                        <label className="block space-y-1 text-xs">
                          <span className="font-medium text-[#4C524E]">Observation Note</span>
                          <textarea
                            rows={2}
                            value={editingSighting.note}
                            onChange={(e) =>
                              setEditingSighting({ ...editingSighting, note: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm"
                            required
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={busyKey === `sgt:${sgt.id}`}
                            className="jc-btn-hover h-9 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Save Sighting
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSighting(null)}
                            className="h-9 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {sgt.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={busyKey === `sgt:${sgt.id}`}
                            onClick={() => void handleSightingModerate(sgt, 'approved')}
                            className="jc-btn-hover h-8 px-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {sgt.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={busyKey === `sgt:${sgt.id}`}
                            onClick={() => void handleSightingModerate(sgt, 'rejected')}
                            className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 bg-[#FDFCF9] text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingSighting(isEditing ? null : { ...sgt })}
                          className="jc-chip-hover h-8 px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      {confirmDeleteKey === deleteKey ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteSighting(sgt)}
                            className="h-8 px-3 rounded-lg bg-[#7A3E2D] text-[#FDFCF9] text-xs font-medium cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="h-8 px-2.5 rounded-lg border border-[#DDD6C9] text-xs text-[#4C524E] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(deleteKey)}
                          className="h-8 px-3 rounded-lg border border-[#7A3E2D]/30 text-xs font-medium text-[#7A3E2D] hover:bg-[#F8ECE8] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: JAWAI DAM LIVE STATUS */}
      {activeTab === 'dam' && (
        <section className="max-w-2xl rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                Update Live Jawai Dam Water Level
              </h2>
              <p className="text-xs text-[#4C524E] mt-1">
                Last saved:{' '}
                {damRecord.updatedAtMs ? formatDateTime(damRecord.updatedAtMs) : 'Baseline default'}
              </p>
            </div>
            <Building2 className="w-5 h-5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
          </div>

          <form onSubmit={handleSaveDamStatus} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#4C524E]">Water Gauge (ft, max 61.25)</span>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="62"
                  value={damFeet}
                  onChange={(e) => setDamFeet(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm"
                  required
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#4C524E]">Open Gates (0–13)</span>
                <input
                  type="number"
                  min="0"
                  max="13"
                  value={damGates}
                  onChange={(e) => setDamGates(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm"
                  required
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-[#4C524E]">Inflow State</span>
                <select
                  value={damInflow}
                  onChange={(e) => setDamInflow(e.target.value as InflowStatus)}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm"
                >
                  <option value="dry-season">Dry Season</option>
                  <option value="steady">Steady</option>
                  <option value="rising">Rising</option>
                  <option value="gates-open">Gates Open</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4C524E]">Source Label</span>
              <input
                type="text"
                value={damSource}
                onChange={(e) => setDamSource(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm"
                required
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4C524E]">Rainfall / Catchment Note</span>
              <textarea
                rows={3}
                value={damNote}
                onChange={(e) => setDamNote(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm"
              />
            </label>

            <button
              type="submit"
              disabled={busyKey === 'dam'}
              className="jc-btn-hover h-11 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] cursor-pointer disabled:opacity-60"
            >
              {busyKey === 'dam' ? 'Saving…' : 'Publish Live Dam Reading'}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
