import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { searchDocumentation } from '../services/docsService';

export function DocumentationPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState('overview');

  const articleParam = searchParams.get('article');
  useEffect(() => {
    if (articleParam) {
      setSelectedArticleId(articleParam);
    }
  }, [articleParam]);

  const categories = useMemo(() => searchDocumentation(query), [query]);
  const allArticles = useMemo(
    () => categories.flatMap((c) => c.articles.map((a) => ({ ...a, category: c.title }))),
    [categories]
  );

  const activeArticle =
    allArticles.find((a) => a.id === selectedArticleId) || allArticles[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Platform Documentation
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Searchable architecture handbook, lifecycle guidelines, and multi-tenant isolation standards.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documentation..."
            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] py-2 pr-3 pl-9 text-xs text-[#252525] focus:border-[#8BCB62] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No documentation matches found"
          description="Try another search keyword such as isolation, RBAC, routing, or lifecycle."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <Card className="lg:sticky lg:top-24" padding="p-4">
              <div className="space-y-5">
                {categories.map((cat) => (
                  <div key={cat.id}>
                    <div className="px-2 text-xs font-semibold text-[#737373]">{cat.title}</div>
                    <div className="mt-1.5 space-y-1">
                      {cat.articles.map((art) => {
                        const active = activeArticle?.id === art.id;
                        return (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => setSelectedArticleId(art.id)}
                            className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                              active
                                ? 'bg-[#F2FAED] text-[#252525] ring-1 ring-[#CDE7BC]'
                                : 'text-[#737373] hover:bg-[#FFFAFA] hover:text-[#252525]'
                            }`}
                          >
                            {art.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </aside>

          <div className="lg:col-span-8">
            {activeArticle ? (
              <Card className="space-y-5">
                <div className="border-b border-[#EAEAEA] pb-4">
                  <div className="text-xs font-medium text-[#526BD6]">
                    {activeArticle.category}
                  </div>
                  <h2 className="font-display mt-1 text-xl font-bold text-[#252525]">
                    {activeArticle.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#737373]">{activeArticle.summary}</p>
                </div>

                <div className="space-y-3 text-sm leading-relaxed text-[#252525]">
                  {activeArticle.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>

                {activeArticle.specs && activeArticle.specs.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#FFFAFA]">
                    <div className="flex items-center gap-2 border-b border-[#EAEAEA] bg-white px-4 py-2.5 text-xs font-semibold text-[#252525]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#4A7D2A]" />
                      <span>{activeArticle.specTitle}</span>
                    </div>
                    <div className="divide-y divide-[#EAEAEA]">
                      {activeArticle.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex flex-col justify-between gap-1 px-4 py-3 text-xs sm:flex-row sm:items-center sm:gap-4"
                        >
                          <span className="font-mono font-semibold text-[#252525]">
                            {spec.label}
                          </span>
                          <span className="text-[#737373] sm:text-right">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
