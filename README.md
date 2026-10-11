# LifeSphere AI — Personal Health & Environmental Intelligence Platform

LifeSphere AI unifies user-authorized wearable biometric telemetry, clinical medical records, active medications, lifestyle habits, and hyper-local environmental metrics into a continuously updated personal health timeline.

---

## 🌟 Key Capabilities

1. **Continuous Health & Environmental Profile**: Dynamically correlates ambient atmospheric exposure (AQI, PM2.5, UV index, pollen) with physiological metrics (resting heart rate, sleep architecture, SpO2, blood pressure).
2. **Explainable AI Intelligence Layer**: Strictly non-diagnostic; every insight discloses the data sources used, time period, evidence, uncertainty boundaries (%), and mechanistic explanations.
3. **Monthly Check-up Workflow**: Full post check-up update with lab report ingestion, measurement updates, doctor instructions, and an automated before/after delta comparison table.
4. **Emergency Escalation Protocol**: Critical pattern detection with mandatory 3-button human confirmation (`[Confirm Emergency Action]`, `[Cancel]`, `[I'm Safe]`) and audit logging.
5. **Doctor Portal**: Clinical oversight for authorized physicians with distinct badges for verified doctor instructions vs. algorithmic AI suggestions.
6. **Admin Portal**: Infrastructure monitoring and audit logs under zero-trust least privilege (administrators never access raw patient medical records).
7. **Granular Consent & Sovereignty**: Toggle or revoke wearable, medical, environmental, or AI permissions anytime with instant execution halt and full JSON export.

---

## 🚀 Running the Project

### Web Application (AI Studio / Vite)
```bash
npm run dev
# Open http://localhost:3000 in your browser
```

### Flutter Multi-Platform (Android Studio)
To run the Flutter codebase on mobile or web:

```bash
# Android Mobile (Emulator or USB Device)
flutter run

# Responsive Web (Chrome)
flutter run -d chrome

# Android Release APK Build
flutter build apk --release

# Flutter Web Production Build
flutter build web --release
```

---

## 📁 Architecture Overview

```text
lib/
├── main.dart                          # Multi-platform entry point
├── app.dart                           # Material 3 MaterialApp & root router
├── core/
│   ├── constants/                     # App constants, metric thresholds
│   ├── theme/                         # Material 3 dark theme & typography
│   ├── routes/                        # Screen routes
│   └── error/                         # Exception handling
├── models/                            # Data models
├── services/                          # API, Firebase, Wearables, AI Engine
├── providers/                         # Reactive state providers
├── screens/                           # 29 Android & Web application screens
└── responsive/                        # Responsive layout builders (Mobile/Web)
```

---

## 🛡️ Security & Zero-Trust
- **Attribute-Based Access Control (ABAC)**: Enforced via `firestore.rules`.
- **Default Deny**: All unauthenticated reads and writes are blocked.
- **Audit Logs**: Immutable log entries for authentication, record views, consent modifications, and emergency actions.
