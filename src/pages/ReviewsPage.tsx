import { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';
import { getRouteSeoData } from '../data/seoRoutes';
import {
  deleteTravelerReview,
  fetchAllReviewsForAdmin,
  fetchApprovedReviews,
  fetchMyReviews,
  moderateTravelerReview,
  REVIEW_BOUNDS,
  SPOT_TAGS,
  submitTravelerReview,
  validateReviewInput,
  type ReviewSpotTag,
  type ReviewStatus,
  type TravelerReview,
} from '../services/reviewsService';

interface ReviewsPageProps {
  onNavigate: (path: string) => void;
}

type ActiveTab = 'wall' | 'submit' | 'admin';

export function ReviewsPage({ onNavigate }: ReviewsPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const { user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOutUser } =
    useAuth();

  useSeo(getRouteSeoData('/reviews', window.location.origin, lang));

  const [activeTab, setActiveTab] = useState<ActiveTab>('wall');
  const [spotFilter, setSpotFilter] = useState<ReviewSpotTag | 'all'>('all');
  const [approvedReviews, setApprovedReviews] = useState<TravelerReview[]>([]);
  const [myReviews, setMyReviews] = useState<TravelerReview[]>([]);
  const [adminReviews, setAdminReviews] = useState<TravelerReview[]>([]);
  const [loadingWall, setLoadingWall] = useState(true);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({});
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    url: string;
    caption: string;
    author: string;
  } | null>(null);

  // Form state
  const [authorName, setAuthorName] = useState('');
  const [city, setCity] = useState('');
  const [visitMonth, setVisitMonth] = useState(() =>
    new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  );
  const [rating, setRating] = useState<number>(5);
  const [spotTag, setSpotTag] = useState<ReviewSpotTag>('leopard-safari');
  const [safariTip, setSafariTip] = useState('');
  const [story, setStory] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<'approved' | 'pending' | null>(null);

  // Admin moderation busy state
  const [moderatingId, setModeratingId] = useState<string | null>(null);
  const [adminStatusFilter, setAdminStatusFilter] = useState<'all' | ReviewStatus>('pending');
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName.slice(0, REVIEW_BOUNDS.authorNameMax));
    }
  }, [user, authorName]);

  const loadApprovedWall = useCallback(async () => {
    setLoadingWall(true);
    setLoadError(null);
    try {
      const items = await fetchApprovedReviews();
      setApprovedReviews(items);
    } catch {
      setLoadError(
        isHi
          ? 'यात्री अनुभव लोड करने में समस्या आई। कृपया पेज रिफ्रेश करें।'
          : 'Could not load traveler reviews right now. Please refresh to try again.'
      );
    } finally {
      setLoadingWall(false);
    }
  }, [isHi]);

  const loadUserSubmissions = useCallback(async () => {
    if (!authReady || !user) {
      setMyReviews([]);
      return;
    }
    try {
      const mine = await fetchMyReviews(user.uid);
      setMyReviews(mine);
    } catch {
      // Non-blocking
    }
  }, [authReady, user]);

  const loadAdminQueue = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setAdminReviews([]);
      return;
    }
    setLoadingAdmin(true);
    setAdminError(null);
    try {
      const all = await fetchAllReviewsForAdmin();
      setAdminReviews(all);
    } catch {
      setAdminError(
        isHi
          ? 'एडमिन क्यू लोड नहीं हो सकी। कृपया दोबारा लॉग-इन करें या पेज रिफ्रेश करें।'
          : 'Could not load admin moderation queue. Please refresh or sign in again.'
      );
    } finally {
      setLoadingAdmin(false);
    }
  }, [authReady, isAdmin, isHi]);

  useEffect(() => {
    void loadApprovedWall();
  }, [loadApprovedWall]);

  useEffect(() => {
    void loadUserSubmissions();
  }, [loadUserSubmissions]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminQueue();
    }
  }, [isAdmin, loadAdminQueue]);

  const spotLabel = (tag: ReviewSpotTag) => {
    const found = SPOT_TAGS.find((s) => s.id === tag);
    return found ? (isHi ? found.hi : found.en) : tag;
  };

  const statusLabel = (status: ReviewStatus) => {
    if (status === 'approved') return isHi ? 'प्रकाशित (Approved)' : 'Approved';
    if (status === 'rejected') return isHi ? 'अस्वीकृत (Rejected)' : 'Rejected';
    return isHi ? 'एडमिन स्वीकृति लंबित' : 'Pending Admin Approval';
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccess(null);

    if (!user) {
      setFormError(
        isHi
          ? 'समीक्षा या फ़ोटो सबमिट करने के लिए पहले Google से साइन-इन करें।'
          : 'Please sign in with Google before submitting your review.'
      );
      return;
    }

    const validationError = validateReviewInput(
      { authorName, city, visitMonth, rating, spotTag, safariTip, story, photoUrl, photoCaption },
      isHi
    );
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitTravelerReview({
        authorUid: user.uid,
        authorName,
        city,
        visitMonth,
        rating,
        spotTag,
        safariTip,
        story,
        photoUrl,
        photoCaption,
        autoApprove: isAdmin,
      });

      setSubmitSuccess(isAdmin ? 'approved' : 'pending');
      setCity('');
      setSafariTip('');
      setStory('');
      setPhotoUrl('');
      setPhotoCaption('');
      setRating(5);
      await Promise.all([loadApprovedWall(), loadUserSubmissions(), isAdmin ? loadAdminQueue() : Promise.resolve()]);
    } catch {
      setFormError(
        isHi
          ? 'अनुभव सेव करने में समस्या आई। कृपया फ़ोटो लिंक व विवरण जाँचकर पुनः प्रयास करें।'
          : 'Could not save your review right now. Please verify your fields and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (reviewId: string, nextStatus: ReviewStatus) => {
    setModeratingId(reviewId);
    setAdminError(null);
    try {
      await moderateTravelerReview(reviewId, nextStatus);
      await Promise.all([loadAdminQueue(), loadApprovedWall(), loadUserSubmissions()]);
    } catch {
      setAdminError(
        isHi
          ? 'स्टेटस अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Could not update review status. Please try again.'
      );
    } finally {
      setModeratingId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setModeratingId(reviewId);
    setAdminError(null);
    try {
      await deleteTravelerReview(reviewId);
      await Promise.all([loadAdminQueue(), loadApprovedWall(), loadUserSubmissions()]);
    } catch {
      setAdminError(
        isHi
          ? 'प्रविष्टि हटाई नहीं जा सकी। कृपया पुनः प्रयास करें।'
          : 'Could not delete submission. Please try again.'
      );
    } finally {
      setModeratingId(null);
    }
  };

  const visibleWallReviews =
    spotFilter === 'all'
      ? approvedReviews
      : approvedReviews.filter((r) => r.spotTag === spotFilter);

  const pendingCount = adminReviews.filter((r) => r.status === 'pending').length;
  const approvedCount = adminReviews.filter((r) => r.status === 'approved').length;
  const rejectedCount = adminReviews.filter((r) => r.status === 'rejected').length;

  const filteredAdminReviews =
    adminStatusFilter === 'all'
      ? adminReviews
      : adminReviews.filter((r) => r.status === adminStatusFilter);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: isHi ? 'यात्री अनुभव और फ़ोटो वॉल' : 'Traveler Reviews & Photo Wall' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Header + Auth Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#DDD6C9] pb-10">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi
              ? 'एडमिन सत्यापित यात्री समुदाय · वास्तविक जवाई अनुभव'
              : 'Moderated Traveler Community · Real Jawai Field Notes'}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.3rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई यात्री अनुभव, सफारी टिप्स और वास्तविक फ़ोटो वॉल'
              : 'Jawai Traveler Reviews, Safari Tips & Real Photo Wall'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            {isHi
              ? 'जवाई बांध और बेरा लेपर्ड सफारी घूमकर लौटे यात्रियों के असली अनुभव और तस्वीरें पढ़ें। हर नई प्रविष्टि हमारी टीम की समीक्षा और स्वीकृति के बाद प्रकाशित होती है ताकि जानकारी हमेशा प्रामाणिक रहे।'
              : 'Read genuine safari tips, seasonal notes, and field photos shared by visitors to Jawai Dam and Bera. Every submission is reviewed and approved by our admin desk before appearing publicly.'}
          </p>
        </div>

        {/* Account / Admin Login Box */}
        <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
          {!authReady ? (
            <div className="text-xs text-[#4C524E] inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{isHi ? 'खाता स्थिति जाँची जा रही है...' : 'Checking sign-in status...'}</span>
            </div>
          ) : user ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] px-4 py-3 flex items-center justify-between gap-4 w-full lg:w-auto">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1A1D1B] truncate">
                  {user.displayName || (isHi ? 'सत्यापित यात्री' : 'Verified Traveler')}
                </p>
                <p className="text-[11px] text-[#1C3B2E]">
                  {isAdmin
                    ? isHi
                      ? 'एडमिन मॉडरेटर एक्सेस सक्रिय'
                      : 'Admin Moderator Access'
                    : isHi
                      ? 'Google से लॉग-इन'
                      : 'Signed in with Google'}
                </p>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                className="h-9 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-xs font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHi ? 'लॉग-आउट' : 'Sign Out'}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
            >
              {authBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {isHi ? 'Google से लॉग-इन करें (यात्री / एडमिन)' : 'Sign in with Google (Traveler / Admin)'}
              </span>
            </button>
          )}
          {authError && (
            <p className="text-xs text-[#7A3E2D]" role="alert">
              {authError}
            </p>
          )}
        </div>
      </section>

      {/* Primary Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70">
          <button
            type="button"
            onClick={() => setActiveTab('wall')}
            className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'wall'
                ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                : 'text-[#4C524E] hover:text-[#1A1D1B]'
            }`}
          >
            {isHi
              ? `स्वीकृत अनुभव व फ़ोटो (${approvedReviews.length})`
              : `Approved Wall (${approvedReviews.length})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'submit'
                ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                : 'text-[#4C524E] hover:text-[#1A1D1B]'
            }`}
          >
            {isHi ? 'अपना अनुभव / फ़ोटो भेजें' : 'Share Your Review & Photo'}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`h-10 px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'text-[#1C3B2E] hover:bg-[#FDFCF9]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                {isHi
                  ? `एडमिन अनुमोदन (${pendingCount} लंबित)`
                  : `Admin Approval (${pendingCount} Pending)`}
              </span>
            </button>
          )}
        </div>

        {activeTab === 'wall' && (
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className="h-10 px-4 rounded-lg border border-[#1C3B2E] text-[#1C3B2E] bg-[#FDFCF9] hover:bg-[#E8EFEA] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            {isHi ? '+ अपना जवाई अनुभव लिखें' : '+ Add Your Jawai Experience'}
          </button>
        )}
      </div>

      {/* TAB 1: PUBLIC APPROVED REVIEWS & PHOTO WALL */}
      {activeTab === 'wall' && (
        <section className="space-y-8">
          {/* Spot Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSpotFilter('all')}
              className={`h-9 px-3.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                spotFilter === 'all'
                  ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E]'
              }`}
            >
              {isHi ? 'सभी श्रेणियां' : 'All Highlights'}
            </button>
            {SPOT_TAGS.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => setSpotFilter(tag.id)}
                className={`h-9 px-3.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  spotFilter === tag.id
                    ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E]'
                }`}
              >
                {isHi ? tag.hi : tag.en}
              </button>
            ))}
          </div>

          {loadingWall ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-12 text-center space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#1C3B2E] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#4C524E]">
                {isHi ? 'स्वीकृत यात्री अनुभव लोड हो रहे हैं...' : 'Loading approved traveler stories...'}
              </p>
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-[#7A3E2D]/30 bg-[#FDFCF9] p-8 text-center space-y-3">
              <p className="text-sm text-[#7A3E2D]">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadApprovedWall()}
                className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium cursor-pointer"
              >
                {isHi ? 'पुनः प्रयास करें' : 'Retry'}
              </button>
            </div>
          ) : visibleWallReviews.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 sm:p-14 text-center space-y-4">
              <Camera className="w-8 h-8 text-[#1C3B2E] mx-auto opacity-80" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                {isHi
                  ? 'इस श्रेणी में पहला वास्तविक जवाई अनुभव साझा करें'
                  : 'Be the First to Share a Real Jawai Travel Story'}
              </h2>
              <p className="text-sm text-[#4C524E] max-w-lg mx-auto leading-relaxed">
                {isHi
                  ? 'हम नकली या कॉपी किए गए रिव्यू नहीं दिखाते। यदि आपने जवाई बांध, बेरा सफारी या रणकपुर की यात्रा की है, तो अपनी सफारी टिप और फ़ोटो भेजें — एडमिन अनुमोदन के बाद यह यहाँ लाइव दिखेगी।'
                  : 'We never publish fabricated testimonials. If you have visited Jawai Dam, Bera leopard hills, or the Ranakpur circuit, submit your tip and photo—once approved by our admin desk, it appears live here.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('submit')}
                className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
              >
                {isHi ? 'पहला अनुभव सबमिट करें' : 'Submit First Traveler Review'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleWallReviews.map((item) => {
                const hasPhoto = Boolean(item.photoUrl && !brokenPhotos[item.id]);
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {hasPhoto && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxPhoto({
                              url: item.photoUrl,
                              caption: item.photoCaption || item.safariTip,
                              author: `${item.authorName}, ${item.city}`,
                            })
                          }
                          className="block w-full relative aspect-[4/3] bg-[#EFEAE0] overflow-hidden cursor-pointer group"
                          aria-label={isHi ? 'फ़ोटो बड़ा करके देखें' : 'Enlarge traveler photo'}
                        >
                          <img
                            src={item.photoUrl}
                            alt={item.photoCaption || `${item.authorName} in Jawai`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenPhotos((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          {item.photoCaption && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/80 via-[#1A1D1B]/30 to-transparent px-4 py-2.5 text-left text-[11px] text-[#FDFCF9]">
                              {item.photoCaption}
                            </div>
                          )}
                        </button>
                      )}

                      <div className="p-6 space-y-3.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#4C524E]">
                          <span className="font-medium text-[#1C3B2E]">
                            {spotLabel(item.spotTag)}
                          </span>
                          <div
                            className="inline-flex items-center gap-0.5 text-[#B47A2D]"
                            aria-label={`${item.rating} out of 5 stars`}
                          >
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < item.rating ? 'fill-current' : 'opacity-25'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                            {item.authorName}
                          </h3>
                          <p className="text-xs text-[#4C524E] mt-0.5">
                            {item.city} · {item.visitMonth}
                          </p>
                        </div>

                        <p className="text-sm text-[#1A1D1B] leading-relaxed whitespace-pre-line">
                          {item.story}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 border-t border-[#EFEAE0]">
                      <p className="text-xs text-[#4C524E] leading-relaxed">
                        <strong className="text-[#1C3B2E]">
                          {isHi ? 'सफारी टिप: ' : 'Safari Tip: '}
                        </strong>
                        {item.safariTip}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="pt-4">
            <AdsterraBannerSlot variant="responsive-leaderboard" />
          </div>
        </section>
      )}

      {/* TAB 2: SUBMIT REVIEW & PHOTO FORM + USER'S OWN SUBMISSIONS */}
      {activeTab === 'submit' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                {isHi ? 'अपना जवाई अनुभव और फ़ोटो साझा करें' : 'Share Your Jawai Experience & Photo'}
              </h2>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {isHi
                  ? 'आपका नाम, शहर, सफारी सुझाव और वैकल्पिक फ़ोटो लिंक एडमिन अनुमोदन के बाद पब्लिक वॉल पर दिखेगा। आपका ईमेल पता कभी सार्वजनिक नहीं दिखाया जाता।'
                  : 'Your display name, city, safari tip, and optional photo link are published after admin review. Your email address is never stored or displayed publicly.'}
              </p>
            </div>

            {!user ? (
              <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-6 space-y-4">
                <p className="text-sm text-[#1A1D1B] leading-relaxed">
                  {isHi
                    ? 'स्पैम रोकने और असली यात्रियों को सत्यापित करने के लिए कृपया अपने Google खाते से 1-क्लिक साइन-इन करें।'
                    : 'To prevent spam and verify real travelers, please sign in with Google before submitting.'}
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signInWithGoogle()}
                  className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'Google से जारी रखें' : 'Continue with Google'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4" noValidate>
                {submitSuccess && (
                  <div
                    className="rounded-xl border border-[#1C3B2E]/30 bg-[#E8EFEA]/70 p-4 flex items-start gap-3"
                    role="status"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs sm:text-sm text-[#1A1D1B] leading-relaxed">
                      {submitSuccess === 'approved'
                        ? isHi
                          ? 'आपकी समीक्षा एडमिन के रूप में तुरंत पब्लिक वॉल पर प्रकाशित हो गई है।'
                          : 'Your review has been published directly to the public wall as Admin.'
                        : isHi
                          ? 'धन्यवाद! आपकी समीक्षा सबमिट हो गई है और एडमिन अनुमोदन के लिए कतार में है। स्वीकृत होते ही यह पब्लिक वॉल पर दिखने लगेगी।'
                          : 'Thank you! Your review has been submitted for admin approval. Once approved, it will appear live on the traveler wall.'}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rev-name"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'आपका नाम *' : 'Your Display Name *'}
                    </label>
                    <input
                      id="rev-name"
                      type="text"
                      required
                      maxLength={REVIEW_BOUNDS.authorNameMax}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder={isHi ? 'जैसे: राहुल शर्मा' : 'e.g., Sarah Jenkins'}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rev-city"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'आपका शहर *' : 'Your City & Country *'}
                    </label>
                    <input
                      id="rev-city"
                      type="text"
                      required
                      maxLength={REVIEW_BOUNDS.cityMax}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={isHi ? 'जैसे: जयपुर, अहमदाबाद, मुंबई' : 'e.g., London (UK), New York (USA), Sydney'}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rev-month"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'यात्रा का महीना और वर्ष *' : 'Month & Year Visited *'}
                    </label>
                    <input
                      id="rev-month"
                      type="text"
                      required
                      maxLength={REVIEW_BOUNDS.visitMonthMax}
                      value={visitMonth}
                      onChange={(e) => setVisitMonth(e.target.value)}
                      placeholder={isHi ? 'जैसे: नवंबर 2026' : 'e.g., November 2026'}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rev-spot"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'मुख्य आकर्षण *' : 'Highlight Category *'}
                    </label>
                    <select
                      id="rev-spot"
                      value={spotTag}
                      onChange={(e) => setSpotTag(e.target.value as ReviewSpotTag)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] cursor-pointer"
                    >
                      {SPOT_TAGS.map((tag) => (
                        <option key={tag.id} value={tag.id}>
                          {isHi ? tag.hi : tag.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Star Rating Selector */}
                <div>
                  <span className="block text-xs font-semibold text-[#1A1D1B] mb-1.5">
                    {isHi ? 'अनुभव रेटिंग *' : 'Overall Experience Rating *'}
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`${value} star`}
                        aria-pressed={rating === value}
                        className="w-10 h-10 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] inline-flex items-center justify-center hover:border-[#1C3B2E] cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            value <= rating
                              ? 'text-[#B47A2D] fill-current'
                              : 'text-[#4C524E] opacity-35'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-mono text-[#4C524E] tabular-nums">
                      {rating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rev-tip"
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {isHi ? 'नए यात्रियों के लिए 1 उपयोगी सफारी टिप *' : 'One Actionable Safari / Travel Tip *'}
                  </label>
                  <input
                    id="rev-tip"
                    type="text"
                    required
                    maxLength={REVIEW_BOUNDS.safariTipMax}
                    value={safariTip}
                    onChange={(e) => setSafariTip(e.target.value)}
                    placeholder={
                      isHi
                        ? 'जैसे: सुबह 6 बजे की सफारी के लिए विंडप्रूफ जैकेट जरूर लें'
                        : 'e.g., Carry a warm windproof layer for 6 AM open-jeep rides'
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rev-story"
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {isHi ? 'आपका जवाई अनुभव *' : 'Your Jawai Travel Experience *'}
                  </label>
                  <textarea
                    id="rev-story"
                    rows={4}
                    required
                    maxLength={REVIEW_BOUNDS.storyMax}
                    value={story}
                    onChange={(e) => setStory(e.target.value)}
                    placeholder={
                      isHi
                        ? 'बेरा पहाड़ियों, जवाई बांध, सफारी या आसपास के मंदिरों के बारे में अपना अनुभव लिखें...'
                        : 'Share what stood out about Bera granite hills, leopard sightings, Jawai Dam, or nearby temples...'
                    }
                    className="w-full p-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFEAE0]">
                  <div>
                    <label
                      htmlFor="rev-photo-url"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'फ़ोटो लिंक (वैकल्पिक, https://)' : 'Real Photo URL (Optional, https://)'}
                    </label>
                    <input
                      id="rev-photo-url"
                      type="url"
                      maxLength={REVIEW_BOUNDS.photoUrlMax}
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rev-photo-caption"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'फ़ोटो कैप्शन (वैकल्पिक)' : 'Photo Caption (Optional)'}
                    </label>
                    <input
                      id="rev-photo-caption"
                      type="text"
                      maxLength={REVIEW_BOUNDS.photoCaptionMax}
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder={
                        isHi ? 'जैसे: सुबह बेरा की चट्टान पर तेंदुआ' : 'e.g., Leopard resting on Bera granite ridge'
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#7A3E2D]" role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{isHi ? 'सबमिट हो रहा है...' : 'Submitting...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isAdmin
                          ? isHi
                            ? 'तुरंत प्रकाशित करें'
                            : 'Publish Review'
                          : isHi
                            ? 'अनुमोदन के लिए भेजें'
                            : 'Submit for Admin Approval'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Moderation Guidelines & User's Own Submissions */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 space-y-3">
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi ? 'समीक्षा और फ़ोटो प्रकाशन नियम' : 'Moderation & Photo Guidelines'}
              </h3>
              <ul className="space-y-2 text-xs text-[#4C524E] leading-relaxed list-disc pl-4">
                <li>
                  {isHi
                    ? 'केवल वास्तविक जवाई, बेरा, जवाई बांध या रणकपुर/कुंभलगढ़ यात्रा अनुभव ही स्वीकृत किए जाते हैं।'
                    : 'Only authentic Jawai, Bera, Jawai Dam, or nearby circuit travel experiences are approved.'}
                </li>
                <li>
                  {isHi
                    ? 'एडमिन टीम हर नई प्रविष्टि की जांच करती है — विज्ञापन, फोन नंबर या स्पैम लिंक अस्वीकृत कर दिए जाते हैं।'
                    : 'Our admin desk reviews every submission—promotional spam or phone ads are rejected.'}
                </li>
                <li>
                  {isHi
                    ? 'फ़ोटो के लिए सार्वजनिक https:// इमेज लिंक जोड़ें या बिना फ़ोटो के भी अपना अनुभव साझा करें।'
                    : 'Add a public https:// image link for the photo wall, or share a text-only review.'}
                </li>
              </ul>
            </div>

            {user && myReviews.length > 0 && (
              <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-4">
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
                  {isHi ? 'आपकी भेजी गई समीक्षाएं' : 'Your Submitted Reviews'}
                </h3>
                <div className="space-y-3">
                  {myReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-lg border border-[#EFEAE0] bg-[#F7F4EE] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#1C3B2E]">
                          {statusLabel(rev.status)}
                        </span>
                        <span className="text-[#4C524E]">{rev.visitMonth}</span>
                      </div>
                      <p className="text-xs text-[#1A1D1B] line-clamp-3 leading-relaxed">
                        {rev.story}
                      </p>
                      {rev.status === 'pending' && (
                        <button
                          type="button"
                          disabled={moderatingId === rev.id}
                          onClick={() => void handleDelete(rev.id)}
                          className="text-[11px] font-medium text-[#7A3E2D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>{isHi ? 'वापस लें' : 'Withdraw Submission'}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </section>
      )}

      {/* TAB 3: ADMIN MODERATION QUEUE (Visible strictly when isAdmin === true) */}
      {activeTab === 'admin' && isAdmin && (
        <section className="space-y-6">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{isHi ? 'एडमिन मॉडरेशन डेस्क' : 'Admin Moderation Desk'}</span>
              </div>
              <p className="text-xs text-[#4C524E] tabular-nums">
                {isHi
                  ? `लंबित: ${pendingCount} · स्वीकृत: ${approvedCount} · अस्वीकृत: ${rejectedCount}`
                  : `Pending: ${pendingCount} · Approved: ${approvedCount} · Rejected: ${rejectedCount}`}
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]">
              {(
                [
                  { id: 'pending', en: `Pending (${pendingCount})`, hi: `लंबित (${pendingCount})` },
                  { id: 'approved', en: `Approved (${approvedCount})`, hi: `स्वीकृत (${approvedCount})` },
                  { id: 'rejected', en: `Rejected (${rejectedCount})`, hi: `अस्वीकृत (${rejectedCount})` },
                  { id: 'all', en: 'All', hi: 'सभी' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setAdminStatusFilter(st.id)}
                  className={`h-8 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    adminStatusFilter === st.id
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? st.hi : st.en}
                </button>
              ))}
            </div>
          </div>

          {adminError && (
            <div
              role="alert"
              className="rounded-xl border border-[#8C3B2B]/30 bg-[#FDF3F0] px-4 py-3 text-xs text-[#7A3E2D]"
            >
              {adminError}
            </div>
          )}

          {loadingAdmin ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center">
              <Loader2 className="w-5 h-5 animate-spin text-[#1C3B2E] mx-auto" aria-hidden="true" />
            </div>
          ) : filteredAdminReviews.length === 0 ? (
            <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-10 text-center text-sm text-[#4C524E]">
              {isHi ? 'इस स्थिति में कोई प्रविष्टि नहीं है।' : 'No submissions in this moderation queue.'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAdminReviews.map((rev) => {
                const busy = moderatingId === rev.id;
                return (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                  >
                    <div className="lg:col-span-8 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="font-semibold text-[#1C3B2E] inline-flex items-center gap-1">
                          {rev.status === 'approved' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : rev.status === 'rejected' ? (
                            <XCircle className="w-3.5 h-3.5 text-[#7A3E2D]" aria-hidden="true" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {statusLabel(rev.status)}
                        </span>
                        <span className="text-[#4C524E]">·</span>
                        <span className="font-medium text-[#1A1D1B]">
                          {rev.authorName} ({rev.city})
                        </span>
                        <span className="text-[#4C524E]">·</span>
                        <span className="text-[#4C524E]">{rev.visitMonth}</span>
                        <span className="text-[#4C524E]">·</span>
                        <span className="font-mono tabular-nums text-[#B47A2D]">{rev.rating}/5 ★</span>
                      </div>

                      <p className="text-sm text-[#1A1D1B] leading-relaxed">{rev.story}</p>
                      <p className="text-xs text-[#4C524E]">
                        <strong>{isHi ? 'टिप: ' : 'Tip: '}</strong>
                        {rev.safariTip}
                      </p>

                      {rev.photoUrl && (
                        <div className="pt-1 flex items-center gap-3">
                          <img
                            src={rev.photoUrl}
                            alt={rev.photoCaption || 'Submitted traveler photo'}
                            referrerPolicy="no-referrer"
                            className="w-20 h-16 rounded-lg object-cover border border-[#DDD6C9] bg-[#EFEAE0]"
                          />
                          <div className="text-xs text-[#4C524E] min-w-0">
                            <p className="inline-flex items-center gap-1 font-medium text-[#1A1D1B]">
                              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{rev.photoCaption || (isHi ? 'संलग्न फ़ोटो' : 'Attached Photo')}</span>
                            </p>
                            <p className="truncate max-w-xs opacity-75">{rev.photoUrl}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
                      {rev.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleModerate(rev.id, 'approved')}
                          className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isHi ? 'स्वीकृत करें' : 'Approve'}</span>
                        </button>
                      )}
                      {rev.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleModerate(rev.id, 'rejected')}
                          className="h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#7A3E2D] hover:text-[#7A3E2D] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isHi ? 'अस्वीकृत करें' : 'Reject'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDelete(rev.id)}
                        className="h-10 px-3.5 rounded-lg border border-[#7A3E2D]/30 bg-[#FDFCF9] text-[#7A3E2D] text-xs font-medium hover:bg-[#7A3E2D]/10 disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'हटाएं' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#1A1D1B]/85 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-3xl w-full rounded-xl overflow-hidden bg-[#FDFCF9] border border-[#DDD6C9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#DDD6C9]">
              <p className="text-xs font-semibold text-[#1A1D1B]">{lightboxPhoto.author}</p>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo"
                className="w-8 h-8 rounded-lg border border-[#DDD6C9] inline-flex items-center justify-center text-[#1A1D1B] hover:border-[#1C3B2E] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-[#1A1D1B]">
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.caption}
                referrerPolicy="no-referrer"
                className="w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>
            {lightboxPhoto.caption && (
              <p className="px-4 py-3 text-xs text-[#4C524E]">{lightboxPhoto.caption}</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
