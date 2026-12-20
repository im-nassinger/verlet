import type { World } from '../World.ts';
import type { Shape } from './Shape.ts';

export type RopeOptions = {
    x: number;
    y: number;
    segments: number;
    segmentLength: number;
    angle?: number;
    endRadius?: number;
    pinStart?: boolean;
};

export function rope(world: World, options: RopeOptions): Shape {
    const angle = options.angle ?? Math.PI / 2;
    const stepX = Math.cos(angle) * options.segmentLength;
    const stepY = Math.sin(angle) * options.segmentLength;
    const pinStart = options.pinStart ?? true;
    const shape: Shape = { points: [], sticks: [] };

    for (let index = 0; index <= options.segments; index++) {
        const isFirst = index === 0;
        const isLast = index === options.segments;

        let radius = 0;
        if (isLast) {
            radius = options.endRadius ?? 0;
        }

        const pointX = options.x + stepX * index;
        const pointY = options.y + stepY * index;
        const point = world.addPoint(pointX, pointY, { pinned: isFirst && pinStart, radius });
        shape.points.push(point);

        if (isFirst) continue;

        const previousPoint = shape.points[index - 1];
        const stick = world.addStick(previousPoint, point);
        shape.sticks.push(stick);
    }

    return shape;
}
