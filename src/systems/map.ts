import { MAP_WIDTH, MAP_HEIGHT} from '../constants';
import { FOV, Map as RotMap } from 'rot-js';

export type Tile = 'WALL' | 'FLOOR';

export class GameMap {
    readonly width = MAP_WIDTH;
    readonly height = MAP_HEIGHT;
    private tiles: Tile[] = [];

    private visibleTiles: Set<number> = new Set();
    private exploredTiles: Set<number> = new Set();

    constructor() {
        const rotMap = new RotMap.Digger(this.width, this.height);
        rotMap.create((x, y, contents)=> {
            this.tiles[y * this.width + x] = contents === 1 ? 'WALL' : 'FLOOR' // tiles
        });
    }

    tileAt (x: number, y: number): Tile { // tiles
        // return the value in the 1D array at x, y tiles which is either 'WALL' or 'FLOOR'
            return this.tiles[y * this.width + x]; // tiles
        }

    isWall (x:number, y:number): boolean { // tiles
        // checks the tiles 1D array for the 'WALL' string at the co-ords given in tiles returning a boolean
        if (!this.inBounds(x, y)) {
             return true
        } else {
             return (this.tileAt(x, y) === 'WALL') // tiles     
        }
        
  
    }

    computeFOV (px: number, py: number, radius: number): void {
        // accepts the x and y co-ords of the player and tile radius
        this.visibleTiles.clear();
        const fov = new FOV.PreciseShadowcasting((x, y) => { // tiles
            return this.inBounds(x, y) && !this.isWall(x, y);
        });
        fov.compute(px, py, radius, (x, y, r, visibility) => {
            // accepts player co-ords and adds the tile to a set for visible/explored tiles.

            if (visibility > 0) {
                this.visibleTiles.add (y * this.width + x) // if a tile is visible, its position in the 1D array is added to the visibleTiles set
                this.exploredTiles.add (y * this.width + x) // it is also addded to the exploredTiles set
            }
        })
        console.log('fov source', px, py, 'visible:', this.visibleTiles.size, 'explored:', this.exploredTiles.size);
    }

    inBounds(x: number, y: number): boolean {
        // check if the x and y tile co-ords are in bounds and return true or false
       return !(x <0 || x >= this.width || y<0 || y >= this.height)
    }
    isVisible(x:number, y: number): boolean {
        // check if the x and y tile co-ords are visible and return true or false
        return this.visibleTiles.has(y * this.width + x) 
    }

    isExplored(x:number, y:number): boolean {
        // check if the x and y tile co-ords are explored and return true or false
        return this.exploredTiles.has(y * this.width + x)
    }

} 