export type PointOptions = {
    pinned?: boolean;
    radius?: number;
    mass?: number;
};

export class Point {
    x: number;
    y: number;
    previousX: number;
    previousY: number;
    radius: number;
    mass: number;
    pinned: boolean;

    private accelerationX = 0;
    private accelerationY = 0;

    constructor(x: number, y: number, options: PointOptions = {}) {
        this.x = x;
        this.y = y;
        this.previousX = x;
        this.previousY = y;
        this.radius = options.radius ?? 0;
        this.mass = options.mass ?? 1;
        this.pinned = options.pinned ?? false;
    }

    get inverseMass() {
        if (this.pinned) return 0;

        return 1 / this.mass;
    }

    get velocityX() {
        return this.x - this.previousX;
    }

    get velocityY() {
        return this.y - this.previousY;
    }

    applyForce(forceX: number, forceY: number) {
        this.accelerationX += forceX / this.mass;
        this.accelerationY += forceY / this.mass;
    }

    accelerate(accelerationX: number, accelerationY: number) {
        this.accelerationX += accelerationX;
        this.accelerationY += accelerationY;
    }

    integrate(deltaSeconds: number, damping: number) {
        if (this.pinned) {
            this.clearAcceleration();
            return;
        }

        const keptVelocity = 1 - damping;
        const deltaSquared = deltaSeconds * deltaSeconds;
        const nextX = this.x + this.velocityX * keptVelocity + this.accelerationX * deltaSquared;
        const nextY = this.y + this.velocityY * keptVelocity + this.accelerationY * deltaSquared;

        this.previousX = this.x;
        this.previousY = this.y;
        this.x = nextX;
        this.y = nextY;

        this.clearAcceleration();
    }

    // The old position is kept on purpose: after a drag, the point is thrown
    // with the speed of the last movement.
    dragTo(x: number, y: number) {
        this.previousX = this.x;
        this.previousY = this.y;
        this.x = x;
        this.y = y;
    }

    teleport(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.previousX = x;
        this.previousY = y;
    }

    private clearAcceleration() {
        this.accelerationX = 0;
        this.accelerationY = 0;
    }
}
