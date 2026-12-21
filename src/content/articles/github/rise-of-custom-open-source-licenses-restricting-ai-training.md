---
title: "The Evolution of Custom Open-Source Licenses: Targeting AI Training and Anthropic"
description: "An update on how open-source maintainers are adopting custom repository licenses like MITNC-1.0 to explicitly block Anthropic and automated AI scrapers."
category: "GitHub & Open Source"
tags:
  - "GitHub"
  - "Open Source"
  - "Artificial Intelligence"
  - "Software Licensing"
  - "Licensing"
  - "AI Training"
author: "Madhav"
publishedAt: 2026-12-21
updatedAt: 2026-12-21
featured: false
trending: false
breaking: false
draft: false
articleType: "news"
coverImage: "/images/articles/rise-of-custom-open-source-licenses-restricting-ai-training.webp"
thumbnail: "/images/articles/thumbnails/rise-of-custom-open-source-licenses-restricting-ai-training.webp"
coverImageAlt: "Lines of source code displayed brightly on a computer monitor"
coverImageCaption: "Photo by Boskampi via Pixabay"
---

The delicate ecosystem of open-source software is undergoing a profound cultural and legal shift. For decades, traditional permissive licenses like MIT, Apache 2.0, and BSD ensured that software could be freely used, modified, and distributed by anyone—whether an individual hobbyist, a non-profit organization, or a massive multinational technology conglomerate. However, the rapid, unregulated harvesting of public repositories for commercial AI model training has forced maintainers to rethink what openness truly means.

Recent weeks have brought this tension to a boiling point. As major AI laboratories aggressively ingest public codebases to train advanced coding assistants, open-source maintainers are striking back with unprecedented restrictions. Rather than accepting unrestricted data harvesting, communities are rallying around custom repository terms, most notably the newly introduced 'MIT + NO CLAUDE' or MITNC-1.0 license, which specifically targets Anthropic and restricts automated training pipelines.

## The Breaking Point: AI Training vs. Maintainer Intent

Open-source maintainers have always welcomed collaboration, but the current wave of AI scaling has introduced an asymmetric dynamic. Automated scrapers continuously vacuum up repositories hosted on platforms like GitHub, converting human-written code into proprietary training weights. While developers anticipated their code helping other human programmers, few consented to having their intellectual labor power commercial products without attribution, compensation, or control.

The friction escalated sharply when developers noticed aggressive scraping behaviors and restrictions imposed on research platforms. In response, the open-source community mobilized with remarkable speed. The creation of custom restriction terms garnered massive traction across developer forums and social coding platforms, picking up tens of thousands of stars in record time. This viral momentum signals that maintainers are no longer willing to sit on the sidelines while their repositories are utilized to train models that may eventually compete with or restrict them.

## Understanding the MITNC-1.0 Framework

At its core, the MITNC-1.0 license maintains the spirit of the traditional MIT license for human developers and standard software engineering use cases. However, it introduces a critical clause explicitly prohibiting specific commercial entities—namely Anthropic and associated automated systems—from utilizing the codebase for training, fine-tuning, or scraping purposes.

| License Feature | Traditional MIT License | MITNC-1.0 License | Standard Proprietary |
|-----------------|-------------------------|-------------------|----------------------|
| Human Usage & Modification | Permitted | Permitted | Restricted |
| Commercial Software Integration | Permitted | Permitted | Restricted |
| Automated AI Scraping | Unrestricted | Explicitly Blocked | Prohibited |
| Target Specific Restrictions | None | Targets Anthropic / AI Models | Full Restrictions |

While innovative, adopting a custom license is not without controversy. Legal purists and foundation boards often warn that adding custom restrictions strips a project of its 'open-source' status as defined by the Open Source Initiative (OSI). Because OSI-approved licenses must not discriminate against fields of endeavor or specific persons/groups, bespoke clauses like MITNC-1.0 technically transform projects into 'source-available' rather than strictly open-source.

## What GitHub Maintainers Should Consider

Before rushing to update your repository's `LICENSE` file, it is vital to weigh the practical and legal implications:

1. **Define Your Primary Goal:** Determine whether your main objective is ideological protest against unregulated AI scrapers or maintaining strict compliance with formal open-source foundations.
2. **Understand Enforceability:** Custom licenses exist in a legal grey area. Testing these restrictions in court will take time, meaning their primary power currently lies in setting clear terms of service and deterring automated ingestion.
3. **Assess Upstream Dependencies:** If your project relies heavily on traditional OSI-approved packages, mixing custom licenses can complicate compliance for downstream enterprise users.
4. **Monitor Platform Support:** Ensure your code-hosting platform properly recognizes and categorizes your chosen license type so contributors understand the legal framework they are entering.

The debate over AI training rights is far from settled. As custom licenses gain traction, they force a long-overdue conversation between AI developers and code maintainers about consent, compensation, and the future sustainability of shared software.

## Frequently Asked Questions

### Is the MITNC-1.0 license officially approved by the OSI?  
No. Because the OSI requires licenses to be non-discriminatory regarding specific entities or fields of endeavor, custom licenses that target specific companies like Anthropic do not meet the formal open-source definition.

### Can I still use a repository with a custom AI restriction license in my commercial app?  
Generally yes, for human software engineering and deployment purposes. The restrictions typically target automated training pipelines, model scraping, and specific named entities rather than standard application building.

### How are code repositories handling automated scrapers if they don't change their license?  
Many maintainers are exploring repository-level configuration files, enhanced robots.txt implementations on hosting mirrors, and server-side traffic filtering to block known AI crawler user-agents.
