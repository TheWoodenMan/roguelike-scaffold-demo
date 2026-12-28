import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS, FOV_RADIUS, tileToPixel, pixelToTile } from "../constants";
import { player, type playerStats } from "../systems/player";
import { Monster, monsterArray, type monsterStats } from "../systems/monster";
import { resolveDamage } from "../systems/combat";

export class DungeonScene extends Phaser.Scene {
    private map!: GameMap; // the ! tells the compiler this is defined in the create step
    private playerRect!: Phaser.GameObjects.Rectangle;  // we need to make the distinction between the player in state and the player rectangle
    private monsterRects: Phaser.GameObjects.Rectangle[] = [];
    private tileRects: Phaser.GameObjects.Rectangle[] = [];
    private status!: Phaser.GameObjects.Text;
    private winMeter!: Phaser.GameObjects.Text;
    private endText!: Phaser.GameObjects.Text;
    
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
        this.status = this.add.text(tileToPixel(1), tileToPixel(28), `HP: ${player.hp}`, {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });
        this.winMeter = this.add.text(tileToPixel(10), tileToPixel(28), `Wins: ${player.wins}`, {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });
        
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

        // first check tiles for visibility changes by iterating over the map dimensions
        for (let y=0; y< this.map.height; y++) { 
            // update visibilty for tiles
            for (let x=0; x< this.map.width; x++) {

                const tileRect = this.tileRects[y * this.map.width + x]

                if (this.map.isVisibleTile(x, y)) { // marks the tile as currently visible
                        tileRect.setVisible(true);
                        tileRect.setFillStyle(this.map.isWall(x, y) ? COLORS.wall : COLORS.floor); 
                    } else if (this.map.isExplored(x, y)) { // marks the tile as explored
                        // render the memory of the tile
                        tileRect.setVisible(true);
                        tileRect.setFillStyle(this.map.isWall(x, y) ? COLORS.dimWall : COLORS.dimFloor)
                } else { // marks the tile as "never seen"
                        tileRect.setVisible(false) 
                    }
                }
            } 
        // then check monsters by iterating over the monsterRects array of Rectangles

        for (let m=0; m< this.monsterRects.length; m++) {
            const monsterRect = this.monsterRects[m]
            const x = monsterArray[m].tileX
            const y = monsterArray[m].tileY

            if (this.map.isVisibleMonster(m)) { // marks the monster as currently visible
                        monsterRect.setVisible(true);
                        monsterArray[m].status === 'alive' ? monsterRect.setFillStyle(COLORS.monster) : monsterRect.setFillStyle(COLORS.deadMonster); 
                    } else if (this.map.isExplored(x, y)) { // marks the tile as explored
                        // render the memory of the tile
                        monsterRect.setVisible(true);
                        monsterArray[m].status === 'alive' ? monsterRect.setFillStyle(COLORS.dimMonster) : monsterRect.setFillStyle(COLORS.deadMonster); 
                } else { // marks the tile as "never seen"
                        monsterRect.setVisible(false) 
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

            // create a new monster and push to the monster array, handling state.
            const monsterId = monsterArray.length // generate the monster id as current length, may cause bugs in future replace with rng gen.
            const monster = new Monster (monsterId, x, y)
            console.log(`New monster created at ${x}, ${y}`)
            monsterArray.push(monster)

            // then use phaser to create the monster rectangle directly into the monsterRects array.
                this.monsterRects[monsterId] = this.add.rectangle(
                    tileToPixel(x), // pixels
                    tileToPixel(y), // pixels
                    TILE_SIZE,
                    TILE_SIZE,
                    COLORS.monster
            );
            this.monsterRects[monsterId].setDepth(1)

            // update FOV
            this.map.computeFOV(player.tileX, player.tileY, FOV_RADIUS) // tiles
            this.updateVisibility()
        } 

    private setupInput(): void {
        // create keyboard event triggers for all direction keys
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (event.key === 'ArrowUp') this.checkPlayerMove(0, -1); // tiles
            if (event.key === 'ArrowDown') this.checkPlayerMove(0, 1); // tiles
            if (event.key === 'ArrowLeft') this.checkPlayerMove(-1, 0); // tiles
            if (event.key === 'ArrowRight') this.checkPlayerMove(1, 0); // tiles
            if (event.key === '.') this.endTurn(); // tiles
            if (event.key === ' ') this.endTurn(); // tiles
        });   
    };

    private lockInput(): void {
        // lock the input except for the space key which starts a new game.
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (event.key === 'ArrowUp')this.scene.restart(); // tiles
            if (event.key === 'ArrowDown')this.scene.restart(); // tiles
            if (event.key === 'ArrowLeft')this.scene.restart(); // tiles
            if (event.key === 'ArrowRight')this.scene.restart(); // tiles
            if (event.key === '.') this.scene.restart(); // tiles
            if (event.key === ' ') this.scene.restart(); // tiles
        });   
    }
    
    private checkMove(mover: playerStats | monsterStats, dx: number, dy: number): boolean {  
        // checkMove only checks to see if a move is valid, returning a boolean on validity

        // set x and y co-ordinates for the destination tile
            const xTile = mover.tileX + dx
            const yTile = mover.tileY + dy

        // check for each type of object
            const wallCheck = this.map.isWall((xTile), (yTile)) || false // is the target tile a wall?
            const playerCheck = this.map.isPlayer((xTile), (yTile)) || false // is the target tile a player?
            const monsterCheck = this.map.isMonster((xTile), (yTile)) || false // is the target tile a monster?

                if (wallCheck || monsterCheck || playerCheck) { // if the target tile is occupied, the move is impossible.
                    console.log(`Invalid move, ${wallCheck?"Wall, ":""}${playerCheck?"Player, ":""}${monsterCheck?"Monster, ":""}in the way.`)
                    return false;
                } else { // otherwise the move is valid
                    console.log(`Move by ${typeof mover} by ${dx}, ${dy} is valid`)
                    return true;
                }} 

    private findMonsterById(id: number): monsterStats{
        // Finds a monster by id and returns its object.

        let monster: monsterStats
            for (let m=0; m < monsterArray.length; m++) {
                    if ((monsterArray[m].id === id)) {
                        monster = monsterArray[m];
                    }
                }

            console.log(`Found ${monster!}`)
        return monster!

    }

    private moveMonster(id: number, dx: number, dy: number): void {
        // Moves the monster and should only be called after a validity check. 
        console.log(`moving monster ${id}, at (${monsterArray[id].tileX}, ${monsterArray[id].tileY}) `) 

        const monsterRect = this.monsterRects[id]

                    // update the mover state
                        monsterArray[id].tileX += dx // tiles
                        monsterArray[id].tileY += dy // tiles
                    
                    // update the rectangle pixels from state
                        monsterRect.setX(tileToPixel(monsterArray[id].tileX))
                        monsterRect.setY(tileToPixel(monsterArray[id].tileY))

                    // moving a monster doesn't end the turn only players.
        }

    private movePlayer(dx: number, dy: number): void {  
        //  Moves the player and should only be called after a validity check. 

                        // update the mover state
                            player.tileX += dx // tiles
                            player.tileY += dy // tiles
                        
                        // update the rectangle pixels from state
                            this.playerRect.setX(tileToPixel(player.tileX))
                            this.playerRect.setY(tileToPixel(player.tileY))

                        // end the turn
                            this.endTurn()
            }
        
    private checkPlayerMove(dx: number, dy:number):void {
        // Tries to move the player which results in nothing, a move or an attack as appropriate.

        // first define the co-ords of the target tile.
        const xTile = player.tileX + dx
        const yTile = player.tileY + dy

        if(this.checkMove(player, dx, dy)) {
            // if the move is valid, move the player.
            this.movePlayer(dx, dy)} else { // otherwise check for an attack.

                const monsterCheck = this.map.isMonster((xTile), (yTile)) || false // is the target tile a monster?

                if (monsterCheck) {
                    for (let m=0; m < monsterArray.length; m++){
                        if ((monsterArray[m].tileX === xTile) && (monsterArray[m].tileY === yTile)) {
                            this.resolveAttack(player, monsterArray[m])
                        }
                    }

                }
                this.endTurn() // end the turn regardless 
            } 
        };

    private resolveAttack(attacker: monsterStats | playerStats, defender: monsterStats | playerStats ) {

        defender.hp = resolveDamage(attacker.attack, defender.hp)
    }

    private monsterAI(id: number) {

        // then calculate the tile difference between the player and monster for x and y 
        const xDiff = player.tileX - monsterArray[id].tileX
        const yDiff = player.tileY - monsterArray[id].tileY
        let movePossible = false
        
        console.log(`Calculating AI for Monster ${id}: ${xDiff}, ${yDiff} from the player`)
        let dx = 0;
        let dy = 0;

        // if the difference is 1 tile, try to attack.
            if (Math.abs(xDiff) + Math.abs(yDiff) === 1) {
                this.resolveAttack(monsterArray[id], player)
                console.log(`Monster ${monsterArray[id].id} is attacking`)
            }
            // if not, try to move the monster closer to the player along the longest axis first
                else if (Math.abs(xDiff) > Math.abs(yDiff)) {
                dx = Math.sign(xDiff);
                dy = 0;
                const monster = this.findMonsterById(id)
                movePossible = this.checkMove(monster, dx, dy)
                if (movePossible) this.moveMonster(id, dx, dy)
                else {
                    dx=0
                    dy= Math.sign(yDiff)
                    movePossible = this.checkMove(monsterArray[id], dx, dy)
                    if (movePossible) this.moveMonster(id, dx, dy)
                }
                
            } else {
                dx = 0;   
                dy = Math.sign(yDiff);
                movePossible = this.checkMove(monsterArray[id], dx, dy)
                if (movePossible) this.moveMonster(id, dx, dy)
            }

        console.log(`Rect: ${pixelToTile(this.monsterRects[id].x)}, ${pixelToTile(this.monsterRects[id].y)}`,`State: ${monsterArray[id].tileX}, ${monsterArray[id].tileY}` )
    }

    private checkDeath():void {
        // check the death conditions for the player and all monsters and resolve them
        if (player.hp <= 0) {
            this.endText = this.add.text(tileToPixel(10), tileToPixel(13), `YOU DIED`, {
            fontFamily: 'monospace',
            fontSize: '64px',
            color: '#ff0000'
        });
        player.wins = 0;
        player.hp = 10
        this.lockInput();
        }
        for (let m = 0; m <monsterArray.length; m++) {
            if (monsterArray[m].hp <= 0) {
                console.log(`Toggling Monster ${m} state dead`)
                monsterArray[m].status = 'dead'
                this.monsterRects[m].fillColor = COLORS.deadMonster
            }
        }
    };

    private checkWin(): void {
        // check for win condition (all monsters dead)
        const totalMonsters = monsterArray.length
        let deadMonsters = 0;

        for (let m = 0; m < monsterArray.length; m++ ) {
            // count the dead monsters
            if (monsterArray[m].status === 'dead') {
                deadMonsters++
        }

        if (deadMonsters === totalMonsters && player.hp > 0) {
            player.wins++
            player.hp = 10
            this.winMeter = this.add.text(tileToPixel(10), tileToPixel(28), `Wins: ${player.wins}`, {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });
            this.endText = this.add.text(tileToPixel(10), tileToPixel(13), `YOU WIN`, {
            fontFamily: 'monospace',
            fontSize: '64px',
            color: '#00ff00'
            })
            this.lockInput()
        }
        }


    }
    
    private endTurn(): void {
        // handle turn end including all monster AI, moves, attacks and visibiltiy updates.

        // iterate over the monsterArray and execute monsterAI for each one in turn
        for (let m = 0; m < monsterArray.length; m++ ) {
            if (monsterArray[m].status === 'alive') this.monsterAI(m);
        }

        // finally compute FOV and update visibility
        this.status.text = `HP: ${player.hp.toString()}`
        console.log(this.status.text)

        // check for monster/player death
        this.checkDeath();
        
        // check win conditions
        this.checkWin();

        // resolve FOV/Visibility  before handing control back to the player
        this.map.computeFOV(player.tileX, player.tileY, FOV_RADIUS);
        this.updateVisibility()
    }

}
