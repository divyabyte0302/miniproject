# LifeSphere AI — Cross-Platform Testing Guide

## Automated & End-to-End Test Suite

### Running Flutter Unit & Widget Tests
```bash
flutter test
```

### Running Static Analyzer
```bash
flutter analyze
```

### In-App Cross-Platform Test Runner
LifeSphere AI includes an integrated real-time test runner (accessible via the **Tests** tab in the top navigation):
1. Navigate to the **Tests** view in the application.
2. Click **Run Cross-Platform Suite**.
3. Asserts the 12 critical integration vectors:
   - Role-Based Authentication & Session Persistence
   - Granular Consent Management & AI Revocation Guard
   - Wearable Normalization & Abstraction Layer
   - Medical Document Upload & Format/Size Validation
   - AI Engine Non-Diagnostic Contract Adherence
   - Monthly Check-up Post Update & Comparison Delta
   - Emergency Support 3-Button Confirmation Flow
   - Hyperlocal Environmental Exposure Telemetry
   - Medication Adherence & MD Verified Distinction
   - Doctor Portal Clinical Least Privilege
   - Admin Least Privilege (No Raw Medical Snooping)
   - Android Mobile & Web Real-Time Synchronization
