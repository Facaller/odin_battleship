export class Computer {
    constructor (player, opponent) {
        this.player   = player;
        this.opponent = opponent;
    }

    getAvailableAttackCoords () {
        return this.opponent.getAvailableAttackCoords();
    }

    generateCoords () {
        const attackCoords = this.getAvailableAttackCoords();
        
        if (attackCoords.length === 0) return null;
        
        const index = Math.floor(Math.random() * attackCoords.length);
        console.log('AI selected:', attackCoords[index]);
        return attackCoords[index];
    }
}