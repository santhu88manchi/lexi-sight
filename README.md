# LexiSight 👁️

> **Augmented Reality Compliance Interface**

**LexiSight** indexes the invisible "Rule Layer" of the physical world.
Point your camera at a street sign, and it instantly parses municipal code to render a clear regulatory verdict.

## 🧠 Core Systems: "The Logic Court"

1.  **Optical Scanner**: Captures environmental text feeds (Signage).
2.  **Lex-Parser**: Semantic extraction engine determining applicable Days/Hours/Zones.
3.  **Verdict Engine**: Compares regulatory constraints against local **Time-Space Coordinates**.
    *   *Input*: "No Parking Tue 8-10am" + "It is Tuesday 0930"
    *   *Output*: **VIOLATION (Red)**

## 🚀 Operations Manual

1.  **Engage Scanner**: Target regulatory signage.
2.  **Analyze**: Initiate logic cycle.
3.  **Verdict**: Receive instant AR HUD feedback (Allowed/Prohibited).

## 🛠 Prerequisites

This project utilizes **Expo Camera**.
**Deployment requires a Physical Device**.

```bash
# 1. Initialize Systems
npm install

# 2. Deploy to Android
npx expo run:android

# 3. Deploy to iOS
npx expo run:ios
```

## ⚠️ Simulation Mode

For demonstration without live Cloud OCR keys, the system includes a **Simulation Menu** to test the logic engine against various regulatory scenarios (Street Cleaning, Time Limits, Tow Zones).

---
*Compliance is mandatory.*
