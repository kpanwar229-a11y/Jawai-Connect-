import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TRAVEL_ARTICLES, getArticleBySlug } from '../data/articles';
import { getRouteSeoData } from '../data/seoRoutes';
import { LandscapeFigure } from '../components/LandscapeFigure';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';

interface ArticlesPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

export function ArticlesPage({ slug, onNavigate }: ArticlesPageProps) {
  const { lang, t } = useLanguage();
  const article = slug ? getArticleBySlug(slug) : undefined;

  useSeo(
    getRouteSeoData(
      article ? `/articles/${article.slug}` : '/articles',
      window.location.origin,
      lang
    )
  );

  if (article) {
    const related = TRAVEL_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.articlesSection.allArticles}</span>
        </a>

        <article>
          <header className="space-y-4 pb-6 border-b border-[#DDD6C9]">
            <div className="text-xs text-[#4C524E]">
              <span className="text-[#1C3B2E] font-medium">{article.topic}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{article.publishedLabel}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{article.readingTime}</span>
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

          <div className="mt-9 max-w-2xl space-y-8">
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
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>

        <section className="mt-16 pt-8 border-t border-[#DDD6C9]">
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
                className="text-left rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 hover:border-[#1C3B2E] transition-colors block"
              >
                <p className="text-xs text-[#4C524E]">
                  {item.topic} · {item.readingTime}
                </p>
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B] mt-1">
                  {item.title}
                </h3>
              </a>
            ))}
          </div>
        </section>
      </main>
    );
  }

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
      <div className="max-w-2xl space-y-3 mb-10">
        <p className="text-xs font-medium text-[#1C3B2E]">{t.articlesSection.kicker}</p>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B]">
          {t.articlesSection.heading}
        </h1>
        <p className="text-base text-[#4C524E] leading-relaxed">
          {t.articlesSection.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TRAVEL_ARTICLES.map((item) => (
          <article
            key={item.slug}
            className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col justify-between"
          >
            <div>
              {item.image && (
                <LandscapeFigure
                  src={item.image}
                  alt={`${item.title} — generic regional Jawai landscape`}
                  aspectClass="aspect-[16/9]"
                  className="[&>div]:rounded-none [&>div]:border-0 [&>div]:border-b [&>div]:border-[#DDD6C9]"
                />
              )}
              <div className="p-6 space-y-2.5">
                <div className="text-xs text-[#4C524E]">
                  <span className="text-[#1C3B2E] font-medium">{item.topic}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{item.publishedLabel}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{item.readingTime}</span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-[#1A1D1B] leading-snug">
                  <a
                    href={`/articles/${item.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/articles/${item.slug}`);
                    }}
                    className="hover:text-[#1C3B2E] transition-colors"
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
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
              >
                <span>{t.articlesSection.readFull}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
