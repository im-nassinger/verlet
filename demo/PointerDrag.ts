import type { Point, World } from '../src/index.ts';

const GRAB_DISTANCE = 44;

// Grabbing pins a point so the solver cannot pull it away from the finger.
// Releasing restores its old pin state, and the last movement becomes its speed.
export class PointerDrag {
    private readonly canvas: HTMLCanvasElement;
    private readonly world: World;
    private grabbedPoint: Point | undefined;
    private wasPinned = false;
    private targetX = 0;
    private targetY = 0;

    constructor(canvas: HTMLCanvasElement, world: World) {
        this.canvas = canvas;
        this.world = world;

        canvas.addEventListener('pointerdown', event => this.grab(event));
        canvas.addEventListener('pointermove', event => this.moveTarget(event));
        canvas.addEventListener('pointerup', () => this.release());
        canvas.addEventListener('pointercancel', () => this.release());
    }

    get point() {
        return this.grabbedPoint;
    }

    update() {
        if (!this.grabbedPoint) return;

        this.grabbedPoint.dragTo(this.targetX, this.targetY);
    }

    release() {
        if (!this.grabbedPoint) return;

        this.grabbedPoint.pinned = this.wasPinned;
        this.grabbedPoint = undefined;
    }

    private grab(event: PointerEvent) {
        this.moveTarget(event);

        const nearestPoint = this.world.nearest(this.targetX, this.targetY, GRAB_DISTANCE);
        if (!nearestPoint) return;

        this.canvas.setPointerCapture(event.pointerId);
        this.grabbedPoint = nearestPoint;
        this.wasPinned = nearestPoint.pinned;
        nearestPoint.pinned = true;
    }

    private moveTarget(event: PointerEvent) {
        const canvasBox = this.canvas.getBoundingClientRect();
        this.targetX = event.clientX - canvasBox.left;
        this.targetY = event.clientY - canvasBox.top;
    }
}
