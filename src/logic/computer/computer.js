export class Computer {
    constructor (player) {
        this.player = player;
    }

    generateCoords () {
        const x = Math.floor(Math.random() * 10);
        const y = Math.floor(Math.random() * 10) ;

        return [x, y];
    }

    getAvailableMoves (x, y) {
        
    }
}