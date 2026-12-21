export interface CategoryDefinition {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  subtopics: string[];
  accentColor: string;
  featuredInNav: boolean;
  homepageSectionTitle: string;
  homepageOrder: number;
}

export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    slug: 'technology',
    name: 'Technology',
    shortName: 'Tech',
    description:
      'General technology news, industry developments, platform shifts, and major announcements explained clearly.',
    seoTitle: 'Technology News & Industry Developments — ItsMadhav',
    seoDescription:
      'Read clear, source-backed coverage of general technology news, innovations, and industry announcements on ItsMadhav.',
    subtopics: ['Industry Developments', 'Innovations', 'Announcements', 'Policy & Standards'],
    accentColor: '#1d4ed8',
    featuredInNav: false,
    homepageSectionTitle: 'Latest Technology News',
    homepageOrder: 1,
  },
  {
    slug: 'ai',
    name: 'Artificial Intelligence',
    shortName: 'AI',
    description:
      'Practical coverage of AI tools, foundation models, generative AI, automation, research, and AI software engineering.',
    seoTitle: 'Artificial Intelligence News, Tools & Explainers — ItsMadhav',
    seoDescription:
      'Explore AI models, developer workflows, generative AI tools, and understandable technical explainers from ItsMadhav.',
    subtopics: ['AI Tools', 'AI Models', 'Generative AI', 'Automation', 'AI Research', 'AI Development'],
    accentColor: '#4f46e5',
    featuredInNav: true,
    homepageSectionTitle: 'AI & Innovation',
    homepageOrder: 4,
  },
  {
    slug: 'android',
    name: 'Android',
    shortName: 'Android',
    description:
      'Android OS updates, Pixel and Galaxy coverage, apps, security patches, customization tips, and troubleshooting.',
    seoTitle: 'Android News, Updates, Tips & Troubleshooting — ItsMadhav',
    seoDescription:
      'Stay updated on Android releases, Google Pixel, Samsung Galaxy, security updates, and practical Android tips.',
    subtopics: ['Android Updates', 'Google Pixel', 'Samsung Galaxy', 'Apps', 'Tips', 'Troubleshooting', 'Security'],
    accentColor: '#059669',
    featuredInNav: true,
    homepageSectionTitle: 'Android Updates',
    homepageOrder: 2,
  },
  {
    slug: 'windows',
    name: 'Windows',
    shortName: 'Windows',
    description:
      'Windows 11 and Windows 10 coverage, system updates, apps, customization, troubleshooting, and PC optimization.',
    seoTitle: 'Windows 11 News, Updates, Apps & Optimization — ItsMadhav',
    seoDescription:
      'Clear guides and updates for Windows 11, legacy Windows 10 systems, PC optimization, and Microsoft announcements.',
    subtopics: ['Windows 11', 'Windows 10', 'Updates', 'Apps', 'Customization', 'Troubleshooting', 'PC Optimization'],
    accentColor: '#0284c7',
    featuredInNav: true,
    homepageSectionTitle: 'Windows News',
    homepageOrder: 3,
  },
  {
    slug: 'gadgets',
    name: 'Gadgets',
    shortName: 'Gadgets',
    description:
      'Hardware explainers and coverage of smartphones, laptops, tablets, wearables, audio gear, and everyday accessories.',
    seoTitle: 'Gadgets, Smartphones, Laptops & Hardware — ItsMadhav',
    seoDescription:
      'Informative coverage of smartphones, laptops, tablets, wearables, audio devices, and hardware fundamentals.',
    subtopics: ['Smartphones', 'Laptops', 'Tablets', 'Wearables', 'Audio Devices', 'Accessories'],
    accentColor: '#7c3aed',
    featuredInNav: false,
    homepageSectionTitle: 'Gadgets & Reviews',
    homepageOrder: 9,
  },
  {
    slug: 'software',
    name: 'Software & Applications',
    shortName: 'Software',
    description:
      'Desktop, mobile, browser, and productivity software—including updates, workflows, and open-source alternatives.',
    seoTitle: 'Software & Applications Coverage — ItsMadhav',
    seoDescription:
      'Discover practical coverage of Windows software, Android apps, browser tools, and productivity applications.',
    subtopics: ['Windows Software', 'Android Apps', 'Desktop Apps', 'Browser Apps', 'Productivity', 'Open-Source'],
    accentColor: '#0f766e',
    featuredInNav: false,
    homepageSectionTitle: 'Software & Applications',
    homepageOrder: 5,
  },
  {
    slug: 'how-to',
    name: 'How-To & Tutorials',
    shortName: 'How-To',
    description:
      'Step-by-step tutorials, installation walkthroughs, configuration guides, troubleshooting, and optimization tips.',
    seoTitle: 'How-To Guides & Step-by-Step Tech Tutorials — ItsMadhav',
    seoDescription:
      'Follow verified step-by-step tutorials, troubleshooting checklists, and optimization guides on ItsMadhav.',
    subtopics: ['Step-by-Step Guides', 'Troubleshooting', 'Installation', 'Configuration', 'Optimization'],
    accentColor: '#d97706',
    featuredInNav: true,
    homepageSectionTitle: 'How-To Tutorials',
    homepageOrder: 7,
  },
  {
    slug: 'guides',
    name: 'Guides & Explainers',
    shortName: 'Guides',
    description:
      'In-depth beginner guides, clear technical explainers, comparisons, technology concepts, and practical FAQs.',
    seoTitle: 'Technology Guides, Comparisons & Explainers — ItsMadhav',
    seoDescription:
      'Understand core technology concepts with clear beginner guides, comparisons, and practical explainers.',
    subtopics: ['Beginner Guides', 'Technical Explainers', 'Comparisons', 'Concepts', 'FAQs'],
    accentColor: '#2563eb',
    featuredInNav: true,
    homepageSectionTitle: 'Guides & Explainers',
    homepageOrder: 8,
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity & Privacy',
    shortName: 'Security',
    description:
      'Security fundamentals, advisories, vulnerability explainers, online safety, and practical data protection.',
    seoTitle: 'Cybersecurity, Privacy & Online Safety — ItsMadhav',
    seoDescription:
      'Learn about security updates, vulnerabilities, privacy controls, and safe everyday computing on ItsMadhav.',
    subtopics: ['Security Updates', 'Vulnerabilities', 'Privacy', 'Online Safety', 'Data Protection'],
    accentColor: '#dc2626',
    featuredInNav: false,
    homepageSectionTitle: 'Cybersecurity & Privacy',
    homepageOrder: 10,
  },
  {
    slug: 'internet',
    name: 'Internet & Web',
    shortName: 'Web',
    description:
      'Web browsers, modern websites, cloud services, web standards, and the technologies that power the internet.',
    seoTitle: 'Internet, Browsers & Web Technologies — ItsMadhav',
    seoDescription:
      'Coverage of browsers, web apps, cloud services, and web platform technologies explained for readers and builders.',
    subtopics: ['Browsers', 'Websites', 'Web Apps', 'Cloud Services', 'Web Technologies'],
    accentColor: '#0891b2',
    featuredInNav: false,
    homepageSectionTitle: 'Internet & Web',
    homepageOrder: 11,
  },
  {
    slug: 'github',
    name: 'GitHub & Open Source',
    shortName: 'Open Source',
    description:
      'Open-source applications, developer tools, repository highlights, release workflows, and community software.',
    seoTitle: 'GitHub & Open Source Discoveries — ItsMadhav',
    seoDescription:
      'Explore open-source software, developer tools, GitHub workflows, and notable community projects.',
    subtopics: ['Repositories', 'Developer Tools', 'Open-Source Apps', 'GitHub Releases', 'Workflows'],
    accentColor: '#334155',
    featuredInNav: false,
    homepageSectionTitle: 'GitHub & Open Source',
    homepageOrder: 6,
  },
  {
    slug: 'gaming',
    name: 'Gaming & Entertainment Tech',
    shortName: 'Gaming',
    description:
      'PC gaming technology, gaming software, graphics hardware, controllers, and entertainment platforms.',
    seoTitle: 'Gaming Technology, Hardware & Software — ItsMadhav',
    seoDescription:
      'Coverage of PC gaming technology, gaming software, hardware fundamentals, and entertainment platforms.',
    subtopics: ['PC Gaming Tech', 'Gaming Software', 'Gaming Hardware', 'Services'],
    accentColor: '#9333ea',
    featuredInNav: false,
    homepageSectionTitle: 'Gaming & Entertainment',
    homepageOrder: 12,
  },
] as const;

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name) as [string, ...string[]];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}

export function getCategoryByName(name: string): CategoryDefinition | undefined {
  const normalized = name.trim().toLowerCase();
  return CATEGORIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      c.slug.toLowerCase() === normalized ||
      c.shortName.toLowerCase() === normalized
  );
}

export function getCategorySlug(nameOrSlug: string): string {
  return getCategoryByName(nameOrSlug)?.slug ?? slugify(nameOrSlug);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
