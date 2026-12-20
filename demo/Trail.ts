import type { Point } from '../src/index.ts';

export class Trail {
    readonly point: Point;
    readonly positions: { x: number; y: number }[] = [];
    private readonly maxLength: number;

    constructor(point: Point, maxLength: number) {
        this.point = point;
        this.maxLength = maxLength;
    }

    record() {
        this.positions.push({ x: this.point.x, y: this.point.y });

        if (this.positions.length > this.maxLength) {
            this.positions.shift();
        }
    }
}
