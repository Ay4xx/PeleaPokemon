let pokemon1 = null;
let pokemon2 = null;
let currentTurn = 0; // 0 for pokemon1, 1 for pokemon2
let hp1 = 100;
let hp2 = 100;
let specialAttackCooldown1 = 0;
let specialAttackCooldown2 = 0;
let specialDefenseCooldown1 = 0;
let specialDefenseCooldown2 = 0;
let defenseActive1 = false;
let defenseActive2 = false;

const normalAttacks = ["Tackle", "Scratch", "Pound", "Quick Attack", "Headbutt"];
const specialAttacks = ["Thunderbolt", "Flamethrower", "Ice Beam", "Psychic", "Earthquake"];

document.addEventListener('DOMContentLoaded', loadPokemonList);
document.getElementById('startBattle').addEventListener('click', startBattle);

async function loadPokemonList() {
    try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1000');
        const data = await response.json();
        const datalist = document.getElementById('pokemonList');
        data.results.forEach(pokemon => {
            const option = document.createElement('option');
            option.value = pokemon.name;
            datalist.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading Pokémon list:', error);
    }
}

let battleActive = false;

async function startBattle() {
    const name1 = document.getElementById('pokemon1').value.toLowerCase();
    const name2 = document.getElementById('pokemon2').value.toLowerCase();
    if (!name1 || !name2) {
        alert('Por favor, ingresa los nombres de dos Pokémon.');
        return;
    }
    try {
        pokemon1 = await fetchPokemon(name1);
        pokemon2 = await fetchPokemon(name2);
        document.getElementById('name1').textContent = pokemon1.name;
        document.getElementById('img1').src = pokemon1.sprite;
        document.getElementById('name2').textContent = pokemon2.name;
        document.getElementById('img2').src = pokemon2.sprite;
        document.getElementById('selection').style.display = 'none';
        document.getElementById('battle').style.display = 'block';
        log('¡La batalla comienza!');
        updateUI();
        battleActive = true;
        // Start automatic battle
        setTimeout(autoBattle, 1000);
    } catch (error) {
        alert('Error al cargar los Pokémon. Verifica los nombres.');
    }
}

async function fetchPokemon(name) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!response.ok) throw new Error('Pokémon no encontrado');
    const data = await response.json();
    return {
        name: data.name,
        sprite: data.sprites.front_default
    };
}

function autoBattle() {
    if (!battleActive || hp1 <= 0 || hp2 <= 0) return;
    performAction();
    if (battleActive) {
        setTimeout(autoBattle, 2000); // Wait 2 seconds before next turn
    }
}

function performAction() {
    if (hp1 <= 0 || hp2 <= 0) return;
    const attacker = currentTurn === 0 ? pokemon1 : pokemon2;
    const defender = currentTurn === 0 ? pokemon2 : pokemon1;
    let damage = 0;
    let attackName = '';
    let message = `Turno de ${attacker.name}: `;

    // Randomly choose action
    const actions = ['attack', 'specialAttack', 'specialDefense'];
    const action = actions[Math.floor(Math.random() * actions.length)];

    if (Math.random() < 0.1) { // 10% chance to fail
        message += '¡Falló!';
        log(message);
        switchTurn();
        return;
    }

    if (action === 'attack') {
        attackName = normalAttacks[Math.floor(Math.random() * normalAttacks.length)];
        damage = Math.floor(Math.random() * 11) + 10; // 10-20
        message += `Usó ${attackName}, hizo ${damage} de daño.`;
    } else if (action === 'specialAttack') {
        if ((currentTurn === 0 && specialAttackCooldown1 > 0) || (currentTurn === 1 && specialAttackCooldown2 > 0)) {
            // If on cooldown, do normal attack instead
            attackName = normalAttacks[Math.floor(Math.random() * normalAttacks.length)];
            damage = Math.floor(Math.random() * 11) + 10;
            message += `Usó ${attackName}, hizo ${damage} de daño.`;
        } else {
            attackName = specialAttacks[Math.floor(Math.random() * specialAttacks.length)];
            damage = Math.floor(Math.random() * 11) + 20; // 20-30
            message += `Usó ${attackName}, hizo ${damage} de daño.`;
            if (currentTurn === 0) specialAttackCooldown1 = 3;
            else specialAttackCooldown2 = 3;
        }
    } else if (action === 'specialDefense') {
        if ((currentTurn === 0 && specialDefenseCooldown1 > 0) || (currentTurn === 1 && specialDefenseCooldown2 > 0)) {
            // If on cooldown, do normal attack instead
            attackName = normalAttacks[Math.floor(Math.random() * normalAttacks.length)];
            damage = Math.floor(Math.random() * 11) + 10;
            message += `Usó ${attackName}, hizo ${damage} de daño.`;
        } else {
            message += 'Usó Defensa Especial.';
            if (currentTurn === 0) {
                defenseActive1 = true;
                specialDefenseCooldown1 = 2;
            } else {
                defenseActive2 = true;
                specialDefenseCooldown2 = 2;
            }
        }
    }

    if (damage > 0) {
        if ((currentTurn === 0 && defenseActive2) || (currentTurn === 1 && defenseActive1)) {
            damage = Math.floor(damage / 2);
            message += ' (daño reducido por defensa)';
        }
        if (currentTurn === 0) {
            hp2 -= damage;
            if (hp2 < 0) hp2 = 0;
        } else {
            hp1 -= damage;
            if (hp1 < 0) hp1 = 0;
        }
    }

    log(message);
    updateCooldowns();
    if (hp1 <= 0 || hp2 <= 0) {
        endBattle();
    } else {
        switchTurn();
    }
    updateUI();
}

function updateCooldowns() {
    if (specialAttackCooldown1 > 0) specialAttackCooldown1--;
    if (specialAttackCooldown2 > 0) specialAttackCooldown2--;
    if (specialDefenseCooldown1 > 0) specialDefenseCooldown1--;
    if (specialDefenseCooldown2 > 0) specialDefenseCooldown2--;
    if (defenseActive1) defenseActive1 = false;
    if (defenseActive2) defenseActive2 = false;
}

function switchTurn() {
    currentTurn = 1 - currentTurn;
}

function updateUI() {
    document.getElementById('hp1').textContent = `HP: ${hp1}%`;
    document.getElementById('hp2').textContent = `HP: ${hp2}%`;
}

function log(message) {
    const logDiv = document.getElementById('log');
    logDiv.innerHTML += '<p>' + message + '</p>';
    logDiv.scrollTop = logDiv.scrollHeight;
}

function endBattle() {
    battleActive = false;
    const winner = hp1 <= 0 ? pokemon2 : pokemon1;
    document.getElementById('winnerImg').src = winner.sprite;
    document.getElementById('winner').style.display = 'block';
    log(`¡${winner.name} es el ganador!`);
}