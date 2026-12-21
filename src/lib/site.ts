export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  language: string;
  defaultAuthor: string;
  contactEmailPlaceholder: string;
  social: {
    github: string;
    x: string;
    rss: string;
  };
  analytics: {
    cloudflareToken: string;
  };
  newsletter: {
    endpoint: string;
  };
  giscus: {
    repo: string;
    repoId: string;
    category: string;
    categoryId: string;
  };
  ads: {
    clientId: string;
  };
  verification: {
    google: string;
    bing: string;
  };
  showBreakingStrip: boolean;
  postsPerPage: number;
}

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string | undefined>);

export const siteConfig: SiteConfig = {
  name: 'ItsMadhav',
  tagline: 'Technology. Explained. Updated.',
  description:
    'A modern technology publication covering Android, Windows, AI, software, cybersecurity, open source, gadgets, and clear step-by-step guides.',
  url: (env.PUBLIC_SITE_URL || 'https://itsmadhav.in').replace(/\/$/, ''),
  locale: 'en_US',
  language: 'en',
  defaultAuthor: 'Madhav',
  contactEmailPlaceholder: 'admin@itsmadhav.in',
  social: {
    github: '',
    x: 'https://x.com/itsmadhav',
    rss: '/rss.xml',
  },
  analytics: {
    cloudflareToken: env.PUBLIC_CF_ANALYTICS_TOKEN || '',
  },
  newsletter: {
    endpoint: env.PUBLIC_NEWSLETTER_ENDPOINT || '',
  },
  giscus: {
    repo: env.PUBLIC_GISCUS_REPO || '',
    repoId: env.PUBLIC_GISCUS_REPO_ID || '',
    category: env.PUBLIC_GISCUS_CATEGORY || 'Announcements',
    categoryId: env.PUBLIC_GISCUS_CATEGORY_ID || '',
  },
  ads: {
    clientId: env.PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-2583189647218158',
  },
  verification: {
    google: env.PUBLIC_GSC_VERIFICATION || '',
    bing: env.PUBLIC_BING_VERIFICATION || '',
  },
  showBreakingStrip: env.PUBLIC_SHOW_BREAKING_STRIP !== 'false',
  postsPerPage: 12,
};

export interface AuthorProfile {
  name: string;
  role: string;
  bio: string;
  avatar?: string;
  url: string;
}

export const AUTHORS: Record<string, AuthorProfile> = {
  Madhav: {
    name: 'Madhav',
    role: 'Author',
    bio: 'Madhav writes, fact-checks, publishes articles, and manages ItsMadhav—covering Android, Windows, AI, software workflows, cybersecurity, web engineering, and open-source tools.',
    avatar: '/images/author-madhav.webp?v=2',
    url: '/about',
  },
  'ItsMadhav Editorial Team': {
    name: 'Madhav',
    role: 'Author',
    bio: 'Madhav writes, fact-checks, publishes articles, and manages ItsMadhav—covering Android, Windows, AI, software workflows, cybersecurity, web engineering, and open-source tools.',
    avatar: '/images/author-madhav.webp?v=2',
    url: '/about',
  },
};

export function getAuthorProfile(name: string): AuthorProfile {
  return (
    AUTHORS[name] || {
      name,
      role: 'Contributor',
      bio: `${name} contributes technology reporting, guides, and technical explainers to ItsMadhav.`,
      url: '/about',
    }
  );
}
