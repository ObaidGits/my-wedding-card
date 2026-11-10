# ADR 0003: Parent Mobile App Architecture & Least-Privilege Permissions

## Status

Accepted

## Context

Non-technical parents need an effortless way to create personalized wedding invitations and share them with relatives via WhatsApp. Requesting invasive Android permissions (contacts, microphone, storage) creates distrust, friction, and app store hurdles. Unofficial WhatsApp automation libraries often cause Meta account bans.

## Decision

1. Build the mobile application with **React Native + Expo SDK 52**.
2. Restrict Android permissions strictly to `android.permission.INTERNET`.
3. Support voice input by utilizing the native Android keyboard's built-in voice typing (Gboard speech-to-text) without requesting `RECORD_AUDIO`.
4. Delegate sharing to Android's official Native Share Sheet (`Share.share()`), allowing parents to select WhatsApp contacts directly inside the OS interface.

## Consequences

- **Positive**:
  - Maximum parent trust and privacy: zero intrusive permissions requested.
  - Zero risk of WhatsApp phone number bans.
  - Simplified codebase with minimal external native module dependencies.
- **Negative / Tradeoffs**:
  - Parents tap once to open the share sheet and once to select the WhatsApp contact, rather than fully automated headless message sending (which would violate WhatsApp terms of service).
