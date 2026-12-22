import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
    constructor() {
        super('Boot');
    }

    create(): void {
        const player = this.add.rectangle(320, 240, 16, 16, 0x00ff00);
        const text = this.add.text(10, 10, 'Roguelike Demo v0.1', {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
        if (event.key === 'ArrowUp') player.y -= 16;
        if (event.key === 'ArrowDown') player.y += 16;
        if (event.key === 'ArrowLeft') player.x -= 16;
        if (event.key === 'ArrowRight') player.x += 16;
    });
}
}