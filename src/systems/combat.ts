
export function resolveAttack (attackerAttack: number, defenderHp: number): number {
    // returns the new hp value hp -= attack
    return attackerAttack - defenderHp
}