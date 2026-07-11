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
});
