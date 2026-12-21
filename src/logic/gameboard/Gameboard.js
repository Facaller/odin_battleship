import { Ship } from "../ship/Ship.js";
export class GameBoard {
    constructor () {
        this.rows     = 10;
        this.cols     = 10;
        this.fleet    = [];
        this.barracks = [];
        this.shipHp   = [7, 5, 5, 4, 4, 3, 2];
        this.orientation = 'horizontal';

        this.grid = Array.from({ length: this.rows }, () => 
            Array.from({ length: this.cols }, () => ({
                hit:  false,
                miss: false,
                ship: null,
            }))
        );
    }

    getGridCopy () {
        const gridCopy = this.grid.map(row => 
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
        
        return gridCopy;
    }

    getAvailableAttackCoords () {
        const availableCoords = [];

        this.grid.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                if (!cell.hit && !cell.miss) {
                    availableCoords.push([rowIndex, colIndex]);
                }
            });
        });
        console.log(
            'Available coordinates:',
            availableCoords.length
        );

        return availableCoords;
    }

    validateCoords (x, y) {
        if (x >= this.rows || x < 0) return false;
        if (y >= this.cols || y < 0) return false;
        return true;
    }

    validateShipCoords (ship, x, y) {
        if (this.orientation === 'horizontal') {
            if (x + ship.length > this.rows) return false;
            
            for (let i = 0; i < ship.length; i++) {
                if (this.grid[x + i][y].ship !== null) return false;
            }
        } else {
            if (y + ship.length > this.cols) return false;

            for (let i = 0; i < ship.length; i++) {
                if (this.grid[x][y + i].ship !== null) return false;
            }
        }
        return true;
    }

    validateCoordAction (x, y) {
        if (this.grid[x][y].hit  === true ||
            this.grid[x][y].miss === true 
        ) {
            console.log('validate action is false')
            return false;
        }
        console.log('validate action is true')
        return true;
    }

    createRandomCoords () {
        const randomRowIndex = Math.floor(Math.random() * this.grid.length);
        const randomRow      = this.grid[randomRowIndex];
        const randomColIndex = Math.floor(Math.random() * randomRow.length);

        return [randomRowIndex, randomColIndex];
    }

    setOrientation (direction) {
        this.orientation = direction;
    }

    toggleOrientation () {
        const direction = this.orientation === 'horizontal' 
        ? 'vertical' 
        : 'horizontal';
        
        this.setOrientation(direction);
    }

    randomizeOrientation () {
        const random = Math.floor(Math.random() * 10);
        if (random % 2 === 0) {
            this.setOrientation('horizontal');
        } else {
            this.setOrientation('vertical');
        }
    }

    createShip (hp) {
        return new Ship(hp);
    }

    placeShip (x, y) {
        const ship = this.barracks[0];

        if (!this.validateCoords(x, y)) return false;
        if (!this.validateShipCoords(ship, x, y)) return false;

        if (this.orientation === 'horizontal') {
            for (let i = 0; i < ship.length; i++) {
                this.grid[x + i][y].ship = ship;
            }
        } else {
            for (let i = 0; i < ship.length; i++) {
                this.grid[x][y + i].ship = ship;
            }
        }

        this.deployShip();
        return true;
    }

    placeShipRandomly () {
        let success = false;
        
        while (!success) {
            const [x, y] = this.createRandomCoords();
            success = this.placeShip(x, y);
        }
    }

    extendBarracks (ship) {
        this.barracks.push(ship);
    }

    deployShip () {
        const deployedShip = this.barracks.shift();
        this.fleet.push(deployedShip);
    }

    initialiseBarracks () {
        this.shipHp.forEach(hp => {
            const newShip = this.createShip(hp);
            this.extendBarracks(newShip);
        });
    }

    deployFleet () {
        while (this.barracks.length > 0) {
            this.randomizeOrientation();
            this.placeShipRandomly();
        }

        if (this.barracks.length === 0) return true;
    }

    checkFleet () {
        if (this.barracks.length === 0 && this.fleet.length === 7) return true;
        
        return false;
    }

    receiveAttack (x, y) {
        if (!this.validateCoords(x, y)) return false;
        if (!this.validateCoordAction(x, y)) return false;
        
        if (this.grid[x][y].ship === null) {
            this.missedAttack(x, y)
        } else {
            this.grid[x][y].hit = true;
            this.grid[x][y].ship.isHit();
            this.grid[x][y].ship.isSunk();
        }

        return true;
    }

    missedAttack (x, y) {
        this.grid[x][y].miss = true;
    }

    allShipsSunk () {
        if (this.fleet.some(ship => ship.sunk === false)) return false;
        return true;
    }
}

// . Your Gameboard should own its grid operations
// Your Gameboard is responsible for maintaining the board and its state.

// That makes it the natural place for methods that retrieve or represent information about its grid.

// Your controller should coordinate interactions between the game components, rather than manage the internal structure of the board.

// I'd therefore lean towards this separation:

// Component

// Responsibility

// Gameboard

// Maintains the grid and provides grid representations.

// Controller

// Requests grid representations and passes them to the DOM or AI.

// AI

// Selects valid coordinates and generates attacks.

// DOM

// Displays the board using the information supplied by the controller.

// 2. Can you use one grid-copy method for both?
// Absolutely.

// Your existing getPlayerGrid() already does something useful: it creates a separate representation of the board without exposing the original cell objects.

// You could have your Gameboard provide this representation, and then let the controller decide how to use it.

// For example:

// The DOM receives the complete grid, including hit, miss and ship information.

// The AI receives the grid information it needs to identify available attack coordinates.

// One important consideration: your existing method copies the ship information too. Your AI probably doesn't need that information just to determine whether a cell has already been attacked.

// You could eventually make the information returned to each consumer more specific.

// 3. Looking at your current AI method
// Your generateCoords() method is perfectly fine as a starting point.

// It generates two random numbers between 0 and 9.

// However, there's one limitation:

// It doesn't know whether the generated coordinates have already been attacked.

// Imagine your AI generates coordinates [3, 5], but that cell has already been hit.

// Your AI needs some way of recognising that the coordinates aren't valid before executing the attack.

// There are two approaches:

// Random generation with validation: Generate coordinates, check the corresponding cell, and generate again if it's unavailable.

// Available-cell selection: Identify all available cells first, then randomly select one of them.

// Both approaches work. The second avoids repeatedly generating coordinates that have already been used.

// 4. My recommendation for your architecture
// I'd aim for something like this conceptually:

// Gameboard

// Maintains grid and provides grid information

// Controller

// Requests grid information and coordinates game interactions

// DOM

// Displays the board

// AI

// Selects valid attacks

// This keeps responsibilities nicely separated.

// One thing I'd like you to consider
// Before you refactor, there's an important distinction between copying a grid and generating available coordinates.

// Your AI doesn't actually need a copy of the grid to generate valid attacks. It needs a collection of valid coordinates.

// That could eventually be a much simpler solution.

// My suggestion: Keep your existing getPlayerGrid() functionality, move it into Gameboard, and then consider a separate method that returns available attack coordinates.

// That way, the DOM and AI each receive exactly what they need, without either having to manipulate the other's data.

// I'd avoid implementing both methods just yet, though. Let's get the responsibilities right first!