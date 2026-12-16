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

// For your Odin Project, I'd recommend looking at GitHub Pages first.

// It provides free static website hosting directly from your GitHub repository.

// The workflow would be:

// You push your changes to GitHub from your current machine.

// GitHub automatically publishes your game.

// On your other machine, you open a URL in the browser.

// You can play and test your game without installing any development dependencies.

// You won't need administrator privileges on the new machine.

// 1. A quick look at your repository
// I checked your GitHub repository and noticed you're using Vite.

// Your package.json already has the necessary build script:

// npm run dev — development server.

// npm run build — creates the production version.

// npm run preview — previews the production build locally.

// You also have a package-lock.json, which is useful because GitHub Actions can use it to install the exact dependency versions needed for the build. 

// GitHub
// +1

// The important distinction is that GitHub will do the building for you on its own runner. Your other machine only needs a browser.

// 2. Configure Vite for GitHub Pages
// Because your repository is called odin_battleship, your eventual website URL will be:

// https://facaller.github.io/odin_battleship/

// Vite needs to know that your application is being hosted inside a repository subdirectory rather than at the root of a domain. 

// Vite

// Create a vite.config.js file in your project root (if you don't already have one).

// Its configuration should include:


// javascript
// import { defineConfig } from 'vite';

// export default defineConfig({
//     base: '/odin_battleship/'
// });
// 3. Set up automatic deployment
// This is where GitHub Actions comes in.

// In your repository, create the following folder structure:


// text
// .github/
//     workflows/
//         deploy.yml
// Inside deploy.yml, add:


// yaml
// name: Deploy Battleship

// on:
//   push:
//     branches: [main]
//   workflow_dispatch:

// permissions:
//   contents: read
//   pages: write
//   id-token: write

// concurrency:
//   group: pages
//   cancel-in-progress: true

// jobs:
//   deploy:
//     environment:
//       name: github-pages
//       url: ${{ steps.deployment.outputs.page_url }}
//     runs-on: ubuntu-latest

//     steps:
//       - name: Checkout
//         uses: actions/checkout@v4

//       - name: Setup Node
//         uses: actions/setup-node@v4
//         with:
//           node-version: 22
//           cache: npm

//       - name: Install dependencies
//         run: npm ci

//       - name: Build
//         run: npm run build

//       - name: Setup Pages
//         uses: actions/configure-pages@v5

//       - name: Upload artifact
//         uses: actions/upload-pages-artifact@v3
//         with:
//           path: './dist'

//       - name: Deploy
//         id: deployment
//         uses: actions/deploy-pages@v4
// This workflow will:

// Detect a push to your main branch.

// Install your dependencies on GitHub's runner.

// Build your Vite application.

// Publish the generated dist folder to GitHub Pages.

// The versions above illustrate the workflow structure; I'd use the current versions from Vite's official deployment example when setting it up. 

// Vite

// 4. Enable GitHub Pages
// Once you've committed and pushed those changes:

// Open your GitHub repository.

// Navigate to Settings.

// Select Pages in the sidebar.

// Under Build and deployment, change the Source dropdown to GitHub Actions.

// Blogging on GitHub Pages with minimal effort - Gwenneg’s blog
 
// 5. Save if prompted.

// 5. Test your deployment
// Go to the Actions tab in your repository.

// You should see your Deploy Battleship workflow running.

// Automate deployment of Pelican Website to GitHub Pages · CloudBytes/dev
 
// Once it finishes successfully, visit:

// Your Battleship game

// https://facaller.github.io/odin_battleship/ 

// You can bookmark that URL on your other machine.

// A couple of things worth knowing
// Every push to main will trigger another deployment.

// You don't need to commit your node_modules folder.

// Your new machine doesn't need Node.js, npm, or VS Code to play the game.

// GitHub Pages hosts static websites, so it won't run a Node.js backend. Your current client-side Battleship game is well suited to this approach.

// One distinction: this gives you a deployed version to test, not a live development environment. You'll still make changes on your development machine and push them to GitHub.

// My recommendation: Set this up. It's a great little addition to your Odin Project workflow, and you'll also gain some experience with CI/CD (Continuous Integration and Continuous Deployment).