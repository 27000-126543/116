import type { Position3D, RoutePoint, NoFlyZone } from '../types';

interface AStarNode {
  position: Position3D;
  g: number;
  h: number;
  f: number;
  parent: AStarNode | null;
}

interface RouteWeights {
  distance: number;
  energy: number;
  conflict: number;
}

const GRID_SIZE = 50;
const ALTITUDE_LAYERS = [50, 100, 150, 200, 250, 300];

function heuristic(a: Position3D, b: Position3D): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2) + Math.pow(a.z - b.z, 2));
}

function isInNoFlyZone(pos: Position3D, noFlyZones: NoFlyZone[]): boolean {
  const now = Date.now();
  return noFlyZones.some(zone => {
    if (now < zone.startTime || now > zone.endTime) return false;
    const dist = Math.sqrt(
      Math.pow(pos.x - zone.center.x, 2) +
      Math.pow(pos.y - zone.center.y, 2) +
      Math.pow(pos.z - zone.center.z, 2)
    );
    return dist < zone.radius;
  });
}

function isInObstacle(pos: Position3D, obstacles: Position3D[]): boolean {
  return obstacles.some(obs => {
    const dist = Math.sqrt(
      Math.pow(pos.x - obs.x, 2) +
      Math.pow(pos.y - obs.y, 2) +
      Math.pow(pos.z - obs.z, 2)
    );
    return dist < GRID_SIZE;
  });
}

function getNeighbors(pos: Position3D): Position3D[] {
  const neighbors: Position3D[] = [];
  const directions = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
    [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0]
  ];
  for (const dir of directions) {
    neighbors.push({
      x: pos.x + dir[0] * GRID_SIZE,
      y: pos.y + dir[1] * GRID_SIZE,
      z: pos.z
    });
  }
  for (const alt of ALTITUDE_LAYERS) {
    if (Math.abs(alt - pos.z) > 1) {
      neighbors.push({ x: pos.x, y: pos.y, z: alt });
    }
  }
  return neighbors;
}

function calculateEnergyCost(from: Position3D, to: Position3D): number {
  const dist = heuristic(from, to);
  const climb = Math.max(0, to.z - from.z);
  return dist * 0.01 + climb * 0.1;
}

export function planRoute(
  start: Position3D,
  end: Position3D,
  noFlyZones: NoFlyZone[],
  obstacles: Position3D[],
  otherRoutes: RoutePoint[][] = [],
  weights: RouteWeights = { distance: 0.5, energy: 0.3, conflict: 0.2 }
): RoutePoint[] {
  const openSet: AStarNode[] = [];
  const closedSet = new Set<string>();
  const startTime = Date.now();

  const startNode: AStarNode = {
    position: start,
    g: 0,
    h: heuristic(start, end),
    f: heuristic(start, end),
    parent: null
  };
  openSet.push(startNode);

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift()!;
    const key = `${current.position.x},${current.position.y},${current.position.z}`;

    if (closedSet.has(key)) continue;
    closedSet.add(key);

    if (heuristic(current.position, end) < GRID_SIZE) {
      const path: RoutePoint[] = [];
      let node: AStarNode | null = current;
      while (node) {
        path.unshift({
          ...node.position,
          timestamp: startTime + path.length * 1000
        });
        node = node.parent;
      }
      return path;
    }

    for (const neighbor of getNeighbors(current.position)) {
      const neighborKey = `${neighbor.x},${neighbor.y},${neighbor.z}`;
      if (closedSet.has(neighborKey)) continue;
      if (isInNoFlyZone(neighbor, noFlyZones)) continue;
      if (isInObstacle(neighbor, obstacles)) continue;

      let conflictCost = 0;
      for (const route of otherRoutes) {
        for (const point of route) {
          if (heuristic(neighbor, point) < 100) {
            conflictCost += 10;
          }
        }
      }

      const distCost = heuristic(current.position, neighbor) * weights.distance;
      const energyCost = calculateEnergyCost(current.position, neighbor) * weights.energy;
      const totalConflictCost = conflictCost * weights.conflict;

      const g = current.g + distCost + energyCost + totalConflictCost;
      const h = heuristic(neighbor, end);
      const f = g + h;

      const existing = openSet.find(n =>
        n.position.x === neighbor.x && n.position.y === neighbor.y && n.position.z === neighbor.z
      );

      if (!existing || g < existing.g) {
        openSet.push({ position: neighbor, g, h, f, parent: current });
      }
    }
  }

  return [{ ...start, timestamp: startTime }, { ...end, timestamp: startTime + 1000 }];
}
