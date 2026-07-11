import React, { useEffect, useRef } from 'react';

const computeWeatherDetails = (data) => {
    const rain = data.precipitation || 0.0;
    const wind = data.windSpeed || 0.0;
    const humid = data.humidity || 0;
    const temp = data.temperature || 0;
    const code = data.weatherCode || 0;

    let severity = 'light';
    if (rain > 10.0 || wind > 50.0) severity = 'storm';
    else if (rain > 2.5 || wind > 25.0) severity = 'heavy';

    let desc = 'Partly Cloudy';
    if (code >= 95) desc = 'Thunderstorm Alert';
    else if (code >= 80) desc = 'Heavy Monsoon Showers';
    else if (code >= 61) desc = 'Active Rainfall';
    else if (code >= 51) desc = 'Light Drizzle';
    else if (code === 0) desc = 'Clear Skies';

    let riskPercent = Math.min(100, Math.round((rain * 8) + (wind * 0.6) + (humid * 0.1)));
    if (riskPercent < 15) riskPercent = 15;

    let riskText = 'Low Risk';
    let riskContext = 'Precipitation levels stable. Drain capacity at nominal levels. Roads fully open.';
    let alertUrgency = 'Normal Advisories';
    let alertText = `Seasonal weather conditions. Precipitation rate is ${rain} mm/hr. Keep an umbrella handy.`;
    let alertColor = 'var(--success)';
    let alertBg = 'var(--success-grad)';

    if (severity === 'heavy') {
        riskText = 'High Warning';
        riskContext = `High rainfall rate (${rain} mm/hr). Saturated ground. Localized waterlogging emerging in low-lying areas.`;
        alertUrgency = 'ORANGE WARNING';
        alertText = 'Torrential downpours are waterlogging low-lying subway corridors. Commuters are advised to avoid underpasses and monitor safe routes.';
        alertColor = 'var(--warning)';
        alertBg = 'var(--warning-grad)';
    } else if (severity === 'storm') {
        riskText = 'Critical Risk';
        riskContext = `Severe cloudburst (${rain} mm/hr). Stormwater system overflow. Widespread flash flooding occurring. Travel discouraged.`;
        alertUrgency = 'RED ALERT';
        alertText = 'CRITICAL EMERGENCY: Massive cloudburst triggered severe flooding across regions. Active power blockages & fallen trees reported. Emergency shelters open.';
        alertColor = 'var(--danger)';
        alertBg = 'var(--danger-grad)';
    }

    return {
        severity,
        desc,
        rain: `${rain} mm/hr`,
        wind: `${wind} km/h`,
        humid: `${humid}%`,
        temp,
        riskPercent,
        riskText,
        riskContext,
        alertUrgency,
        alertText,
        alertColor,
        alertBg
    };
};

export default function Dashboard({ apiWeatherData, setApiWeatherData, locationLabel, setView, setIsSosOpen, changeLocationManually }) {
    const canvasRef = useRef(null);
    const config = computeWeatherDetails(apiWeatherData);
    const weather = config.severity;

    // Rain canvas simulation loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const handleResize = () => {
            canvas.width = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        };

        handleResize();
        window.addEventListener('resize', handleResize);

        // Particle pool
        const rainParticles = [];
        for (let i = 0; i < 250; i++) {
            rainParticles.push({
                x: Math.random() * 800,
                y: Math.random() * 500,
                length: Math.random() * 20 + 10,
                speed: Math.random() * 10 + 10,
                opacity: Math.random() * 0.3 + 0.1
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            let maxParticles = 35;
            if (weather === 'heavy') maxParticles = 100;
            if (weather === 'storm') maxParticles = 220;

            ctx.strokeStyle = 'rgba(174, 219, 255, 0.5)';
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';

            for (let i = 0; i < maxParticles; i++) {
                const p = rainParticles[i];
                if (!p) continue;

                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x + (weather === 'storm' ? -3 : -1), p.y + p.length);
                ctx.stroke();

                const speedMultiplier = weather === 'light' ? 0.6 : (weather === 'heavy' ? 1.2 : 2.0);
                p.y += p.speed * speedMultiplier;
                p.x += (weather === 'storm' ? -2 : -0.5);

                if (p.y > canvas.height) {
                    p.y = -20;
                    p.x = Math.random() * canvas.width;
                }
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, [weather]);

    // Gauge calculations: circumference = 2 * PI * r = 2 * 3.14159 * 70 = 439.8
    const gaugeStrokeOffset = 440 - (440 * config.riskPercent) / 100;

    return (
        <section id="view-dashboard" className="app-view active" aria-labelledby="welcome-text">
            <div className="view-header">
                <div className="view-title">
                    <h1 id="welcome-text">JalSathi Sentinel</h1>
                    <p>Weather-aware dynamic preparedness dashboard.</p>
                </div>
                <div className="sim-controls" role="group" aria-label="Monsoon Severity Simulation Toggles">
                    <div className="sim-buttons">
                        <button 
                            className={`btn-sim ${weather === 'light' ? 'active' : ''}`} 
                            onClick={() => setApiWeatherData({ precipitation: 1.2, windSpeed: 12.0, humidity: 82, temperature: 28, weatherCode: 3 })}
                            aria-pressed={weather === 'light'}
                        >
                            <i className="ri-sun-cloudy-line" aria-hidden="true"></i> Normal Light Rain
                        </button>
                        <button 
                            className={`btn-sim ${weather === 'heavy' ? 'active' : ''}`} 
                            onClick={() => setApiWeatherData({ precipitation: 28.5, windSpeed: 38.0, humidity: 95, temperature: 24, weatherCode: 80 })}
                            aria-pressed={weather === 'heavy'}
                        >
                            <i className="ri-showers-line" aria-hidden="true"></i> Heavy Warning
                        </button>
                        <button 
                            className={`btn-sim ${weather === 'storm' ? 'active' : ''}`} 
                            onClick={() => setApiWeatherData({ precipitation: 85.2, windSpeed: 65.0, humidity: 100, temperature: 21, weatherCode: 95 })}
                            aria-pressed={weather === 'storm'}
                        >
                            <i className="ri-thunderstorms-line" aria-hidden="true"></i> Flood Emergency
                        </button>
                    </div>
                </div>
            </div>
            
            <div className="dashboard-grid">
                {/* Weather Simulator Widget */}
                <div className="glass-card weather-widget" id="weather-display" aria-label="Live weather forecast dashboard widget">
                    <canvas ref={canvasRef} id="rain-canvas" aria-hidden="true"></canvas>
                    <div className="weather-info">
                        <div className="weather-temp" id="dash-temp" aria-live="polite">
                            {config.temp}<span>°C</span>
                        </div>
                        <div className="weather-desc" id="dash-desc" aria-live="polite">{config.desc}</div>
                        <div className="weather-meta">
                            <span><i className="ri-water-flash-line" aria-hidden="true"></i> <span id="dash-rain" aria-label="Rain rate">{config.rain}</span></span>
                            <span><i className="ri-windy-line" aria-hidden="true"></i> <span id="dash-wind" aria-label="Wind speed">{config.wind}</span></span>
                            <span><i className="ri-contrast-drop-2-line" aria-hidden="true"></i> <span id="dash-humid" aria-label="Relative humidity">{config.humid}</span></span>
                        </div>
                    </div>
                    <div className="weather-footer">
                        <span className="weather-label">Forecast Region (Live Geolocation)</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <strong className="weather-loc-text" id="weather-location">{locationLabel}</strong>
                            <button 
                                className="settings-btn" 
                                style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer' }}
                                onClick={changeLocationManually}
                                aria-label="Change location manually"
                            >
                                <i className="ri-edit-2-line"></i> Change
                            </button>
                        </div>
                    </div>
                </div>
                
                {/* Monsoon Risk Indicator */}
                <div className="glass-card risk-meter-container" aria-label="Dynamic Monsoon Risk Indicator Gauge">
                    <h3 className="risk-title">MONSOON RISK PROFILE</h3>
                    <div className="gauge-wrapper">
                        <svg className="gauge-svg" width="160" height="160" viewBox="0 0 160 160" aria-hidden="true">
                            <circle className="gauge-track" cx="80" cy="80" r="70" />
                            <circle 
                                className="gauge-fill" 
                                id="risk-gauge-fill" 
                                cx="80" 
                                cy="80" 
                                r="70" 
                                style={{
                                    strokeDashoffset: gaugeStrokeOffset,
                                    stroke: weather === 'light' ? 'var(--success)' : (weather === 'heavy' ? 'var(--warning)' : 'var(--danger)')
                                }}
                            />
                        </svg>
                        <div className="gauge-text" aria-live="assertive">
                            <div className="gauge-val" id="risk-level-percent">{config.riskPercent}%</div>
                            <div className="gauge-lbl" id="risk-level-text">{config.riskText}</div>
                        </div>
                    </div>
                    <p className="risk-context-text" id="risk-context">
                        {config.riskContext}
                    </p>
                </div>
                
                {/* Real-time Alerts Ticker */}
                <div className="glass-card alerts-card" id="alert-card" aria-live="polite" style={{ borderLeftColor: config.alertColor }}>
                    <div className="alert-header">
                        <h3 className="alert-card-title">
                            <i className="ri-error-warning-line" style={{ color: config.alertColor }} aria-hidden="true"></i> WEATHER WARNING CENTRE
                        </h3>
                        <span className="alert-badge" style={{ background: config.alertBg }}>
                            {config.alertUrgency}
                        </span>
                    </div>
                    <p className="alert-item" id="alert-text">
                        {config.alertText}
                    </p>
                    <div className="alert-time">Updated: Just Now</div>
                </div>
            </div>
            
            <div className="sub-grid">
                {/* Disaster Preparedness Quick Tools */}
                <div className="glass-card tools-card" aria-label="Emergency response quick tools">
                    <h3>Disaster Quick Kit</h3>
                    <p className="weather-label">Instant resource kits for extreme events.</p>
                    <div className="tools-list">
                        <div className="tool-item emergency" onClick={() => setIsSosOpen(true)} tabindex="0" role="button" aria-label="Trigger SOS Emergency Beacon">
                            <div className="tool-icon"><i className="ri-alarm-warning-line" aria-hidden="true"></i></div>
                            <div className="tool-info">
                                <h4>SOS Beacon</h4>
                                <p>Broadcast alert & coordinates to community aid responders</p>
                            </div>
                        </div>
                        <div className="tool-item" onClick={() => alert("helplines: NDRF (1078), Local Relief Control (+91 22 2262 0331)")} tabindex="0" role="button" aria-label="View emergency helpline contacts">
                            <div className="tool-icon"><i className="ri-phone-line" aria-hidden="true"></i></div>
                            <div className="tool-info">
                                <h4>Emergency Contacts</h4>
                                <p>NDRF, local municipal corporations, & helpline numbers</p>
                            </div>
                        </div>
                        <div className="tool-item" onClick={() => alert("Guidelines: 1. Keep drinking water boiled. 2. Wash legs with antiseptic soap after wading in puddles. 3. Watch out for Leptospirosis/Dengue signals.")} tabindex="0" role="button" aria-label="Read monsoon health guidelines">
                            <div className="tool-icon"><i className="ri-heart-pulse-line" aria-hidden="true"></i></div>
                            <div className="tool-info">
                                <h4>Monsoon Health Guidelines</h4>
                                <p>Treatments for waterborne diseases and first-aid kits</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* AI Features Overview */}
                <div className="glass-card flex-between" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                    <div>
                        <h3>Leveraging GenAI Technology</h3>
                        <p className="weather-label margin-top-15" style={{ lineHeight: 1.5 }}>
                            JalSathi AI uses advanced Generative AI capabilities to curate unique, weather-aware plans specific to your location, family, and needs.
                        </p>
                        <div className="features-list">
                            <div className="feature-item">
                                <i className="ri-checkbox-circle-fill" style={{ color: 'var(--primary)' }} aria-hidden="true"></i> Real-time Geolocation Weather Tracking
                            </div>
                            <div className="feature-item">
                                <i className="ri-checkbox-circle-fill" style={{ color: 'var(--primary)' }} aria-hidden="true"></i> Interactive Topological Map Navigation
                            </div>
                            <div className="feature-item">
                                <i className="ri-checkbox-circle-fill" style={{ color: 'var(--primary)' }} aria-hidden="true"></i> Voice Assisted Multilingual Agent
                            </div>
                        </div>
                    </div>
                    <button className="btn-primary margin-top-20" onClick={() => setView('planner')} aria-label="Navigate to AI Planner">
                        Generate Safety Plan <i className="ri-arrow-right-line" aria-hidden="true"></i>
                    </button>
                </div>
            </div>
        </section>
    );
}
