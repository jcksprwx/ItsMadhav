---
title: "MicrosoftSecurityApp.exe Crashing on Windows 10 and 11? How to Fix It"
description: "Dealing with MicrosoftSecurityApp.exe crashing on Windows 10 or 11? Learn how to troubleshoot third-party antivirus conflicts and repair the Windows Defender app."
category: "Windows"
tags:
  - "Windows 11"
  - "Windows 10"
  - "Windows Defender"
  - "Troubleshooting"
author: "Madhav"
publishedAt: 2026-12-31T16:01:46+05:30
featured: false
trending: false
breaking: false
draft: false
articleType: "guide"
coverImage: "/images/articles/microsoft-security-app-crashing-windows-10-11-fix.webp"
thumbnail: "/images/articles/thumbnails/microsoft-security-app-crashing-windows-10-11-fix.webp"
coverImageAlt: "A computer screen showing a Windows security application error message"
coverImageCaption: "Photo by FlyD on Unsplash"
---

Encountering sudden application crashes on your PC can be frustrating, especially when it involves core system tools like the Windows Security interface. Many users running Windows 10 and Windows 11 have reported a persistent error where **MicrosoftSecurityApp.exe** crashes repeatedly upon launch or silently fails in the background. Because this utility serves as the graphical dashboard for your device's core protections, dealing with these crashes can leave you wondering if your system is fully guarded.

Fortunately, these crashes rarely mean your underlying security engine is permanently broken. Instead, they typically point toward a corrupted application package, a conflict with a third-party antivirus suite, or a stalled background service. Let's break down the most effective ways to diagnose and resolve MicrosoftSecurityApp.exe crashes on your machine.


![A computer screen showing a Windows security application error message](/images/articles/body/microsoft-security-app-crashing-windows-10-11-fix-ref.webp)
*Photo by Windows on Unsplash*

## Why is MicrosoftSecurityApp.exe Crashing?

Before diving into fixes, it helps to understand what triggers the error. The Microsoft Security app is a modern UWP (Universal Windows Platform) wrapper that interfaces with Windows Defender services (such as Antivirus, Firewall, and SmartScreen). 

When the executable crashes, it is often due to:
* **Corrupted App Manifests:** The local UWP cache or installation files for the security interface have become damaged.
* **Third-Party Antivirus Conflicts:** Leftover files or active hooks from another security suite can interfere with the Defender dashboard.
* **Stuck Windows Services:** Essential background broker services responsible for managing UWP applications may have frozen.
* **Pending System Updates:** A mismatch between the core operating system components and the security dashboard package.

## 5 Steps to Fix MicrosoftSecurityApp.exe Crashes

Follow these troubleshooting methods in order to restore normal operation to your Windows Security dashboard.

### 1. Restart Essential Windows Services
Sometimes the underlying services that power the security interface simply need a fresh start.

1. Press `Ctrl + Shift + Esc` to open the **Task Manager**.
2. Click on the **Services** tab (the gear icon on Windows 11).
3. Look for services related to security, such as `SecurityHealthService`.
4. If it is running, right-click it and select **Restart**. If it is stopped, right-click and choose **Start**.
5. Restart your computer and check if the error persists.

### 2. Reset and Repair the Windows Security App
Because the interface is a modern Windows app, you can use the built-in Settings menu to repair or reset its data without touching your core system files.

| Action | What It Does | When to Use |
| :--- | :--- | :--- |
| **Repair** | Re-registers the app package and fixes corrupted internal files without deleting personal data. | Best first step for sudden, unexplained UI crashes. |
| **Reset** | Clears all app data, resetting preferences, cache, and configuration files to factory default. | Use if the repair option fails and the app still refuses to open. |

To perform a repair or reset:
1. Open **Settings** (`Win + I`).
2. Navigate to **Apps** > **Installed apps** (or **Apps & features** on Windows 10).
3. Search for **Windows Security** in the list.
4. Click the three-dot menu next to it and select **Advanced options**.
5. Scroll down and click **Repair**. Test the app. If it still crashes, return to this menu and click **Reset**.

### 3. Check for Third-Party Antivirus Interference
If you have ever installed a third-party antivirus suite (like McAfee, Norton, or Kaspersky) and later uninstalled it, lingering registry keys or active background filters can conflict with Windows Defender.

* **Check Active Protection:** Go to *Settings > Privacy & security > Windows Security* to see if another antivirus is accidentally taking precedence.
* **Use Removal Tools:** If you recently uninstalled a security program, download the official clean-up or removal tool provided by that vendor to wipe out residual files that might be blocking MicrosoftSecurityApp.exe.

### 4. Re-register the Security App via PowerShell
If the application package is severely damaged, you can force Windows to reinstall and re-register the dashboard using an elevated PowerShell command.

1. Right-click the Start button and select **Terminal (Admin)** or **PowerShell (Admin)**.
2. Paste the following command and press Enter:
   `Get-AppxPackage Microsoft.SecHealthUI -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register "$($_.InstallLocation)\AppXManifest.xml"}`
3. Allow the process to complete, close the terminal, and reboot your PC.

### 5. Run DISM and SFC Scans
Corrupted system files can occasionally disrupt UWP apps. Running the Deployment Image Servicing and Management (DISM) and System File Checker (SFC) utilities will repair your core Windows image.

1. Open **Command Prompt as Administrator**.
2. Type `DISM.exe /Online /Cleanup-image /Restorehealth` and press Enter.
3. Once finished, type `sfc /scannow` and press Enter.
4. Restart your system after both scans conclude.

## Summary
While seeing an error related to `MicrosoftSecurityApp.exe` can be alarming, your actual system protection is often still active in the background even if the graphical dashboard crashes. By repairing the app package through system settings, clearing conflicting software, or re-registering the component via PowerShell, you can quickly restore full functionality to your Windows Security center.

## Frequently Asked Questions

### Does a crash in MicrosoftSecurityApp.exe mean my PC is infected?
Not necessarily. In most cases, the crash is confined to the graphical user interface (the dashboard app you look at) rather than the underlying malware protection engine. However, it is always wise to run a secondary scan or complete the troubleshooting steps above to ensure your security suite is fully functional.

### Can I use my PC safely while the security app is crashing?
Yes, your core system protections, such as real-time virus monitoring and firewall rules, usually continue running via background services. That said, you should still fix the dashboard as soon as possible so you can properly manage security alerts and virus definitions.

### What should I do if none of these fixes work?
If resetting, repairing, and re-registering the app via PowerShell all fail, consider performing an in-place upgrade repair using an official Windows ISO. This process refreshes all system components and modern apps while keeping your personal files and applications completely intact.
