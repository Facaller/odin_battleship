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
// adjust downstream according since everything will be broken now
    receiveAttack (x, y) {
        if (!this.validateCoords(x, y)) 
            return {
                valid: false,
                outcome: null
            };

        if (!this.validateCoordAction(x, y)) 
            return {
                valid: false,
                outcome: null
            };
        
        if (this.grid[x][y].ship === null) {
            this.missedAttack(x, y)
            
            return {
                valid: true,
                outcome: 'miss'
            };
        } else {
            this.grid[x][y].hit = true;
            this.grid[x][y].ship.isHit();
            this.grid[x][y].ship.isSunk();

            return {
                valid: true,
                outcome: 'hit'
            };
        }
    }

    missedAttack (x, y) {
        this.grid[x][y].miss = true;
    }

    allShipsSunk () {
        if (this.fleet.some(ship => ship.sunk === false)) return false;
        return true;
    }
}