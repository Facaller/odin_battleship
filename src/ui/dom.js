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
//  add status updates to individual methods where needed
    updateStatusMessage (message) {
        this.elements.status.textContent = message;
    }

//status & button methods

    updateGameStatus () {
        const state = this.controller.getGameState();

        switch (state.status) {
            case "strategy": 
                this.updateStatusMessage('Prepare for battle!')
                break;
            
            case "playing":
                this.updateStatusMessage('The battle is underway!')
                break;

            case "finish":
                this.updateStatusMessage(`A notable victory for ${state.winner}!`)
                break;

            default:
                break;
        }
    }

    gameStartStatus () {
        const gameStart = this.controller.startGame();

        if (!gameStart) {
            this.updateStatusMessage('Deploy all ships');
            return;
        } else {
            this.updateStatusMessage('Prepare for battle!');
        }
    }

    resetMethod () {
        //create new Game haha wut
    }

    aiToggle () {
        const aiToggle = this.controller.toggleBattleAi();

        if (!aiToggle) {
            this.updateStatusMessage('Battle is already underway')
            return;
        } else {
            this.updateStatusMessage('An artificial mind can be a formidable opponent');
        }
    }

    randomDeployment () {
        const randomDeployment = this.controller.createPlayerFleet();

        if (!randomDeployment) {
            this.updateStatusMessage('The time for strategy has passed');
            return;
        }
        
        this.updateGame();
    }

    toggleOrientation () {
        const success = this.controller.toggleOrientation();

        if (!success) {
            this.updateStatusMessage('The time for strategy has passed');
        } else {
            this.updateStatusMessage('Strategic placement confirmed');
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
                this.updateCell(cellElement, cell);
            });
        });
    }

    updateCell (cellElement, cell) {
        cellElement.classList.toggle('ship', cell.ship);
        cellElement.classList.toggle('hit', cell.hit);
        cellElement.classList.toggle('miss', cell.miss);
    }

    updateHitCell (cellElement, cell) {
        cellElement.classList.toggle('hit', cell.hit);
        this.updateStatusMessage('A fine shot');
    }

    updateMissCell (cellElement, cell) {
        cellElement.classList.toggle('miss', cell.miss);
        this.updateStatusMessage('Close, but no cigar');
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

    updateGame () {
        this.updateAllyBoard();
        this.updateFoeBoard();
        this.updateGameStatus();
    }

// events

    bindButtonEvents () {
        const start = this.elements.startBtn;
        start.addEventListener('click', () => {
            this.gameStartStatus();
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
//  use game state method to get the game state, then customise 
//  message based on the state of the game
    handleAllyBoardClicks (x, y) {
        const result = this.controller.handleAllyBoardClicks(x, y);
        if (!result) {
            this.updateStatusMessage('Friendly fire is not allowed');
            return;
        }

        this.updateGame();
    }

    handleFoeBoardClicks (x, y) {
        const result = this.controller.handleFoeBoardClicks(x, y);
        if (!result) {
            this.updateStatusMessage('No fraternizing with the enemy');
            return;
        }

        this.updateGame();
    }
}

// There is one architectural adjustment I'd recommend, though. It concerns separating game state management from DOM presentation and avoiding unnecessary coupling between methods.

// Let's break it down.

// 1. Your proposed architecture
// As I understand it, you're considering something like this:

// Board update methods

// updateAllyBoard() / updateFoeBoard()

// Higher-level status method

// Checks relevant game conditions

// gameStart()

// declareWinner()

// gameEnd()

// updateStatus()

// DOM presentation

// Updates what the player sees

// This is a perfectly reasonable structure for a project of this size.

// It gives you:

// Smaller, single-purpose methods.

// A central place for deciding which status messages are relevant.

// Less repetition across your board update methods.

// An easier place to expand the UI as the game develops.

// However, I'd make one distinction.

// 2. Separate game logic from UI logic
// Look at this method:


// javascript
// declareWinner (player) {
//     if (this.controller.checkWinCondition()) {
//         this.updateStatus(`${player} wins!`);
//     }
// }
// There is a slight architectural concern here.

// Your DOM controller is asking the game controller whether somebody has won.

// This isn't necessarily wrong, but consider the responsibility of each component:

// Game controller: Knows whether the game has ended and who won.

// DOM controller: Knows how to communicate that information to the player.

// Ideally, your DOM controller shouldn't need to determine whether the game has ended. It should receive that information.

// For example, your game controller could expose something like:


// javascript
// getGameState() {
//     return {
//         gameOver: this.gameOver,
//         winner: this.winner,
//         currentPlayer: this.currentPlayer
//     };
// }
// Then your DOM controller can consume that information.


// javascript
// updateGameStatus() {
//     const state = this.controller.getGameState();

//     if (state.gameOver) {
//         this.gameEnd(state.winner);
//         return;
//     }

//     // Other status conditions...
// }
// This is a subtle but meaningful improvement.

// You're moving towards a system where the game controller owns the truth, and the DOM controller presents that truth.

// That's a very useful architectural principle.

// 3. Your individual status methods are a good idea
// I would absolutely keep your individual methods.

// For example:


// javascript
// updateStatus(message) {
//     this.elements.status.textContent = message;
// }

// gameStart() {
//     this.updateStatus('Prepare for battle!');
// }

// gameEnd(winner) {
//     this.updateStatus(`${winner} wins!`);
// }

// deployShips() {
//     this.updateStatus('Deploy all ships');
// }

// changeTurn(player) {
//     this.updateStatus(`${player}'s turn`);
// }
// Each method represents a particular UI responsibility.

// There's nothing wrong with these methods being relatively simple. In fact, simple methods with clear intentions are generally preferable to one large method containing every possible DOM update.

// You could eventually have methods that also update buttons, disable controls, change CSS classes, and so on.

// For example, gameEnd() might eventually:

// Display the winner.

// Disable the attack buttons.

// Display a restart button.

// Remove the active-player indicator.

// Having a dedicated method makes that expansion much easier.

// 4. The higher-level method: I'd use a render/update approach
// Here's where I'd make the biggest adjustment to your proposal.

// Rather than thinking of it as a method that calls other status methods, think of it as a method that renders the current game state.

// For example:


// javascript
// updateGameStatus() {
//     const state = this.controller.getGameState();

//     if (!state.gameStarted) {
//         this.deployShips();
//         return;
//     }

//     if (state.gameOver) {
//         this.gameEnd(state.winner);
//         return;
//     }

//     this.changeTurn(state.currentPlayer);
// }
// Notice the early returns.

// They are useful because they establish priority.

// For example, if the game is over, you don't want the method continuing and displaying whose turn it is.

// This approach is perfectly sufficient for Battleship.

// You don't need an elaborate event-driven architecture, a state machine library, or a complicated observer pattern.

// 5. One thing I'd reconsider about your board update methods
// Currently:


// javascript
// updateAllyBoard() {
//     const allyGrid = this.controller.getPlayerOneGrid();
//     const allyBoard = this.elements.allyBoard;

//     this.updateBoard(allyGrid, allyBoard);
//     this.declareWinner('Foe');
// }
// And:


// javascript
// updateFoeBoard() {
//     const foeGrid = this.controller.getPlayerTwoGrid();
//     const foeBoard = this.elements.foeBoard;

//     this.updateBoard(foeGrid, foeBoard);
//     this.declareWinner('Ally');
// }
// I'd be inclined to remove declareWinner() from these methods.

// Why?

// Because updating a board and determining the game's status are two separate responsibilities.

// Consider what happens if you eventually introduce:

// A restart button.

// A randomised board deployment.

// A different rendering method.

// A computer opponent.

// Additional UI updates.

// You don't necessarily want every board-rendering operation to trigger game-status logic.

// Instead, I'd favour something like:


// javascript
// updateAllyBoard() {
//     const allyGrid = this.controller.getPlayerOneGrid();
//     const allyBoard = this.elements.allyBoard;

//     this.updateBoard(allyGrid, allyBoard);
// }

// updateFoeBoard() {
//     const foeGrid = this.controller.getPlayerTwoGrid();
//     const foeBoard = this.elements.foeBoard;

//     this.updateBoard(foeGrid, foeBoard);
// }
// Then let the method responsible for coordinating a completed game action call the relevant updates.

// For example:


// javascript
// updateGame() {
//     this.updateAllyBoard();
//     this.updateFoeBoard();
//     this.updateGameStatus();
// }
// This gives you a much clearer separation.

// 6. The architecture I'd aim for
// Here's how I'd organise the responsibilities:

// Game controller
// Game logic

// Tracks players and boards.

// Processes attacks.

// Determines whose turn it is.

// Determines whether the game has ended.

// Exposes the current game state.

// DOM controller
// Presentation

// Updates both boards.

// Updates status messages.

// Updates buttons and other UI elements.

// Responds to changes in game state.

// Individual UI methods
// gameStart()

// gameEnd()

// changeTurn()

// deployShips()

// updateStatus()

// The important relationship is:

// Game controller determines what is happening. DOM controller determines how to display it.

// That's the architectural separation I'd encourage you to maintain.

// 7. One final thought: don't over-engineer Battleship
// There's something I want to emphasise given where you are in The Odin Project.

// It's tempting to see every architectural improvement as an opportunity to introduce another abstraction, another method, or another layer of indirection.

// Resist that temptation.

// Your proposed structure, with a handful of individual status methods and one central method coordinating them, is more than sufficient.

// You don't need to introduce design patterns just because they're available.

// The real objective is to make the code:

// Predictable.

// Easy to understand.

// Easy to modify.

// Easy to test.

// Difficult to accidentally break.

// My recommendation: Go ahead with your proposed architecture, but make the higher-level method consume the game controller's current state rather than independently trying to determine what has happened. Also, keep board rendering separate from status rendering.