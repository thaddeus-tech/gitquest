const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// ANSI Color Codes for Terminal
const colors = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    cyan: "\x1b[36m",
    bold: "\x1b[1m"
};

let player = {
    name: "",
    hp: 100,
    maxHp: 100,
    level: 1,
    score: 0,
    weapon: "Keyboard"
};

const monsters = [
    { name: "Bug", hp: 20, dmg: 5 },
    { name: "Segmentation Fault", hp: 35, dmg: 10 },
    { name: "Infinite Loop", hp: 50, dmg: 15 },
    { name: "Spaghetti Code", hp: 65, dmg: 20 }
];

const bosses = [
    { name: "The Merge Conflict Dragon", hp: 150, dmg: 30 },
    { name: "Detached HEAD", hp: 200, dmg: 40 },
    { name: "The 404 Phantom", hp: 250, dmg: 50 }
];

function askQuestion(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

// Typing effect
async function typeText(text, speed = 15) {
    for (let i = 0; i < text.length; i++) {
        process.stdout.write(text[i]);
        await new Promise(r => setTimeout(r, speed));
    }
    console.log();
}

async function startGame() {
    console.clear();
    console.log(colors.cyan + colors.bold + `
    =========================================
       GITQUEST: THE INFINITE ADVENTURE
    =========================================
    ` + colors.reset);
    
    let name = await askQuestion("Enter your Hacker Name: ");
    player.name = name.trim() || "Anon";
    
    await typeText(`\nWelcome, ${player.name}. You have entered the Git Server.`);
    await typeText(`Your mission: Survive the infinite levels and reach the Core.\n`);
    
    gameLoop();
}

async function gameLoop() {
    while (player.hp > 0) {
        console.log(colors.yellow + `\n--- LEVEL ${player.level} ---` + colors.reset);
        
        // Check if it's a Boss level
        const isBossLevel = player.level % 5 === 0;
        let enemy;

        if (isBossLevel) {
            enemy = { ...bosses[Math.floor(Math.random() * bosses.length)] };
            // Scale boss hp based on level
            enemy.hp += (player.level * 10);
            enemy.dmg += (player.level * 2);
            console.log(colors.red + colors.bold + `⚠️  BOSS ENCOUNTER: A wild ${enemy.name} appears!` + colors.reset);
        } else {
            enemy = { ...monsters[Math.floor(Math.random() * monsters.length)] };
            // Scale normal monster hp based on level
            enemy.hp += (player.level * 5);
            enemy.dmg += player.level;
            console.log(colors.red + `A wild ${enemy.name} appears!` + colors.reset);
        }

        console.log(`[${enemy.name}] HP: ${enemy.hp} | Damage: ${enemy.dmg}`);
        
        // Combat Loop
        while (enemy.hp > 0 && player.hp > 0) {
            console.log(colors.green + `\n[You] HP: ${player.hp}/${player.maxHp} | Score: ${player.score}` + colors.reset);
            let action = await askQuestion(colors.cyan + "Action: [1] Attack [2] Heal [3] Run\n> " + colors.reset);

            if (action === "1") {
                let dmg = Math.floor(Math.random() * 20) + 10 + player.level; // 10-30 dmg + level
                enemy.hp -= dmg;
                console.log(colors.yellow + `You hit the ${enemy.name} with your ${player.weapon} for ${dmg} damage!` + colors.reset);
            } else if (action === "2") {
                let heal = Math.floor(Math.random() * 20) + 10;
                player.hp += heal;
                if (player.hp > player.maxHp) player.hp = player.maxHp;
                console.log(colors.green + `You drank a Coffee. Restored ${heal} HP!` + colors.reset);
            } else if (action === "3") {
                console.log(colors.yellow + "You tried to run, but the server blocks your escape!" + colors.reset);
            } else {
                console.log("Invalid command. The enemy attacks!");
            }

            // Enemy Turn
            if (enemy.hp > 0) {
                player.hp -= enemy.dmg;
                console.log(colors.red + `The ${enemy.name} attacks you for ${enemy.dmg} damage!` + colors.reset);
            }
        }

        if (player.hp <= 0) {
            console.clear();
            console.log(colors.red + colors.bold + `\n💀 GAME OVER 💀` + colors.reset);
            console.log(`You died at Level ${player.level} against ${enemy.name}.`);
            console.log(`Final Score: ${player.score}`);
            console.log("Push your code to GitHub to save your progress next time!");
            rl.close();
            process.exit();
        } else {
            // Level Up
            player.score += enemy.hp * 2;
            player.level++;
            player.hp += 20; // Heal a bit after each level
            if (player.hp > player.maxHp) player.maxHp += 10, player.hp = player.maxHp;

            if (isBossLevel) {
                await typeText(colors.green + colors.bold + `\n🏆 You defeated the Boss! The server drops a rare item.` + colors.reset);
                const loot = ["Vim Mastery", "Regex Glasses", "StackOverflow Scroll"];
                player.weapon = loot[Math.floor(Math.random() * loot.length)];
                await typeText(`You equipped: ${player.weapon}!`);
            } else {
                console.log(colors.green + `\n✅ You defeated the ${enemy.name}! Advanced to Level ${player.level}.` + colors.reset);
            }
        }
    }
}

startGame();
