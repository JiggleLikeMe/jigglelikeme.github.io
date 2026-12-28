# Jiggle Like Me

**Keep your Mac awake. Naturally.**

A minimal, native macOS menu bar utility that prevents idle lock and away status using **natural, human-like mouse movement** modeled locally on your own cursor rhythm — with smart auto-pause, zero telemetry, and a 1.6 MB Universal binary.

[![Download for macOS](https://img.shields.io/badge/Download-v1.0.4%20Universal%20.dmg-0071E3?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/JiggleLikeMe/jigglelikeme.github.io/releases/latest)
[![Website](https://img.shields.io/badge/Website-jigglelikeme.github.io-1d1d1f?style=for-the-badge)](https://jigglelikeme.github.io/)
[![macOS 14+](https://img.shields.io/badge/macOS-14.0%2B%20(Apple%20Silicon%20%26%20Intel)-34C759?style=for-the-badge)](https://jigglelikeme.github.io/#download)

> **100% Freeware (Closed-Source Binary)** — Free for personal and commercial use. No ads, no subscriptions, no accounts, and no telemetry.

---

<p align="center">
  <img src="assets/screenshots/popover-main-light.png" alt="Jiggle Like Me Main Popover (Light Mode)" width="310" />
  &nbsp;&nbsp;&nbsp;
  <img src="assets/screenshots/popover-main-dark.png" alt="Jiggle Like Me Main Popover (Dark Mode)" width="310" />
</p>

## Highlights

- **Natural Mode (Adaptive Motion Mimicry):** Passively observes only relative cursor kinematics `(dx, dy, dt)` locally on your Mac to synthesize organic trajectories, velocity curves, and human pause cadences — never robotic 1-pixel loops.
- **3 Modes:** Switch seamlessly between **Natural**, **Standard**, and **Silent** (zero visible cursor travel), plus an optional silent `Control` modifier tap.
- **Smart Auto-Pause:** Automatically pauses **all 3 modes** when another app prevents display sleep (YouTube, Netflix, QuickTime, Keynote, video calls), when your screen is locked, or when battery drops below your chosen threshold.
- **Instant Human Takeover:** Move your mouse 2 pt or tap any key (HID-level detection) and Jiggle Like Me yields immediately — it never fights your cursor.
- **Multi-Monitor & Hot Corners Safe:** Respects visible display bounds across every connected monitor with 32 pt edge insets and 64×64 pt Hot Corner exclusion zones.
- **20 Native Menu Bar Icons:** Compact 5×4 SF Symbols grid with active/inactive states — completely free.
- **Whisper-Light Native Swift:** ~0.2% idle CPU, ~29 MB RAM, 1.6 MB Universal Binary (`arm64` + `x86_64`).
- **9 Languages:** English, Čeština, Slovenčina, Deutsch, Français, Español, Polski, 日本語, 简体中文.

## Privacy & Security by Architecture

- **Apple Notarized & Hardened Runtime** — Signed with Developer ID (`DD2Z23KN96`) and notarized by Apple.
- **App Sandboxed** — Runs strictly inside macOS App Sandbox (`com.apple.security.app-sandbox = true`).
- **Online Only for Updates** — Once a day the app checks for a new version. You can switch this off, and nothing is installed without your approval.
- **Local-Only Learning** — Never stores absolute screen coordinates, clicks, keystrokes, or window titles. One-click **Reset** clears learned motion profiles immediately.

Read the full [Privacy Policy](PRIVACY.md) and [Freeware EULA](LICENSE).

## Download & Verify Integrity (SHA-256)

Download the latest notarized Universal `.dmg` from **[GitHub Releases](https://github.com/JiggleLikeMe/jigglelikeme.github.io/releases/latest)** or **[jigglelikeme.github.io](https://jigglelikeme.github.io/)**.

To verify the integrity of `JiggleLikeMe-1.0.4.dmg` after download:

```bash
shasum -a 256 JiggleLikeMe-1.0.4.dmg
```

Expected SHA-256 (`v1.0.4`):
```text
90153471f2c0bf5b36976b253922fb1a5fdd8d993a44efaab65f3dcdc92331b1  JiggleLikeMe-1.0.4.dmg
```

## Requirements & Support

- **System Requirements:** macOS 14.0 (Sonoma) or later · Apple Silicon (`arm64`) & Intel (`x86_64`)
- **Bug Reports & Feature Requests:** [Open an issue](https://github.com/JiggleLikeMe/jigglelikeme.github.io/issues)
- **Contact:** [jigglelikeme@proton.me](mailto:jigglelikeme@proton.me)

---

*Copyright © 2026 Zdenek Neuman. Freeware.*
