# 🌧️ JalSathi AI — Monsoon Preparedness & Citizen Assistance

> **Problem Statement:** Design a GenAI-powered solution that helps individuals, families, and communities prepare for the monsoon season. The solution must leverage Generative AI to provide personalized preparedness plans, weather-aware guidance, emergency checklists, travel advisories, safety recommendations, multilingual assistance, and real-time alerts before, during, and after severe weather events.

JalSathi AI is a comprehensive, weather-aware crisis management dashboard designed to assist individuals, families, and communities in preparing for, navigating, and surviving extreme monsoon and flooding events. The platform is built with a premium glassmorphic dark-theme visual system and leverages advanced client-side algorithms alongside Generative AI services to deliver **personalized preparedness plans**, **weather-aware guidance**, **emergency checklists**, **travel advisories**, **safety recommendations**, **multilingual assistance**, and **real-time alerts** across all phases — **before, during, and after** severe weather events.

---

## ✨ Core Features (Problem Statement Mapping)

### 1. 📊 Real-Time Weather Alerts & Weather-Aware Guidance
*Addresses: real-time alerts, weather-aware guidance*

- **Dynamic Weather Forecasting:** Retrieves real-time temperature, wind speed, relative humidity, and current rainfall rate directly from the keyless **Open-Meteo API**.
- **Tiered Alert System:** Automatically classifies weather conditions into three urgency tiers — **Normal Advisories** (Green), **ORANGE WARNING** (High), and **RED ALERT** (Critical) — based on live meteorological telemetry.
- **Calculated Risk Gauge:** Computes current monsoon threat level percentage and contextual warnings dynamically using a rules-engine that processes raw precipitation, wind speed, and humidity metrics.
- **Dynamic Geolocation:** Automatically requests device GPS coordinates and reverse-geocodes them to retrieve the user's specific suburb and city using the **OpenStreetMap Nominatim API**.
- **Dynamic Simulated Showers:** Renders active wind/precipitation velocities on an HTML5 canvas layer for visual weather representation.
- **Manual Location Geocoder:** If device GPS is denied, users can manually search any location globally via Nominatim's geocoding engine. Selections persist in `localStorage`.

### 2. 📝 Personalized Preparedness Plans & Emergency Checklists
*Addresses: personalized preparedness plans, emergency checklists, safety recommendations*

- **Custom Risk Profile Questionnaires:** Build detailed risk profiles based on geographic hazard zone (low-lying, riverbank, high-ground), household size, and specific vulnerabilities (infants, elderly, chronic medical needs, pets).
- **AI-Generated Safety Handbooks:** Compiles personalized, interactive emergency guidelines with printable checklist sheets tailored to the user's family profile.
- **Three-Phase Safety Protocols:** Every generated plan covers **Before** (preparation), **During** (active emergency response), and **After** (recovery) phases of monsoon events.
- **Gemini 3.5 Flash Integration:** Leverages Google's `gemini-3.5-flash` generative AI model via REST API for fully custom, contextual plan generation. Falls back to a smart, rule-based local compiler when offline or without API key.
- **Print/PDF Export:** One-click formatted printable output for emergency handbook distribution.

### 3. 📍 Travel Advisories — SafeRoute Topological Advisor
*Addresses: travel advisories, safety recommendations*

- **Dijkstra Routing Engine:** Computes optimal evacuation pathways to local relief camps or hospitals using weighted graph shortest-path algorithms.
- **Dynamic Road Hazard Assessment:** Evaluates street waterlogging and flood closures dynamically based on active weather warning levels. Route penalties are applied automatically (+8 weight for waterlogged roads, +999 for complete flood blockages).
- **Real-Time Route Rerouting:** Safe routes automatically redirect commuters away from compromised coordinates as weather conditions change.
- **Interactive SVG Topological Map:** Visual map interface showing nodes (locations), edges (roads), and color-coded hazard states (green=clear, amber=waterlogged, red=flooded).

### 4. 💬 Multilingual Voice Assistant
*Addresses: multilingual assistance*

- **Speech-Enabled AI Chatbot:** Voice-activated assistant supporting **Hindi, Bengali, Tamil, Marathi, Telugu**, and **English** for inclusive accessibility.
- **WebSpeech API Integration:** Utilizes browser-native `SpeechRecognition` and `SpeechSynthesis` APIs for hands-free voice interaction.
- **GenAI-Powered Responses:** Uses Gemini 3.5 Flash to generate contextual, weather-aware answers to monsoon safety questions.
- **Markdown-Cleaned Speech Output:** Strips formatting characters before text-to-speech for natural spoken responses.

### 5. 🤝 Community Aid & Citizen Solidarity Board
*Addresses: community preparedness, safety recommendations*

- **Peer-to-Peer Registry:** Citizens can offer or request help — coordinate directly between stranded individuals and localized volunteer crews.
- **Real-Time Search & Filters:** Instant search indexing and classification toggles (Requests / Offers / All).
- **Secure Input Handling:** All user submissions are rendered through safe React element trees (no `dangerouslySetInnerHTML`) to prevent XSS injection.

### 6. 🆘 SOS Emergency Beacon
*Addresses: safety recommendations, during severe weather events*

- **One-Click Emergency Broadcast:** Simulates broadcasting GPS coordinates to civil authorities, disaster relief centers, and nearby citizen helpers.
- **Emergency Classification:** Users can categorize their emergency type (flooding, medical evacuation, stranded without supplies, structural collapse).

---

## 🤖 Generative AI Services Utilized

| Service | Where Used | Purpose |
|---------|-----------|---------|
| **Google Gemini 3.5 Flash API** | AI Preparedness Planner (`Planner.jsx`) | Generates personalized, context-aware monsoon safety plans based on family profile, geographic risk zone, and current weather conditions |
| **Google Gemini 3.5 Flash API** | Voice Chatbot (`Chatbot.jsx`) | Powers intelligent, conversational monsoon safety Q&A with multilingual support |
| **Smart Rules-Engine Fallback** | Planner & Chatbot (offline mode) | Provides dynamically computed safety plans using algorithmic rules when Gemini API is unavailable |

---

## 🛠️ Technology Stack

- **Frontend Core:** [React (v18)](https://react.dev/) / JSX / [Vite](https://vite.dev/)
- **Styling:** Premium Vanilla CSS Custom Properties (Dark glassmorphism, responsive flex-grids, keyframe animations)
- **Testing:** [Vitest](https://vitest.dev/) — 18 unit tests covering weather severity classification, risk calculations, and Dijkstra routing algorithms
- **Icons:** [Remix Icon CDN](https://remixicon.com/)
- **APIs:**
  - [OpenStreetMap Nominatim Geocoding API](https://nominatim.org/) — Reverse geocoding & location search
  - [Open-Meteo Weather Forecasting API](https://open-meteo.com/) — Real-time meteorological telemetry
  - [Google Gemini 3.5 Flash API](https://ai.google.dev/) — Generative AI for plans & chatbot
  - [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) — Voice recognition & synthesis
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

4. Run tests:
   ```bash
   npm test
   ```

5. Lint code:
   ```bash
   npm run lint
   ```

6. Compile production bundles:
   ```bash
   npm run build
   ```

---

## 📋 Project Structure

```
src/
├── App.jsx                  # Main application shell & routing
├── jalsathi.test.js         # Vitest test suite (18 tests)
├── components/
│   ├── Dashboard.jsx        # Real-time weather dashboard & risk gauge
│   ├── Planner.jsx          # AI preparedness planner with GenAI integration
│   ├── SafeRouteMap.jsx     # Dijkstra-based travel advisory map
│   ├── AidBoard.jsx         # Community solidarity peer-to-peer board
│   ├── Chatbot.jsx          # Multilingual voice-enabled AI chatbot
│   └── SosModal.jsx         # Emergency SOS beacon modal
├── utils/
│   ├── weather.js           # Weather severity rules engine
│   └── routing.js           # Dijkstra shortest-path algorithm
└── index.css                # Complete design system (CSS custom properties)
```
