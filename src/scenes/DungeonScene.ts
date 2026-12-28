import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS, FOV_RADIUS, tileToPixel } from "../constants";
import { player } from "../systems/player";
import { Monster, monsterArray } from "../systems/monster";

export class DungeonScene extends Phaser.Scene {
    private map!: GameMap; // the ! tells the compiler this is defined in the create step
    private playerRect!: Phaser.GameObjects.Rectangle;  // we need to make the distinction between the player in state and the player rectangle
    private monsterRects: Phaser.GameObjects.Rectangle[] = [];
    private tileRects: Phaser.GameObjects.Rectangle[] = [];

    constructor() {
        super('Dungeon');
    }

    create (): void {
        this.map = new GameMap(); // generate a new map
        this.renderMap();
        this.spawnPlayer();
        this.spawnMonster();
        this.spawnMonster();
        this.spawnMonster();
        this.updateVisibility();
        this.setupInput();
    }

    private renderMap(): void {
        // render the wall and floor map tiles
        for (let y=0; y < this.map.height; y++) { 
            for (let x=0; x < this.map.width; x++) { 
               this.tileRects[y * this.map.width + x] = this.add.rectangle(
                    tileToPixel(x), 
                    tileToPixel(y),
                    TILE_SIZE,
                    TILE_SIZE,
                    COLORS.dimFloor
                );
            }
        }
    }

    private updateVisibility(): void {
        // render the map based on current and remembered player FOV
        for (let y=0; y< this.map.height; y++) { 
            for (let x=0; x< this.map.width; x++) {
                const tileRect = this.tileRects[y * this.map.width + x]
                const monsterRect = this.tileRects[y * this.map.width + x]
                if (this.map.isVisible(x, y)) { // marks the tile as currently visible
                    tileRect.setVisible(true);
                    tileRect.setFillStyle(this.map.isWall(x, y) ? COLORS.wall : COLORS.floor); 
                    if (this.map.isMonster(x, y)) monsterRect.setFillStyle(COLORS.monster)
                } else if (this.map.isExplored(x, y)) { // marks the tile as explored
                    tileRect.setVisible(true);
                    tileRect.setFillStyle(this.map.isWall(x, y) ? COLORS.dimWall : COLORS.dimFloor)
                    if (this.map.isMonster(x, y)) monsterRect.setFillStyle(COLORS.dimMonster)
                } else { // marks the tile as "never seen"
                    tileRect.setVisible(false) 
                    monsterRect.setVisible(false)
                }
            } 
        }
    };

    private spawnPlayer(): void {
        // create the player rectangle and remember it
    for (let y=0; y < this.map.height; y++){
        let floor = false;
            for (let x=0; x < this.map.width; x++) {
            if (this.map.tileAt(x , y) === 'FLOOR') {
            // first update the player state with the x/y co-ords
            player.tileX = x;
            player.tileY = y;

            // then use phaser to create the player rectangle
            this.playerRect = this.add.rectangle(tileToPixel(player.tileX), tileToPixel(player.tileY), TILE_SIZE, TILE_SIZE, COLORS.player) // pixels
            this.map.computeFOV(player.tileX, player.tileY, FOV_RADIUS) // tiles
            this.updateVisibility()
            floor = true
            break;
        }
        }
        if (floor) break;
        }
    };

    private spawnMonster(): void {
        // create the monster rectangle in a valid tile and update monster state

            // generate a random, empty floor tile for the monster to spawn into 
            const spawnTile = this.map.randomFloorTile()
            const x = spawnTile.x
            const y = spawnTile.y

            // create a new monster and push to the monster array
            const monsterId = monsterArray.length
            const monster = new Monster (monsterId, x, y)
            monsterArray.push(monster)
            console.log(monsterArray)

            // then use phaser to create the monster rectangle
                this.monsterRects[y * this.map.width + x] = this.add.rectangle(
                    tileToPixel(monsterArray[monsterId].tileX), // pixels
                    tileToPixel(monsterArray[monsterId].tileY), // pixels
                    TILE_SIZE,
                    TILE_SIZE,
                    COLORS.monster
            );
            this.monsterRects[y * this.map.width + x].setVisible(false)
            console.log(this.monsterRects)
            this.map.computeFOV(player.tileX, player.tileY, FOV_RADIUS) // tiles
            this.updateVisibility()
        } 

    private setupInput(): void {
        // create keyboard event triggers for all direction keys
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (event.key === 'ArrowUp') this.tryMove(0, -1); // tiles
            if (event.key === 'ArrowDown') this.tryMove(0, 1); // tiles
            if (event.key === 'ArrowLeft') this.tryMove(-1, 0); // tiles
            if (event.key === 'ArrowRight') this.tryMove(1, 0); // tiles
            if (event.key === '.') this.endTurn(); // tiles
            console.log(`key pressed ${event.key}`)
        });   
    };
    
    private tryMove(dx: number, dy: number): void {  
        // attempt to move the player 1 tile in the proposed direction, do nothing if blocked.
            const xTile = player.tileX + dx
            const yTile = player.tileY + dy

            const wallCheck = this.map.isWall((xTile), (yTile))

            if (!wallCheck) {
                // update the player state
                player.tileX += dx // tiles
                player.tileY += dy // tiles

                // update the rectangle
                this.playerRect.setX(tileToPixel(player.tileX))
                this.playerRect.setY(tileToPixel(player.tileY))

                this.endTurn()
            }
    }
    
    private endTurn(): void {
        // monsters act
        this.map.computeFOV(player.tileX, player.tileY, FOV_RADIUS);
        this.updateVisibility()
    }

}
