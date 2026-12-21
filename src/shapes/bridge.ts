import type { Point } from '../Point.ts';
import type { World } from '../World.ts';
import type { Shape } from './Shape.ts';

export type BridgeOptions = {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    links: number;
    // Extra length, as a share of the gap: 0.1 makes the chain 10% longer than the gap, so it hangs.
    sag?: number;
    // Every link is a circle this big, so balls and bodies land on the chain instead of falling through.
    linkRadius?: number;
};

// A chain pinned at both ends. Things with a radius rest on it.
export function bridge(world: World, options: BridgeOptions): Shape {
    const { startX, startY, endX, endY, links } = options;
    const sag = options.sag ?? 0.08;
    const gap = Math.hypot(endX - startX, endY - startY);
    const linkLength = (gap * (1 + sag)) / links;
    const linkRadius = options.linkRadius ?? linkLength / 2;
    const points: Point[] = [];
    const shape: Shape = { points, sticks: [] };

    for (let index = 0; index <= links; index++) {
        const share = index / links;
        const isEnd = index === 0 || index === links;
        const x = startX + (endX - startX) * share;
        const y = startY + (endY - startY) * share;
        const point = world.addPoint(x, y, { pinned: isEnd, radius: linkRadius });
        points.push(point);

        if (index === 0) continue;

        const stick = world.addStick(points[index - 1], point, { length: linkLength });
        shape.sticks.push(stick);
    }

    return shape;
}
