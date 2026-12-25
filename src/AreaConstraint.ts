import type { Point } from './Point.ts';

// Keeps a closed ring of points near its rest area, like gas pressure inside a balloon.
// A ring pushed inside out has a negative area, so this pushes it back out instead of letting it fold flat.
export class AreaConstraint {
    readonly points: Point[];
    restArea: number;
    stiffness: number;

    constructor(points: Point[], stiffness = 1) {
        this.points = points;
        this.restArea = signedArea(points);
        this.stiffness = stiffness;
    }

    // Position-based: moves each point along the area's gradient there, heavier points less.
    satisfy() {
        const points = this.points;
        const count = points.length;
        const areaError = this.restArea - signedArea(points);

        let weightedGradientSum = 0;
        for (let index = 0; index < count; index++) {
            const [gradientX, gradientY] = areaGradient(points, index);
            weightedGradientSum += points[index].inverseMass * (gradientX * gradientX + gradientY * gradientY);
        }

        if (weightedGradientSum < 1e-9) return;

        const scale = (areaError / weightedGradientSum) * this.stiffness;

        for (let index = 0; index < count; index++) {
            const point = points[index];
            const [gradientX, gradientY] = areaGradient(points, index);
            point.x += gradientX * scale * point.inverseMass;
            point.y += gradientY * scale * point.inverseMass;
        }
    }
}

function signedArea(points: Point[]) {
    let doubleArea = 0;

    for (let index = 0; index < points.length; index++) {
        const point = points[index];
        const next = points[(index + 1) % points.length];
        doubleArea += point.x * next.y - next.x * point.y;
    }

    return doubleArea / 2;
}

// How the ring's area changes when this point moves: half the perpendicular of the line between its neighbours.
function areaGradient(points: Point[], index: number): [number, number] {
    const count = points.length;
    const previous = points[(index - 1 + count) % count];
    const next = points[(index + 1) % count];

    return [(next.y - previous.y) / 2, (previous.x - next.x) / 2];
}
