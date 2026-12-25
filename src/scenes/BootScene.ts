import Phaser from "phaser";
import { TILE_SIZE } from "../constants";

export class BootScene extends Phaser.Scene {
    constructor() {
        super('Boot');

    }

    create(): void {
        const player = this.add.rectangle(320, 240, TILE_SIZE, TILE_SIZE, 0x00ff00);
        const text = this.add.text(10, 10, 'Roguelike Demo v0.1', {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
        if (event.key === 'ArrowUp') player.y -= TILE_SIZE;
        if (event.key === 'ArrowDown') player.y += TILE_SIZE;
        if (event.key === 'ArrowLeft') player.x -= TILE_SIZE;
        if (event.key === 'ArrowRight') player.x += TILE_SIZE;
        if (event.key === ' ' && this.scene.key === 'Boot') {
            this.scene.launch('Dungeon')
            this.scene.switch('Dungeon')
        };
        if (event.key === 'Enter' && this.scene.key === 'Boot') {
            this.scene.launch('Dungeon')
            this.scene.switch('Dungeon')
        };
    });
}
};