import { GameBoard } from "../gameboard/Gameboard.js"

export class Player {
    constructor () {
        this.board = new GameBoard();
        this.board.initialiseBarracks();
    }

    getGridCopy (x, y) {
        return this.board.getGridCopy(x, y);
    }

    initialiseShip (x, y) {
        const placed = this.board.placeShip(x, y);

        if (!placed) return false;
        return true;
    }

    initialiseFleet () {
        const placed = this.board.deployFleet();
        
        if (!placed) return false;
        return true;
    }

    isFleetReady () {
        return this.board.checkFleet() ;
    }

    toggleOrientation () {
        this.board.toggleOrientation();
    }

    receiveAttack (x, y) {
        if (this.board.receiveAttack(x, y)) return true;
        
        return false;
    }
}