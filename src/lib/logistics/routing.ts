import type { Incident } from "@/types/incident";
import type { RouteWaypoint, Vehicle } from "@/types/mission";
import { haversineDistanceKm } from "@/lib/utils/geo";

interface RoadNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  floodProne?: boolean;
}

interface RoadEdge {
  to: string;
  baseRisk: number;
}

/**
 * Simulated road network around Vijayawada, Andhra Pradesh, India.
 * Used exclusively for deterministic hackathon route planning — NOT real-world navigation.
 */
const ROAD_NODES: RoadNode[] = [
  { id: "N-GAN", name: "Gannavaram NH-16 Junction [Simulated]", lat: 16.539, lng: 80.795 },
  { id: "N-RAM", name: "Ramavarappadu Ring [Simulated]", lat: 16.522, lng: 80.684 },
  { id: "N-NUN", name: "Nunna Bypass Node [Simulated]", lat: 16.576, lng: 80.684 },
  { id: "N-AJT", name: "Ajit Singh Nagar Sector [Simulated]", lat: 16.544, lng: 80.642, floodProne: true },
  { id: "N-GUN", name: "Gunadala Cross [Simulated]", lat: 16.524, lng: 80.668 },
  { id: "N-BNZ", name: "Benz Circle Flyover [Simulated]", lat: 16.498, lng: 80.654 },
  { id: "N-PAT", name: "Patamata Highway Link [Simulated]", lat: 16.496, lng: 80.665 },
  { id: "N-KAN", name: "Kanuru Arterial [Simulated]", lat: 16.489, lng: 80.692 },
  { id: "N-AUT", name: "Autonagar Industrial Gate [Simulated]", lat: 16.494, lng: 80.681 },
  { id: "N-KRS", name: "Krishnalanka Embankment [Simulated]", lat: 16.497, lng: 80.638, floodProne: true },
  { id: "N-PNB", name: "PNBS Central Interchange [Simulated]", lat: 16.509, lng: 80.621 },
  { id: "N-BHV", name: "Bhavanipuram West [Simulated]", lat: 16.526, lng: 80.592, floodProne: true },
  { id: "N-GOL", name: "Gollapudi NH-65 Node [Simulated]", lat: 16.547, lng: 80.581 },
  { id: "N-IBR", name: "Ibrahimpatnam Ring [Simulated]", lat: 16.591, lng: 80.525 },
  { id: "N-TAD", name: "Tadepalli Prakasam Bridge South [Simulated]", lat: 16.471, lng: 80.602, floodProne: true },
  { id: "N-MNG", name: "Mangalagiri NH-16 Depot [Simulated]", lat: 16.432, lng: 80.568 },
];

const UNDIRECTED_EDGES: Array<[string, string, number]> = [
  ["N-GAN", "N-RAM", 0.08],
  ["N-GAN", "N-NUN", 0.12],
  ["N-GAN", "N-KAN", 0.1],
  ["N-RAM", "N-GUN", 0.14],
  ["N-RAM", "N-PAT", 0.11],
  ["N-RAM", "N-NUN", 0.15],
  ["N-NUN", "N-AJT", 0.35],
  ["N-NUN", "N-GOL", 0.18],
  ["N-AJT", "N-GUN", 0.38],
  ["N-AJT", "N-PNB", 0.42],
  ["N-GUN", "N-BNZ", 0.15],
  ["N-BNZ", "N-PAT", 0.1],
  ["N-BNZ", "N-KRS", 0.34],
  ["N-BNZ", "N-PNB", 0.16],
  ["N-PAT", "N-AUT", 0.14],
  ["N-AUT", "N-KAN", 0.12],
  ["N-KRS", "N-PNB", 0.3],
  ["N-KRS", "N-TAD", 0.4],
  ["N-PNB", "N-BHV", 0.32],
  ["N-PNB", "N-TAD", 0.22],
  ["N-BHV", "N-GOL", 0.24],
  ["N-GOL", "N-IBR", 0.12],
  ["N-TAD", "N-MNG", 0.14],
  ["N-MNG", "N-GOL", 0.28],
];

const ADJACENCY: Record<string, RoadEdge[]> = {};
for (const node of ROAD_NODES) {
  ADJACENCY[node.id] = [];
}
for (const [a, b, risk] of UNDIRECTED_EDGES) {
  ADJACENCY[a].push({ to: b, baseRisk: risk });
  ADJACENCY[b].push({ to: a, baseRisk: risk });
}

function nearestNode(lat: number, lng: number): RoadNode {
  let best = ROAD_NODES[0];
  let bestDist = Infinity;
  for (const node of ROAD_NODES) {
    const d = haversineDistanceKm(lat, lng, node.lat, node.lng);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}

function severityMultiplier(severity: Incident["severity"]): number {
  switch (severity) {
    case "Critical":
      return 2.4;
    case "High":
      return 1.7;
    case "Medium":
      return 1.25;
    case "Low":
      return 1.0;
  }
}

function computeNodeHazard(
  node: RoadNode,
  activeIncidents: Incident[],
  vehicle?: Vehicle | null
): number {
  let hazard = 0;
  for (const inc of activeIncidents) {
    if (inc.status === "Resolved") continue;
    const dist = haversineDistanceKm(node.lat, node.lng, inc.latitude, inc.longitude);
    if (dist < 3.2) {
      const proximityFactor = (3.2 - dist) / 3.2;
      hazard += proximityFactor * 0.45 * severityMultiplier(inc.severity);
    }
  }
  if (node.floodProne) {
    hazard += 0.25;
  }
  if (vehicle?.vehicle_type === "Amphibious Rescue Vehicle") {
    hazard *= 0.45;
  }
  return Number(Math.min(1, hazard).toFixed(2));
}

export interface PlannedRouteResult {
  waypoints: RouteWaypoint[];
  distanceKm: number;
  etaMinutes: number;
  routeRiskScore: number;
  avoidedFloodNodes: string[];
}

/**
 * Deterministic A* shortest-safe-path over the simulated Vijayawada corridor graph.
 */
export function planRiskAwareRoute(params: {
  originLat: number;
  originLng: number;
  originName: string;
  destLat: number;
  destLng: number;
  destName: string;
  activeIncidents: Incident[];
  vehicle?: Vehicle | null;
}): PlannedRouteResult {
  const startNode = nearestNode(params.originLat, params.originLng);
  const endNode = nearestNode(params.destLat, params.destLng);

  const nodeMap = new Map<string, RoadNode>(ROAD_NODES.map((n) => [n.id, n]));
  const nodeHazard = new Map<string, number>();
  for (const node of ROAD_NODES) {
    nodeHazard.set(node.id, computeNodeHazard(node, params.activeIncidents, params.vehicle));
  }

  // A* search minimizing weighted cost = distance * (1 + riskPenalty)
  const openSet = new Set<string>([startNode.id]);
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  for (const n of ROAD_NODES) {
    gScore.set(n.id, Infinity);
    fScore.set(n.id, Infinity);
  }
  gScore.set(startNode.id, 0);
  fScore.set(
    startNode.id,
    haversineDistanceKm(startNode.lat, startNode.lng, endNode.lat, endNode.lng)
  );

  while (openSet.size > 0) {
    let current = "";
    let lowestF = Infinity;
    for (const id of openSet) {
      const f = fScore.get(id) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        current = id;
      }
    }

    if (!current || current === endNode.id) {
      break;
    }

    openSet.delete(current);
    const currentNode = nodeMap.get(current)!;

    for (const edge of ADJACENCY[current] || []) {
      const neighbor = nodeMap.get(edge.to)!;
      const segDist = haversineDistanceKm(
        currentNode.lat,
        currentNode.lng,
        neighbor.lat,
        neighbor.lng
      );
      const hazard = nodeHazard.get(neighbor.id) ?? 0;
      const riskPenalty = (edge.baseRisk + hazard) * 1.35;
      const tentativeG = (gScore.get(current) ?? Infinity) + segDist * (1 + riskPenalty);

      if (tentativeG < (gScore.get(neighbor.id) ?? Infinity)) {
        cameFrom.set(neighbor.id, current);
        gScore.set(neighbor.id, tentativeG);
        const h = haversineDistanceKm(neighbor.lat, neighbor.lng, endNode.lat, endNode.lng);
        fScore.set(neighbor.id, tentativeG + h);
        openSet.add(neighbor.id);
      }
    }
  }

  const nodePath: RoadNode[] = [];
  let curr: string | undefined = endNode.id;
  while (curr) {
    const n = nodeMap.get(curr);
    if (n) nodePath.unshift(n);
    curr = cameFrom.get(curr);
    if (nodePath.length > ROAD_NODES.length) break;
  }

  if (nodePath.length === 0 || nodePath[0].id !== startNode.id) {
    nodePath.splice(0, nodePath.length, startNode, endNode);
  }

  const waypoints: RouteWaypoint[] = [
    {
      node_id: "ORIGIN",
      name: params.originName,
      lat: params.originLat,
      lng: params.originLng,
      segment_risk: 0.05,
    },
    ...nodePath.map((n) => ({
      node_id: n.id,
      name: n.name,
      lat: n.lat,
      lng: n.lng,
      segment_risk: nodeHazard.get(n.id) ?? 0.1,
    })),
    {
      node_id: "DEST",
      name: params.destName,
      lat: params.destLat,
      lng: params.destLng,
      segment_risk: 0.25,
    },
  ];

  // Deduplicate adjacent identical coordinates
  const deduped: RouteWaypoint[] = [];
  for (const wp of waypoints) {
    const prev = deduped[deduped.length - 1];
    if (
      !prev ||
      haversineDistanceKm(prev.lat, prev.lng, wp.lat, wp.lng) > 0.05
    ) {
      deduped.push(wp);
    }
  }

  let totalDistance = 0;
  let riskSum = 0;
  for (let i = 1; i < deduped.length; i++) {
    totalDistance += haversineDistanceKm(
      deduped[i - 1].lat,
      deduped[i - 1].lng,
      deduped[i].lat,
      deduped[i].lng
    );
    riskSum += deduped[i].segment_risk;
  }

  const avgRisk = deduped.length > 1 ? riskSum / (deduped.length - 1) : 0.15;
  const speedKmh =
    params.vehicle?.vehicle_type === "Medical Rapid Van"
      ? 42
      : params.vehicle?.vehicle_type === "Amphibious Rescue Vehicle"
      ? 28
      : 34;

  const adjustedSpeed = Math.max(16, speedKmh * (1 - avgRisk * 0.35));
  const etaMinutes = Math.max(8, Math.round((totalDistance / adjustedSpeed) * 60));

  const pathIds = new Set(nodePath.map((n) => n.id));
  const avoidedFloodNodes = ROAD_NODES.filter(
    (n) => n.floodProne && !pathIds.has(n.id) && (nodeHazard.get(n.id) ?? 0) > 0.4
  ).map((n) => n.name);

  return {
    waypoints: deduped,
    distanceKm: Number(totalDistance.toFixed(2)),
    etaMinutes,
    routeRiskScore: Number(Math.min(1, avgRisk).toFixed(2)),
    avoidedFloodNodes,
  };
}
