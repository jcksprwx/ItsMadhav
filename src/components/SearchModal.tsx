import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';

interface PagefindResultItem {
  url: string;
  excerpt: string;
  meta: {
    title?: string;
    category?: string;
  };
}

interface PagefindApi {
  init?: () => Promise<void>;
  search: (
    query: string,
    options?: { filters?: Record<string, string | string[]> }
  ) => Promise<{
    results: Array<{ data: () => Promise<PagefindResultItem> }>;
  }>;
}

interface JsonSearchEntry {
  title: string;
  description: string;
  category: string;
  tags: string[];
  url: string;
  date: string;
  readingTime: string;
}

declare global {
  interface Window {
    pagefind?: PagefindApi;
  }
}

interface SearchModalProps {
  categories?: string[];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightText(text: string, query: string): string {
  const safe = escapeHtml(text);
  const q = query.trim();
  if (!q) return safe;
  try {
    const regex = new RegExp(`(${escapeRegExp(escapeHtml(q))})`, 'gi');
    return safe.replace(regex, '<mark>$1</mark>');
  } catch {
    return safe;
  }
}

export default function SearchModal({ categories = [] }: SearchModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [results, setResults] = useState<PagefindResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [engineLabel, setEngineLabel] = useState<'Pagefind' | 'Instant Search'>('Instant Search');
  const jsonIndexRef = useRef<JsonSearchEntry[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape' && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
      };
    }
    document.body.style.overflow = '';
    return undefined;
  }, [open]);

  const searchJsonFallback = async (trimmed: string, category: string): Promise<PagefindResultItem[]> => {
    if (!jsonIndexRef.current) {
      const res = await fetch('/search-index.json');
      if (!res.ok) return [];
      jsonIndexRef.current = (await res.json()) as JsonSearchEntry[];
    }
    const q = trimmed.toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    return jsonIndexRef.current
      .filter((entry) => {
        if (category !== 'All' && entry.category !== category) return false;
        const haystack = `${entry.title} ${entry.description} ${entry.category} ${entry.tags.join(' ')}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 10)
      .map((entry) => ({
        url: entry.url,
        excerpt: highlightText(entry.description, trimmed),
        meta: {
          title: entry.title,
          category: entry.category,
        },
      }));
  };

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const runSearch = async () => {
      try {
        if (!window.pagefind) {
          const pagefindUrl = '/pagefind/pagefind.js';
          const mod = (await import(/* @vite-ignore */ pagefindUrl)) as PagefindApi;
          if (mod.init) await mod.init();
          window.pagefind = mod;
        }
        const options =
          activeCategory !== 'All' ? { filters: { category: activeCategory } } : undefined;
        const response = await window.pagefind.search(trimmed, options);
        const top = await Promise.all(response.results.slice(0, 10).map((r) => r.data()));
        if (!cancelled) {
          setResults(top);
          setEngineLabel('Pagefind');
          return;
        }
      } catch {
        // Fallback seamlessly to static JSON index (works everywhere incl. strict CSP & dev mode)
        try {
          const fallbackResults = await searchJsonFallback(trimmed, activeCategory);
          if (!cancelled) {
            setResults(fallbackResults);
            setEngineLabel('Instant Search');
          }
        } catch {
          if (!cancelled) setResults([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const debounce = setTimeout(runSearch, 140);
    return () => {
      cancelled = true;
      clearTimeout(debounce);
    };
  }, [query, activeCategory, open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search articles (Ctrl+K)"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-strong)] cursor-pointer"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden lg:inline">Search</span>
        <kbd className="hidden rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)] xl:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Search ItsMadhav"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
              <label htmlFor="modal-search-input" className="sr-only">
                Search articles, guides, and tutorials
              </label>
              <input
                ref={inputRef}
                id="modal-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, Android, Windows, AI..."
                className="w-full bg-transparent text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
                autoComplete="off"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-2.5">
                {['All', ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[var(--color-accent-bright)] text-white'
                        : 'border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[55vh] overflow-y-auto p-4">
              {!query.trim() && (
                <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                  <p className="font-medium text-[var(--color-text-secondary)]">
                    Search across all articles, guides, and tutorials.
                  </p>
                  <p className="mt-2">
                    Try{' '}
                    <button type="button" onClick={() => setQuery('Windows 11')} className="text-[var(--color-accent)] underline cursor-pointer">
                      Windows 11
                    </button>
                    ,{' '}
                    <button type="button" onClick={() => setQuery('Android')} className="text-[var(--color-accent)] underline cursor-pointer">
                      Android
                    </button>
                    , or{' '}
                    <button type="button" onClick={() => setQuery('passkeys')} className="text-[var(--color-accent)] underline cursor-pointer">
                      passkeys
                    </button>
                    .
                  </p>
                </div>
              )}

              {loading && (
                <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">Searching…</p>
              )}

              {!loading && query.trim() && results.length === 0 && (
                <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                  No results found for “{query}”. Try broader keywords or select “All”.
                </div>
              )}

              {!loading && results.length > 0 && (
                <ul className="space-y-1.5" role="listbox" aria-label="Search results">
                  {results.map((item) => (
                    <li key={item.url}>
                      <a
                        href={item.url}
                        className="group block rounded-xl p-3.5 transition-colors hover:bg-[var(--color-bg-subtle)]"
                      >
                        {item.meta?.category && (
                          <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                            {item.meta.category}
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-[var(--color-text-strong)] group-hover:text-[var(--color-accent)]">
                            {item.meta?.title || item.url}
                          </h3>
                          <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)]" />
                        </div>
                        {item.excerpt && (
                          <p
                            className="mt-1 line-clamp-2 text-sm text-[var(--color-text-secondary)] [&_mark]:rounded [&_mark]:bg-[var(--color-accent-soft)] [&_mark]:px-0.5 [&_mark]:text-[var(--color-accent-text)]"
                            dangerouslySetInnerHTML={{ __html: item.excerpt }}
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-2.5 text-xs text-[var(--color-text-muted)]">
              <span>Powered by {engineLabel}</span>
              <a
                href={`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`}
                className="font-semibold text-[var(--color-accent)] hover:underline"
              >
                Open full search →
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
