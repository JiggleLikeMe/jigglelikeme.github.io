# Privacy Policy — Jiggle Like Me

**Effective Date:** December 28, 2026  
**Developer:** Zdenek Neuman  
**Contact:** [jigglelikeme@proton.me](mailto:jigglelikeme@proton.me)

## The Short Version

**Jiggle Like Me does not collect any personal data. What it learns about your movement stays on your Mac. It goes online only to look for and download new versions, and you can switch the daily check off.**

## 1. When the App Goes Online

Jiggle Like Me connects to the internet for one purpose only: updates.

- **Checking for a new version:** Once a day, and when you click **Check Now**, the app downloads a small list of versions from the official website (`jigglelikeme.github.io`). If you choose to install an update, the app downloads it from GitHub.
- **What is sent:** Only what any download needs. GitHub, which hosts the website and the downloads, sees your IP address, your language, and the name and version of the app. The app adds no identifier, nothing about how you use it or your Mac, and nothing it has learned from your movement. GitHub handles this data under [GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Your choice:** You can switch the daily check off in **Settings → About → Check for Updates**. The app then goes online only when you click **Check Now** or install an update. Nothing is ever installed without your approval.
- **No Analytics or Crash Reporting:** The app includes no analytics, no tracking, no ads, and no remote crash reporting.
- **No Accounts or Identifiers:** No registration, sign-in, license server, or device fingerprinting is used.

## 2. How Natural Mode Handles Motion Data (100% Local)

When **Natural Mode** is selected and jiggling is switched on, Jiggle Like Me learns from how you move the cursor, solely to create organic, human-like movement. It learns nothing while jiggling is switched off, in the other modes, or while the screen is locked.

- **Stored on your Mac:** Relative movement and timing `(dx, dy, dt)` for your most recent 20–100 strokes (configurable, default 40) and the lengths of up to 80 pauses between them, in one file inside the app's sandbox container (`motion_profile.json`). Your app settings are stored separately in standard `UserDefaults` preferences.
- **Used only in the moment:** The current cursor position, to work out the relative movement, keep the cursor on the screen, and notice when you move it yourself. Positions are never saved.
- **Never stored:** Cursor positions on the screen, clicks, keystrokes, or typed text.
- **Never read:** Which keys you press, what you type, what you click on, clipboard contents, window titles, the names of your apps, or anything shown on your screen.
- **Instant Deletion:** Clicking **Reset** inside the app's Natural Mode panel immediately deletes all learned strokes from both memory and disk. Uninstalling the app removes the application; deleting its sandbox container (`~/Library/Containers/com.jigglelikeme.app`) removes all local preferences and learned profiles.

## 3. Keyboard, Clicks, and the Accessibility Permission

macOS requires the **Accessibility** permission (**System Settings → Privacy & Security → Accessibility**) for an app that moves the cursor or is told about key presses in other apps. Jiggle Like Me uses it for two things only: to move the cursor (and tap `Control`, if you turn on Key Press), and to notice that you are back so it never fights your cursor.

- **Key presses, clicks, and scrolling:** So that the cursor stays still while you type, macOS notifies the app when a key is pressed, a mouse button is clicked, or something is scrolled in any app. Jiggle Like Me uses only the fact that it happened and when. It does not read which key it was, what you typed, or where you clicked, and it does not store or send these events.
- **Idle time:** The app also asks macOS how long ago the last key press, click, drag, or scroll happened (`CGEventSourceSecondsSinceLastEventType`). The answer is only a number of seconds.
- **When it listens:** Only while jiggling is switched on. It stops listening when you switch it off and while the screen is locked. The one exception is the app's own open panel, which notices a click outside it so that it can close.
- **Other system states:** To know when to pause, the app checks the battery level, whether the screen is locked, and whether another app is keeping the display on. It does not look up which app that is, and none of this is stored.

## 4. Website Privacy (`jigglelikeme.github.io`)

The official website (`https://jigglelikeme.github.io/`) is a static page hosted on GitHub Pages. It uses **no cookies**, **no analytics scripts**, **no ads**, and **no third-party font or JavaScript CDNs**. If you switch between the light and dark theme, your browser remembers that choice on your device. Standard HTTP access logs are handled by GitHub Pages under [GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## 5. Changes to This Policy

If future versions introduce any feature that changes how data is handled, this Privacy Policy will be updated alongside the release notes before that version is published.

## 6. Contact

For privacy questions or security reports, email **[jigglelikeme@proton.me](mailto:jigglelikeme@proton.me)**.
