import type { World } from '../World.ts';
import type { Shape } from './Shape.ts';

export type RagdollOptions = {
    x: number;
    y: number;
    scale?: number;
};

// A stick figure: head, neck, hips, elbows, hands, knees and feet.
// Every joint is a small circle, so ragdolls bump into each other.
export function ragdoll(world: World, options: RagdollOptions): Shape {
    const scale = options.scale ?? 1;
    const { x, y } = options;
    const jointRadius = 3 * scale;

    const head = world.addPoint(x, y, { radius: 12 * scale });
    const neck = world.addPoint(x, y + 22 * scale, { radius: jointRadius });
    const hips = world.addPoint(x, y + 70 * scale, { radius: jointRadius });
    const leftElbow = world.addPoint(x - 22 * scale, y + 42 * scale, { radius: jointRadius });
    const leftHand = world.addPoint(x - 34 * scale, y + 66 * scale, { radius: jointRadius });
    const rightElbow = world.addPoint(x + 22 * scale, y + 42 * scale, { radius: jointRadius });
    const rightHand = world.addPoint(x + 34 * scale, y + 66 * scale, { radius: jointRadius });
    const leftKnee = world.addPoint(x - 12 * scale, y + 100 * scale, { radius: jointRadius });
    const leftFoot = world.addPoint(x - 16 * scale, y + 130 * scale, { radius: jointRadius });
    const rightKnee = world.addPoint(x + 12 * scale, y + 100 * scale, { radius: jointRadius });
    const rightFoot = world.addPoint(x + 16 * scale, y + 130 * scale, { radius: jointRadius });

    const points = [head, neck, hips, leftElbow, leftHand, rightElbow, rightHand, leftKnee, leftFoot, rightKnee, rightFoot];

    const sticks = [
        world.addStick(head, neck),
        world.addStick(neck, hips),
        world.addStick(neck, leftElbow),
        world.addStick(leftElbow, leftHand),
        world.addStick(neck, rightElbow),
        world.addStick(rightElbow, rightHand),
        world.addStick(hips, leftKnee),
        world.addStick(leftKnee, leftFoot),
        world.addStick(hips, rightKnee),
        world.addStick(rightKnee, rightFoot),
    ];

    // The spine brace is stiff so the torso stays straight. The soft ones only
    // stop knees and hips from folding all the way back on themselves.
    const braceOptions = { stiffness: 0.1 };
    sticks.push(
        world.addStick(head, hips, { stiffness: 0.4 }),
        world.addStick(leftElbow, rightElbow, braceOptions),
        world.addStick(leftKnee, rightKnee, braceOptions),
        world.addStick(hips, leftFoot, braceOptions),
        world.addStick(hips, rightFoot, braceOptions),
    );

    return { points, sticks };
}
