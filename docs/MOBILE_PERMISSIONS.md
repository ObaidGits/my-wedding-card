# Mobile Application Permissions & Privacy Policy

## 1. Principles of Least-Privilege

The Parent Mobile Application (`apps/mobile`) adheres strictly to the **Principle of Least Privilege**. Because the application is used by family members on their personal devices, it must never solicit suspicious or unnecessary runtime permissions.

---

## 2. Permission Audit Matrix

| Permission                                 | Requested? | Architectural Rationale                                                                                                                                                                                                                            |
| ------------------------------------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `android.permission.INTERNET`              | **YES**    | Required to submit newly generated invitations to the self-hosted API and query stats.                                                                                                                                                             |
| `android.permission.RECORD_AUDIO`          | **NO**     | **Prohibited**. Parents use the microphone button embedded in the native Android keyboard (Gboard / Samsung Keyboard / iOS Dictation). Voice-to-text is handled by the operating system, eliminating the need for app-level microphone permission. |
| `android.permission.READ_CONTACTS`         | **NO**     | **Prohibited**. Rather than scanning the phone's address book, the app uses Android's native Share Sheet (`Share.share()`), allowing parents to select the recipient directly inside WhatsApp without the app ever touching the address book.      |
| `android.permission.ACCESS_FINE_LOCATION`  | **NO**     | **Prohibited**. The application has no geographic tracking requirements.                                                                                                                                                                           |
| `android.permission.READ_SMS` / `SEND_SMS` | **NO**     | **Prohibited**. No SMS automation is used. The native share sheet can open SMS if the parent chooses, requiring zero SMS permissions in the app.                                                                                                   |
| `android.permission.CAMERA`                | **NO**     | **Prohibited**. No photo taking is required in the parent generator workflow.                                                                                                                                                                      |
| `android.permission.READ_EXTERNAL_STORAGE` | **NO**     | **Prohibited**. Links and text are shared directly through system intents and clipboard APIs.                                                                                                                                                      |

---

## 3. Keyboard-Native Voice Typing Rationale

Non-technical parents often prefer speaking over typing long guest names (e.g. _"Chacha Zahid aur family"_).
Rather than requesting `RECORD_AUDIO`, initializing an internal audio recorder, and sending voice packets to a cloud speech API:

1. The app renders a standard, large-font `TextInput` field.
2. The user taps the microphone button already present on the Android keyboard.
3. The Android operating system performs local or OS-level voice transcription.
4. The transcribed text is populated directly into the text field.

**Outcome**: 100% zero-permission voice typing with zero cloud speech API costs.

---

## 4. Native Share Sheet Rationale

Many unofficial third-party libraries claim to automate WhatsApp by hooking into accessibility services or reverse-engineered protocols. These pose severe risks:

- Risk of Meta banning the parent's WhatsApp phone number.
- Unreliable execution across Android versions.
- Security vulnerabilities and permission escalation.

By utilizing React Native's official `Share.share()` API:

- The OS presents the official Android Share Sheet.
- WhatsApp appears natively at the top of recent chats.
- Parents retain full visual confirmation before dispatching the invitation message.
- Zero unofficial libraries are introduced.

---

## 5. Device Keystore & Credential Security

- Device credentials (`deviceToken`) are stored securely using `expo-secure-store`.
- On Android, `expo-secure-store` encrypts data using keys managed by the hardware-backed **Android Keystore system** (AES-256 GCM).
- On iOS, credentials reside within the native **Keychain Services**.
- The mobile application never stores master administrator credentials or `ADMIN_TOKEN_SECRET`.
- If an authorized parent device is ever lost or replaced, an administrator can revoke the device instantly from the Admin Dashboard (`POST /api/admin/devices/:id/revoke`).
