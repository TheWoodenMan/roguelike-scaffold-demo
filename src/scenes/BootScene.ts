import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
    constructor() {
        super('Boot');

    }

    create(): void {
        this.add.text(10, 10, 'Basic Roguelike Tech Demo v0.1', {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {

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