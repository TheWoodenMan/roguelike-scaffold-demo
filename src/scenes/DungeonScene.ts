import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS } from "../constants";

// To translate pixels into tiles: x * TILE_SIZE + TILE_SIZE / 2
// To translate tiles into pixels: x - (TILE_SIZE / 2) / TILE_SIZE

export class DungeonScene extends Phaser.Scene {
    private map!: GameMap;
    private player!: Phaser.GameObjects.Rectangle;

    constructor() {
        super('Dungeon');
    }

    create (): void {
        this.map = new GameMap();
        this.renderMap();
        this.spawnPlayer();
        this.setupInput();
    }

    private renderMap(): void {
        // render the wall and floor map tiles
        console.log(`creating map ${this.map.width} by ${this.map.height}`) // tiles
        for (let y=0; y < this.map.height; y++){ // tiles
            for (let x=0; x < this.map.width; x++) { // tiles
                const color = this.map.isWall(x, y) ? COLORS.wall : COLORS.floor; // tiles
                this.add.rectangle(
                    x * TILE_SIZE + TILE_SIZE / 2, // tiles
                    y * TILE_SIZE + TILE_SIZE / 2, // tiles
                    TILE_SIZE,
                    TILE_SIZE,
                    color
                );
            }
        }
    }

    private spawnPlayer(): void {
        // create the player rectangle and remember it
    for (let y=0; y < this.map.height; y++){
        let floor = false;
            for (let x=0; x < this.map.width; x++) {
            if (this.map.tileAt(x , y) === 'FLOOR') { // tiles
            console.log(`${x}, ${y}, ${this.map.tileAt(x , y)}`) // tiles
            console.log(`Spawn Candidate at ${x}, ${y}`) // tiles
            this.player = this.add.rectangle(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, COLORS.player) // pixels
            console.log(this.player)
            floor = true
            break;
        }
        }
        if (floor) break;
        }
    };
    
    private setupInput(): void {
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            console.log(`${event.key} pressed, player at ${this.player.x}, ${this.player.y}`)
            if (event.key === 'ArrowUp' && this.tryMove(this.player.x, this.player.y - TILE_SIZE)) this.player.y -= TILE_SIZE; // pixels - tile_height / tileHeight
            if (event.key === 'ArrowDown'  && this.tryMove(this.player.x, this.player.y + TILE_SIZE)) this.player.y += TILE_SIZE; // pixels
            if (event.key === 'ArrowLeft'  && this.tryMove(this.player.x - TILE_SIZE, this.player.y)) this.player.x -= TILE_SIZE; // pixels
            if (event.key === 'ArrowRight'  && this.tryMove(this.player.x + TILE_SIZE, this.player.y)) this.player.x += TILE_SIZE; // pixels
        });   
    };
    
    private tryMove(dx: number, dy: number): boolean {  
    // convert the co-ords from pixels to tiles and call the isWall function for the co-ords given
    // output true or false checking if the move is legal.
        console.log(`Checking ${dx} ${dy}`)
        const wallCheck = this.map.isWall((dx - (TILE_SIZE/2)) / TILE_SIZE, (dy - (TILE_SIZE/2)) / TILE_SIZE)
        console.log(wallCheck)
        return wallCheck ? false : true 
    }

}
