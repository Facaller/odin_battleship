export class Computer {
    constructor (player, opponent) {
        this.player   = player;
        this.opponent = opponent;
    }

    getAvailableAttackCoords () {
        return this.opponent.getAvailableAttackCoords();
    }

    generateCoords () {
        const attackCoords = this.getAvailableAttackCoords();
        
        if (attackCoords.length === 0) return null;
        
        const index = Math.floor(Math.random() * attackCoords.length);
        console.log('AI selected:', attackCoords[index]);
        return attackCoords[index];
    }
}

// Yes! And this is where I want you to look carefully at your object references. I'm not inferring it randomly; it's visible in the code you've shared.

// Let's trace it.

// 1. The AI generates coordinates from Player 2
// Your constructor:


// javascript
// this.player2 = new Player();
// this.computer = new Computer(this.player2);
// And your Computer:


// javascript
// getAvailableAttackCoords () {
//     return this.player.getAvailableAttackCoords();
// }
// So the AI gets its available coordinates from Player 2's board.

// 2. The AI attacks Player 1
// Your nextTurn() switches the turn to Player 2.

// Then:


// javascript
// const opponent = this.getOpponent(this.gameState.turn);
// If getOpponent() returns the other player, opponent is Player 1.

// You then call:


// javascript
// opponent.receiveAttack(a, b);
// Which means you're updating Player 1's board.

// 3. Here's the important distinction
// AI coordinate selection

// Player 2's board

// AI reads available coordinates
// Coordinates passed to receiveAttack()

// Player 1's board

// AI attack is recorded here
// Now, here's the question I want you to answer:

// If the AI reads available coordinates from Player 2's board, but records its attacks on Player 1's board, what happens to Player 2's available coordinate list after an AI attack?

// And more importantly, what happens when the AI asks for that list again?

// I think you may have just found the heart of the problem. I'll let you connect the final dots!


// Okay now I'm confused. Can you break it down even more for me please without giving me the answer directly?

// I'll try an repeat what I understand. I've been using Player2's board as my source of truth for AI attacks, but I should have been using Player1 since that is where the list of available attacks actually live. In thinking about it now, I'm also wondering what is actually happening to Player2's board. It makes me think of a different bug that I encountered as the turns went on. Certain cells on Player2's board wouldn't allow me to click them despite being available to be clicked. I surmise this might be linked to this particular mixup too!

// So basically I was removing available cells from Player2's board, stopping Player1 from attacking those cells when they were actually available to be attacked.

// You're actually making a really important connection. And I think the confusion is coming from one fundamental concept: whose board represents the history of whose attacks?

// Let's slow right down.

// 1. Think about the two boards
// You have two players:

// Player 1: Human.

// Player 2: AI.

// Each player owns a board. But those boards serve two purposes:

// They contain that player's ships.

// They record attacks received by that player.

// That second purpose is particularly important.

// 2. Follow a single round
// Imagine Player 1 attacks coordinate [0, 0].

// What happens?


// javascript
// opponent.receiveAttack(x, y);
// Since Player 1 is attacking, opponent is Player 2.

// Therefore:

// Player 2's board records the attack.

// Player 2's cell gets marked as hit or missed.

// Now the AI takes its turn.

// The AI selects a coordinate and attacks Player 1.

// Again:


// javascript
// opponent.receiveAttack(a, b);
// This time, opponent is Player 1.

// Therefore:

// Player 1's board records the attack.

// Player 1's cell gets marked as hit or missed.

// 3. Here's where I want you to pause
// Let's look at your AI constructor again:


// javascript
// this.computer = new Computer(this.player2);
// And consider what you've established:


// javascript
// getAvailableAttackCoords () {
//     return this.player.getAvailableAttackCoords();
// }
// The AI is consulting Player 2's board.

// But think about our previous example.

// When the AI attacks Player 1, which board receives the record of that attack?

// And consequently, which board's available coordinates should the AI be consulting to avoid repeating an attack?

// 4. Your other bug is an interesting clue!
// You mentioned that certain cells on Player 2's board wouldn't allow you to click them despite being available.

// I wouldn't dismiss that observation.

// It could be related to the same underlying issue: the two boards are tracking different histories, but somewhere in your application you're treating them as though they're interchangeable.

// One little exercise
// Before changing any code, complete these two sentences:

// When Player 1 attacks, the attack is recorded on ______'s board.

// When Player 2 (AI) attacks, the attack is recorded on ______'s board.

// Then ask yourself:

// Which player's board should the AI consult when generating its next attack?

// I think you now have almost everything you need to solve this yourself. And importantly, you've potentially connected two seemingly unrelated bugs to the same underlying misunderstanding. That's excellent debugging.