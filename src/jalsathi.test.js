import { describe, it, expect } from 'vitest';
import { computeWeatherDetails } from './utils/weather';
import { solveDijkstra } from './utils/routing';

describe('JalSathi AI - Weather Severity Rules Engine Tests', () => {
    it('should classify light rain as low risk normal advisory', () => {
        const telemetry = { precipitation: 0.8, windSpeed: 10.0, humidity: 75, temperature: 28, weatherCode: 51 };
        const details = computeWeatherDetails(telemetry);
        
        expect(details.severity).toBe('light');
        expect(details.desc).toBe('Light Drizzle');
        expect(details.alertUrgency).toBe('Normal Advisories');
        expect(details.riskText).toBe('Low Risk');
    });

    it('should classify moderate-heavy rainfall as High Warning orange alert', () => {
        const telemetry = { precipitation: 5.5, windSpeed: 20.0, humidity: 85, temperature: 26, weatherCode: 80 };
        const details = computeWeatherDetails(telemetry);
        
        expect(details.severity).toBe('heavy');
        expect(details.desc).toBe('Heavy Monsoon Showers');
        expect(details.alertUrgency).toBe('ORANGE WARNING');
        expect(details.riskText).toBe('High Warning');
        expect(details.alertColor).toBe('var(--warning)');
    });

    it('should classify cloudburst/severe storm as Critical Risk red alert', () => {
        const telemetry = { precipitation: 15.0, windSpeed: 55.0, humidity: 95, temperature: 24, weatherCode: 95 };
        const details = computeWeatherDetails(telemetry);
        
        expect(details.severity).toBe('storm');
        expect(details.desc).toBe('Thunderstorm Alert');
        expect(details.alertUrgency).toBe('RED ALERT');
        expect(details.riskText).toBe('Critical Risk');
        expect(details.alertColor).toBe('var(--danger)');
    });

    it('should return Clear Skies descriptor for WMO code 0', () => {
        const telemetry = { precipitation: 0, windSpeed: 5, humidity: 40, temperature: 32, weatherCode: 0 };
        const details = computeWeatherDetails(telemetry);
        expect(details.desc).toBe('Clear Skies');
        expect(details.severity).toBe('light');
    });

    it('should return Active Rainfall for WMO codes 61-79', () => {
        const telemetry = { precipitation: 1.5, windSpeed: 8, humidity: 70, temperature: 27, weatherCode: 65 };
        const details = computeWeatherDetails(telemetry);
        expect(details.desc).toBe('Active Rainfall');
    });

    it('should clamp riskPercent to minimum 15 even with zero inputs', () => {
        const telemetry = { precipitation: 0, windSpeed: 0, humidity: 0, temperature: 30, weatherCode: 0 };
        const details = computeWeatherDetails(telemetry);
        expect(details.riskPercent).toBe(15);
    });

    it('should cap riskPercent at 100 for extreme telemetry values', () => {
        const telemetry = { precipitation: 50, windSpeed: 100, humidity: 100, temperature: 20, weatherCode: 99 };
        const details = computeWeatherDetails(telemetry);
        expect(details.riskPercent).toBe(100);
    });

    it('should format rain as mm/hr string and wind as km/h string', () => {
        const telemetry = { precipitation: 3.2, windSpeed: 18.5, humidity: 80, temperature: 25, weatherCode: 80 };
        const details = computeWeatherDetails(telemetry);
        expect(details.rain).toBe('3.2 mm/hr');
        expect(details.wind).toBe('18.5 km/h');
        expect(details.humid).toBe('80%');
    });

    it('should trigger storm severity from high wind alone (>50 km/h) regardless of rain', () => {
        const telemetry = { precipitation: 1.0, windSpeed: 55.0, humidity: 60, temperature: 28, weatherCode: 51 };
        const details = computeWeatherDetails(telemetry);
        expect(details.severity).toBe('storm');
        expect(details.riskText).toBe('Critical Risk');
    });

    it('should trigger heavy severity from moderate wind alone (>25 km/h) regardless of rain', () => {
        const telemetry = { precipitation: 0.5, windSpeed: 30.0, humidity: 60, temperature: 28, weatherCode: 51 };
        const details = computeWeatherDetails(telemetry);
        expect(details.severity).toBe('heavy');
        expect(details.riskText).toBe('High Warning');
    });

    it('should return correct alertBg gradient values per severity', () => {
        const light = computeWeatherDetails({ precipitation: 0.5, windSpeed: 5, humidity: 50, temperature: 30, weatherCode: 51 });
        const heavy = computeWeatherDetails({ precipitation: 5.0, windSpeed: 20, humidity: 85, temperature: 26, weatherCode: 80 });
        const storm = computeWeatherDetails({ precipitation: 15, windSpeed: 55, humidity: 95, temperature: 24, weatherCode: 95 });

        expect(light.alertBg).toBe('var(--success-grad)');
        expect(heavy.alertBg).toBe('var(--warning-grad)');
        expect(storm.alertBg).toBe('var(--danger-grad)');
    });
});

describe('JalSathi AI - Dijkstra SafeRoute Algorithm Tests', () => {
    const mockNodes = {
        A: { name: "Home Node A" },
        B: { name: "Street Crossing B" },
        C: { name: "Subway Junction C" },
        D: { name: "Underpass D" },
        E: { name: "Municipal Shelter E" }
    };

    // Base weights: A-B=2, B-E=3 (total 5); A-D=1, D-E=1 (total 2)
    const mockEdges = [
        { from: 'A', to: 'B', weight: 2 },
        { from: 'B', to: 'E', weight: 3 },
        { from: 'A', to: 'D', weight: 1 },
        { from: 'D', to: 'E', weight: 1 }
    ];

    it('should compute the absolute shortest path under clear/light weather conditions', () => {
        const path = solveDijkstra('A', 'E', mockNodes, mockEdges, 'light');
        // Under light rain, path A -> D -> E (weight 2) is chosen over A -> B -> E (weight 5)
        expect(path).toEqual(['A', 'D', 'E']);
    });

    it('should redirect route to alternate path when the shortest underpass path is waterlogged', () => {
        const path = solveDijkstra('A', 'E', mockNodes, mockEdges, 'heavy');
        // In heavy rain, A-D becomes waterlogged, adding +8 penalty (weight becomes 9).
        // The router should automatically switch to B (weight 5) because 5 < (9+1).
        expect(path).toEqual(['A', 'B', 'E']);
    });

    it('should fail and return empty path when all connecting edges are completely flooded', () => {
        const path = solveDijkstra('A', 'E', mockNodes, [
            { from: 'A', to: 'D', weight: 1 },
            { from: 'D', to: 'E', weight: 1 }
        ], 'storm');
        // In storm cloudburst, A-D and D-E both flood, route becomes blocked, returning []
        expect(path).toEqual([]);
    });

    it('should return empty array when source equals destination', () => {
        const path = solveDijkstra('A', 'A', mockNodes, mockEdges, 'light');
        expect(path).toEqual([]);
    });

    it('should return empty array for unreachable isolated nodes', () => {
        const isolatedNodes = { A: { name: "A" }, B: { name: "B" }, Z: { name: "Z" } };
        const sparseEdges = [{ from: 'A', to: 'B', weight: 1 }];
        const path = solveDijkstra('A', 'Z', isolatedNodes, sparseEdges, 'light');
        expect(path).toEqual([]);
    });

    it('should handle a multi-hop path through intermediate nodes', () => {
        const extendedEdges = [
            { from: 'A', to: 'B', weight: 1 },
            { from: 'B', to: 'C', weight: 1 },
            { from: 'C', to: 'E', weight: 1 },
        ];
        const path = solveDijkstra('A', 'E', mockNodes, extendedEdges, 'light');
        expect(path).toEqual(['A', 'B', 'C', 'E']);
        expect(path.length).toBe(4);
    });

    it('should prefer the direct lower-cost path over a longer multi-hop path', () => {
        const mixedEdges = [
            { from: 'A', to: 'E', weight: 3 },
            { from: 'A', to: 'B', weight: 1 },
            { from: 'B', to: 'C', weight: 1 },
            { from: 'C', to: 'E', weight: 2 },
        ];
        const path = solveDijkstra('A', 'E', mockNodes, mixedEdges, 'light');
        // Direct A->E costs 3; indirect A->B->C->E costs 4
        expect(path).toEqual(['A', 'E']);
    });
});
