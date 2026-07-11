/**
 * Dijkstra Shortest Path Solver for topological map routing.
 * Evaluates node waterlogging and closures dynamically based on active weather state.
 */
export function solveDijkstra(source, destination, mapNodes, mapEdges, weather) {
    if (source === destination) return [];

    // 1. Build Adjacency Matrix
    const adj = {};
    Object.keys(mapNodes).forEach(node => { adj[node] = []; });

    mapEdges.forEach(edge => {
        let weight = edge.weight;
        let status = edge.status || 'clear';
        
        // Calculate status dynamically based on weather
        if (weather === 'heavy') {
            if ((edge.from === 'A' && edge.to === 'D') || (edge.from === 'F' && edge.to === 'E')) {
                status = 'waterlogged';
            }
        } else if (weather === 'storm') {
            if ((edge.from === 'A' && edge.to === 'D') || (edge.from === 'F' && edge.to === 'E') || (edge.from === 'D' && edge.to === 'E')) {
                status = 'flood';
            }
        }

        if (status === 'waterlogged') {
            weight += 8; // Heavy penalty
        } else if (status === 'flood') {
            weight += 999; // Blocked
        }
        
        adj[edge.from].push({ node: edge.to, cost: weight });
        adj[edge.to].push({ node: edge.from, cost: weight });
    });

    // 2. Run Dijkstra Calculations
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
        return [];
    }

    return path;
}
