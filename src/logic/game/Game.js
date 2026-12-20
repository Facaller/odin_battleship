import { Player } from "../player/Player.js";
import { Computer } from "../computer/computer.js";

export class Controller {
    constructor () {
        this.player1  = new Player();
        this.player2  = new Player();
        this.computer = new Computer(this.player2);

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

    changeStatus (status) {
        this.gameState.status = status;
        console.log('playing!')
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

    getPlayerGrid (player) {
        const gridCopy = player.board.grid.map(row => 
            row.map(cell => ({
                hit: cell.hit,
                miss: cell.miss,
                ship: cell.ship
                    ? {
                        length: cell.ship.length,
                        hit: cell.ship.hit,
                        sunk: cell.ship.sunk
                    }
                    : null
            }))
        );
        
        // console.log("Grid copy:", gridCopy);
        return gridCopy;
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
// start here on AI generate coords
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

// 1. GameBoard class — expose available cells
// Primary adjustment
// This is where I'd start.

// Your GameBoard already manages:

// Ship placement.

// Cell states.

// Receiving attacks.

// Determining whether an attack is valid.

// It should also be responsible for knowing which cells are still available to attack.

// Your tasks:

// Create a method that retrieves all available cells.

// Have that method inspect the current state of the board.

// Return a collection of coordinates representing cells that haven't been attacked yet.

// Importantly, this method should retrieve the information rather than maintain a separate collection that needs constant updating.

// That way, the available cells are always based on the actual board state.

// 2. Player class — expose available attack coordinates
// Your Player class already acts as an intermediary between the Controller and GameBoard.

// I'd maintain that pattern.

// Your tasks:

// Create a method that calls the corresponding GameBoard method.

// Return the available coordinates.

// This means the Controller and Computer don't need to know the internal structure of your GameBoard.

// Your Player essentially exposes the information that other classes need.

// 3. Computer class — select an available coordinate
// Primary adjustment
// This is where your original idea comes into play.

// Your Computer already receives the Player2 instance through its constructor.

// That means it already has access to Player2's methods.

// Your tasks:

// Retrieve the available coordinates from Player2.

// Randomly select one coordinate from that collection.

// Return the selected coordinate to the Controller.

// Notice that the Computer doesn't need to know how the GameBoard stores its cells.

// It only needs to know that Player2 can provide a collection of available coordinates.

// 4. Controller class — coordinate the AI turn
// Your Controller already handles the overall game flow.

// Fortunately, this shouldn't require much adjustment.

// Your tasks:

// Call the Computer's coordinate-selection method.

// Pass those coordinates to the opponent's receiveAttack() method.

// Check the win condition.

// Only advance the turn after a successful attack.

// You can now remove the retry loop because the Computer should only return coordinates that are available.

// One additional consideration: handle the possibility that the available-coordinate collection is empty. This prevents the Computer from trying to select a coordinate when no valid moves remain.