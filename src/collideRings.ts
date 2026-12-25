import type { Point } from './Point.ts';

type Box = { left: number; top: number; right: number; bottom: number };

// Closed rings, such as soft body rims, are hollow: circle collisions alone let a point slip through the rim and stay inside.
// This pushes every point of one ring that is inside another ring back out through that ring's nearest edge.
export function collideRings(rings: Point[][]) {
    if (rings.length < 2) return;

    const boxes = rings.map(boundingBox);

    for (let first = 0; first < rings.length; first++) {
        for (let second = first + 1; second < rings.length; second++) {
            if (!boxesOverlap(boxes[first], boxes[second])) continue;

            pushPointsOut(rings[first], rings[second], boxes[second]);
            pushPointsOut(rings[second], rings[first], boxes[first]);
        }
    }
}

function pushPointsOut(points: Point[], ring: Point[], ringBox: Box) {
    for (const point of points) {
        if (!insideBox(point, ringBox)) continue;
        if (!insideRing(point, ring)) continue;

        pushOutThroughNearestEdge(point, ring);
    }
}

// Position-based: the point and the edge's two ends move apart, heavier ones less, the nearer end of the edge more.
function pushOutThroughNearestEdge(point: Point, ring: Point[]) {
    let bestStart = ring[0];
    let bestEnd = ring[1];
    let bestAlong = 0;
    let bestDistanceSquared = Infinity;

    for (let index = 0; index < ring.length; index++) {
        const start = ring[index];
        const end = ring[(index + 1) % ring.length];
        const along = closestAlong(point, start, end);
        const closestX = start.x + (end.x - start.x) * along;
        const closestY = start.y + (end.y - start.y) * along;
        const distanceSquared = (closestX - point.x) ** 2 + (closestY - point.y) ** 2;
        if (distanceSquared >= bestDistanceSquared) continue;

        bestStart = start;
        bestEnd = end;
        bestAlong = along;
        bestDistanceSquared = distanceSquared;
    }

    const startWeight = 1 - bestAlong;
    const endWeight = bestAlong;
    const edgeInverseMass = startWeight ** 2 * bestStart.inverseMass + endWeight ** 2 * bestEnd.inverseMass;
    const totalInverseMass = point.inverseMass + edgeInverseMass;
    if (totalInverseMass === 0) return;

    const offsetX = bestStart.x + (bestEnd.x - bestStart.x) * bestAlong - point.x;
    const offsetY = bestStart.y + (bestEnd.y - bestStart.y) * bestAlong - point.y;
    const share = 1 / totalInverseMass;

    point.x += offsetX * point.inverseMass * share;
    point.y += offsetY * point.inverseMass * share;
    bestStart.x -= offsetX * startWeight * bestStart.inverseMass * share;
    bestStart.y -= offsetY * startWeight * bestStart.inverseMass * share;
    bestEnd.x -= offsetX * endWeight * bestEnd.inverseMass * share;
    bestEnd.y -= offsetY * endWeight * bestEnd.inverseMass * share;
}

// Where along the edge, from 0 at its start to 1 at its end, it comes nearest to the point.
function closestAlong(point: Point, start: Point, end: Point) {
    const edgeX = end.x - start.x;
    const edgeY = end.y - start.y;
    const lengthSquared = edgeX * edgeX + edgeY * edgeY;
    if (lengthSquared === 0) return 0;

    const along = ((point.x - start.x) * edgeX + (point.y - start.y) * edgeY) / lengthSquared;

    return Math.min(1, Math.max(0, along));
}

// Even-odd rule: a ray to the right crosses the outline an odd number of times when the point is inside.
function insideRing(point: Point, ring: Point[]) {
    let inside = false;

    for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
        const start = ring[index];
        const end = ring[previous];
        const straddles = start.y > point.y !== end.y > point.y;
        if (!straddles) continue;

        const crossingX = start.x + ((point.y - start.y) / (end.y - start.y)) * (end.x - start.x);
        if (point.x < crossingX) inside = !inside;
    }

    return inside;
}

function boundingBox(ring: Point[]): Box {
    const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };

    for (const point of ring) {
        box.left = Math.min(box.left, point.x);
        box.top = Math.min(box.top, point.y);
        box.right = Math.max(box.right, point.x);
        box.bottom = Math.max(box.bottom, point.y);
    }

    return box;
}

function boxesOverlap(first: Box, second: Box) {
    return first.left <= second.right && second.left <= first.right && first.top <= second.bottom && second.top <= first.bottom;
}

function insideBox(point: Point, box: Box) {
    return point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
}
