import { ArrowLeft, ArrowRight, BookOpen, Calendar, MapPin, Rss, ShieldCheck } from 'lucide-react';
import {
  getArticleBySlug,
  getPublishedArticles,
  getUpcomingWeeklyArticles,
} from '../data/articles';
import { getGuideBySlug } from '../data/guides';
import { getRouteSeoData } from '../data/seoRoutes';
import { LandscapeFigure } from '../components/LandscapeFigure';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { TopicIcon } from '../components/TopicIcon';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { HighlightImportantText } from '../components/KeyFactText';

interface ArticlesPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

function formatEditorialDate(isoDate: string): string {
  try {
    const dt = new Date(`${isoDate}T00:00:00Z`);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  } catch {
    return isoDate;
  }
}

export function ArticlesPage({ slug, onNavigate }: ArticlesPageProps) {
  const { t } = useLanguage();
  const publishedArticles = getPublishedArticles();
  const upcomingArticles = getUpcomingWeeklyArticles();
  const article = slug ? getArticleBySlug(slug) : undefined;

  useSeo(
    getRouteSeoData(
      article ? `/articles/${article.slug}` : '/articles',
      window.location.origin
    )
  );

  if (article) {
    const others = publishedArticles.filter((a) => a.slug !== article.slug);
    const sameGuideOrTopic = others.filter(
      (a) => a.topic === article.topic || (article.relatedGuideSlug && a.relatedGuideSlug === article.relatedGuideSlug)
    );
    const remaining = others.filter((a) => !sameGuideOrTopic.some((s) => s.slug === a.slug));
    const related = [...sameGuideOrTopic, ...remaining].slice(0, 4);

    const relatedGuide = article.relatedGuideSlug
      ? getGuideBySlug(article.relatedGuideSlug)
      : undefined;

    const topicHubLinks = [
      {
        path: '/dam-status',
        label: 'Dam Water Level & Safari Clock',
        sub: '61.25 ft gauge & 13 gates',
      },
      {
        path: '/trip-pass',
        label: 'Where to Stay & Trip Pass',
        sub: '5-zone comparison & PNG card',
      },
      {
        path: '/rabari-heritage',
        label: 'Rabari Heritage & Marwari Audio',
        sub: 'Coexistence & 14 voice phrases',
      },
      {
        path: '/day-trips',
        label: 'Ranakpur, Kumbhalgarh & Temples',
        sub: '1-day circuits around Jawai',
      },
      {
        path: '/essentials',
        label: 'ATMs, Fuel & Photography Tips',
        sub: 'Helplines & gear checklist',
      },
      {
        path: '/map',
        label: 'Jawai Live Interactive Map',
        sub: 'Bera camps & rail stations',
      },
    ];

    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <Breadcrumbs
          items={[
            { label: t.nav.home, path: '/' },
            { label: t.nav.articles, path: '/articles' },
            { label: article.title },
          ]}
          onNavigate={onNavigate}
          className="mb-5"
        />

        <a
          href="/articles"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/articles');
          }}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline mb-8"
        >
          <ArrowLeft className="jc-arrow-left w-4 h-4" aria-hidden="true" />
          <span>{t.articlesSection.allArticles}</span>
        </a>

        <article>
          <header className="space-y-4 pb-6 border-b border-[#DDD6C9]">
            <div className="text-xs text-[#4C524E] flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span className="inline-flex items-center gap-1 text-[#1C3B2E] font-medium">
                <TopicIcon topic={article.topic} className="w-3.5 h-3.5 text-[#C8A25A] shrink-0" />
                <span>{article.topic}</span>
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>
                {formatEditorialDate(article.publishedAt)}
              </time>
              <span aria-hidden="true">·</span>
              <span>{article.readingTime}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#1C3B2E] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Independent Field Guide
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
              {article.title}
            </h1>
            <p className="text-base sm:text-lg text-[#4C524E] leading-relaxed max-w-2xl">
              {article.excerpt}
            </p>
          </header>

          {article.image && (
            <LandscapeFigure
              src={article.image}
              alt={`${article.title} — generic regional Jawai scenery`}
              caption={article.imageCaption}
              aspectClass="aspect-[16/9]"
              className="mt-8"
              priority
            />
          )}

          <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-9 max-w-2xl space-y-8">
              {article.body.map((block, idx) => (
                <section key={idx} className="space-y-4">
                  {block.heading && (
                    <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                      {block.heading}
                    </h2>
                  )}
                  {block.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15px] sm:text-base text-[#1A1D1B]/90 leading-[1.8]"
                    >
                      <HighlightImportantText text={p} maxHighlights={4} />
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <div className="hidden lg:flex lg:col-span-3 lg:sticky lg:top-24 justify-end">
              <AdsterraBannerSlot variant="skyscraper-160x600" />
            </div>
          </div>

          <div className="mt-10">
            <AdsterraBannerSlot variant="responsive-leaderboard" />
          </div>

          {/* Contextual Internal Topic-Cluster Links (Guide + Live Map) */}
          <aside className="mt-12 rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#1C3B2E]">
                Continue Planning Your Jawai Trip
              </p>
              <p className="text-sm text-[#4C524E]">
                {relatedGuide
                  ? `Read the full regional guide: ${relatedGuide.title}`
                  : 'Explore publicly mapped hotels, camps, and landmarks on the Live Map.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {relatedGuide && (
                <a
                  href={`/guide/${relatedGuide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/guide/${relatedGuide.slug}`);
                  }}
                  className="jc-btn-hover inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#1C3B2E]/30 bg-[#FDFCF9] text-[#1C3B2E] text-xs font-medium hover:border-[#1C3B2E] whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Read Guide</span>
                </a>
              )}
              <a
                href="/map"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/map');
                }}
                className="jc-btn-hover inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.nav.openLiveMap}</span>
              </a>
            </div>
          </aside>

          {/* Internal Topic-Hub Strip across Core Interactive Jawai Tools */}
          <nav
            aria-label="Explore Live Jawai Tools & Guides"
            className="mt-8 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6"
          >
            <h2 className="font-serif text-lg font-medium text-[#1A1D1B] mb-4">
              Explore Live Jawai Tools & Guides
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {topicHubLinks.map((hub) => (
                <a
                  key={hub.path}
                  href={hub.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(hub.path);
                  }}
                  className="group jc-card-hover rounded-lg border border-[#DDD6C9] bg-[#FAF7F2] hover:bg-[#FDFCF9] px-4 py-3 block"
                >
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                    <TopicIcon topic={`${hub.path} ${hub.label}`} className="w-4 h-4 text-[#C8A25A] shrink-0" />
                    <span>{hub.label}</span>
                  </p>
                  <p className="text-xs text-[#4C524E] mt-0.5">{hub.sub}</p>
                </a>
              ))}
            </div>
          </nav>
        </article>

        <section className="mt-14 pt-8 border-t border-[#DDD6C9]">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B] mb-5">
            {t.articlesSection.moreFrom}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((item) => (
              <a
                key={item.slug}
                href={`/articles/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/articles/${item.slug}`);
                }}
                className="group jc-card-hover text-left rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 block"
              >
                <p className="inline-flex items-center gap-1.5 text-xs text-[#4C524E]">
                  <TopicIcon topic={item.topic} className="w-3.5 h-3.5 text-[#C8A25A] shrink-0" />
                  <span>
                    {item.topic} ·{' '}
                    <time dateTime={item.publishedAt}>
                      {formatEditorialDate(item.publishedAt)}
                    </time>
                  </span>
                </p>
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors mt-1">
                  {item.title}
                </h3>
              </a>
            ))}
          </div>
        </section>

        <div className="mt-10">
          <AdsterraBannerSlot variant="rect-300x250" />
        </div>
      </main>
    );
  }

  const nextEdition = upcomingArticles[0];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.nav.articles },
        ]}
        onNavigate={onNavigate}
        className="mb-5"
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-[#1C3B2E]">{t.articlesSection.kicker}</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B]">
            {t.articlesSection.heading}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed">
            {t.articlesSection.subtitle}
          </p>
        </div>

        {/* Clean Editorial Library Note + RSS Feed */}
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:p-5 max-w-md space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E]">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Jawai Travel Journal · {publishedArticles.length} Guides Live
              </span>
            </span>
            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
            >
              <Rss className="w-3.5 h-3.5" aria-hidden="true" />
              <span>RSS</span>
            </a>
          </div>
          <p className="text-xs text-[#4C524E] leading-relaxed">
            {nextEdition
              ? `Next scheduled edition (${formatEditorialDate(nextEdition.publishedAt)}): ${nextEdition.title}`
              : 'Complete coverage across leopard safari, dam water level, stay zones, road/rail routes, weather, photography & Rabari culture.'}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <AdsterraBannerSlot variant="responsive-leaderboard" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {publishedArticles.map((item) => (
          <article
            key={item.slug}
            className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col justify-between"
          >
            <div>
              {item.image && (
                <LandscapeFigure
                  src={item.image}
                  alt={`${item.title} — generic regional Jawai landscape`}
                  aspectClass="aspect-[16/9]"
                  className="[&>div]:rounded-none [&>div]:border-0 [&>div]:border-b [&>div]:border-[#DDD6C9] [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03]"
                />
              )}
              <div className="p-6 space-y-2.5">
                <div className="text-xs text-[#4C524E] flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  <span className="inline-flex items-center gap-1 text-[#1C3B2E] font-medium">
                    <TopicIcon topic={item.topic} className="w-3.5 h-3.5 text-[#C8A25A] shrink-0" />
                    <span>{item.topic}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={item.publishedAt}>
                    {formatEditorialDate(item.publishedAt)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{item.readingTime}</span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-[#1A1D1B] leading-snug">
                  <a
                    href={`/articles/${item.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/articles/${item.slug}`);
                    }}
                    className="group-hover:text-[#1C3B2E] transition-colors"
                  >
                    {item.title}
                  </a>
                </h2>
                <p className="text-sm text-[#4C524E] leading-relaxed">{item.excerpt}</p>
              </div>
            </div>

            <div className="px-6 pb-6">
              <a
                href={`/articles/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/articles/${item.slug}`);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] group-hover:underline"
              >
                <span>{t.articlesSection.readFull}</span>
                <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
