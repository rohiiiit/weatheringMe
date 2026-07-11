# 🌧️ JalSathi AI — Monsoon Preparedness & Citizen Assistance

JalSathi AI is a weather-aware, dynamic crisis management dashboard designed to assist citizens in preparing for, navigating, and surviving extreme monsoon and flooding events. The platform is designed with a premium, glassmorphic dark-theme visual system and leverages advanced client-side algorithms and Generative AI.

---

## ✨ Features & Functionality

### 1. 📊 JalSathi Sentinel Dashboard
- **Dynamic Weather Forecasting:** Retrieves real-time temperature, wind speed, relative humidity, and current rainfall rate directly from the keyless **Open-Meteo API**.
- **Dynamic Geolocation Lookup:** Automatically requests device coordinates and reverse-geocodes them to retrieve the user's specific suburb and city road using the **OpenStreetMap Nominatim API**.
- **Calculated Risk Gauge:** Computes current monsoon threat level percentage and contextual warnings dynamically using raw meteorological metrics.
- **Dynamic Simulated Showers:** Renders active wind/precipitation velocities dynamically on an HTML5 canvas layer.
- **Manual Location Geocoder:** If device GPS is denied, users can manually search any location globally via Nominatim's geocoding engine. Selections are stored in `localStorage` to prevent random location shifts.

### 2. 📝 AI Preparedness Planner
- **Custom Questionnaires:** Build detailed risk profiles based on building style, household size, and specific vulnerabilities (infants, elderly, chronic medical needs, or pets).
- **Dynamic Safety Handbooks:** Compiles custom, interactive emergency guidelines and checklist sheets.
- **Gemini 3.5 Flash:** Automatically leverages the fast `gemini-3.5-flash` model via Google developer REST endpoints if a key is provided, falling back onto a smart, rule-based local compiler when offline.
- **Print Layout:** Generates customized PDF handbooks formatted for printing.

### 3. 📍 SafeRoute Topological Advisor
- **Dijkstra Routing Engine:** Computes optimal evacuation pathways to local relief camps or apex hospitals.
- **Dynamic Road Hazards:** Evaluates street waterlogging or flood closures dynamically based on active weather warning levels. Safe routes automatically steer commuters away from compromised coordinates.

### 4. 🤝 Citizen Solidarity Board
- **Peer-to-Peer Registry:** Offers and requests coordinate directly between stranded citizens and localized volunteer crews.
- **Search & Filters:** Real-time search indexing and classification toggles (Show Requests / Offers).
- **Secure Submissions:** Secure user input sanitization to prevent XSS script injection.

### 5. 💬 Voice-Active Chatbot
- **Multilingual Assistant:** Speech-enabled chatbot supporting Hindi, Bengali, Tamil, Marathi, and English.
- **WebSpeech Integration:** Utilizes standard browser Speech Recognition (`webkitSpeechRecognition`) and Speech Synthesis (`window.speechSynthesis`) to speak answers aloud.

---

## 🛠️ Technology Stack

- **Frontend Core:** [React (v18)](https://react.dev/) / JSX / [Vite](https://vite.dev/)
- **Styling:** Premium Vanilla CSS Custom Properties (Dark glassmorphism, responsive flex-grids, keyframe animations)
- **Icons:** [Remix Icon CDN](https://remixicon.com/)
- **APIs:** 
  - [OpenStreetMap Nominatim Geocoding API](https://nominatim.org/)
  - [Open-Meteo Weather Forecasting API](https://open-meteo.com/)
  - [Google Gemini 3.5 Flash API](https://ai.google.dev/)
- **Hosting:** [Vercel](https://vercel.com/)

---

## 🚀 Local Installation & Execution

1. Clone the repository:
   ```bash
   git clone git@github.com:rohiiiit/weatheringMe.git
   cd weatheringMe
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite local development server:
   ```bash
   npm run dev
   ```

4. Compile production bundles:
   ```bash
   npm run build
   ```
