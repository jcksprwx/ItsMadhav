---
title: "How DNS Works: From Typing a Domain Name to Loading a Web Page"
description: "A clear walkthrough of domain name resolution, caching, HTTPS certificates, and how DNS privacy protocols protect your browsing."
category: "Internet & Web"
tags:
  - DNS
  - Web Fundamentals
  - Networking
  - HTTPS
author: "Madhav"
publishedAt: 2026-12-02
featured: false
trending: false
draft: false
articleType: "guide"
coverImage: "/images/articles/how-dns-works-explained.webp"
thumbnail: "/images/articles/thumbnails/how-dns-works-explained.webp"
coverImageAlt: "Rack of network switches and ethernet cables representing internet DNS routing infrastructure"
coverImageCaption: "Photo by Firmbee via Pixabay"
---

Every time you type a web address like `itsmadhav.in`, your device has to translate that human-friendly name into a numeric IP address before it can connect to a server. That lookup system is the **Domain Name System (DNS)**.


![How DNS Works: From Typing a Domain Name to Loading a Web Page reference image](/images/articles/body/how-dns-works-explained-ref.webp)
*Photo by geralt via Pixabay*


## The Four-Step Lookup

1. **Local cache check:** Your browser and operating system check if they recently resolved the domain.
2. **Recursive resolver:** If not cached, your request goes to your configured DNS resolver (often your ISP or a public resolver).
3. **Root & TLD referral:** The resolver walks from the root servers to the top-level domain (`.in`, `.com`, `.org`) nameservers.
4. **Authoritative answer:** The domain's authoritative DNS host returns the target IP record, which is cached according to its TTL (Time To Live).

## Encrypted DNS Protocols

Traditional DNS queries travel in plain text. Modern browsers and operating systems support encrypted alternatives:

- **DNS over HTTPS (DoH):** Encrypts DNS lookups inside standard HTTPS traffic on port 443.
- **DNS over TLS (DoT):** Wraps DNS queries in a dedicated TLS connection on port 853.

Both prevent casual eavesdropping on public Wi-Fi networks, though choosing a trustworthy DNS resolver remains important.
