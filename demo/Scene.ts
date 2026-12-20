import type { World } from '../src/index.ts';
import type { Drawable } from './Drawable.ts';

export type Scene = {
    name: string;
    build(world: World, width: number, height: number): Drawable[];
    update?(world: World, elapsedSeconds: number): void;
};
