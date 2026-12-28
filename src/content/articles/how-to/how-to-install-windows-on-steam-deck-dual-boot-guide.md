---
title: "How to Install Windows on Steam Deck: A Step-by-Step Dual Boot Guide"
description: "Learn how to safely install Windows on your Steam Deck alongside SteamOS using a clean dual-boot setup, complete driver installation, and optimization tips."
category: "How-To & Tutorials"
tags:
  - "Steam Deck"
  - "Windows"
  - "Dual Boot"
  - "Gaming"
  - "How-To"
author: "Madhav"
publishedAt: 2026-12-28T16:02:42+05:30
featured: false
trending: false
breaking: false
draft: false
articleType: "tutorial"
coverImage: "/images/articles/how-to-install-windows-on-steam-deck-dual-boot-guide.webp"
thumbnail: "/images/articles/thumbnails/how-to-install-windows-on-steam-deck-dual-boot-guide.webp"
coverImageAlt: "Steam Deck displaying a desktop operating system setup"
coverImageCaption: "Photo by George Lyamin on Unsplash"
---

While SteamOS is exceptional for running verified games right out of the box, installing Windows on your Steam Deck unlocks an entirely new layer of versatility. Dual-booting Windows allows you to play games tied to alternative launchers like Xbox Game Pass, Epic Games, and PC Game Pass, or use specialized productivity software directly on your handheld. 

This step-by-step guide walks you through setting up a clean dual-boot configuration on your Steam Deck, ensuring you keep your SteamOS library intact while adding a fully functioning Windows partition.


![Steam Deck displaying a desktop operating system setup](/images/articles/body/how-to-install-windows-on-steam-deck-dual-boot-guide-ref.webp)
*Photo by Ling App on Unsplash*

## What You Need Before You Begin

Before diving into partitioning and flashing drives, make sure you have the following equipment and files ready:

- **A high-speed USB flash drive** (at least 16GB) to act as your Windows installer.
- **A USB-C hub or dock** with a standard USB-A port and power pass-through so you can charge the console during installation.
- **A USB keyboard and mouse** to navigate menus and enter Wi-Fi passwords easily.
- **A Windows ISO file** downloaded directly from the official Microsoft website.
- **Rufus or Ventoy** to flash the Windows ISO onto your flash drive.
- **Valve's official Windows drivers** for audio, Wi-Fi, Bluetooth, and GPU.

> **Warning:** While a dual-boot setup preserves SteamOS, modifying disk partitions always carries minor risks. Back up your important cloud saves and game data before proceeding.

## Step 1: Prepare the Windows Installation Media

First, you need to create a bootable USB drive containing your Windows installer.

1. Plug your flash drive into a primary computer.
2. Open Rufus (or your preferred flashing tool) and select your flash drive as the target device.
3. Choose your downloaded Windows ISO file.
4. Set the partition scheme to **GPT** and target system to **UEFI (non-CSM)**.
5. Click **Start**. If you are using Rufus, check the option to bypass hardware requirements (such as TPM 2.0 and Secure Boot checks, though the Steam Deck handles modern requirements well).
6. Once the process completes, safely eject the flash drive.

## Step 2: Partition Your Steam Deck Storage

To run both SteamOS and Windows smoothly, you must shrink your existing SteamOS partition to create unallocated space for Windows.

1. Power on your Steam Deck normally in SteamOS.
2. Hold down the power button and select **Switch to Desktop** mode.
3. Open the **KDE Partition Manager** application (you may be asked to enter your sudo password).
4. Locate your main internal drive (usually labeled `nvme0n1`).
5. Right-click the large `home` partition (or the main storage partition) and select **Resize/Move**.
6. Drag the edge of the partition to leave at least 64GB to 128GB of unallocated space for Windows, depending on your storage size and how many games you plan to install.
7. Click **Apply** to execute the changes. This may take several minutes depending on how much data is stored on your device.

## Step 3: Flash the BIOS and Set Up Dual-Boot

Valve officially supports dual-booting through its updated BIOS firmware, which includes a boot manager.

1. Shut down your Steam Deck completely.
2. Connect your USB-C hub with the bootable Windows USB drive, keyboard, mouse, and charger attached.
3. Hold the **Volume Down (-)** button and press the **Power** button once. Release the Volume Down button when you hear the chime.
4. Use the D-pad and A button (or your USB keyboard) to select the **EFI USB Device** and press Enter.

## Step 4: Install Windows and Necessary Drivers

The standard Windows setup wizard will appear on your screen.

1. Select your language, time zone, and click **Install Now**.
2. Choose **Custom: Install Windows only (advanced)**.
3. Select the **Unallocated Space** you created in Step 2 as your installation target and click Next.
4. Complete the out-of-box setup (OOBE) by connecting to Wi-Fi and signing into your Microsoft account.

Once you reach the Windows desktop, you will notice that Wi-Fi, audio, and graphics acceleration are not working properly. This is completely normal.

1. Open your browser and navigate to Valve's official Steam Deck support page for Windows drivers.
2. Download the drivers for:
   - **Wi-Fi**
   - **Bluetooth**
   - **Audio**
   - **Card Reader**
   - **Graphics (APU)**
3. Install the drivers one by one and restart your Steam Deck.

| Driver Component | Purpose | Essential for Initial Setup? |
| :--- | :--- | :--- |
| **Wi-Fi & Bluetooth** | Network connectivity and controllers | Yes (First priority) |
| **Graphics (APU)** | Display scaling, resolution, and gaming performance | Yes |
| **Audio** | Internal speakers and headphone jack output | Recommended |
| **Card Reader** | MicroSD card integration in Windows | Optional |

## Step 5: Managing Your Boot Options

With both operating systems installed, you can choose which OS to boot into every time you turn on your Steam Deck:

- **Default Boot:** Holding the **Volume Down (-)** button while powering on brings up Valve's boot manager, letting you toggle effortlessly between SteamOS and Windows.
- **SteamOS Control:** You can also configure boot flags inside desktop mode using command-line tools if you prefer Windows or SteamOS to load automatically by default.

## Frequently Asked Questions

### Can I install Windows on a MicroSD card instead of internal storage?
Yes, you can install Windows on a high-speed A2-rated MicroSD card. However, load times will be significantly slower, and continuous read/write cycles may wear out the card faster than an internal NVMe SSD.

### Will Windows games perform better than SteamOS games?
In most cases, SteamOS (Linux) offers better battery management and optimized game performance through Proton. Windows excels primarily for games requiring kernel-level anti-cheat engines or non-Steam storefront applications like Xbox Game Pass.

### How do I update my Windows drivers on Steam Deck?
Valve periodically releases updated APU and audio drivers. Check back on the official Steam Support documentation page whenever you experience graphical bugs or audio glitches in Windows.
