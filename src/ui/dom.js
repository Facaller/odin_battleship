export class Elements {
    constructor () {
        this.gameBox   = document.querySelector('.game-box');
        this.allyBoard = document.querySelector('.ally-board');
        this.foeBoard  = document.querySelector('.foe-board');
        this.status    = document.querySelector('.status');

        this.startBtn  = document.querySelector('.start-btn');
        this.resetBtn  = document.querySelector('.reset-btn');
        this.aiBtn     = document.querySelector('.ai-btn');
        this.randomBtn = document.querySelector('.randomize-btn');
        this.rotateBtn = document.querySelector('.rotate-btn');
    }
}

export class Handler {
    constructor (controller) {
        this.controller = controller;
        this.elements = new Elements();
        
        this.init();
    }

    init () {
        this.bindButtonEvents();
        this.bindBoardEvents();
        this.renderAllyGrid();
        this.renderFoeGrid();
    }

    updateStatus (message) {
        this.elements.status.textContent = message;
    }

//status & button methods

    gameStart () {
        const gameStart = this.controller.startGame();

        if (!gameStart) {
            this.updateStatus('Deploy all ships');
            return;
        } else {
            this.updateStatus('Prepare for battle!');
        }
    }

    resetMethod () {
        //create new Game haha wut
    }

    aiToggle () {
        const aiToggle = this.controller.toggleBattleAi();

        if (!aiToggle) {
            this.updateStatus('Battle is already underway')
            return;
        } else {
            this.updateStatus('An artificial mind can be a formidable opponent');
        }
    }

    randomDeployment () {
        const randomDeployment = this.controller.createPlayerFleet();

        if (!randomDeployment) {
            this.updateStatus('The time for strategy has passed');
            return;
        } else {
            this.updateAllyBoard();
            this.updateFoeBoard();
            this.updateStatus('Fleet deployed');
        }
    }

    toggleOrientation () {
        const success = this.controller.toggleOrientation();

        if (!success) {
            this.updateStatus('The time for strategy has passed');
        } else {
            this.updateStatus('Strategic placement confirmed');
        }
    }

    renderGrid (grid, gridContainer) {
        grid.forEach((row, rowIndex) => {
            const rowElement = document.createElement('div');
            rowElement.classList.add('row');

            row.forEach((_, colIndex) => {
                const cellElement = document.createElement('div');
                cellElement.classList.add('cell');

                cellElement.dataset.row = rowIndex;
                cellElement.dataset.col = colIndex;

                rowElement.append(cellElement);
            })
            gridContainer.append(rowElement);
        });
    }

    renderAllyGrid () {
        const allyGrid  = this.controller.getPlayerOneGrid();
        const allyBoard = this.elements.allyBoard;

        this.renderGrid(allyGrid, allyBoard);
    }

    renderFoeGrid () {
        const foeGrid  = this.controller.getPlayerTwoGrid();
        const foeBoard = this.elements.foeBoard;

        this.renderGrid(foeGrid, foeBoard);
    }
//  issue might be here as boards are being updated
    updateBoard (grid, gridContainer) {
        grid.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                const cellElement = gridContainer.querySelector(
                    `.cell[data-row="${rowIndex}"][data-col="${colIndex}"]`
                );

                if (!cellElement) return;
                // if (cell.hit) cellElement.classList.add('hit');
                // if (cell.miss) cellElement.classList.add('miss');
                this.updateCell(cellElement, cell);
                // cellElement.classList.toggle('hit', cell.hit);
                // cellElement.classList.toggle('miss', cell.miss);
                
            });
        });
    }
//  Method to toggle classes accurately, remove from above.
//  All clicks are currently hits. Both hit and miss applied to click.
//  Need a guard for that
//  hit being applied when no ship is present

    updateCell (cellElement, cell) {
        if (!cellElement.classList.contains('ship')) {
            cellElement.classList.toggle('ship', cell.ship);
        }

        if (cellElement.classList.contains('ship') &&
            cellElement.classList.contains('hit')) {
                cellElement.classList.toggle('ship', cell.ship);
                cellElement.classList.toggle('hit', cell.hit);
                console.log('reach cell hit update');
        }

        if (!cellElement.classList.contains('ship') &&
            cellElement.classList.contains('miss')) {
                cellElement.classList.toggle('miss', cell.miss);
                console.log('reach cell miss update');
        }
    }

    updateAllyBoard () {
        const allyGrid  = this.controller.getPlayerOneGrid();
        const allyBoard = this.elements.allyBoard;

        this.updateBoard(allyGrid, allyBoard);
    }

    updateFoeBoard () {
        const foeGrid  = this.controller.getPlayerTwoGrid();
        const foeBoard = this.elements.foeBoard;

        this.updateBoard(foeGrid, foeBoard);
    }

// events

    bindButtonEvents () {
        const start = this.elements.startBtn;
        start.addEventListener('click', () => {
            this.gameStart();
        });

        const reset = this.elements.resetBtn;
        reset.addEventListener('click', () => {

        });

        const aiBtn = this.elements.aiBtn;
        aiBtn.addEventListener('click', () => {
            this.aiToggle();
        });

        const random = this.elements.randomBtn;
        random.addEventListener('click', () => {        
            this.randomDeployment();
        });

        const orientate = this.elements.rotateBtn;
        orientate.addEventListener('click', () => {
            this.toggleOrientation();
        });
    }

    bindBoardEvents () {
        const allyBoard = this.elements.allyBoard;
        allyBoard.addEventListener('click', (e) => {
            const cell = e.target;

            if (cell.matches('.cell')) {
                const x = Number(cell.dataset.row);
                const y = Number(cell.dataset.col);

                this.handleAllyBoardClicks (x, y);
            }
        });

        const foeBoard = this.elements.foeBoard;
        foeBoard.addEventListener('click', (e) => {
            const cell = e.target;

            if (cell.matches('.cell')) {
                const x = Number(cell.dataset.row);
                const y = Number(cell.dataset.col);
                
                this.handleFoeBoardClicks (x, y);
            }
        });
    }
// need to distinguish between boards here
// haha wut

    handleAllyBoardClicks (x, y) {
        const result = this.controller.handleAllyBoardClicks(x, y);
        if (!result) return;
        // console.log(`x = ${x} y = ${y}`);

        this.updateAllyBoard();
        this.updateFoeBoard();
    }

    handleFoeBoardClicks (x, y) {
        const result = this.controller.handleFoeBoardClicks(x, y);
        if (!result) return;
        // console.log(`x = ${x} y = ${y}`);

        this.updateAllyBoard();
        this.updateFoeBoard();
    }
}

// 1. Your current problem
// At the moment, both event listeners do exactly the same thing:


// javascript
// this.handleBoardClicks(x, y);
// Your controller receives coordinates, but has no idea which board generated the click.

// That's important because you have two fundamentally different interactions:

// Ally board: During strategy mode, the player places ships.

// Foe board: During playing mode, the player attacks the opponent.

// Your controller currently handles both interactions through game status:


// javascript
// handleBoardClicks (x, y) {
//     if (this.gameState.status === "strategy") {
//         const result = this.setShip(x, y);
//         if (result) {
//             this.startGame();
//         }
//         return result;
//     } else if (this.gameState.status === "playing") {
//         return this.playTurn(x, y);
//     }
// }
// The problem is that game status alone doesn't tell you which board was clicked.

// 2. Your idea: two separate methods
// I actually like this approach.

// For example, in your DOM module:


// javascript
// handleAllyBoardClick (x, y) {
//     const result = this.controller.handleAllyBoardClick(x, y);
//     if (!result) return;

//     this.updateAllyBoard();
//     this.updateFoeBoard();
// }

// handleFoeBoardClick (x, y) {
//     const result = this.controller.handleFoeBoardClick(x, y);
//     if (!result) return;

//     this.updateAllyBoard();
//     this.updateFoeBoard();
// }
// And your event listeners would call their respective methods.

// Your controller could then have two methods:


// javascript
// handleAllyBoardClick (x, y) {
//     if (this.gameState.status !== "strategy") return false;

//     const result = this.setShip(x, y);

//     if (result) {
//         this.startGame();
//     }

//     return result;
// }

// handleFoeBoardClick (x, y) {
//     if (this.gameState.status !== "playing") return false;

//     return this.playTurn(x, y);
// }
// Notice something?

// You've made the responsibilities explicit.

// The ally board handles ship placement. The foe board handles attacks.

// You no longer need to guess which board generated the event.

// 3. But there's another approach worth considering
// You could also retain a single controller method and pass an additional argument:


// javascript
// this.handleBoardClicks(x, y, 'ally');
// Or:


// javascript
// this.handleBoardClicks(x, y, 'foe');
// Then your controller decides what to do based on both the board and game status.

// This is also a perfectly valid design.

// However, I'd be inclined to use your two-method approach here because the interactions are conceptually different.

// 4. One thing I'd like you to think about
// Consider this question:

// Should the controller even allow ship placement when the player clicks the foe board?

// My answer would be no.

// That's why I lean towards having separate entry points into your controller.

// You're effectively enforcing the rules of your game at the controller level, rather than relying on the DOM to prevent incorrect interactions.

// My recommendation
// Go with two methods for now.

// Don't over-engineer this. You're learning to separate responsibilities, and this is a good opportunity to practise that.

// One final thought: notice how your controller is beginning to distinguish between what the player is trying to do (place a ship or attack) rather than simply where the player clicked.

// That's a useful design principle to carry into the rest of your Battleship project.

// You're not taking a shortcut. You're making the intent of your code clearer.