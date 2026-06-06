import type { Aircraft, Position3D, RoutePoint, CollisionAlert } from '../types';

const HORIZONTAL_SAFE_DISTANCE = 50;
const VERTICAL_SAFE_DISTANCE = 10;
const PREDICTION_INTERVAL = 1;

function getDistance3D(p1: Position3D, p2: Position3D): number {
  return Math.sqrt(
    Math.pow(p1.x - p2.x, 2) +
    Math.pow(p1.y - p2.y, 2) +
    Math.pow(p1.z - p2.z, 2)
  );
}

function getHorizontalDistance(p1: Position3D, p2: Position3D): number {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

function getVerticalDistance(p1: Position3D, p2: Position3D): number {
  return Math.abs(p1.z - p2.z);
}

export function predictTrajectory(aircraft: Aircraft, seconds: number): RoutePoint[] {
  const trajectory: RoutePoint[] = [];
  const now = Date.now();

  if (aircraft.status !== 'flying' || aircraft.route.length < 2) {
    for (let i = 0; i <= seconds; i += PREDICTION_INTERVAL) {
      trajectory.push({
        ...aircraft.position,
        timestamp: now + i * 1000
      });
    }
    return trajectory;
  }

  const currentPos = aircraft.position;
  const headingRad = (aircraft.heading * Math.PI) / 180;
  const speed = aircraft.speed;

  for (let i = 0; i <= seconds; i += PREDICTION_INTERVAL) {
    const time = i / 3600;
    const newX = currentPos.x + Math.cos(headingRad) * speed * time * 1000;
    const newY = currentPos.y + Math.sin(headingRad) * speed * time * 1000;

    let targetAlt = currentPos.z;
    for (let j = 0; j < aircraft.route.length - 1; j++) {
      const p1 = aircraft.route[j];
      const p2 = aircraft.route[j + 1];
      const distToP1 = getHorizontalDistance(currentPos, p1);
      const segmentLength = getHorizontalDistance(p1, p2);
      const progress = distToP1 / segmentLength;
      if (progress >= 0 && progress < 1) {
        targetAlt = p1.z + (p2.z - p1.z) * progress;
        break;
      }
    }

    trajectory.push({
      x: newX,
      y: newY,
      z: targetAlt,
      timestamp: now + i * 1000
    });
  }

  return trajectory;
}

export function calculateCollisionProbability(
  ac1: Aircraft,
  ac2: Aircraft,
  predictionSeconds: number = 60
): { probability: number; estimatedTime: number | null; position: Position3D | null } {
  const traj1 = predictTrajectory(ac1, predictionSeconds);
  const traj2 = predictTrajectory(ac2, predictionSeconds);

  let minDistance = Infinity;
  let collisionTime: number | null = null;
  let collisionPos: Position3D | null = null;

  for (let i = 0; i < traj1.length; i++) {
    const p1 = traj1[i];
    const p2 = traj2[i];
    const dist = getDistance3D(p1, p2);

    if (dist < minDistance) {
      minDistance = dist;
      collisionTime = p1.timestamp;
      collisionPos = {
        x: (p1.x + p2.x) / 2,
        y: (p1.y + p2.y) / 2,
        z: (p1.z + p2.z) / 2
      };
    }
  }

  const criticalDistance = Math.sqrt(
    Math.pow(HORIZONTAL_SAFE_DISTANCE, 2) + Math.pow(VERTICAL_SAFE_DISTANCE, 2)
  );

  let probability = 0;
  if (minDistance < criticalDistance) {
    probability = Math.max(0, 1 - minDistance / criticalDistance);
  } else if (minDistance < criticalDistance * 2) {
    probability = 0.3 * (1 - (minDistance - criticalDistance) / criticalDistance);
  }

  return {
    probability: Math.round(probability * 100) / 100,
    estimatedTime: probability > 0 ? collisionTime : null,
    position: probability > 0 ? collisionPos : null
  };
}

export function checkSafeDistance(ac1: Aircraft, ac2: Aircraft): {
  isSafe: boolean;
  horizontalDistance: number;
  verticalDistance: number;
  horizontalViolation: boolean;
  verticalViolation: boolean;
} {
  const hDist = getHorizontalDistance(ac1.position, ac2.position);
  const vDist = getVerticalDistance(ac1.position, ac2.position);

  return {
    isSafe: hDist >= HORIZONTAL_SAFE_DISTANCE && vDist >= VERTICAL_SAFE_DISTANCE,
    horizontalDistance: Math.round(hDist * 100) / 100,
    verticalDistance: Math.round(vDist * 100) / 100,
    horizontalViolation: hDist < HORIZONTAL_SAFE_DISTANCE,
    verticalViolation: vDist < VERTICAL_SAFE_DISTANCE
  };
}

export function generateCollisionAlert(
  ac1: Aircraft,
  ac2: Aircraft
): CollisionAlert | null {
  const result = calculateCollisionProbability(ac1, ac2);

  if (result.probability < 0.3) return null;

  const suggestion = result.probability > 0.7
    ? `高风险碰撞警告！建议 ${ac1.id} 立即爬升，${ac2.id} 立即下降`
    : result.probability > 0.5
    ? `中等碰撞风险，建议调整航向保持安全距离`
    : `存在潜在碰撞风险，请注意监控`;

  return {
    id: `alert-${Date.now()}-${ac1.id}-${ac2.id}`,
    aircraftId1: ac1.id,
    aircraftId2: ac2.id,
    probability: result.probability,
    estimatedTime: result.estimatedTime || Date.now(),
    position: result.position || { x: 0, y: 0, z: 0 },
    createdAt: Date.now(),
    resolved: false,
    suggestion
  };
}
