
export const monsterArray: Array<Monster> = []

export interface monsterStats {
    id:number;
    tileX: number;
    tileY: number;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;
}

export class Monster {
    id: number;
    tileX: number;
    tileY: number;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;

    constructor(id: number, x: number, y:number) {
    this.id = id,
    this.tileX = x,
    this.tileY = y,
    this.hp = 4,
    this.maxHp = 4, 
    this.attack = 1
    this.status = 'alive'
    }
}

