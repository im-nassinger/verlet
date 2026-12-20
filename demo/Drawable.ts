import type { Point, Shape } from '../src/index.ts';
import type { Trail } from './Trail.ts';

export type Blob = {
    outline: Point[];
    thickness: number;
};

export type Drawable = {
    shape: Shape;
    color: string;
    lineWidth?: number;
    blob?: Blob;
    trail?: Trail;
};
