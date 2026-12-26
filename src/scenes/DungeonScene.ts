import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS, pixelToTile } from "../constants";

// To translate tiles to pixels: x * TILE_SIZE + TILE_SIZE / 2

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
        // create keyboard event triggers for all direction keys
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            console.log(`${event.key} pressed, player at ${this.player.x}, ${this.player.y}`)
            if (event.key === 'ArrowUp') this.tryMove(0, -1); // tiles
            if (event.key === 'ArrowDown') this.tryMove(0, 1); // tiles
            if (event.key === 'ArrowLeft') this.tryMove(-1, 0); // tiles
            if (event.key === 'ArrowRight') this.tryMove(1, 0); // tiles
        });   
    };
    
    private tryMove(dx: number, dy: number): void {  
        // attempt to move the player 1 tile in the proposed direction, do nothing if blocked.
            const xTiles = pixelToTile(this.player.x) + dx
            const yTiles = pixelToTile(this.player.y) + dy

            const wallCheck =  this.map.isWall(Math.floor(xTiles), Math.floor(yTiles))

            if (!wallCheck) {
                this.player.x +=(TILE_SIZE * dx)
                this.player.y +=(TILE_SIZE * dy)
            }
    }

}
