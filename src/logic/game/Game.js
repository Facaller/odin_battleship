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
//  START HERE ************************************
//  we returned an object from the Gameboard instead of a bool for receiveAttack
//  Now restructuring methods to account for this
//  Turns a wobbly as a result. 
//  Start with allowing all code in playTurn to run but still return data correctly
//  AI Turn is not being played, might as well be first fix
    playTurn (x, y) {
        if (this.gameState.status !== "playing") return false;

        const opponent = this.getOpponent(this.gameState.turn);
        const attack = opponent.receiveAttack(x, y);

        if (!attack.valid) return attack;
        console.log('playTurn for Player')
        console.log(`x = ${x} y = ${y}`);
        if (attack.outcome === 'miss') return attack;
        
        if (attack.outcome === 'hit') {
            if (this.checkWinCondition()) return;
        }
        
        this.nextTurn();
        
        if (this.gameState.enableAi === true) {
            this.playAiTurn();
        }
        
        return attack;
    }

    playAiTurn () {
        if (this.gameState.enableAi !== true) return false;
        
        const opponent = this.getOpponent(this.gameState.turn);
        const [a, b] = this.computer.generateCoords();
        const attack = opponent.receiveAttack(a, b)
        
        if (!attack.valid) return attack;
        console.log('playTurn for AI');
        console.log(`x = ${a} y = ${b}`);
        if (attack.outcome === 'miss') return attack;

        if (attack.outcome === 'hit') {
            if (this.checkWinCondition()) return;
        }
        
        this.nextTurn();
        return attack;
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

// 1. Change the responsibility of receiveAttack()
// Currently, your method does two things:

// Validates whether an attack can take place.

// Executes the attack.

// It then returns true regardless of whether the attack hit or missed.

// I'd keep both responsibilities but make the return value more descriptive.

// Think about the possible outcomes:

// Situation

// Current return

// Suggested return

// Invalid coordinates

// false

// false

// Previously attacked cell

// false

// false

// Empty cell

// true

// "miss"

// Cell containing ship

// true

// "hit"

// This is a relatively small change, but it gives the rest of your application much more information.

// 2. Let the controller pass that information onwards
// Your playTurn() currently receives a boolean from opponent.receiveAttack().

// Instead, imagine it receiving "hit" or "miss".

// The controller can then:

// Check whether the attack was valid.

// Check the win condition.

// Advance the turn.

// Trigger the AI if necessary.

// Return the attack outcome to the view.

// One thing to be careful about: your current if (this.checkWinCondition()) return; returns undefined.

// If you start returning descriptive outcomes, you'll want to account for the winning condition rather than accidentally losing the attack result.

// 3. Keep the view relatively simple
// Your existing view method:


// javascript
// handleFoeBoardClicks (x, y) {
//     const result = this.controller.handleFoeBoardClicks(x, y);
//     if (!result) {
//         this.invalidFoeBoardMessage();
//         return;
//     }

//     this.updateGame();
// }
// Would conceptually become responsible for interpreting the outcome.

// For example:

// Invalid result → invalidFoeBoardMessage()

// Hit result → hitMessage()

// Miss result → missMessage()

// Then continue with your normal board update.

// Notice that the view doesn't need to know anything about ship, hit, or miss properties. It simply responds to the information returned by the controller.

// 4. One architectural consideration: Winning attacks
// There's one detail worth thinking about.

// Imagine the player attacks the final remaining ship cell.

// Your controller processes the attack, identifies that the game has been won, and changes the game state to "finish".

// You still want the view to know that the attack was a hit.

// This is why I'd favour returning an object over a simple string.

// For example, your controller could eventually return something conceptually like:


// javascript
// {
//     valid: true,
//     outcome: 'hit',
//     gameFinished: true
// }
// This gives the view enough information to handle both messages appropriately.

// You could even introduce "sunk" as another outcome later.

// My suggested direction
// I'd make the changes in this order:

// Adjust receiveAttack() so it returns the attack outcome.

// Adjust playTurn() so it preserves and returns that outcome.

// Make sure the controller's public click-handling method passes the result onwards.

// Adjust your view's handleFoeBoardClicks() to interpret the result.

// Leave updateBoard() and updateCell() exactly as they are.

// The biggest takeaway: Your Gameboard knows what happened, your Controller knows what it means for the game, and your View knows how to communicate it to the player.