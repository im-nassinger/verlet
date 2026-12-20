import type { Point } from '../Point.ts';
import type { Stick } from '../Stick.ts';

export type Shape = {
    points: Point[];
    sticks: Stick[];
};
