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

    updateBoard (grid, gridContainer) {
        grid.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                const cellElement = gridContainer.querySelector(
                    `.cell[data-row="${rowIndex}"][data-col="${colIndex}"]`
                );

                if (!cellElement) return;

                cellElement.classList.toggle('hit', cell.hit);
                cellElement.classList.toggle('miss', cell.miss);
                cellElement.classList.toggle('ship', cell.ship);
            });
        });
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

                this.handleBoardClicks (x, y);
            }
        });

        const foeBoard = this.elements.foeBoard;
        foeBoard.addEventListener('click', (e) => {
            const cell = e.target;

            if (cell.matches('.cell')) {
                const x = Number(cell.dataset.row);
                const y = Number(cell.dataset.col);

                this.handleBoardClicks (x, y);
            }
        });
    }
//need to distinguish betwee nboards here
// haha wut
    handleBoardClicks (x, y) {
        const result = this.controller.handleBoardClicks(x, y);
        if (!result) return;
        console.log(`x = ${x} y = ${y}`);

        this.updateAllyBoard();
        this.updateFoeBoard();
    }
}

// Let's break it down without giving you the solution.

// 1. Look at your event listeners
// You have two separate event listeners:

// One attached to allyBoard.

// One attached to foeBoard.

// Both call:


// js
// this.handleBoardClicks(x, y);
// Here's something to think about:

// When handleBoardClicks() is called, does it have any information about which board triggered the event?

// Currently, you're passing only the coordinates.

// Imagine clicking cell (2, 3) on the foe board. How would handleBoardClicks() know that those coordinates came from the foe board rather than the ally board?

// That's the first thing I'd investigate.

// 2. Is .closest() the right approach?
// .closest() is useful when:

// You have nested elements inside your clickable cells.

// You want to identify the nearest parent matching a selector.

// However, it doesn't inherently solve the problem of distinguishing between your two boards.

// Your idea of using an if check is worth exploring, though.

// 3. Look at your controller
// I'd pay particular attention to this line:


// js
// const result = this.controller.handleBoardClicks(x, y);
// Ask yourself:

// Does the controller know which player is performing the action?

// Does it know which grid should receive the modification?

// Are you distinguishing between the attacking player and the target player?

// 4. One guiding question
// Rather than changing updateBoard(), try answering this:

// If I pass (2, 3) to my controller, what tells it whether to modify the ally grid or the foe grid?

// I think investigating that question will lead you to the underlying issue.

// Your updateBoard() method looks reasonably structured. I'd leave it alone for now and investigate the information being passed between your view and controller.