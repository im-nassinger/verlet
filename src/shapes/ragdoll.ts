import type { World } from '../World.ts';
import type { Shape } from './Shape.ts';

export type RagdollOptions = {
    x: number;
    y: number;
    scale?: number;
};

// A stick figure: head, neck, hips, elbows, hands, knees and feet.
// The head is the only circle; the rest is joints and bones.
export function ragdoll(world: World, options: RagdollOptions): Shape {
    const scale = options.scale ?? 1;
    const { x, y } = options;

    const head = world.addPoint(x, y, { radius: 12 * scale });
    const neck = world.addPoint(x, y + 22 * scale);
    const hips = world.addPoint(x, y + 70 * scale);
    const leftElbow = world.addPoint(x - 22 * scale, y + 42 * scale);
    const leftHand = world.addPoint(x - 34 * scale, y + 66 * scale);
    const rightElbow = world.addPoint(x + 22 * scale, y + 42 * scale);
    const rightHand = world.addPoint(x + 34 * scale, y + 66 * scale);
    const leftKnee = world.addPoint(x - 12 * scale, y + 100 * scale);
    const leftFoot = world.addPoint(x - 16 * scale, y + 130 * scale);
    const rightKnee = world.addPoint(x + 12 * scale, y + 100 * scale);
    const rightFoot = world.addPoint(x + 16 * scale, y + 130 * scale);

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

    // Soft braces stop the joints from bending all the way back on themselves.
    const braceOptions = { stiffness: 0.02 };
    sticks.push(
        world.addStick(head, hips, braceOptions),
        world.addStick(leftKnee, rightKnee, braceOptions),
        world.addStick(hips, leftFoot, braceOptions),
        world.addStick(hips, rightFoot, braceOptions),
    );

    return { points, sticks };
}
