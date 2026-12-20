import type { Scene } from '../Scene.ts';
import { Trail } from '../Trail.ts';
import { PINK, VIOLET } from '../colors.ts';

export const pendulumScene: Scene = {
    name: 'Pendulum',

    build(world, width, height) {
        const armLength = Math.min(width, height) * 0.22;
        const pivotX = width / 2;
        const pivotY = height * 0.38;

        // Almost no air drag, so the motion stays chaotic for a long time.
        world.damping = 0.0005;

        const pivot = world.addPoint(pivotX, pivotY, { pinned: true });
        const elbow = world.addPoint(pivotX + armLength, pivotY, { radius: 10, mass: 2 });
        const tip = world.addPoint(pivotX + armLength * 2, pivotY - armLength * 0.3, { radius: 14, mass: 1 });

        const upperArm = world.addStick(pivot, elbow);
        const lowerArm = world.addStick(elbow, tip);

        return [
            { shape: { points: [pivot, elbow], sticks: [upperArm] }, color: VIOLET, lineWidth: 3 },
            { shape: { points: [tip], sticks: [lowerArm] }, color: PINK, lineWidth: 3, trail: new Trail(tip, 240) },
        ];
    },
};
