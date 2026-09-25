# WRO Ref Buddy (Judge Pad) 🤖⏱️

> The digital officiating solution for the World Robot Olympiad (WRO) Double Tennis 2026.

## 🚀 The Challenge
The WRO tournament demands absolute precision. In the Double Tennis 2026 challenge, referees face an immense cognitive load at the table: they must manage randomly varying match times, monitor simultaneous infractions, and calculate inverted scores in real-time. Manual tracking or generic timers often lead to human error under pressure.

## 💡 The Solution
WRO Ref Buddy is a mobile-first Single Page Application (SPA), heavily optimized for tablet and smartphone use during live competitions. It automates rule-checking and math, allowing the referee to focus entirely on the robots.

**UX/UI Design for the Arena:**
*   **High Contrast:** Dark theme to reduce eye strain under bright event lights.
*   **Tactile Accessibility:** Oversized typography and giant buttons designed for quick, blind taps.
*   **Visual Feedback:** Color scheme strictly aligned with the official game mat (Orange, Purple, Green, Blue, and Red for critical alerts).

<div align="center">
  <img src="https://github.com/user-attachments/assets/a8b5760c-9bbb-48a6-ae66-c7645d76afb5" width="200" />
  <img src="https://github.com/user-attachments/assets/66ab729b-782f-41f2-82f9-8b9d79ba59b7" width="200" />
  <img src="https://github.com/user-attachments/assets/e6c7d664-8949-4092-a489-94ee6a263ad7" width="200" />
  <img src="https://github.com/user-attachments/assets/1a17ae6b-9346-44bc-8937-db3104efb8f2" width="200" />
</div>

## ⚙️ Core Features

### ⏱️ Smart Match Timer
Match durations are not fixed. The system handles this complexity automatically:
*   **Time Randomizer:** One tap generates and hides a random match time between 60 and 120 seconds.
*   **Automated Alerts:** 
    *   **At 10s:** Screen flashes to remind the judge to verify the "Base Exit Rule".
    *   **At 30s:** A fixed warning alerts that the "Orange Balls Rule" is active.

### ⚠️ Simultaneous Infraction Timers
Judges must track penalties without pausing the main match clock. The app features parallel auxiliary timers:
*   **Possession Rule (5s):** If a robot handles more than 4 balls, this countdown starts. It flashes red with an audio alert at zero, but can be canceled if the robot releases the balls in time.
*   **Orange Balls Rule (10s):** Dedicated countdown to validate if all orange balls are on the same side of the table.

### 🧮 Real-Time Score Calculator
Double Tennis scoring is counter-intuitive (the lowest score wins). The app resolves this instantly:
*   Quick +/- buttons for Orange Balls (+1 point) and Purple Balls (-2 points) for Team A and Team B.
*   Automated total calculation to declare the winner without mental math under pressure.

### 🎲 Table Randomizer (Rule 6.12)
Setting up the table requires multiple draws. The app digitizes this process:
*   **Symmetry Algorithm:** Simulates coin flips (Heads = Position A, Tails = Position B) executing 4 flips for orange balls and 2 for the purple ball line.
*   **Audit Trail:** Maintains a scrollable log of all generated draws with exact timestamps, ensuring transparency in case of disputes.

## 🛠️ Tech Stack
*   **Frontend:** HTML, CSS, JavaScript/React (Accelerated via Lovable)
*   **Mobile Container:** Capacitor & Android Studio (for offline APK deployment)
*   **Architecture:** Offline-first SPA

## 💻 How to Build and Run Locally
To run this project or build the standalone Android APK, you need [Node.js](https://nodejs.org/) and [Android Studio](https://developer.android.com/studio) installed.

```bash
# Clone this repository
$ git clone [https://github.com/Rodolfo-D-Neto/wro-ref-buddy.git](https://github.com/Rodolfo-D-Neto/wro-ref-buddy.git)

# Navigate into the directory
$ cd wro-ref-buddy

# Install dependencies
$ npm install

# Run locally in the browser
$ npm run dev

# Sync with the Android project (Capacitor)
$ npx cap sync android

# Open Android Studio to build the APK
$ npx cap open android
