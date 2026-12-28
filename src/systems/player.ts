

export interface playerStats {
    id: number;
    tileX: number;
    tileY: number;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;
    wins: number;
}
export const player: playerStats = {
    id: 9999,
    tileX: 0,
    tileY: 0,
    hp: 10,
    maxHp: 10,
    attack: 2,
    status: 'alive',
    wins: 0
}