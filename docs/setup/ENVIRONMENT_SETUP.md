# Environment Setup & Prerequisites

## 1. System Requirements & Installed Versions

This environment audit documents the baseline developer workstation configuration:

| Component                      | Installed Version                                   | Status                                |
| ------------------------------ | --------------------------------------------------- | ------------------------------------- |
| **Operating System**           | Ubuntu Linux 26.04 (Kernel 7.0.0-43-generic x86_64) | Active                                |
| **Node.js**                    | v24.13.0                                            | Compatible                            |
| **pnpm**                       | 12.11.2                                             | Configured with `node-linker=hoisted` |
| **Java Development Kit**       | OpenJDK 17.0.20.1 (javac 17.0.20.1)                 | Compatible for Android build tools    |
| **Android ADB**                | Android Debug Bridge version 1.0.41 (/usr/bin/adb)  | Installed                             |
| **Android SDK Platform Tools** | `/usr/lib/android-sdk/platform-tools`               | Installed                             |
| **Docker**                     | Docker version 29.6.2                               | Active & operational                  |
| **Docker Compose**             | Docker Compose version v5.3.1                       | Active                                |
| **Python**                     | Python 3.14.4 (/usr/bin/python3)                    | Available for node-gyp builds         |
| **C++ Build Tools**            | gcc, g++, make                                      | Available for native addon builds     |

---

## 2. Local Android Development & APK Builds

### Current Status

- `adb` is present in `/usr/bin/adb`.
- Platform tools are installed in `/usr/lib/android-sdk`.
- For instant development, the **Expo Go** app can be used on any physical Android phone on the same local Wi-Fi without needing a full Android Studio installation.

### Optional: Full Android Studio / Local APK Build Prerequisites

If you wish to compile standalone `.apk` files directly on this Ubuntu machine using `./gradlew assembleRelease`:

1. Download Android Command Line Tools:
   ```bash
   sudo apt-get install -y android-sdk
   ```
2. Set environment variables in `~/.bashrc`:
   ```bash
   export ANDROID_HOME=$HOME/Android/Sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
   ```
3. Install SDK platforms and build-tools via `sdkmanager`:
   ```bash
   sdkmanager "platforms;android-34" "build-tools;34.0.0"
   ```

---

## 3. Node.js & pnpm Workspace Configuration

The project uses `pnpm` workspaces configured in `pnpm-workspace.yaml`.
In `.npmrc`:

```ini
node-linker=hoisted
auto-install-peers=true
strict-peer-dependencies=false
```

`node-linker=hoisted` produces a flat `node_modules` structure, which eliminates Metro bundler symlink resolution quirks while preserving pnpm's global cache efficiency.
