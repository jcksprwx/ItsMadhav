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
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 40);
      } else if (event.key === 'Escape' && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);

    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const searchJsonFallback = async (
    trimmed: string,
    category: string
  ): Promise<PagefindResultItem[]> => {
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
        const haystack =
          `${entry.title} ${entry.description} ${entry.category} ${entry.tags.join(' ')}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 8)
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
        const top = await Promise.all(response.results.slice(0, 8).map((r) => r.data()));
        if (!cancelled) {
          setResults(top);
          setEngineLabel('Pagefind');
          return;
        }
      } catch {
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

    const debounce = window.setTimeout(runSearch, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(debounce);
    };
  }, [query, activeCategory, open]);

  const showDropdown = open;

  return (
    <div ref={containerRef} className="relative flex h-9 items-center justify-end">
      {/* Compact spacer keeps header width steady while search expands to the left */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search articles (Ctrl+K)"
        aria-expanded={open}
        className={`inline-flex h-9 items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 text-sm text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-all duration-200 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-strong)] cursor-pointer ${
          open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden lg:inline">Search</span>
        <kbd className="hidden rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)] xl:inline">
          ⌘K
        </kbd>
      </button>

      {/* Expand-to-left inline live search bar */}
      <div
        className={`z-50 flex h-9 items-center gap-2 overflow-hidden rounded-full border bg-[var(--color-bg-elevated)] px-3 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? 'fixed left-3 right-3 top-[14px] border-[var(--color-accent)] opacity-100 ring-2 ring-blue-500/20 sm:absolute sm:left-auto sm:right-0 sm:top-0 sm:w-[420px]'
            : 'pointer-events-none absolute right-0 top-0 w-9 border-transparent opacity-0'
        }`}
        aria-hidden={!open}
      >
        <Search
          className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
          aria-hidden="true"
        />
        <label htmlFor="inline-search-input" className="sr-only">
          Search articles, guides, and tutorials
        </label>
        <input
          ref={inputRef}
          id="inline-search-input"
          type="text"
          value={query}
          tabIndex={open ? 0 : -1}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Android, Windows, AI..."
          className="min-w-0 flex-1 bg-transparent text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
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
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
          aria-label="Close search"
          className="inline-flex h-6 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-1.5 font-mono text-[10px] font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)] cursor-pointer"
        >
          <span className="hidden sm:inline">Esc</span>
          <X className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
        </button>
      </div>

      {/* Live dropdown results anchored beneath the expanded bar */}
      {showDropdown && (
        <div
          role="region"
          aria-label="Live search results"
          className="fixed left-4 right-4 top-[calc(var(--header-height)+0.5rem)] z-50 overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2.5 sm:w-[460px]"
        >
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3.5 py-2.5">
              {['All', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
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

          <div className="max-h-[58vh] overflow-y-auto p-3">
            {!query.trim() && (
              <div className="py-5 text-center text-xs text-[var(--color-text-muted)]">
                <p className="font-medium text-[var(--color-text-secondary)]">
                  Type to search live across all articles.
                </p>
                <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  <span>Try:</span>
                  {['Windows 11', 'Android', 'AI', 'passkeys'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        inputRef.current?.focus();
                      }}
                      className="rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-accent)] transition-colors hover:border-[var(--color-accent)] cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </p>
              </div>
            )}

            {loading && (
              <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">Searching…</p>
            )}

            {!loading && query.trim() && results.length === 0 && (
              <div className="py-6 text-center text-sm text-[var(--color-text-muted)]">
                No results found for “{query}”. Try broader keywords or select “All”.
              </div>
            )}

            {!loading && results.length > 0 && (
              <ul className="space-y-1" role="listbox" aria-label="Search results">
                {results.map((item) => (
                  <li key={item.url}>
                    <a
                      href={item.url}
                      className="group block rounded-xl p-3 transition-colors hover:bg-[var(--color-bg-subtle)]"
                    >
                      {item.meta?.category && (
                        <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                          {item.meta.category}
                        </div>
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-title text-sm font-bold text-[var(--color-text-strong)] group-hover:text-[var(--color-accent)]">
                          {item.meta?.title || item.url}
                        </h3>
                        <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)]" />
                      </div>
                      {item.excerpt && (
                        <p
                          className="mt-1 line-clamp-2 text-xs text-[var(--color-text-secondary)] [&_mark]:rounded [&_mark]:bg-[var(--color-accent-soft)] [&_mark]:px-0.5 [&_mark]:text-[var(--color-accent-text)]"
                          dangerouslySetInnerHTML={{ __html: item.excerpt }}
                        />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3.5 py-2 text-[11px] text-[var(--color-text-muted)]">
            <span>Powered by {engineLabel}</span>
            <a
              href={`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`}
              className="font-semibold text-[var(--color-accent)] hover:underline"
            >
              Open full search →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
