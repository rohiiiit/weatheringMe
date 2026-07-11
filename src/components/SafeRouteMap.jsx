import React, { useState, useEffect } from 'react';

export default function SafeRouteMap({ weather, mapNodes, mapEdges }) {
    const [source, setSource] = useState('A');
    const [destination, setDestination] = useState('E');
    const [routePath, setRoutePath] = useState([]);
    const [logHtml, setLogHtml] = useState('Select start and destination points to compute safe pathways.');

    // Recalculate routing paths whenever nodes, edges, selections, or weather status updates
    useEffect(() => {
        calculateRoute();
    }, [source, destination, weather, mapEdges]);

    const selectNode = (nodeId) => {
        if (source !== nodeId) {
            setDestination(nodeId);
        } else {
            setSource(nodeId);
        }
    };

    const calculateRoute = () => {
        if (source === destination) {
            setRoutePath([]);
            setLogHtml('<span style="color: var(--warning);">Source and destination nodes are identical. Select differing points.</span>');
            return;
        }

        // 1. Build Adjacency Matrix
        const adj = {};
        Object.keys(mapNodes).forEach(node => { adj[node] = []; });

        mapEdges.forEach(edge => {
            let weight = edge.weight;
            if (edge.status === 'waterlogged') {
                weight += 8; // Heavy penalty
            } else if (edge.status === 'flood') {
                weight += 999; // Blocked
            }
            
            adj[edge.from].push({ node: edge.to, cost: weight });
            adj[edge.to].push({ node: edge.from, cost: weight });
        });

        // 2. Dijkstra Shortest Path calculations
        const distances = {};
        const previous = {};
        const queue = [];

        Object.keys(mapNodes).forEach(node => {
            distances[node] = Infinity;
            previous[node] = null;
        });
        distances[source] = 0;
        queue.push({ node: source, dist: 0 });

        while (queue.length > 0) {
            queue.sort((a, b) => a.dist - b.dist);
            const current = queue.shift().node;

            if (current === destination) break;

            adj[current].forEach(neighbor => {
                const alt = distances[current] + neighbor.cost;
                if (alt < distances[neighbor.node]) {
                    distances[neighbor.node] = alt;
                    previous[neighbor.node] = current;
                    queue.push({ node: neighbor.node, dist: alt });
                }
            });
        }

        // 3. Reconstruct Path
        const path = [];
        let curr = destination;
        while (curr) {
            path.unshift(curr);
            curr = previous[curr];
        }

        if (distances[destination] === Infinity || distances[destination] >= 900) {
            setRoutePath([]);
            setLogHtml('<span style="color: var(--danger); font-weight: 700;"><i className="ri-alert-line"></i> NO SAFE ROUTE FOUND!</span><br>All topological paths to Shelter/Hospital are completely blocked by severe flooding. Seek immediate vertical high shelter and broadcast an SOS beacon.');
            return;
        }

        setRoutePath(path);

        // Calculate if path traverses warnings
        let containsWarning = false;
        for (let i = 0; i < path.length - 1; i++) {
            const u = path[i];
            const v = path[i + 1];
            const edge = mapEdges.find(e => (e.from === u && e.to === v) || (e.from === v && e.to === u));
            if (edge && edge.status === 'waterlogged') {
                containsWarning = true;
            }
        }

        const pathNames = path.map(n => mapNodes[n]?.name || mapNodes[n] || n);
        let log = `<strong style="color: var(--success);"><i className="ri-checkbox-circle-line"></i> Path Safe & Active:</strong><br>`;
        log += `<span style="font-size: 13px; font-weight: 700;">${pathNames.join(' ➔ ')}</span><br>`;
        
        if (containsWarning) {
            log += `<br><span style="color: var(--warning);"><i className="ri-alert-fill"></i> Caution: Route contains mild waterlogged paths. Move with elevated vehicles.</span>`;
        } else {
            log += `<br><span style="color: var(--success);">This route is clear of active storm warnings or water hazards.</span>`;
        }
        setLogHtml(log);
    };

    const isEdgeActive = (from, to) => {
        if (routePath.length < 2) return false;
        for (let i = 0; i < routePath.length - 1; i++) {
            const u = routePath[i];
            const v = routePath[i + 1];
            if ((u === from && v === to) || (u === to && v === from)) {
                return true;
            }
        }
        return false;
    };

    const getEdgeClass = (edge) => {
        let classes = "map-edge";
        if (isEdgeActive(edge.from, edge.to)) {
            classes += " active-route";
        } else if (edge.status === 'waterlogged') {
            classes += " waterlogged";
        } else if (edge.status === 'flood') {
            classes += " flood";
        }
        return classes;
    };

    return (
        <section id="view-map" className="app-view active" aria-labelledby="map-header-title">
            <div className="view-header">
                <div className="view-title">
                    <h1 id="map-header-title">SafeRoute Advisor</h1>
                    <p>AI-driven topological navigation route. Avoid waterlogged paths and landslides.</p>
                </div>
            </div>
            
            <div className="route-grid">
                <div className="route-inputs glass-card">
                    <h3>Route Query</h3>
                    
                    <div className="form-group">
                        <label for="map-source">Starting Point</label>
                        <select 
                            id="map-source" 
                            className="form-control"
                            value={source}
                            onChange={(e) => setSource(e.target.value)}
                        >
                            {Object.keys(mapNodes).map(nodeId => (
                                <option key={nodeId} value={nodeId}>
                                    {mapNodes[nodeId]?.name || mapNodes[nodeId]}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="form-group">
                        <label for="map-dest">Destination</label>
                        <select 
                            id="map-dest" 
                            className="form-control"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                        >
                            {Object.keys(mapNodes).map(nodeId => (
                                <option key={nodeId} value={nodeId}>
                                    {mapNodes[nodeId]?.name || mapNodes[nodeId]}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <button className="btn-primary" onClick={calculateRoute} aria-label="Calculate safe route to destination">
                        <i className="ri-navigation-line" aria-hidden="true"></i> Calculate Safe Route
                    </button>
                    
                    <div className="margin-top-15" style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                        <h4 className="log-title">ROUTE ADVISORY LOG:</h4>
                        <p id="route-log" className="log-desc" aria-live="polite" dangerouslySetInnerHTML={{ __html: logHtml }}>
                        </p>
                    </div>
                </div>
                
                {/* SVG Map Layout */}
                <div className="map-container" aria-label="Topological street map interface">
                    <svg id="route-svg" viewBox="0 0 600 500">
                        {/* Edges */}
                        <line id="edge-A-B" className={getEdgeClass({ from: 'A', to: 'B', status: mapEdges.find(e => (e.from==='A'&&e.to==='B')||(e.from==='B'&&e.to==='A'))?.status })} x1="100" y1="150" x2="260" y2="100" />
                        <line id="edge-A-D" className={getEdgeClass({ from: 'A', to: 'D', status: mapEdges.find(e => (e.from==='A'&&e.to==='D')||(e.from==='D'&&e.to==='A'))?.status })} x1="100" y1="150" x2="220" y2="280" />
                        <line id="edge-B-C" className={getEdgeClass({ from: 'B', to: 'C', status: mapEdges.find(e => (e.from==='B'&&e.to==='C')||(e.from==='C'&&e.to==='B'))?.status })} x1="260" y1="100" x2="450" y2="140" />
                        <line id="edge-B-D" className={getEdgeClass({ from: 'B', to: 'D', status: mapEdges.find(e => (e.from==='B'&&e.to==='D')||(e.from==='D'&&e.to==='B'))?.status })} x1="260" y1="100" x2="220" y2="280" />
                        <line id="edge-C-E" className={getEdgeClass({ from: 'C', to: 'E', status: mapEdges.find(e => (e.from==='C'&&e.to==='E')||(e.from==='E'&&e.to==='C'))?.status })} x1="450" y1="140" x2="500" y2="350" />
                        <line id="edge-D-E" className={getEdgeClass({ from: 'D', to: 'E', status: mapEdges.find(e => (e.from==='D'&&e.to==='E')||(e.from==='E'&&e.to==='D'))?.status })} x1="220" y1="280" x2="500" y2="350" />
                        <line id="edge-D-F" className={getEdgeClass({ from: 'D', to: 'F', status: mapEdges.find(e => (e.from==='D'&&e.to==='F')||(e.from==='F'&&e.to==='D'))?.status })} x1="220" y1="280" x2="350" y2="420" />
                        <line id="edge-F-E" className={getEdgeClass({ from: 'F', to: 'E', status: mapEdges.find(e => (e.from==='F'&&e.to==='E')||(e.from==='E'&&e.to==='F'))?.status })} x1="350" y1="420" x2="500" y2="350" />
                        
                        {/* Nodes */}
                        <g className={`map-node ${source === 'A' || destination === 'A' ? 'selected' : ''}`} id="node-A" onClick={() => selectNode('A')} tabindex="0" role="button" aria-label="Select Node A">
                            <circle cx="100" cy="150" r="16" />
                            <text x="100" y="185" text-anchor="middle">{mapNodes.A?.name || mapNodes.A}</text>
                        </g>
                        <g className={`map-node ${source === 'B' || destination === 'B' ? 'selected' : ''}`} id="node-B" onClick={() => selectNode('B')} tabindex="0" role="button" aria-label="Select Node B">
                            <circle cx="260" cy="100" r="16" />
                            <text x="260" y="75" text-anchor="middle">{mapNodes.B?.name || mapNodes.B}</text>
                        </g>
                        <g className={`map-node ${source === 'C' || destination === 'C' ? 'selected' : ''}`} id="node-C" onClick={() => selectNode('C')} tabindex="0" role="button" aria-label="Select Node C">
                            <circle cx="450" cy="140" r="16" />
                            <text x="450" y="115" text-anchor="middle">{mapNodes.C?.name || mapNodes.C}</text>
                        </g>
                        <g className={`map-node ${source === 'D' || destination === 'D' ? 'selected' : ''}`} id="node-D" onClick={() => selectNode('D')} tabindex="0" role="button" aria-label="Select Node D">
                            <circle cx="220" cy="280" r="16" />
                            <text x="220" y="315" text-anchor="middle">{mapNodes.D?.name || mapNodes.D}</text>
                        </g>
                        <g className={`map-node ${source === 'E' || destination === 'E' ? 'selected' : ''}`} id="node-E" onClick={() => selectNode('E')} tabindex="0" role="button" aria-label="Select Node E">
                            <circle cx="500" cy="350" r="16" />
                            <text x="500" y="385" text-anchor="middle">{mapNodes.E?.name || mapNodes.E}</text>
                        </g>
                        <g className={`map-node ${source === 'F' || destination === 'F' ? 'selected' : ''}`} id="node-F" onClick={() => selectNode('F')} tabindex="0" role="button" aria-label="Select Node F">
                            <circle cx="350" cy="420" r="16" />
                            <text x="350" y="450" text-anchor="middle">{mapNodes.F?.name || mapNodes.F}</text>
                        </g>
                    </svg>
                    
                    <div className="map-legend">
                        <div className="legend-item">
                            <div className="legend-color" style={{ background: 'rgba(255,255,255,0.4)', border: '1px solid white' }}></div>
                            <span>Clear Node</span>
                        </div>
                        <div className="legend-item">
                            <div className="legend-color" style={{ background: 'var(--success)' }}></div>
                            <span>Safe Path (Calculated)</span>
                        </div>
                        <div className="legend-item">
                            <div className="legend-color" style={{ background: 'var(--warning)' }}></div>
                            <span>Waterlogging Hazard</span>
                        </div>
                        <div className="legend-item">
                            <div className="legend-color" style={{ background: 'var(--danger)' }}></div>
                            <span>Severe Flooding / Closed</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
