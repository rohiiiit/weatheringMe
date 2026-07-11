/**
 * Dynamically computes weather description, risk profiles, urgency categories,
 * and alerts from raw meteorological telemetry (precipitation, temperature, wind, humidity, WMO code).
 */
export const computeWeatherDetails = (data) => {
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
