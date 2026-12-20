import type { Point, Stick, World } from '../src/index.ts';
import type { Drawable } from './Drawable.ts';
import { INK } from './colors.ts';

const FULL_TURN = Math.PI * 2;

export class CanvasRenderer {
    private readonly context: CanvasRenderingContext2D;

    constructor(context: CanvasRenderingContext2D) {
        this.context = context;
    }

    draw(world: World, drawables: Drawable[], grabbedPoint: Point | undefined) {
        const canvas = this.context.canvas;
        this.context.clearRect(0, 0, canvas.width, canvas.height);

        for (const drawable of drawables) {
            this.drawTrail(drawable);
        }

        for (const drawable of drawables) {
            this.drawBlob(drawable);
            this.drawSticks(drawable.shape.sticks, drawable.color, drawable.lineWidth ?? 2);
        }

        for (const drawable of drawables) {
            if (drawable.blob) continue;

            this.drawCircles(drawable.shape.points, drawable.color);
        }

        this.drawPins(world.points);

        if (grabbedPoint) {
            this.drawDot(grabbedPoint, 6, INK);
        }
    }

    private drawTrail(drawable: Drawable) {
        if (!drawable.trail) return;

        const positions = drawable.trail.positions;
        this.context.lineWidth = 2;
        this.context.strokeStyle = drawable.color;

        // Each segment is drawn on its own so it can fade: oldest is transparent, newest is solid.
        for (let index = 1; index < positions.length; index++) {
            const previousPosition = positions[index - 1];
            const position = positions[index];

            this.context.globalAlpha = (index / positions.length) * 0.6;
            this.context.beginPath();
            this.context.moveTo(previousPosition.x, previousPosition.y);
            this.context.lineTo(position.x, position.y);
            this.context.stroke();
        }

        this.context.globalAlpha = 1;
    }

    // The outline is stroked as thick as the rim circles, so the blob covers exactly what collides.
    private drawBlob(drawable: Drawable) {
        if (!drawable.blob) return;

        const [firstPoint, ...otherPoints] = drawable.blob.outline;
        this.context.beginPath();
        this.context.moveTo(firstPoint.x, firstPoint.y);

        for (const point of otherPoints) {
            this.context.lineTo(point.x, point.y);
        }

        this.context.closePath();
        this.context.fillStyle = drawable.color;
        this.context.fill();
        this.context.lineJoin = 'round';
        this.context.lineWidth = drawable.blob.thickness;
        this.context.strokeStyle = drawable.color;
        this.context.stroke();
    }

    private drawSticks(sticks: Stick[], color: string, lineWidth: number) {
        this.context.beginPath();

        for (const stick of sticks) {
            if (stick.broken) continue;

            // Soft sticks are hidden helpers (soft body spokes, ragdoll braces), not visible parts.
            if (stick.stiffness < 0.5) continue;

            this.context.moveTo(stick.start.x, stick.start.y);
            this.context.lineTo(stick.end.x, stick.end.y);
        }

        this.context.lineCap = 'round';
        this.context.lineWidth = lineWidth;
        this.context.strokeStyle = color;
        this.context.stroke();
    }

    private drawCircles(points: Point[], color: string) {
        for (const point of points) {
            if (point.radius === 0) continue;

            this.drawDot(point, point.radius, color);
        }
    }

    private drawPins(points: Point[]) {
        for (const point of points) {
            if (!point.pinned) continue;

            this.drawDot(point, 3.5, INK);
        }
    }

    private drawDot(point: Point, radius: number, color: string) {
        this.context.beginPath();
        this.context.arc(point.x, point.y, radius, 0, FULL_TURN);
        this.context.fillStyle = color;
        this.context.fill();
    }
}
