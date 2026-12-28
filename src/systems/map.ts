import { MAP_WIDTH, MAP_HEIGHT} from '../constants';
import { FOV, RNG, Map as RotMap } from 'rot-js';
import { player } from './player';
import { monsterArray } from './monster';

export type Tile = 'WALL' | 'FLOOR';

export class GameMap {
    readonly width = MAP_WIDTH;
    readonly height = MAP_HEIGHT;
    private tiles: Tile[] = [];

    private visibleTiles: Set<number> = new Set();
    private exploredTiles: Set<number> = new Set();
    private visibleMonsters: Set<number> = new Set();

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

    isMonster (x:number, y:number): boolean { // tiles
        // checks all monsters in the monsterArray array for the co-ords given returning a boolean

        let monsterFound = false;
        if (!this.inBounds(x, y)) {
             monsterFound = false;
        } else {
        // check vs all monster tiles
            for (let m=0; m < monsterArray.length; m++) { 
                const monster = monsterArray[m]
                if ((monsterArray[m].status === 'alive') && (x === monster.tileX) && (y === monster.tileY)) monsterFound = true
            }
        }
        return monsterFound  
    }

    isPlayer (x:number, y:number): boolean { // tiles
        // checks the co-ords given vs the player co-ords given returning a boolean

        let playerFound = false;
        if (!this.inBounds(x, y)) {
             playerFound = false;
        } else {
             playerFound = ((x === player.tileX) && (y === player.tileY))
        }
        return playerFound
    }

    computeFOV (px: number, py: number, radius: number): void {
        // accepts the x and y co-ords of the player and tile radius

        this.visibleTiles.clear();
        this.visibleMonsters.clear();

        const fov = new FOV.PreciseShadowcasting((x, y) => { // tiles
            return this.inBounds(x, y) && !this.isWall(x, y);
        });

        fov.compute(px, py, radius, (x, y, r, visibility) => {
            // accepts player co-ords and adds the tile to a set for visible/explored tiles and monsters

            if (visibility > 0) {
                    this.visibleTiles.add (y * this.width + x) // if a tile is visible, its position in the 1D array is added to the visibleTiles set
                    this.exploredTiles.add (y * this.width + x) // it is also addded to the exploredTiles set
                if ((this.isMonster(x, y)) && monsterArray.length) {
                    for (let m=0; m < monsterArray.length; m++){ // iterate over the monsterArray and add visible monsters to their array
                        if ((monsterArray[m].tileX === x) && (monsterArray[m].tileY === y)) {
                            this.visibleMonsters.add(m)
                        }
                    }
                }
            }
        })
        console.log('fov source', px, py, 'visible:', this.visibleTiles.size, 'explored:', this.exploredTiles.size, 'monsters:', this.visibleMonsters.size);
    }

    inBounds(x: number, y: number): boolean {
        // check if the x and y tile co-ords are in bounds and return true or false

       return !(x <0 || x >= this.width || y<0 || y >= this.height)
    }
    isVisibleTile(x:number, y: number): boolean {
        // check the 1D array to see if the x and y tile co-ords are visible and return true or false

        return this.visibleTiles.has(y * this.width + x) 
    }
     isVisibleMonster(id: number): boolean {
        // check if the monster is visible by id and return true or false

        return this.visibleMonsters.has(id) 
    }

    isExplored(x:number, y:number): boolean {
        // check if the x and y tile co-ords are explored and return true or false

        return this.exploredTiles.has(y * this.width + x)
    }

    randomFloorTile(): {x: number, y: number} {
        // generates random, valid, empty floor tile co-ordinates and returns them as an object with x/y keys

        let seekingTile = true;
        let attempts = 0;
        let maxAttempts = MAP_HEIGHT * MAP_WIDTH 
        
        let tileOutput = {
            x: 0,
            y: 0
        }

        while (seekingTile && (attempts < maxAttempts)) {
            const checkX = Math.floor(RNG.getUniform() * MAP_WIDTH)
            const checkY = Math.floor(RNG.getUniform() * MAP_HEIGHT)

            let visibleTile = false;
            let wallTile = false;
            let playerTile = false;
            let monsterTile = false;

            // check if wall is visible
            if (this.isVisibleTile(checkX, checkY)) visibleTile = true;

            // check if wall tile, includes bounds check
            if (this.isWall(checkX, checkY)) wallTile = true;

            // check vs player tile
            if (this.isPlayer(checkX, checkY)) playerTile = true 

            // check vs all monster tiles
            for (let m=0; m < monsterArray.length; m++) { 
                const monster = monsterArray[m]
                if ((checkX === monster.tileX) && (checkY === monster.tileY)) monsterTile = true
            }
            
            // keep looking if the tile contains any of these 
            if (visibleTile || wallTile || playerTile || monsterTile) {
                seekingTile = true;
                attempts++
                continue

            } else {
                seekingTile = false
                tileOutput.x = checkX
                tileOutput.y = checkY
                break
            }
        }
                console.log(`Found a tile at ${tileOutput.x}, ${tileOutput.y} after ${attempts} attempts`)
                return tileOutput
    }

} 