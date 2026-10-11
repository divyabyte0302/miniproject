# LifeSphere AI — Deployment Guide

## Production Build & Release Artifacts

### 1. Android Release APK
Generate an optimized release APK:
```bash
flutter build apk --release --split-per-abi
```
Artifact Output: `build/app/outputs/flutter-apk/app-arm64-v8a-release.apk`

### 2. Flutter Web Production Build
Compile minified JavaScript and WebAssembly bundles:
```bash
flutter build web --release --web-renderer canvaskit
```
Artifact Output: `build/web/`

### 3. Web Hosting Deployment
Deploy to Cloud Run / Firebase Hosting:
```bash
npm run build
firebase deploy --only hosting
```
