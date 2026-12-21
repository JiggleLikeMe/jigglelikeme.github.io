# Privacy Policy — Jiggle Like Me

**Effective Date:** December 21, 2026  
**Developer:** Zdenek Neuman  
**Contact:** [jigglelikeme@proton.me](mailto:jigglelikeme@proton.me)

## The Short Version

**Jiggle Like Me collects zero personal data, sends zero network requests, and runs 100% offline inside the macOS App Sandbox.**

## 1. Zero Network Access & Zero Telemetry

- **No Internet Entitlements:** Jiggle Like Me is built with macOS App Sandbox (`com.apple.security.app-sandbox = true`) and contains **no** `com.apple.security.network.client` or `com.apple.security.network.server` entitlements. macOS itself prevents the application from making or receiving network connections.
- **No Analytics or Crash Reporting:** The app includes zero analytics SDKs, zero tracking pixels, zero advertising frameworks, and zero remote crash-reporting services.
- **No Accounts or Identifiers:** No registration, sign-in, license server, or device fingerprinting is used.

## 2. How Natural Mode Handles Motion Data (100% Local)

When **Natural Mode** is enabled, Jiggle Like Me passively observes brief cursor gestures solely to synthesize organic, human-like movement:

- **What is stored locally:** Only relative displacement and timing deltas `(dx, dy, dt)` for the most recent 20–100 strokes (configurable, default 40) and relative inter-stroke pause durations, stored locally inside the app's sandboxed Application Support container (`motion_profile.json`) and standard `UserDefaults` preferences.
- **What is NEVER recorded or inspected:**
  - Absolute screen coordinates
  - Mouse click locations or targets
  - Keystrokes, typed characters, or clipboard contents
  - Window titles, active applications, or screen pixels
- **Instant Deletion:** Clicking **Reset** inside the app's Natural Mode panel immediately deletes all learned strokes from both memory and disk. Uninstalling the app removes the application; deleting its sandbox container (`~/Library/Containers/com.jigglelikeme.app`) removes all local preferences and learned profiles.

## 3. Why Accessibility Permission Is Required

macOS requires **Accessibility** permission (`System Settings → Privacy & Security → Accessibility`) for any app that posts synthetic pointer events (`CGEvent`) or observes global pointer movement to immediately yield when you touch your mouse or trackpad.

- Jiggle Like Me uses this permission **exclusively** to synthesize cursor movement / silent `Control` modifier taps and to detect physical user activity so it immediately aborts and hands control back to you.
- To detect typing without inspecting what you type, Jiggle Like Me queries only macOS's anonymous elapsed idle-time counter (`CGEventSourceSecondsSinceLastEventType`) — it never installs a keylogger or reads key codes.

## 4. Website Privacy (`jigglelikeme.github.io`)

The official website (`https://jigglelikeme.github.io/`) is a static page hosted on GitHub Pages. It uses **no cookies**, **no analytics scripts**, **no advertising trackers**, and **no third-party font or JavaScript CDNs**. Standard HTTP access logs are handled by GitHub Pages under [GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## 5. Changes to This Policy

If future versions introduce any feature that changes how data is handled, this Privacy Policy will be updated alongside the release notes before that version is published.

## 6. Contact

For privacy questions or security reports, email **[jigglelikeme@proton.me](mailto:jigglelikeme@proton.me)**.
