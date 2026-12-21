import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';

interface PagefindResultItem {
  url: string;
  excerpt: string;
  meta: {
    title?: string;
    category?: string;
    image?: string;
  };
  filters?: {
    category?: string[];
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

declare global {
  interface Window {
    pagefind?: PagefindApi;
  }
}

interface SearchModalProps {
  categories?: string[];
}

export default function SearchModal({ categories = [] }: SearchModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [results, setResults] = useState<PagefindResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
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
        const top = await Promise.all(response.results.slice(0, 8).map((r) => r.data()));
        if (!cancelled) {
          setResults(top);
          setUnavailable(false);
        }
      } catch {
        if (!cancelled) {
          setUnavailable(true);
          setResults([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const debounce = setTimeout(runSearch, 180);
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
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-2.5 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)] cursor-pointer"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden lg:inline">Search</span>
        <kbd className="hidden rounded border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)] xl:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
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
          <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <Search className="h-5 w-5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
              <label htmlFor="modal-search-input" className="sr-only">
                Search articles, guides, and tutorials
              </label>
              <input
                ref={inputRef}
                id="modal-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, Android, Windows, AI, guides..."
                className="w-full bg-transparent text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {categories.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-2">
                {['All', ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {!query.trim() && (
                <div className="py-6 text-center text-sm text-[var(--color-text-muted)]">
                  <p className="font-medium text-[var(--color-text-secondary)]">
                    Search across ItsMadhav articles, guides, and tutorials.
                  </p>
                  <p className="mt-2">
                    Try searching for{' '}
                    <button
                      type="button"
                      onClick={() => setQuery('Android')}
                      className="underline hover:text-[var(--color-accent)] cursor-pointer"
                    >
                      Android
                    </button>
                    ,{' '}
                    <button
                      type="button"
                      onClick={() => setQuery('Windows 11')}
                      className="underline hover:text-[var(--color-accent)] cursor-pointer"
                    >
                      Windows 11
                    </button>
                    , or{' '}
                    <button
                      type="button"
                      onClick={() => setQuery('passkeys')}
                      className="underline hover:text-[var(--color-accent)] cursor-pointer"
                    >
                      passkeys
                    </button>
                    .
                  </p>
                </div>
              )}

              {loading && (
                <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">Searching…</p>
              )}

              {!loading && unavailable && query.trim() && (
                <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 text-sm text-[var(--color-text-secondary)]">
                  <p className="font-semibold text-[var(--color-text)]">Search index unavailable in dev mode.</p>
                  <p className="mt-1">
                    Run <code className="rounded bg-[var(--color-bg-muted)] px-1.5 py-0.5 font-mono text-xs">npm run build</code>{' '}
                    to generate the static Pagefind index, or visit the{' '}
                    <a href="/search" className="text-[var(--color-accent)] underline">
                      dedicated search page
                    </a>
                    .
                  </p>
                </div>
              )}

              {!loading && !unavailable && query.trim() && results.length === 0 && (
                <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                  <p className="font-medium text-[var(--color-text)]">No results for “{query}”.</p>
                  <p className="mt-1">Try broader keywords or switch the category filter to All.</p>
                </div>
              )}

              {!loading && results.length > 0 && (
                <ul className="space-y-2" role="listbox" aria-label="Search results">
                  {results.map((item) => (
                    <li key={item.url}>
                      <a
                        href={item.url}
                        className="group block rounded-lg border border-transparent p-3 transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-bg-subtle)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-base font-bold text-[var(--color-text)] group-hover:text-[var(--color-accent)]">
                            {item.meta?.title || item.url}
                          </h3>
                          <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]" />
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

            <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-2 text-xs text-[var(--color-text-muted)]">
              <span>Powered by Pagefind static search</span>
              <a
                href={`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`}
                className="font-medium text-[var(--color-accent)] hover:underline"
              >
                Open full search page →
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
