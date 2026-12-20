# @nassinger/verlet

A small 2D physics engine based on Verlet integration, written in plain TypeScript with no dependencies.

You build everything from three parts: **points**, **sticks** and **circles**. Combine them to get cloth, ropes, bridges, ragdolls and soft bodies.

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

```ts
import { cloth, rope, box, ragdoll } from '@nassinger/verlet';

cloth(world, { x: 20, y: 20, cols: 22, rows: 14, spacing: 20, pinEvery: 3, tearAt: 3.4 });
rope(world, { x: 300, y: 10, segments: 12, length: 20 });
box(world, { x: 500, y: 100, size: 60 });
ragdoll(world, { x: 200, y: 100, scale: 1 });
```

## API

| Call | What it does |
| --- | --- |
| `new World(options)` | Creates a world with gravity, iteration count, bounds and friction. |
| `world.addPoint(x, y, { pinned?, radius?, mass? })` | Adds a point. A point with a radius also collides as a circle. |
| `world.addStick(a, b, { length?, stiffness?, tearAt? })` | Keeps two points at a fixed distance. `tearAt` breaks it when stretched past that ratio. |
| `world.step(dt)` | Advances the simulation by `dt` seconds. |
| `world.nearest(x, y, maxDist)` | Finds the closest point, for dragging with the mouse or a finger. |
| `world.points`, `world.sticks` | Plain arrays you can read to draw the scene. |

## How it works

1. **Integrate.** Each point stores its current and previous position. Velocity is never stored: it is the difference between the two. New position = position + (position - previous) + acceleration * dt².
2. **Satisfy constraints.** Every stick pushes or pulls its two points back to its rest length. Doing this several times per step makes chains stiff.
3. **Collide.** Circles go into a spatial grid, so each circle is only tested against circles in nearby cells, not against every other circle.
4. **Keep in bounds.** Points that leave the box are moved back inside.

The whole idea fits in a few dozen lines, which makes it a good engine to read and learn from.

## Demos

The `demo/` folder has the pages used on the portfolio lab: cloth (tearable, with wind), rope bridge, ragdoll, soft bodies and a double pendulum.

## License

MIT
