export class Computer {
    constructor (player) {
        this.player = player;
    }

    getAvailableAttackCoords () {
        return this.player.getAvailableAttackCoords();
    }

    generateCoords () {
        const attackCoords = this.getAvailableAttackCoords();
        
        if (attackCoords.length === 0) return null;
        
        const index = Math.floor(Math.random() * attackCoords.length);
        return attackCoords[index];
    }
}