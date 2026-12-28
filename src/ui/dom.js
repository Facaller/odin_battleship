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
        this.previousStatus = null;
        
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

//status & message update methods
    checkGameStatusChange () {
        const currentStatus = this.controller.getGameState().status;

        if (currentStatus === this.previousStatus) return;

        this.previousStatus = currentStatus;
        this.updateGameStatus();
    }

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
//  start here. Fix message conditions for hit and miss
    hitOnAllyBoardMessage (cell, x ,y) {
        const state = this.controller.getGameState();
        if (state.status !== "playing" && state.player !== "Player2") return; 
            
        if (cell[x][y].contains('hit')) {
            console.log('Hit on Ally board');
            this.updateStatusMessage('Right in the kisser.');
        }
    }

    missOnAllyBoardMessage (cell, x ,y) {
        const state = this.controller.getGameState();
        if (state.status !== "playing" && state.player !== "Player2") return; 
        
        if (cell[x][y].contains('miss')) {
            console.log('Miss on Ally board');
            this.updateStatusMessage('Just whizzed by.');
        } 
    }

    hitOnFoeBoardMessage (cell, x ,y) {
        const state = this.controller.getGameState();
        if (state.status !== "playing" && state.player !== "Player1") return;
        
        if (cell[x][y].contains('hit')) {
            console.log('Hit on Foe board');
            this.updateStatusMessage('A fine shot.');
        }
    }

    missOnFoeBoardMessage (cell, x ,y) {
        const state = this.controller.getGameState();
        if (state.status !== "playing" && state.player !== "Player1") return;
            
        if (cell[x][y].contains('miss')) {
            console.log('Miss on Foe board');
            this.updateStatusMessage('Close, but no cigar.');
        }
    }

    attackMissMessage (cell, x ,y) {
        this.missOnAllyBoardMessage(cell, x ,y);
        this.missOnFoeBoardMessage(cell, x ,y);
    }

    attackHitMessage (cell, x ,y) {
        this.hitOnAllyBoardMessage(cell, x ,y);
        this.hitOnFoeBoardMessage(cell, x ,y);
    }

    invalidAllyBoardMessage () {
        const state = this.controller.getGameState();
        
        switch (state.status) {
            case "strategy": 
                this.updateStatusMessage('You call that strategic placement?')
                break;
            
            case "playing":
                this.updateStatusMessage('Friendly fire is not allowed. Try again.')
                break;

            case "finish":
                this.updateStatusMessage(`The battle has already been decided...`)
                break;

            default:
                break;
        }
    }

    invalidFoeBoardMessage () {
        const state = this.controller.getGameState();
        
        switch (state.status) {
            case "strategy": 
                this.updateStatusMessage('No fraternizing with the enemy.')
                break;
            
            case "playing":
                this.updateStatusMessage('Shall I retrieve the scope for your next attempt?')
                break;

            case "finish":
                this.updateStatusMessage(`The battle has already been decided...`)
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
        this.checkGameStatusChange();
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
// start here I guess. Console errors, but basic idea to access the cell and check
// if it contains the required classes before showing the message
    bindBoardEvents () {
        const allyBoard = this.elements.allyBoard;
        allyBoard.addEventListener('click', (e) => {
            const cell = e.target;

            if (cell.matches('.cell')) {
                const x = Number(cell.dataset.row);
                const y = Number(cell.dataset.col);

                this.handleAllyBoardClicks (x, y);
                this.attackHitMessage(cell, x ,y);
                this.attackMissMessage(cell, x ,y);
            }
        });

        const foeBoard = this.elements.foeBoard;
        foeBoard.addEventListener('click', (e) => {
            const cell = e.target;

            if (cell.matches('.cell')) {
                const x = Number(cell.dataset.row);
                const y = Number(cell.dataset.col);
                
                this.handleFoeBoardClicks (x, y);
                this.attackHitMessage(cell, x ,y);
                this.attackMissMessage(cell, x ,y);
            }
        });
    }

    handleAllyBoardClicks (x, y) {
        const result = this.controller.handleAllyBoardClicks(x, y);
        if (!result) {
            this.invalidAllyBoardMessage();
            return;
        }

        this.updateGame();
    }

    handleFoeBoardClicks (x, y) {
        const result = this.controller.handleFoeBoardClicks(x, y);
        if (!result) {
            this.invalidFoeBoardMessage();
            return;
        }

        this.updateGame();
        this.hitOnFoeBoardMessage();
    }
}