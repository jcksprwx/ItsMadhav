---
title: "How to Enable Resizable BAR on Older Nvidia GTX 16 and RTX 20 GPUs"
description: "Learn how to use a new community USB tool to enable Resizable BAR on older Nvidia GTX 16 and RTX 20 series graphics cards for improved frame rates."
category: "Gaming & Entertainment Tech"
tags:
  - "Nvidia"
  - "GPU Tweaks"
  - "PC Gaming"
  - "Hardware Upgrades"
author: "Madhav"
publishedAt: 2027-01-01T00:03:11+05:30
featured: false
trending: false
breaking: false
draft: false
articleType: "tutorial"
coverImage: "/images/articles/enable-resizable-bar-older-nvidia-gtx-16-rtx-20-gpus.webp"
thumbnail: "/images/articles/thumbnails/enable-resizable-bar-older-nvidia-gtx-16-rtx-20-gpus.webp"
coverImageAlt: "Graphics card installed inside a modern custom gaming PC rig"
coverImageCaption: "Photo by Nana Dua on Unsplash"
---

For years, Resizable BAR (or ReBAR) has been marketed as a modern feature exclusive to newer hardware architectures. If you built a gaming PC with an Nvidia RTX 30-series card or newer, enabling ReBAR through your motherboard BIOS offered a free performance boost by allowing your CPU to access the entire GPU frame buffer at once. However, owners of older generation hardware—specifically Nvidia GTX 16-series and RTX 20-series GPUs—were left out in the cold, lacking official BIOS support from manufacturers.

That limitation has finally changed. A newly developed open-source utility distributed via a bootable USB tool allows enthusiasts to force-enable Resizable BAR on legacy Nvidia Pascal and Turing architectures. Whether you are trying to squeeze every last drop of performance out of a trusty GTX 1660 Super or an RTX 2070, this modification can yield noticeable frame rate improvements in modern titles. Here is everything you need to know about how the tool works, the prerequisites required, and a step-by-step installation guide.


![Graphics card installed inside a modern custom gaming PC rig](/images/articles/body/enable-resizable-bar-older-nvidia-gtx-16-rtx-20-gpus-ref.webp)
*Photo by Maverick Timotius on Unsplash*

## What Does Resizable BAR Actually Do for Older GPUs?

Traditionally, the CPU could only request data from the GPU in small 256-megabyte chunks. When modern video games started demanding massive texture streaming and complex asset management, this tiny communication window became a noticeable bottleneck, causing stuttering and lower frame rates.

Resizable BAR eliminates this restriction by opening up a direct, wide-bandwidth data pipe. The processor can read and write to the entire graphics memory pool simultaneously. While Nvidia never officially rolled out ReBAR vbios updates for the GTX 16 and RTX 20 lineups, community developers discovered that the hardware underlying these cards is largely capable of handling the feature once proper low-level initialization routines are applied.

### Benefits of Enabling ReBAR on Legacy Hardware
- **Higher Minimum Frame Rates:** Reduces micro-stutters during heavy asset loading in open-world games.
- **Better GPU Utilization:** Keeps your graphics card fed with data more efficiently, reducing CPU overhead.
- **Extended Hardware Lifespan:** Delays the need for an expensive graphics card upgrade by wringing extra performance out of your current rig.

## Prerequisites and Safety Warnings

Before you grab a USB drive and start flashing modifications, you need to verify that your system meets certain baseline requirements. Modifying low-level hardware states always carries a small amount of risk, so preparation is key.

| Component | Requirement | Notes |
| :--- | :--- | :--- |
| **Motherboard** | UEFI BIOS with Above 4G Decoding | Must be enabled in your system BIOS. |
| **Operating System** | Windows 10 or 11 (64-bit) | Ensure clean driver states before proceeding. |
| **Graphics Card** | Nvidia GTX 16-series or RTX 20-series | Specific VBIOS variants may require extra verification. |
| **USB Flash Drive** | 1GB or larger formatted to FAT32 | Used to create the bootable utility environment. |

## Step-by-Step Guide: Flashing and Enabling ReBAR

Follow these precise steps to set up the bootable USB tool and configure your system for Resizable BAR support on an older Nvidia card.

### Step 1: Prepare the Bootable USB Tool
1. Download the official open-source ReBAR enablement tool package from a trusted community repository onto your main desktop.
2. Insert your blank USB flash drive into your PC.
3. Run the automated flash creation script included in the package to format the drive and copy the necessary EFI environment files.

### Step 2: Adjust Motherboard BIOS Settings
1. Restart your computer and press the designated key (usually `Del` or `F2`) to enter your motherboard BIOS.
2. Navigate to your advanced settings or PCI-E configuration tab.
3. Locate **Above 4G Decoding** and switch it from Disabled to **Enabled**.
4. Locate **Re-Size BAR Support** and set it to **Enabled**.
5. Save your changes and exit the BIOS, allowing the system to boot back into Windows to verify stability.

### Step 3: Run the Low-Level Initialization Tool
1. Turn off your PC completely.
2. Insert the newly created bootable USB drive into your system.
3. Power on your PC and tap your boot menu key (often `F8`, `F11`, or `F12`) to select the USB drive.
4. Once the specialized EFI shell loads, execute the tool command designed for your specific GPU architecture.
5. The utility will interface directly with your graphics card firmware parameters, applying the necessary modifications in a matter of seconds.
6. Reboot your PC normally into Windows.

### Step 4: Verify Success
1. Open the **Nvidia Control Panel** or third-party monitoring utilities like GPU-Z.
2. Locate the **Resizable BAR** field on the main graphics overview tab.
3. Confirm that the status now reads **Yes** or **Enabled**.

## Frequently Asked Questions

### Will this tool void my graphics card warranty?
Since the GTX 16 and RTX 20 series are long past their official manufacturer warranty windows, warranty concerns are generally minimal. However, because this is an unofficial community modification, you assume full responsibility for any stability issues or flashing errors that may occur.

### Does this modification work on laptops with GTX or RTX mobile GPUs?
Generally, no. Laptop manufacturers lock down VBIOS implementations far more aggressively than desktop motherboard and graphics card vendors. Attempting to force low-level firmware changes on a gaming laptop display adapter can easily result in a bricked display output.

### What kind of performance gains can I expect in games?
Performance increases vary wildly depending on the specific title. Older games built on older DirectX APIs may see negligible differences, whereas modern Unreal Engine 5 titles or heavy open-world games often show noticeable improvements in 1% low frame rates, resulting in a much smoother visual experience.
