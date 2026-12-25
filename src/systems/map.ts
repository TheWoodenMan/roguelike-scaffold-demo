import { MAP_WIDTH, MAP_HEIGHT, TILE_SIZE } from '../constants';
import { Map as RotMap } from 'rot-js';

export type Tile = 'WALL' | 'FLOOR';

export class GameMap {
    readonly width = MAP_WIDTH;
    readonly height = MAP_HEIGHT;
    private tiles: Tile[] = [];

    constructor() {
        const rotMap = new RotMap.Digger(this.width, this.height);
        rotMap.create((x, y, contents)=> {
            this.tiles[y * this.width + x] = contents === 1 ? 'WALL' : 'FLOOR' // tiles
        });
    }

    tileAt (x: number, y: number): Tile { // tiles
        // return the value in the 1D array at x, y tiles
            return this.tiles[y * this.width + x]; // tiles
        }

    isWall (x:number, y:number): boolean { // tiles
        // checks the tiles 1D array for the 'WLL' string at the co-ords given in tiles
        if (x <0 || x >= this.width || y<0 || y >= this.height -1) return true // tiles
        else return this.tileAt(x, y) === 'WALL';
    }
} 