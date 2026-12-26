export const TILE_SIZE = 16; // pixels
export const MAP_WIDTH = 40; // tiles
export const MAP_HEIGHT = 30; // tiles 
export const COLORS = {
    wall: 0x555577,
    floor: 0x1a1a2e,
    player: 0x00ff00
};
export const tileToPixel = (n: number): number => (n * TILE_SIZE + TILE_SIZE / 2);
export const pixelToTile = (n: number): number => Math.floor((n - TILE_SIZE / 2) / TILE_SIZE);