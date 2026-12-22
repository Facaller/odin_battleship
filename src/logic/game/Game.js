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

// Exactly! You've got it. 🎯

// And I think your revised diagnosis is much stronger than your original one.

// You've identified a board-reference mismatch, rather than a problem with coordinate indexing or array filtering.

// Let's confirm your reasoning:

// Player 1 attacks → Player 2's board records the attack.

// Player 2 (AI) attacks → Player 1's board records the attack.

// Therefore, when the AI generates its next attack, it needs to consult Player 1's board to determine which coordinates have already been attacked.

// Do you need to rewrite your methods?
// Probably not!

// Your existing logic in:

// getAvailableAttackCoords()

// generateCoords()

// validateCoordAction()

// receiveAttack()

// appears fundamentally sound based on what you've shown.

// The issue seems to be which Player object you're passing into your Computer constructor.

// I'd investigate that reference first rather than rewriting your methods.

// One final thought
// Remember your other bug, where certain cells on Player 2's board couldn't be clicked?

// This same mismatch could explain that too, depending on how your UI determines cell availability.

// I'd fix the reference, then test both:

// Whether the AI stops repeating attacks.

// Whether Player 2's board becomes clickable in the expected places.

// You've done some genuinely good debugging here. You started with a suspicion about stale state and worked your way towards understanding object references and state ownership. That's exactly the kind of reasoning that makes you a better developer.

// ***********************************************************

// Great question. And there's a reasonably simple way to handle this without disrupting the rest of your architecture.

// I'd suggest separating the AI's identity from the board it needs to consult when choosing attacks.

// At the moment, your Computer constructor receives a Player object:


// javascript
// this.computer = new Computer(this.player2);
// That means this.player inside Computer represents Player 2.

// But there's no rule saying the Computer must use that same reference for every operation.

// Here's something to consider
// You could give your Computer access to both players:


// javascript
// export class Computer {
//     constructor (player, opponent) {
//         this.player = player;
//         this.opponent = opponent;
//     }
// }
// Then your controller could provide both references:


// javascript
// this.computer = new Computer(this.player2, this.player1);
// Now you have two distinct responsibilities:

// this.player: the AI's own player object.

// this.opponent: the player whose board the AI needs to attack.

// Your coordinate-generation logic could then consult the opponent's available coordinates.

// Why I like this approach
// It preserves the distinction between:

// Who the AI is.

// Whose board the AI is attacking.

// It also gives you flexibility if you later introduce a second human player or another AI.

// One thing to think about: Does your Computer class actually need the entire Player object, or does it only need access to certain Player methods?

// That's a useful design question to explore as your project grows.

// I wouldn't refactor everything just yet. Try this separation of responsibilities first and see how naturally it fits into your existing code.