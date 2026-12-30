---
title: "Microsoft Store Not Working in Windows 11? Here Is How to Fix It"
description: "Stuck with a broken Microsoft Store on Windows 11? Learn step-by-step troubleshooting methods to clear cache, reset components, and get your apps downloading again."
category: "How-To & Tutorials"
tags:
  - "Windows 11"
  - "Microsoft Store"
  - "Troubleshooting"
  - "How-To"
author: "Madhav"
publishedAt: 2026-12-30T16:04:45+05:30
featured: false
trending: false
breaking: false
draft: false
articleType: "tutorial"
coverImage: "/images/articles/how-to-fix-microsoft-store-not-working-windows-11.webp"
thumbnail: "/images/articles/thumbnails/how-to-fix-microsoft-store-not-working-windows-11.webp"
coverImageAlt: "Troubleshooting Windows 11 error messages on a desktop display"
coverImageCaption: "Photo by Clint Patterson on Unsplash"
---

When the Microsoft Store refuses to open, fails to download updates, or throws cryptic error codes on Windows 11, it can grind your app management to a halt. Because the Store is deeply integrated into the operating system architecture, standard fixes like closing and reopening the window rarely solve underlying permission or cache corruption issues.

Fortunately, Windows 11 includes several built-in troubleshooting mechanisms to reset the Store, clear persistent corrupted caches, and re-register system packages without requiring a clean installation of the OS.


![Troubleshooting Windows 11 error messages on a desktop display](/images/articles/body/how-to-fix-microsoft-store-not-working-windows-11-ref.webp)
*Photo by Nong on Unsplash*

## 1. Run the Built-In Windows Store Apps Troubleshooter

Windows 11 features automated diagnostic tools designed to detect and repair common packaging and registry faults.

* Open the **Settings** app by pressing **Windows Key + I**.
* Navigate to **System** and click on **Troubleshoot**.
* Select **Other troubleshooters**.
* Scroll down to **Windows Store Apps** and click the **Run** button.
* Follow any on-screen prompts and restart your PC if recommended.

This utility checks for corrupted app registrations, incorrect security permissions, and missing dependencies that frequently block the Store interface from launching.

## 2. Clear the Microsoft Store Local Cache

Over time, temporary cached files stored in your user profile can become corrupted, leading to infinite loading screens, hanging download queues, or error codes like `0x80131500`.

1. Press **Windows Key + R** to open the **Run** dialog box.
2. Type `wsreset.exe` and press **Enter**.
3. A blank command prompt window will briefly appear on your screen.
4. Wait a few seconds. The window will close automatically, and the Microsoft Store will launch on its own.

This command purges temporary cache files while preserving your signed-in account details and installed application licenses.

## 3. Repair or Reset the Microsoft Store App

If clearing the cache fails to resolve the issue, you can repair or completely reset the Microsoft Store application package through the Windows Settings menu.

| Action | What It Does | Data Affected |
| :--- | :--- | :--- |
| **Repair** | Checks and repairs damaged application binaries and registries. | None (Safe) |
| **Reset** | Clears all local app data, sign-in sessions, and cached configurations. | Requires signing back in |

To perform a reset:

* Open **Settings** and go to **Apps > Installed apps**.
* Scroll down or search for **Microsoft Store**.
* Click the three-dot menu icon next to it and select **Advanced options**.
* Scroll down and click **Repair**. Test the app.
* If issues persist, return to this menu and click **Reset**.

## 4. Re-Register the Store Using PowerShell

For stubborn errors where the Microsoft Store appears entirely missing or refuses to respond to basic UI resets, you can force-reinstall the package using elevated Windows PowerShell commands.

1. Right-click the **Start menu** and select **Terminal (Admin)** or **PowerShell (Admin)**.
2. Type or paste the following command into the console window and press **Enter**:

```powershell
Get-AppxPackage -AllUsers *Microsoft.WindowsStore* | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register "$($_.InstallLocation)\AppXManifest.xml"}
```

3. Allow the command to finish executing, then restart your Windows 11 computer.

## 5. Verify Date, Time, and Region Settings

It sounds trivial, but incorrect system clocks or mismatched regional configurations will cause secure HTTPS verification handshakes with Microsoft servers to fail instantly.

* Open **Settings** and go to **Time & language > Date & time**.
* Ensure **Set time automatically** and **Set time zone automatically** are both toggled **On**.
* If your time is still out of sync, click the **Sync now** button.
* Next, check **Time & language > Language & region** to verify that your country or region matches your Microsoft account profile region.

## Frequently Asked Questions

### Why does the Microsoft Store keep signing me out?
Account sign-in loops in the Microsoft Store are often caused by issues with the **Windows License Manager Service** or outdated Xbox identity provider components. Check your Services app (`services.msc`) and ensure the License Manager Service is set to manual or automatic startup.

### Do I need to reinstall Windows if none of these fixes work?
Rarely. If core components are severely damaged, running an in-place upgrade repair using a Windows 11 ISO file will refresh all system files and application packages without erasing your personal documents or installed desktop programs.

### Can third-party antivirus software block the Microsoft Store?
Yes. Aggressive third-party security suites or strict custom firewall rules can sometimes block telemetry or connection endpoints required by modern Windows Store apps. Temporarily disabling your firewall or security suite can help rule out interference during troubleshooting.
