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

// The goal is to keep responsibilities separate without introducing unnecessary abstractions.

// Battleship – Revised architectural TODO
// 1. Controller: establish game-state access
// Your Controller already owns the game state, so keep it that way.


// Keep gameState as the single source of truth.

// Add getGameState() to expose the current state.

// Ensure game logic remains responsible for changing game state.

// Keep checkWinCondition() responsible for detecting wins, assigning the winner and changing the game status.
// Principle: The Controller determines what's happening. The DOM controller communicates what's happening.

// 2. DOM controller: create individual status methods
// Create dedicated methods for individual UI updates.


// updateStatus(message) – Generic status message.

// gameStart() – Starting instructions.

// gameEnd(winner) – Display winner.

// changeTurn(player) – Indicate whose turn it is.

// deployShips() – Deployment instructions.
// These methods should primarily handle presentation, not game logic.

// 3. DOM controller: create a central status coordinator
// Create one higher-level method:


// updateGameStatus()

// Retrieve the current state through controller.getGameState().

// Check the current game status.

// Call the appropriate individual status method.

// Use early returns to prevent conflicting status messages.
// Suggested decision structure:


// text
// updateGameStatus()

//     Get current game state

//     IF game status is strategy
//         Call gameStart()
//         RETURN

//     IF game status is finish
//         Call gameEnd(winner)
//         RETURN

//     Otherwise
//         Call changeTurn(currentPlayer)
// This becomes your central point of control for status-related UI updates.

// 4. Separate board rendering from status rendering
// Refactor your existing board update methods.


// updateAllyBoard() – Render ally board.

// updateFoeBoard() – Render foe board.

// Remove declareWinner() from both methods.

// Keep updateBoard() responsible for rendering the supplied grid.
// Why? Rendering a board and communicating game status are separate responsibilities. Neither should unnecessarily depend on the other.

// 5. Create a higher-level UI update method
// Introduce a method that coordinates your UI updates after a successful game action.

// For example:


// text
// updateGame()

//     updateAllyBoard()
//     updateFoeBoard()
//     updateGameStatus()
// This gives you one central method to refresh the game interface.

// Call it after successful player actions and AI actions.

// Be mindful that unsuccessful moves shouldn't trigger unnecessary UI updates.

// 6. Review your game controller's return values
// A small but worthwhile improvement.


// Ensure playTurn() consistently returns true or false.

// Ensure playAiTurn() follows the same convention.

// A winning move should still return true because the move itself succeeded.
// This makes it easier for your DOM controller to determine whether an update is necessary.

// Final architectural overview
// Here's the structure you're working towards:

// Controller

// Game logic
// gameState

// playTurn()

// playAiTurn()

// checkWinCondition()

// getGameState()

// Game actions and state access
// DOM controller

// Presentation
// Board rendering

// updateAllyBoard()

// updateFoeBoard()

// updateBoard()

// UI coordination

// updateGame()

// updateGameStatus()

// Individual status methods

// gameStart()

// gameEnd()

// changeTurn()

// deployShips()

// updateStatus()

// DOM / Browser

// What the player actually sees and interacts with
// Implementation priority
// I'd tackle these in this order:

// Add getGameState() to Controller.

// Create your individual status methods.

// Implement updateGameStatus().

// Remove game-status responsibilities from board-rendering methods.

// Implement updateGame() as your UI coordinator.

// Integrate it into successful player and AI actions.

// Test starting, normal gameplay, invalid moves and game completion.

// One guiding principle throughout: Keep your Controller authoritative over game state, and your DOM controller authoritative over presentation.

// That's a clean, maintainable architecture for Battleship. No need to make it more complicated than that.