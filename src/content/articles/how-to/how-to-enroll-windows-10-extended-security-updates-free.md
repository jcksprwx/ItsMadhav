---
title: "How to Enroll in Windows 10 Extended Security Updates for Free"
description: "Learn how to qualify for and enroll in Windows 10 Extended Security Updates (ESU) for free until October 2027 to keep your PC secure."
category: "How-To & Tutorials"
tags:
  - "Windows 10"
  - "Security"
  - "How-To"
  - "Operating Systems"
author: "Madhav"
publishedAt: 2026-12-23T00:03:06+05:30
featured: false
trending: false
breaking: false
draft: false
articleType: "tutorial"
coverImage: "/images/articles/how-to-enroll-windows-10-extended-security-updates-free.webp"
thumbnail: "/images/articles/thumbnails/how-to-enroll-windows-10-extended-security-updates-free.webp"
coverImageAlt: "A Windows 10 laptop screen displaying security settings and update options"
coverImageCaption: "Photo by Dell on Unsplash"
---

With Microsoft extending Windows 10 Extended Security Updates (ESU) through October 2027, millions of users have been given a crucial lifeline. Originally, these extended patches were reserved strictly for enterprise environments with steep annual subscription fees. However, recent adjustments have opened up paths for specific educational, non-profit, and even consumer pathways to maintain baseline security without a heavy financial burden.

Keeping an older operating system running safely requires more than just hoping for the best; it demands careful verification of your account status, policy configuration, and update channels. In this guide, we will walk through the exact steps required to check your eligibility and enroll your Windows 10 machine to receive patches through late 2027.


![A Windows 10 laptop screen displaying security settings and update options](/images/articles/body/how-to-enroll-windows-10-extended-security-updates-free-ref.webp)
*Photo by Ling App on Unsplash*

## Understanding Windows 10 ESU Eligibility

Before diving into configuration steps, it is essential to understand what the Extended Security Updates program actually covers. ESU does not bring new features, visual overhauls, or non-security bug fixes. Instead, it delivers critical and important security patches to prevent vulnerabilities from being exploited on machines that cannot or choose not to upgrade to Windows 11.

Depending on your organization type or individual use case, enrollment methods vary significantly. Educational institutions and qualifying non-profits often receive automated waivers, while standard users must rely on designated cloud-backed management policies or specialized consumer enrollment programs.

| Enrollment Category | Target Audience | Primary Requirement | Support Timeline |
| :--- | :--- | :--- | :--- |
| **Education / Non-Profit** | Schools & Charity orgs | Verified tenant status | Through October 2027 |
| **Enterprise Volume** | Corporate IT fleets | Volume Licensing agreement | Through October 2027 |
| **Consumer Pathway** | Individual users | Microsoft Account linking | Selective eligibility |

## Step 1: Verify Your Current Build and Edition

To enroll in any extended support program, your system must run a fully updated version of Windows 10, typically version 22H2. Attempting to apply security policies on outdated builds will result in error codes or failed verification.

1. Press the **Windows Key + R** to open the Run dialog box.
2. Type `winver` and press **Enter**.
3. Verify that your operating system version reads **Version 22H2** and note your specific edition (Pro, Enterprise, or Education).

If your build is older, open **Settings > Update & Security > Windows Update** and install all pending cumulative updates before proceeding.

## Step 2: Link Your Account and Check Tenant Status

For educational and organization-based free enrollments, Microsoft verifies eligibility through your linked cloud account rather than local registry hacks.

1. Open **Settings > Accounts > Your Info**.
2. Ensure you are signed in with an authorized organizational or school account that holds administrative privileges.
3. Navigate to **Access work or school** and verify that your device is properly connected to your institution's Azure AD or Microsoft Entra ID tenant.

If your account is tied to a verified educational tenant, the system automatically checks for ESU policy assignment during the next group policy refresh cycle.

## Step 3: Configure Group Policy for Enterprise or Institutional Rollout

If you manage multiple machines within a qualifying organization, you can push the ESU enrollment keys and activation parameters remotely using Local Group Policy Editor or mobile device management (MDM) tools.

1. Press **Windows Key + R**, type `gpedit.msc`, and press **Enter**.
2. Navigate to **Computer Configuration > Administrative Templates > Windows Components > Windows Update**.
3. Look for policies related to **Extended Security Updates** or targeted product activation.
4. Enable the relevant policy and input your deployment token if required by your licensing agreement.

## Step 4: Force an Update Check and Confirm Activation

Once your account or policy has been verified by Microsoft's activation servers, you must trigger a manual update scan to pull down the authorization package.

1. Open **Settings > Update & Security > Windows Update**.
   - *Alternative for Windows 11 users migrating back or managing dual environments:* Ensure your background services are responsive.
2. Click **Check for updates**.
3. Once the system processes the ESU activation token, a confirmation message will appear indicating that critical security updates are active through October 2027.

## Best Practices for Maintaining Security on Older Systems

Relying on extended security updates is a great stopgap, but it should be paired with robust defensive habits. Because feature updates have ceased, your primary line of defense relies on third-party application hygiene, secure browser extensions, and disciplined backup routines.

Make sure to maintain an independent 3-2-1 backup strategy. Automated system image backups ensure that if a rogue patch or hardware failure occurs, you can restore your environment quickly without data loss.

## Frequently Asked Questions

### Do home users get Windows 10 ESU for free automatically?
No. Standard home users typically need to utilize commercial channels, cloud backup rewards, or wait for specific consumer-facing promotional programs. Educational and non-profit entities have the most direct path to free enrollment.

### Will ESU include driver updates and bug fixes?
No. Extended Security Updates only cover critical and important security vulnerabilities. Non-security bugs, general performance improvements, and new hardware drivers will not be released.

### What happens after October 2027?
Once the extended support window closes in October 2027, Windows 10 will reach its absolute end-of-life milestone. Continuing to connect the operating system to the internet after that date will expose your computer to unpatched security threats.
