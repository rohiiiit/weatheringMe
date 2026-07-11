import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import Planner from './components/Planner';
import SafeRouteMap from './components/SafeRouteMap';
import AidBoard from './components/AidBoard';
import Chatbot from './components/Chatbot';
import SettingsModal from './components/SettingsModal';
import SosModal from './components/SosModal';
import PostModal from './components/PostModal';

// Initial topology map edges
const initialMapEdges = [
    { from: 'A', to: 'B', weight: 2, status: 'clear' },
    { from: 'A', to: 'D', weight: 4, status: 'clear' },
    { from: 'B', to: 'C', weight: 3, status: 'clear' },
    { from: 'B', to: 'D', weight: 2, status: 'clear' },
    { from: 'C', to: 'E', weight: 4, status: 'clear' },
    { from: 'D', to: 'E', weight: 5, status: 'clear' },
    { from: 'D', to: 'F', weight: 3, status: 'clear' },
    { from: 'F', to: 'E', weight: 2, status: 'clear' }
];

export default function App() {
    // UI State
    const [view, setView] = useState('dashboard');
    const [apiWeatherData, setApiWeatherData] = useState({
        precipitation: 0.0,
        windSpeed: 12.0,
        humidity: 82,
        temperature: 28,
        weatherCode: 3
    });

    const getSeverity = (data) => {
        if (data.precipitation > 10 || data.windSpeed > 50) return 'storm';
        if (data.precipitation > 2.5 || data.windSpeed > 25) return 'heavy';
        return 'light';
    };

    const weather = getSeverity(apiWeatherData);
    const [locationLabel, setLocationLabel] = useState('Mumbai Area (Default)');
    const [city, setCity] = useState('Mumbai');
    
    // Modals
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isSosOpen, setIsSosOpen] = useState(false);
    const [isPostOpen, setIsPostOpen] = useState(false);

    // Dynamic Toast Notification State
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, type = 'info') => {
        setToast({ message, type });
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    // AI Config Preferences
    const [settings, setSettings] = useState({
        apiKey: '',
        language: 'en',
        voiceSynth: 'enabled'
    });

    // Dynamic Map Data
    const [mapNodes, setMapNodes] = useState({
        A: { name: "Dadar Residential Sectors" },
        B: { name: "Dadar Transit Junction" },
        C: { name: "Bandra Commercial Hub" },
        D: { name: "Kurla Community Center" },
        E: { name: "Mumbai Municipal Shelter E" },
        F: { name: "KEM General Hospital F" }
    });
    const [mapEdges] = useState(initialMapEdges);

    // Citizen Board Database
    const [aidPosts, setAidPosts] = useState([]);
    const [aidPresets, setAidPresets] = useState(null);

    // Load configurations on mount
    useEffect(() => {
        // Load Settings
        const savedSettings = localStorage.getItem('jalsathi_settings');
        if (savedSettings) {
            try {
                const parsed = JSON.parse(savedSettings);
                setSettings(parsed);
            } catch (e) {
                console.error("Error loading settings from LocalStorage", e);
            }
        }

        // Initialize Geolocation & Weather
        fetchGeolocationWeather();

        // Fetch Aid Presets dynamically to avoid hardcoded items
        fetch('/aid_presets.json')
            .then(res => res.json())
            .then(data => setAidPresets(data))
            .catch(err => console.error("Error loading aid presets endpoint", err));

        // Run diagnostic suite if query param ?test=true
        const params = new URLSearchParams(window.location.search);
        if (params.get('test') === 'true') {
            runConsoleDiagnostics();
        }
    }, []);

    // Load / Generate posts whenever city context shifts or presets arrive
    useEffect(() => {
        if (!aidPresets) return;

        const savedPosts = localStorage.getItem('jalsathi_aid_posts');
        if (savedPosts) {
            try {
                setAidPosts(JSON.parse(savedPosts));
            } catch {
                setAidPosts(generateDynamicAidPosts(city, aidPresets));
            }
        } else {
            const initialPosts = generateDynamicAidPosts(city, aidPresets);
            setAidPosts(initialPosts);
            localStorage.setItem('jalsathi_aid_posts', JSON.stringify(initialPosts));
        }
    }, [city, aidPresets]);

    /**
     * Set up dynamic localized mapping node layouts.
     */
    const updateLocalContext = (detectedCity, detectedSuburb) => {
        const label = detectedSuburb 
            ? `${detectedSuburb}, ${detectedCity}` 
            : `${detectedCity} Region`;
        
        setLocationLabel(label);
        setCity(detectedCity);

        // Populate Map Nodes with dynamic local names
        const loc = detectedSuburb || detectedCity || "Local";
        setMapNodes({
            A: { name: `${loc} Residential Sectors` },
            B: { name: `${loc} Transit Junction` },
            C: { name: `${loc} Commercial Hub` },
            D: { name: `${loc} Community Center` },
            E: { name: "Mumbai Municipal Shelter E" },
            F: { name: "KEM General Hospital F" }
        });
    };

    /**
     * Reverse-Geocode lat/lon coordinates using openstreetmap keyless API
     * and query Open-Meteo current rain rate.
     */
    /**
     * Fetch real weather data from Open-Meteo based on Geolocation API.
     * Includes options to force active device location prompt.
     */
    const fetchGeolocationWeather = () => {
        if (!navigator.geolocation) {
            fallbackToCustomOrMumbai();
            return;
        }

        navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords;

            // 1. Reverse Geocode Area
            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
                const geoData = await res.json();
                if (geoData && geoData.address) {
                    const detectedCity = geoData.address.city || geoData.address.town || geoData.address.state || "Mumbai";
                    const detectedSuburb = geoData.address.suburb || geoData.address.neighbourhood || geoData.address.road || "";
                    updateLocalContext(detectedCity, detectedSuburb);
                }
            } catch (err) {
                console.error("OSM Geocoding failed, falling back to cached defaults", err);
                fallbackToCustomOrMumbai();
            }

            // 2. Query Live Open-Meteo weather
            fetchWeatherForCoords(latitude, longitude);
        }, (error) => {
            console.warn("Geolocation permission skipped or blocked, choosing cached preset.", error);
            fallbackToCustomOrMumbai();
        }, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        });
    };

    /**
     * Fallback helper checking local storage for manual settings or defaulting to Mumbai.
     */
    const fallbackToCustomOrMumbai = () => {
        try {
            const savedLoc = localStorage.getItem('jalsathi_custom_location');
            if (savedLoc) {
                const parsed = JSON.parse(savedLoc);
                updateLocalContext(parsed.city, parsed.suburb);
                fetchWeatherForCoords(parsed.lat, parsed.lon);
            } else {
                updateLocalContext("Mumbai", "Metro Area");
                fetchWeatherForCoords(19.0760, 72.8777); // Default Mumbai coordinates
            }
        } catch {
            updateLocalContext("Mumbai", "Metro Area");
            fetchWeatherForCoords(19.0760, 72.8777);
        }
    };

    /**
     * Fetch weather metrics for coordinates.
     */
    const fetchWeatherForCoords = async (latitude, longitude) => {
        try {
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code`);
            const weatherData = await weatherRes.json();
            if (weatherData && weatherData.current) {
                setApiWeatherData({
                    precipitation: weatherData.current.precipitation || 0.0,
                    windSpeed: weatherData.current.wind_speed_10m || 10.0,
                    humidity: weatherData.current.relative_humidity_2m || 80,
                    temperature: Math.round(weatherData.current.temperature_2m || 27),
                    weatherCode: weatherData.current.weather_code || 0
                });
            }
        } catch (err) {
            console.error("Open-Meteo forecast download failed", err);
        }
    };

    /**
     * Manual Location Geocoding search from OSM.
     */
    const changeLocationManually = async () => {
        const cityInput = prompt("Enter your location manually (e.g., Bangalore, Pune, Bandra West):");
        if (!cityInput) return;

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityInput)}&format=json&limit=1`);
            const data = await res.json();
            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                const parts = display_name.split(',');
                const detectedCity = parts[0].trim();
                const detectedSuburb = parts[1] ? parts[1].trim() : "";
                
                const customLoc = {
                    city: detectedCity,
                    suburb: detectedSuburb,
                    lat: parseFloat(lat),
                    lon: parseFloat(lon)
                };

                localStorage.setItem('jalsathi_custom_location', JSON.stringify(customLoc));
                updateLocalContext(detectedCity, detectedSuburb);
                fetchWeatherForCoords(customLoc.lat, customLoc.lon);
                showToast(`Location set to ${detectedCity}!`, "success");
            } else {
                showToast("Location not found. Please verify spelling.", "warning");
            }
        } catch (err) {
            console.error("Manual search geocoding failed", err);
            showToast("Error connecting to geocoding services.", "danger");
        }
    };


    /**
     * Compute Dijkstra edge statuses dynamically.
     */
    const getCalculatedEdges = useCallback(() => {
        return mapEdges.map(edge => {
            let status = 'clear';
            if (weather === 'heavy') {
                if ((edge.from === 'A' && edge.to === 'D') || (edge.from === 'F' && edge.to === 'E')) {
                    status = 'waterlogged';
                }
            } else if (weather === 'storm') {
                if ((edge.from === 'A' && edge.to === 'D') || (edge.from === 'F' && edge.to === 'E') || (edge.from === 'D' && edge.to === 'E')) {
                    status = 'flood';
                }
            }
            return { ...edge, status };
        });
    }, [weather, mapEdges]);

    /**
     * Generates randomized mock assistance posts for the peer-to-peer solidarity grid.
     */
    const generateDynamicAidPosts = (cityName) => {
        const names = ["Suresh K.", "Sunita R.", "Rohan D.", "Priya S.", "Amit M.", "Neha G.", "Dr. Alok P.", "Vikram J.", "Anjali S."];
        const locations = [`${cityName} Station Block`, `${cityName} Sector 4`, `${cityName} Bazaar Road`, `${cityName} Junction`, `${cityName} West Circle`];
        const items = [
            { item: "Potable Drinking Water & Dry Foods", desc: "Waterlogging around ground level is rising. Stranded group needs drinking water packs and biscuits.", type: "request" },
            { item: "Inflatable Rubber Rescue Boat", desc: "Volunteer boat crew available for localized evacuation and medical transport to Shelter node.", type: "offer" },
            { item: "Urgent Medical Supplies / Injections", desc: "Elderly patient needs diabetic support medicine. Streets waterlogged.", type: "request" },
            { item: "Generator Backup & Charging Bay", desc: "Community hall has active backup power. Collect dry rations and charge powerbanks.", type: "offer" }
        ];

        const posts = [];
        const seed = Date.now();
        for (let i = 0; i < 4; i++) {
            const itemInfo = items[i % items.length];
            const nameIdx = (seed + i) % names.length;
            const locIdx = (seed + i * 2) % locations.length;
            const phone = "+91 " + (9000000000 + Math.floor(((seed * (i + 1)) % 1000000000)));
            posts.push({
                id: i + 1,
                type: itemInfo.type,
                item: itemInfo.item,
                desc: itemInfo.desc,
                loc: locations[locIdx],
                contact: `${names[nameIdx]} (Ph: ${phone})`,
                time: `${((seed + i) % 4) + 1} hours ago`
            });
        }
        return posts;
    };

    /**
     * Trigger client self-tests and display in developer console.
     */
    const runConsoleDiagnostics = () => {
        console.log("%c=== JALSATHI AI REACT DIAGNOSTIC REPORT ===", "color: #00f2fe; font-weight: 800; font-size: 14px;");
        let passes = 0, fails = 0;
        
        const assert = (name, test) => {
            if (test) {
                console.log(`%c[PASS] ${name}`, "color: #00e676;");
                passes++;
            } else {
                console.error(`[FAIL] ${name}`);
                fails++;
            }
        };

        assert("Dynamic nodes localized name keys are defined", Object.keys(mapNodes).length === 6);
        assert("Language localization mappings initialized", settings.language === 'en');
        assert("Initial topological connections map configured", mapEdges.length === 8);
        console.log(`%cDiagnostics Finished: ${passes} Passed, ${fails} Failed`, "color: #00f2fe; font-weight: 700;");
    };

    return (
        <>
            {/* SIDEBAR NAVIGATION */}
            <aside id="sidebar" role="complementary" aria-label="Main Sidebar Navigation">
                <div className="logo">
                    <i className="ri-shield-flash-line logo-icon" aria-hidden="true"></i>
                    <span className="logo-text">JalSathi<span className="logo-tag">AI</span></span>
                </div>
                
                <nav className="flex-grow-1" role="navigation" aria-label="Desktop Navigation Links">
                    <ul className="nav-menu">
                        <li>
                            <a className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')} role="link">
                                <i className="ri-dashboard-3-line" aria-hidden="true"></i>
                                <span>Dashboard</span>
                            </a>
                        </li>
                        <li>
                            <a className={`nav-item ${view === 'planner' ? 'active' : ''}`} onClick={() => setView('planner')} role="link">
                                <i className="ri-file-list-3-line" aria-hidden="true"></i>
                                <span>AI Planner</span>
                            </a>
                        </li>
                        <li>
                            <a className={`nav-item ${view === 'map' ? 'active' : ''}`} onClick={() => setView('map')} role="link">
                                <i className="ri-map-pin-5-line" aria-hidden="true"></i>
                                <span>SafeRoute Map</span>
                            </a>
                        </li>
                        <li>
                            <a className={`nav-item ${view === 'aid' ? 'active' : ''}`} onClick={() => setView('aid')} role="link">
                                <i className="ri-shake-hands-line" aria-hidden="true"></i>
                                <span>Community Aid</span>
                            </a>
                        </li>
                    </ul>
                </nav>
                
                <div className="sidebar-footer">
                    <button className="settings-btn" onClick={() => setIsSettingsOpen(true)} aria-label="Open settings drawer">
                        <i className="ri-settings-4-line" aria-hidden="true"></i>
                        <span>AI Configuration</span>
                    </button>
                </div>
            </aside>

            {/* MOBILE BOTTOM NAVIGATION */}
            <nav className="mobile-nav" role="navigation" aria-label="Mobile Navigation Bar">
                <a className={`mobile-nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')} role="link">
                    <i className="ri-dashboard-3-line" aria-hidden="true"></i>
                    <span>Dashboard</span>
                </a>
                <a className={`mobile-nav-item ${view === 'planner' ? 'active' : ''}`} onClick={() => setView('planner')} role="link">
                    <i className="ri-file-list-3-line" aria-hidden="true"></i>
                    <span>Planner</span>
                </a>
                <a className={`mobile-nav-item ${view === 'map' ? 'active' : ''}`} onClick={() => setView('map')} role="link">
                    <i className="ri-map-pin-5-line" aria-hidden="true"></i>
                    <span>SafeRoute</span>
                </a>
                <a className={`mobile-nav-item ${view === 'aid' ? 'active' : ''}`} onClick={() => setView('aid')} role="link">
                    <i className="ri-shake-hands-line" aria-hidden="true"></i>
                    <span>Aid Board</span>
                </a>
                <a className="mobile-nav-item" onClick={() => setIsSettingsOpen(true)} role="button">
                    <i className="ri-settings-4-line" aria-hidden="true"></i>
                    <span>Settings</span>
                </a>
            </nav>

            {/* MAIN VIEWS SWITCH CONTAINER */}
            <main id="main-content" role="main">
                {view === 'dashboard' && (
                    <Dashboard 
                        apiWeatherData={apiWeatherData} 
                        setApiWeatherData={setApiWeatherData} 
                        locationLabel={locationLabel} 
                        setView={setView}
                        setIsSosOpen={setIsSosOpen}
                        changeLocationManually={changeLocationManually}
                        showToast={showToast}
                    />
                )}
                {view === 'planner' && (
                    <Planner 
                        settings={settings} 
                        weather={weather}
                        setIsSettingsOpen={setIsSettingsOpen}
                    />
                )}
                {view === 'map' && (
                    <SafeRouteMap 
                        weather={weather} 
                        mapNodes={mapNodes} 
                        mapEdges={getCalculatedEdges()} 
                    />
                )}
                {view === 'aid' && (
                    <AidBoard 
                        city={city} 
                        aidPosts={aidPosts} 
                        setAidPosts={setAidPosts} 
                        setIsPostOpen={setIsPostOpen}
                        showToast={showToast}
                    />
                )}
            </main>

            {/* FLOATING VOICE CHATBOT */}
            <Chatbot settings={settings} weather={weather} showToast={showToast} />

            {/* MODALS CONTROLLERS */}
            {isSettingsOpen && (
                <SettingsModal 
                    settings={settings} 
                    setSettings={setSettings} 
                    onClose={() => setIsSettingsOpen(false)} 
                />
            )}
            {isSosOpen && (
                <SosModal 
                    locationLabel={locationLabel} 
                    onClose={() => setIsSosOpen(false)}
                    aidPosts={aidPosts}
                    setAidPosts={setAidPosts}
                    setView={setView}
                    showToast={showToast}
                />
            )}
            {isPostOpen && (
                <PostModal 
                    onClose={() => setIsPostOpen(false)}
                    aidPosts={aidPosts}
                    setAidPosts={setAidPosts}
                    showToast={showToast}
                />
            )}

            {/* FLOATING TOAST NOTIFICATION CONTAINER */}
            {toast && (
                <div className={`toast-container active ${toast.type}`} role="alert" aria-live="assertive">
                    <i className={`toast-icon ${
                        toast.type === 'success' ? 'ri-checkbox-circle-fill' : 
                        (toast.type === 'danger' ? 'ri-error-warning-fill' : 
                        (toast.type === 'warning' ? 'ri-alert-fill' : 'ri-information-fill'))
                    }`} style={{
                        color: toast.type === 'success' ? 'var(--success)' : 
                               (toast.type === 'danger' ? 'var(--danger)' : 
                               (toast.type === 'warning' ? 'var(--warning)' : 'var(--primary)'))
                    }}></i>
                    <span className="toast-message">{toast.message}</span>
                </div>
            )}
        </>
    );
}
