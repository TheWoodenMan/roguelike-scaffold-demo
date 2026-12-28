
export function resolveDamage (attackRating: number, defenderHp: number): number {
    // returns the new hp of the attack, this needs to change a lot as it makes no sense.
    return defenderHp - attackRating // returns the new hp post attack
}