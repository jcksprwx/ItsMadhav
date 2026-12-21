import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';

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
        className="inline-flex h-[var(--header-height)] items-center gap-2 border-l border-[var(--color-border)] bg-[var(--color-invert-bg)] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-invert-fg)] transition-opacity hover:opacity-85 cursor-pointer"
      >
        <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden border border-current/25 px-1 py-0.5 text-[10px] font-normal opacity-75 xl:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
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
          <div className="w-full max-w-2xl overflow-hidden border border-[var(--color-border-strong)] bg-[var(--color-bg)]">
            <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
              <label htmlFor="modal-search-input" className="sr-only">
                Search articles, guides, and tutorials
              </label>
              <input
                ref={inputRef}
                id="modal-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH ARTICLES, ANDROID, WINDOWS, AI..."
                className="w-full bg-transparent font-mono text-xs tracking-wide text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none sm:text-sm"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close search"
                className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] cursor-pointer"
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
                    className={`shrink-0 border px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'border-[var(--color-invert-bg)] bg-[var(--color-invert-bg)] text-[var(--color-invert-fg)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:border-[var(--color-text)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {!query.trim() && (
                <div className="py-8 text-center">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    Static full-text index — zero latency
                  </p>
                  <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
                    Try:{' '}
                    <button type="button" onClick={() => setQuery('Android')} className="underline hover:text-[var(--color-accent)] cursor-pointer">
                      Android
                    </button>
                    {' · '}
                    <button type="button" onClick={() => setQuery('Windows 11')} className="underline hover:text-[var(--color-accent)] cursor-pointer">
                      Windows 11
                    </button>
                    {' · '}
                    <button type="button" onClick={() => setQuery('passkeys')} className="underline hover:text-[var(--color-accent)] cursor-pointer">
                      passkeys
                    </button>
                  </p>
                </div>
              )}

              {loading && (
                <p className="py-8 text-center font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Searching…
                </p>
              )}

              {!loading && unavailable && query.trim() && (
                <div className="border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 text-sm text-[var(--color-text-secondary)]">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-text)]">
                    Index unavailable in dev mode
                  </p>
                  <p className="mt-1">
                    Run <code className="border border-[var(--color-border)] bg-[var(--color-bg)] px-1.5 py-0.5 font-mono text-xs">npm run build</code> to generate Pagefind.
                  </p>
                </div>
              )}

              {!loading && !unavailable && query.trim() && results.length === 0 && (
                <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                  <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--color-text)]">
                    No results for “{query}”
                  </p>
                </div>
              )}

              {!loading && results.length > 0 && (
                <ul className="divide-y divide-[var(--color-border)] border border-[var(--color-border)]" role="listbox" aria-label="Search results">
                  {results.map((item) => (
                    <li key={item.url}>
                      <a
                        href={item.url}
                        className="group block bg-[var(--color-bg)] p-3.5 transition-colors hover:bg-[var(--color-bg-elevated)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-medium tracking-tight text-[var(--color-text-strong)] group-hover:text-[var(--color-accent)]">
                            {item.meta?.title || item.url}
                          </h3>
                          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)]" />
                        </div>
                        {item.excerpt && (
                          <p
                            className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)] [&_mark]:bg-[var(--color-accent-soft)] [&_mark]:px-0.5 [&_mark]:text-[var(--color-accent)]"
                            dangerouslySetInnerHTML={{ __html: item.excerpt }}
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
              <span>Pagefind index</span>
              <a
                href={`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`}
                className="font-bold text-[var(--color-text)] hover:text-[var(--color-accent)]"
              >
                Full search ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
