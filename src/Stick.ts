import type { Point } from './Point.ts';

export type StickOptions = {
    length?: number;
    stiffness?: number;
    tearRatio?: number;
};

export class Stick {
    readonly start: Point;
    readonly end: Point;
    length: number;
    stiffness: number;
    tearRatio: number;
    broken = false;

    constructor(start: Point, end: Point, options: StickOptions = {}) {
        this.start = start;
        this.end = end;
        this.length = options.length ?? Math.hypot(end.x - start.x, end.y - start.y);
        this.stiffness = options.stiffness ?? 1;
        this.tearRatio = options.tearRatio ?? Infinity;
    }

    // How far the stick is pulled past its rest length: 1 at rest, 2 at twice as long.
    get strain() {
        const currentLength = Math.hypot(this.end.x - this.start.x, this.end.y - this.start.y);

        return currentLength / this.length;
    }

    satisfy() {
        if (this.broken) return;

        const totalInverseMass = this.start.inverseMass + this.end.inverseMass;
        if (totalInverseMass === 0) return;

        const offsetX = this.end.x - this.start.x;
        const offsetY = this.end.y - this.start.y;
        const currentLength = Math.hypot(offsetX, offsetY) || 0.0001;

        const tearLength = this.length * this.tearRatio;
        if (currentLength > tearLength) {
            this.broken = true;
            return;
        }

        const stretch = (currentLength - this.length) / currentLength;
        const correctionX = offsetX * stretch * this.stiffness;
        const correctionY = offsetY * stretch * this.stiffness;

        // Heavier points move less. A pinned point has no inverse mass, so it does not move at all.
        const startShare = this.start.inverseMass / totalInverseMass;
        const endShare = this.end.inverseMass / totalInverseMass;

        this.start.x += correctionX * startShare;
        this.start.y += correctionY * startShare;
        this.end.x -= correctionX * endShare;
        this.end.y -= correctionY * endShare;
    }
}
