import type { AreaConstraint } from './AreaConstraint.ts';
import { collideRings } from './collideRings.ts';
import { Point } from './Point.ts';
import type { PointOptions } from './Point.ts';
import { SpatialGrid } from './SpatialGrid.ts';
import { Stick } from './Stick.ts';
import type { StickOptions } from './Stick.ts';

export type Bounds = {
    width: number;
    height: number;
};

export type WorldOptions = {
    gravity?: { x: number; y: number };
    iterations?: number;
    damping?: number;
    bounce?: number;
    groundFriction?: number;
    bounds?: Bounds;
};

export class World {
    readonly points: Point[] = [];
    sticks: Stick[] = [];
    areaConstraints: AreaConstraint[] = [];
    gravity: { x: number; y: number };
    iterations: number;
    damping: number;
    bounce: number;
    groundFriction: number;
    bounds: Bounds | undefined;

    constructor(options: WorldOptions = {}) {
        this.gravity = options.gravity ?? { x: 0, y: 900 };
        this.iterations = options.iterations ?? 8;
        this.damping = options.damping ?? 0.01;
        this.bounce = options.bounce ?? 0.3;
        this.groundFriction = options.groundFriction ?? 0.2;
        this.bounds = options.bounds;
    }

    addPoint(x: number, y: number, options: PointOptions = {}) {
        const point = new Point(x, y, options);
        this.points.push(point);

        return point;
    }

    addStick(start: Point, end: Point, options: StickOptions = {}) {
        const stick = new Stick(start, end, options);
        this.sticks.push(stick);

        return stick;
    }

    addAreaConstraint(constraint: AreaConstraint) {
        this.areaConstraints.push(constraint);

        return constraint;
    }

    removePoint(point: Point) {
        const index = this.points.indexOf(point);
        if (index === -1) return;

        this.points.splice(index, 1);
        this.sticks = this.sticks.filter(stick => stick.start !== point && stick.end !== point);
        this.areaConstraints = this.areaConstraints.filter(constraint => !constraint.points.includes(point));
    }

    clear() {
        this.points.length = 0;
        this.sticks.length = 0;
        this.areaConstraints.length = 0;
    }

    // Verlet is only stable with a steady time step, so call this with a fixed value such as 1 / 60.
    // Returns the sticks that tore during this step, for effects like sparks.
    step(deltaSeconds: number) {
        for (const point of this.points) {
            point.accelerate(this.gravity.x, this.gravity.y);
            point.integrate(deltaSeconds, this.damping);
        }

        for (let iteration = 0; iteration < this.iterations; iteration++) {
            for (const stick of this.sticks) {
                stick.satisfy();
            }

            for (const constraint of this.areaConstraints) {
                constraint.satisfy();
            }

            this.collideCircles();
            collideRings(this.areaConstraints.map(constraint => constraint.points));
            this.keepInBounds();
        }

        const tornSticks = this.sticks.filter(stick => stick.broken);
        this.sticks = this.sticks.filter(stick => !stick.broken);

        return tornSticks;
    }

    // Removes every point of a shape, and the sticks attached to them.
    removeShape(shape: { points: Point[] }) {
        const removed = new Set(shape.points);

        for (let index = this.points.length - 1; index >= 0; index--) {
            if (removed.has(this.points[index])) this.points.splice(index, 1);
        }

        this.sticks = this.sticks.filter(stick => !removed.has(stick.start) && !removed.has(stick.end));
        this.areaConstraints = this.areaConstraints.filter(constraint => !constraint.points.some(point => removed.has(point)));
    }

    nearest(x: number, y: number, maxDistance = Infinity) {
        let nearestPoint: Point | undefined;
        let nearestDistance = maxDistance;

        for (const point of this.points) {
            const distance = Math.hypot(point.x - x, point.y - y);
            if (distance >= nearestDistance) continue;

            nearestPoint = point;
            nearestDistance = distance;
        }

        return nearestPoint;
    }

    private collideCircles() {
        const circles = this.points.filter(point => point.radius > 0);
        if (circles.length < 2) return;

        const largestRadius = Math.max(...circles.map(circle => circle.radius));
        const grid = new SpatialGrid(largestRadius * 2);

        for (const circle of circles) {
            grid.insert(circle);
        }

        grid.forEachPair(separateCircles);
    }

    private keepInBounds() {
        if (!this.bounds) return;

        for (const point of this.points) {
            this.keepPointInBounds(point, this.bounds);
        }
    }

    // Moving the old position past the wall flips the velocity, which is how a Verlet point bounces.
    private keepPointInBounds(point: Point, bounds: Bounds) {
        const left = point.radius;
        const right = bounds.width - point.radius;
        const top = point.radius;
        const bottom = bounds.height - point.radius;

        if (point.x < left) {
            const velocityX = point.velocityX;
            point.x = left;
            point.previousX = left + velocityX * this.bounce;
        }

        if (point.x > right) {
            const velocityX = point.velocityX;
            point.x = right;
            point.previousX = right + velocityX * this.bounce;
        }

        if (point.y < top) {
            const velocityY = point.velocityY;
            point.y = top;
            point.previousY = top + velocityY * this.bounce;
        }

        if (point.y > bottom) {
            const velocityX = point.velocityX;
            const velocityY = point.velocityY;
            point.y = bottom;
            point.previousY = bottom + velocityY * this.bounce;
            point.previousX = point.x - velocityX * (1 - this.groundFriction);
        }
    }
}

function separateCircles(first: Point, second: Point) {
    const totalInverseMass = first.inverseMass + second.inverseMass;
    if (totalInverseMass === 0) return;

    const offsetX = second.x - first.x;
    const offsetY = second.y - first.y;
    const distance = Math.hypot(offsetX, offsetY) || 0.0001;
    const minimumDistance = first.radius + second.radius;
    if (distance >= minimumDistance) return;

    const overlap = (minimumDistance - distance) / distance;
    const firstShare = first.inverseMass / totalInverseMass;
    const secondShare = second.inverseMass / totalInverseMass;

    first.x -= offsetX * overlap * firstShare;
    first.y -= offsetY * overlap * firstShare;
    second.x += offsetX * overlap * secondShare;
    second.y += offsetY * overlap * secondShare;
}
