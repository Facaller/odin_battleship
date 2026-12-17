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

    getGridCopy (x, y) {
        return this.grid.filter(cell => 
            cell !== [x][y].miss 
            || cell !== [x][y].hit)
    }

//     1. Remember that your grid is a nested array
// Your this.grid has two levels:

// The outer array contains rows.

// Each row contains cell objects.

// When you call filter() directly on this.grid, you're iterating over rows, not individual cells.

// So your current callback's cell parameter actually represents an entire row.

// You'll need to account for both array levels to reach individual cells.

// 2. Your condition is comparing the wrong things
// Remember that each individual cell is an object:

// hit is a property of the cell.

// miss is a property of the cell.

// Neither property is the cell itself.

// Also, think carefully about your use of || (OR).

// Ask yourself:

// Should a cell be available if it hasn't been hit OR hasn't been missed?

// Or should it only be available if it hasn't been hit AND hasn't been missed?

// The second is what you're looking for.

// 3. One more thing: consider your return structure
// There's a design decision to make here.

// Do you want your AI to receive:

// A nested array that preserves the original row and column positions?

// A flat array containing only available cell objects?

// For an AI choosing a cell to attack, I'd lean towards a flat array containing available cells along with their coordinates.

// That way, your AI can select a cell and immediately know its row and column without having to reconstruct its position.

// You're very close. The main thing to understand is that filter() only operates on the immediate elements of the array it's called on. It doesn't automatically traverse nested arrays.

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
        console.log(`ship direction is ${direction}`);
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