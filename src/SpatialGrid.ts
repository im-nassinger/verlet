import type { Point } from './Point.ts';

// Only half of the neighbors (right, and the row below) are visited, so each pair is seen once.
const FORWARD_NEIGHBOR_OFFSETS = [[1, 0], [-1, 1], [0, 1], [1, 1]];

// Splits space into square cells so a circle is only tested against circles
// in its own cell and the eight around it, instead of against every circle.
export class SpatialGrid {
    private readonly cellSize: number;
    private readonly cells = new Map<number, Point[]>();

    constructor(cellSize: number) {
        this.cellSize = cellSize;
    }

    clear() {
        this.cells.clear();
    }

    insert(point: Point) {
        const column = this.cellIndex(point.x);
        const row = this.cellIndex(point.y);
        const key = this.keyOf(column, row);
        const cell = this.cells.get(key);

        if (cell) {
            cell.push(point);
            return;
        }

        this.cells.set(key, [point]);
    }

    forEachPair(visit: (first: Point, second: Point) => void) {
        for (const [key, cell] of this.cells) {
            const { column, row } = this.cellOf(key);

            for (let index = 0; index < cell.length; index++) {
                const point = cell[index];

                for (let other = index + 1; other < cell.length; other++) {
                    visit(point, cell[other]);
                }

                this.visitForwardNeighbors(point, column, row, visit);
            }
        }
    }

    private visitForwardNeighbors(point: Point, column: number, row: number, visit: (first: Point, second: Point) => void) {
        for (const [columnOffset, rowOffset] of FORWARD_NEIGHBOR_OFFSETS) {
            const neighborKey = this.keyOf(column + columnOffset, row + rowOffset);
            const neighborCell = this.cells.get(neighborKey);
            if (!neighborCell) continue;

            for (const other of neighborCell) {
                visit(point, other);
            }
        }
    }

    private cellIndex(coordinate: number) {
        return Math.floor(coordinate / this.cellSize);
    }

    // Packs a column and a row into one number. Works for up to 32768 cells in each direction.
    private keyOf(column: number, row: number) {
        const shiftedColumn = column + 32768;
        const shiftedRow = row + 32768;

        return shiftedColumn * 65536 + shiftedRow;
    }

    private cellOf(key: number) {
        const column = Math.floor(key / 65536) - 32768;
        const row = (key % 65536) - 32768;

        return { column, row };
    }
}
