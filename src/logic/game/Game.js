import { Player } from "../player/Player.js";
import { Computer } from "../computer/computer.js";

export class Controller {
    constructor () {
        this.player1  = new Player();
        this.player2  = new Player();
        this.computer = new Computer(this.player2, this.player1);

        this.gameState = {
            status:   "strategy",
            turn:     this.player1,
            enableAi: true,
            winner:   null
        }
    }
// *****ISSUES FOR NEXT SESSION*****
// 1 - PlayMove is being called on cells that already have activity
// 1.1 - AI coords might not be accounting for board state.
// 1.2 - Player attack is stopped, AI attack goes through.
// 2 - Enemy board is still visible

    getGameState () {
        return {
            status: this.gameState.status,
            player: this.getPlayerString(),
            winner: this.getWinnerString()
        };
    }

    getPlayerString () {
        if (this.gameState.turn === this.player1) return "Player1";
        if (this.gameState.turn === this.player2) return "Player2";
        return null;
    }

    getWinnerString () {
        if (this.gameState.winner === this.player1) return "Player1";
        if (this.gameState.winner === this.player2) return "Player2";
        return null;
    }

    changeStatus (status) {
        this.gameState.status = status;
    }

    setTurn (player) {
        this.gameState.turn = player;
    }

    nextTurn () {
        this.gameState.turn = 
        this.gameState.turn === this.player1 ? this.player2 : this.player1
    }

    toggleBattleAi () {
        if (this.gameState.status !== "strategy") return false;

        this.gameState.enableAi = 
        this.gameState.enableAi === true ? false : true;
        return true;
    }

    toggleOrientation () {
        if (this.gameState.status !== "strategy") return false;
        
        this.gameState.turn.toggleOrientation();
        return true;
    }

    assignWinner (winner) {
        this.gameState.winner = winner;
    }

    getOpponent (player) {
        if (player === this.player1) {
            return this.player2;
        } else {
            return this.player1;
        }
    }

    getPlayerOneGrid () {
        return this.player1.getGridCopy();
    }

    getPlayerTwoGrid () {
        return this.player2.getGridCopy();
    }

    handleAllyBoardClicks (x, y) {
        if (this.gameState.status === "strategy") {
            const result = this.setShip(x, y);
            if (result) {
                this.startGame();
            }
        
            return result;
        }
    }

    handleFoeBoardClicks (x, y) {
        if (this.gameState.status === "playing") {
            return this.playTurn(x, y);
        }
    }

    startGame () {
        if (this.gameState.status !== "strategy" ||
            !this.checkBothFleets()
        ) return false;

        this.setTurn(this.player1);
        this.changeStatus("playing");
        return true;
    }

    setShip (x, y) {
        if (this.gameState.status !== "strategy") return false;

        const placed = this.gameState.turn.initialiseShip(x, y);
        if (!placed) return false;

        this.createAiFleetAfterPlayerFleet();

        return  true;
    }

    createAiFleetAfterPlayerFleet () {
        if (this.gameState.enableAi === false) return;

        if (this.checkFleet()) {
            this.setTurn(this.player2);
            this.createPlayerFleet();
        }
    }

    createPlayerFleet () {
        if (this.gameState.status !== "strategy") return false;
        if (this.checkBothFleets()) return false;

        if (this.gameState.enableAi === true) {
            this.player1.initialiseFleet();
            this.player2.initialiseFleet();
            this.startGame();
            return true;
        } else {
            this.gameState.turn.initialiseFleet();
            this.startGame();
            return true;
        }
    }

    checkFleet () {
        return this.gameState.turn.isFleetReady();
    }

    checkBothFleets () {
        return this.player1.isFleetReady() &&
                this.player2.isFleetReady();
    }

    playTurn (x, y) {
        if (this.gameState.status !== "playing") return false;

        const opponent = this.getOpponent(this.gameState.turn);

        if (!opponent.receiveAttack(x, y)) {
            return false;
        } else {
            console.log('playTurn for Player')
            console.log(`x = ${x} y = ${y}`);
            if (this.checkWinCondition()) return;
            
            this.nextTurn();
            
            if (this.gameState.enableAi === true) {
                this.playAiTurn();
            }
        }
        
        return true;
    }

    playAiTurn () {
        if (this.gameState.enableAi !== true) return false;
        
        const opponent = this.getOpponent(this.gameState.turn);
        const [a, b] = this.computer.generateCoords();
        
        if (!opponent.receiveAttack(a, b)) {
            return false;
        } else {
            console.log('playTurn for AI');
            console.log(`x = ${a} y = ${b}`);
            if (this.checkWinCondition()) return;
            
            this.nextTurn();
        }    
    }

    checkWinCondition () {
        if (this.gameState.turn.board.allShipsSunk()) {
            this.changeStatus("finish");
            this.assignWinner(this.getOpponent(this.gameState.turn));
            return true;
        }
        return false;
    }
}