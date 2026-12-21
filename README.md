# @nassinger/verlet

A small 2D physics engine based on Verlet integration, written in plain TypeScript with no dependencies.

You build everything from three parts: **points**, **sticks** and **circles**. Combine them to get cloth, ropes, ragdolls, soft bodies and pendulums.

[Live demo](https://nassinger.com/#lab) | [npm](https://www.npmjs.com/package/@nassinger/verlet)

> Status: in development. The API below is the plan and may change before 1.0.

## Install

```sh
npm install @nassinger/verlet
```

## Quick start

```ts
import { World } from '@nassinger/verlet';

const world = new World({
  gravity: { x: 0, y: 900 },   // pixels per second squared
  iterations: 8,               // constraint passes per step
  bounds: { width: 800, height: 600 },
});

// A rope: points joined by sticks, with the first point pinned in place
const a = world.addPoint(400, 50, { pinned: true });
const b = world.addPoint(400, 90);
const c = world.addPoint(400, 130, { radius: 12 });
world.addStick(a, b);
world.addStick(b, c);

function frame() {
  world.step(1 / 60);
  draw(world);              // you render it however you like
  requestAnimationFrame(frame);
}
frame();
```

## Built-in shapes

Each helper adds its points and sticks to the world and returns them as `{ points, sticks }`, so you can draw or change them later.

```ts
import { cloth, rope, bridge, box, softBody, ragdoll } from '@nassinger/verlet';

cloth(world, { x: 20, y: 20, columns: 22, rows: 14, spacing: 20, pinEvery: 3, tearRatio: 3.5 });
rope(world, { x: 300, y: 10, segments: 12, segmentLength: 20, endRadius: 14 });
box(world, { x: 500, y: 100, size: 60 });
softBody(world, { x: 200, y: 100, radius: 40, segments: 18 });
ragdoll(world, { x: 600, y: 50, scale: 1 });
bridge(world, { startX: 20, startY: 300, endX: 780, endY: 300, links: 24, sag: 0.1 }); // pinned at both ends, things land on it
```

## API

### World

| Call | What it does |
| --- | --- |
| `new World({ gravity, iterations, damping, bounce, groundFriction, bounds })` | All options are optional. Defaults: gravity `{ x: 0, y: 900 }`, 8 iterations, damping 0.01, bounce 0.3, ground friction 0.2, no bounds. |
| `world.addPoint(x, y, { pinned, radius, mass })` | Adds a point. A point with a radius also collides as a circle. |
| `world.addStick(start, end, { length, stiffness, tearRatio })` | Keeps two points at a fixed distance (by default, the distance they have now). A stick breaks when stretched past `length * tearRatio`. |
| `world.step(deltaSeconds)` | Advances the simulation. Use a fixed step such as `1 / 60`. Returns the sticks that tore during the step, for effects like sparks. |
| `world.nearest(x, y, maxDistance)` | The closest point, for grabbing with a mouse or a finger. |
| `world.removePoint(point)`, `world.removeShape(shape)`, `world.clear()` | Removes one point (and its sticks), a whole shape, or everything. |
| `stick.strain` | Current length over rest length: 1 at rest, higher when stretched. Handy for coloring cloth by tension. |
| `world.points`, `world.sticks` | Plain arrays to read when you draw. Broken sticks are removed from `world.sticks`. |

### Point

| Call | What it does |
| --- | --- |
| `point.x`, `point.y`, `point.radius`, `point.pinned` | Read or change any time. A pinned point never moves on its own. |
| `point.velocityX`, `point.velocityY` | Movement during the last step. |
| `point.applyForce(x, y)` | Pushes the point during the next step, scaled by its mass. |
| `point.accelerate(x, y)` | Same, ignoring mass (like wind or gravity). |
| `point.dragTo(x, y)` | Moves it and keeps the movement as speed, so it flies off when you let go. |
| `point.teleport(x, y)` | Moves it with no speed. |

## How it works

1. **Integrate.** Each point stores its current and previous position. Velocity is never stored: it is the difference between the two. New position = position + (position - previous) + acceleration * dt².
2. **Satisfy constraints.** Every stick pushes or pulls its two points back to its rest length. Doing this several times per step makes chains stiff.
3. **Collide.** Circles go into a spatial grid, so each circle is only tested against circles in nearby cells, not against every other circle.
4. **Keep in bounds.** Points that leave the box are moved back inside.

The whole idea fits in a few dozen lines, which makes it a good engine to read and learn from.

## Demo

The `demo/` folder has a page with five scenes: cloth (tearable, with wind), ropes, ragdolls, soft bodies and a double pendulum. Everything can be dragged.

```sh
npm install
npm run demo
```

## License

MIT
