import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS, pixelToTile, FOV_RADIUS, tileToPixel } from "../constants";

export class DungeonScene extends Phaser.Scene {
    private map!: GameMap; // the ! tells the compiler this is defined in the create step
    private player!: Phaser.GameObjects.Rectangle;
    private tileRects: Phaser.GameObjects.Rectangle[] = []

    constructor() {
        super('Dungeon');
    }

    create (): void {
        this.map = new GameMap(); // generate a new map
        this.renderMap();
        this.spawnPlayer();
        this.updateVisibility();
        this.setupInput();
    }

    private renderMap(): void {
        // render the wall and floor map tiles
        for (let y=0; y < this.map.height; y++) { // tiles
            for (let x=0; x < this.map.width; x++) { // tiles
               this.tileRects[y * this.map.width + x] = this.add.rectangle(
                    tileToPixel(x), // pixels
                    tileToPixel(y), // pixels
                    TILE_SIZE,
                    TILE_SIZE,
                    COLORS.dimFloor
                );
            }
        }
    }

    private updateVisibility(): void {
        // render the map based on current and remembered player FOV
        for (let y=0; y< this.map.height; y++) { // tiles 
            for (let x=0; x< this.map.width; x++) { // tiles 
                const rect = this.tileRects[y * this.map.width + x]
                    console.log(`Tile at ${x}, ${y} explored: ${this.map.isExplored(x, y)}`)
                if (this.map.isVisible(x, y)) { // marks the tile as currently visible
                    rect.setVisible(true);
                    rect.setFillStyle(this.map.isWall(x, y) ? COLORS.wall : COLORS.floor); // tiles
                } else if (this.map.isExplored(x, y)) { // marks the tile as explored
                    rect.setVisible(true);
                    rect.setFillStyle(this.map.isWall(x, y) ? COLORS.dimWall : COLORS.dimFloor) // tiles
                } else { // marks the tile as "never seen"
                    rect.setVisible(false) 
                }
            } 
        }
    };

    private spawnPlayer(): void {
        // create the player rectangle and remember it
    for (let y=0; y < this.map.height; y++){
        let floor = false;
            for (let x=0; x < this.map.width; x++) {
            if (this.map.tileAt(x , y) === 'FLOOR') { // tiles
            this.player = this.add.rectangle(tileToPixel(x), tileToPixel(y), TILE_SIZE, TILE_SIZE, COLORS.player) // pixels
            this.map.computeFOV(pixelToTile(this.player.x), pixelToTile(this.player.y), FOV_RADIUS) // tiles
            this.updateVisibility()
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

            const wallCheck =  this.map.isWall((xTiles), (yTiles))

            if (!wallCheck) {
                this.player.x +=(TILE_SIZE * dx) // pixels
                this.player.y +=(TILE_SIZE * dy) // pixels
                this.map.computeFOV(xTiles, yTiles, FOV_RADIUS) // tiles
                this.updateVisibility()
            }
    }

}
