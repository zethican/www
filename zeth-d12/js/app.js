// Application State
let currentCharacter = null;
let dungeonState = {
    turn: 1,
    roomsExplored: 0,
    torchTurns: 6,
    log: [],
    currentRoom: null,
    inCombat: false
};

// Initialize Application
function initializeApp() {
    console.log('Initializing Zeth d12 RPG...');
    
    // Navigation
    setupNavigation();
    
    // Character Creation
    setupCharacterCreation();
    
    // Dice Roller
    setupDiceRoller();
    
    // Dungeon Crawler
    setupDungeonCrawler();
    
    // Reference
    setupReference();
    
    // Install Button
    setupInstallButton();
    
    // Load saved character
    loadCharacter();
}

// Navigation
function setupNavigation() {
    const tabs = document.querySelectorAll('.tab');
    const views = document.querySelectorAll('.view');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const viewName = tab.dataset.view;
            
            tabs.forEach(t => t.classList.remove('active'));
            views.forEach(v => v.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(`${viewName}-view`).classList.add('active');
        });
    });
}

// Character Creation
function setupCharacterCreation() {
    if (!GAME_DATA) return;
    
    const packageSelect = document.getElementById('char-package');
    const attributeInputs = document.querySelector('.attribute-inputs');
    const skillCheckboxes = document.querySelector('.skill-checkboxes');
    
    // Populate packages
    GAME_DATA.character.creation.packages.forEach(pkg => {
        const option = document.createElement('option');
        option.value = pkg.key;
        option.textContent = `${pkg.key} - ${pkg.notes}`;
        packageSelect.appendChild(option);
    });
    
    // Create attribute inputs
    GAME_DATA.character.attributes.forEach(attr => {
        const div = document.createElement('div');
        div.className = 'attribute-box';
        div.innerHTML = `
            <label>${attr.label} (${attr.key})</label>
            <input type="number" 
                   class="attr-input" 
                   data-key="${attr.key}" 
                   min="-2" 
                   max="4" 
                   value="0">
        `;
        attributeInputs.appendChild(div);
    });
    
    // Create skill checkboxes
    GAME_DATA.character.skills.forEach(skill => {
        const div = document.createElement('div');
        div.className = 'skill-checkbox-item';
        div.innerHTML = `
            <input type="checkbox" 
                   id="skill-${skill.key}" 
                   class="skill-check" 
                   data-key="${skill.key}">
            <label for="skill-${skill.key}">
                ${skill.key} (${skill.linked_attribute}) - ${skill.notes}
            </label>
        `;
        skillCheckboxes.appendChild(div);
    });
    
    // Limit skill selection
    const skillChecks = document.querySelectorAll('.skill-check');
    skillChecks.forEach(check => {
        check.addEventListener('change', () => {
            const checked = document.querySelectorAll('.skill-check:checked').length;
            if (checked > 3) {
                check.checked = false;
                alert('You can only choose 3 starting skills!');
            }
        });
    });
    
    // Create character button
    document.getElementById('create-character-btn').addEventListener('click', createCharacter);
    
    // New character button
    document.getElementById('new-char-btn').addEventListener('click', () => {
        if (confirm('Create a new character? Current character will be lost.')) {
            currentCharacter = null;
            localStorage.removeItem('zeth_character');
            document.getElementById('character-creation').style.display = 'block';
            document.getElementById('character-sheet').style.display = 'none';
        }
    });
}

function createCharacter() {
    const name = document.getElementById('char-name').value.trim();
    if (!name) {
        alert('Please enter a character name!');
        return;
    }
    
    const packageKey = document.getElementById('char-package').value;
    if (!packageKey) {
        alert('Please select a starting package!');
        return;
    }
    
    // Get attributes
    const attributes = {};
    document.querySelectorAll('.attr-input').forEach(input => {
        attributes[input.dataset.key] = parseInt(input.value);
    });
    
    // Validate attribute array
    const attrValues = Object.values(attributes).sort((a, b) => a - b);
    const expectedArray = [-2, -1, 0, 1, 2, 4];
    if (JSON.stringify(attrValues) !== JSON.stringify(expectedArray)) {
        alert('Attributes must be: -2, -1, 0, +1, +2, +4 (one of each)');
        return;
    }
    
    // Get skills
    const skills = [];
    document.querySelectorAll('.skill-check:checked').forEach(check => {
        skills.push({
            key: check.dataset.key,
            ranks: 1
        });
    });
    
    if (skills.length !== 3) {
        alert('Please select exactly 3 skills!');
        return;
    }
    
    // Get package
    const pkg = GAME_DATA.character.creation.packages.find(p => p.key === packageKey);
    
    // Create character object
    currentCharacter = {
        name: name,
        package: packageKey,
        attributes: attributes,
        skills: skills,
        hp: {
            current: 10 + attributes.MGT,
            max: 10 + attributes.MGT
        },
        will: 10 + attributes.SPI,
        exhaustion: 0,
        inventory: pkg.gear.map(item => ({ name: item, slots: 1 })),
        silver: pkg.silver,
        attunedRelics: []
    };
    
    saveCharacter();
    displayCharacterSheet();
}

function displayCharacterSheet() {
    document.getElementById('character-creation').style.display = 'none';
    document.getElementById('character-sheet').style.display = 'block';
    
    // Name
    document.getElementById('sheet-name').textContent = currentCharacter.name;
    
    // HP and Will
    document.getElementById('current-hp').value = currentCharacter.hp.current;
    document.getElementById('max-hp').textContent = currentCharacter.hp.max;
    document.getElementById('will-value').textContent = currentCharacter.will;
    document.getElementById('exhaustion').value = currentCharacter.exhaustion;
    
    // HP change handler
    document.getElementById('current-hp').addEventListener('change', (e) => {
        currentCharacter.hp.current = parseInt(e.target.value);
        saveCharacter();
    });
    
    // Exhaustion handler
    document.getElementById('exhaustion').addEventListener('change', (e) => {
        currentCharacter.exhaustion = parseInt(e.target.value);
        saveCharacter();
    });
    
    // Attributes
    const attrsDisplay = document.getElementById('attrs-display');
    attrsDisplay.innerHTML = '';
    Object.entries(currentCharacter.attributes).forEach(([key, value]) => {
        const attr = GAME_DATA.character.attributes.find(a => a.key === key);
        const div = document.createElement('div');
        div.className = 'attribute-box';
        div.innerHTML = `
            <label>${attr.label}</label>
            <div class="stat-value">${value >= 0 ? '+' : ''}${value}</div>
        `;
        attrsDisplay.appendChild(div);
    });
    
    // Skills
    displaySkills();
    
    // Inventory
    displayInventory();
    
    // Relics
    displayRelics();
    setupRelicAttunement();
}

function displaySkills() {
    const skillsDisplay = document.getElementById('skills-display');
    skillsDisplay.innerHTML = '';
    
    currentCharacter.skills.forEach(skill => {
        const skillData = GAME_DATA.character.skills.find(s => s.key === skill.key);
        const attrBonus = currentCharacter.attributes[skillData.linked_attribute];
        const totalBonus = attrBonus + skill.ranks;
        
        const div = document.createElement('div');
        div.className = 'skill-item';
        div.innerHTML = `
            <span class="skill-name">${skill.key} (${skill.ranks})</span>
            <span class="skill-bonus">${totalBonus >= 0 ? '+' : ''}${totalBonus}</span>
        `;
        skillsDisplay.appendChild(div);
    });
}

function displayInventory() {
    const inventoryList = document.getElementById('inventory-list');
    const slotsUsed = document.getElementById('slots-used');
    
    inventoryList.innerHTML = '';
    let totalSlots = 0;
    
    currentCharacter.inventory.forEach((item, index) => {
        totalSlots += item.slots;
        const li = document.createElement('li');
        li.className = 'inventory-item';
        li.innerHTML = `
            <span class="inventory-item-name">${item.name}</span>
            <span class="inventory-item-slots">${item.slots} slot${item.slots !== 1 ? 's' : ''}</span>
            <button onclick="removeInventoryItem(${index})">Remove</button>
        `;
        inventoryList.appendChild(li);
    });
    
    slotsUsed.textContent = totalSlots;
    
    // Add item handler
    document.getElementById('add-item-btn').onclick = () => {
        const name = document.getElementById('add-item-name').value.trim();
        const slots = parseInt(document.getElementById('add-item-slots').value);
        
        if (!name) {
            alert('Enter item name!');
            return;
        }
        
        if (totalSlots + slots > 10) {
            alert('Not enough inventory space!');
            return;
        }
        
        currentCharacter.inventory.push({ name, slots });
        document.getElementById('add-item-name').value = '';
        document.getElementById('add-item-slots').value = '1';
        saveCharacter();
        displayInventory();
    };
}

function removeInventoryItem(index) {
    currentCharacter.inventory.splice(index, 1);
    saveCharacter();
    displayInventory();
}

function displayRelics() {
    const attunedRelics = document.getElementById('attuned-relics');
    const attunementUsed = document.getElementById('attunement-used');
    
    attunedRelics.innerHTML = '';
    attunementUsed.textContent = currentCharacter.attunedRelics.length;
    
    currentCharacter.attunedRelics.forEach((relic, index) => {
        const relicData = GAME_DATA.magic.relics.find(r => r.key === relic.key);
        const div = document.createElement('div');
        div.className = 'relic-card';
        div.innerHTML = `
            <div class="relic-header">
                <span class="relic-name">${relicData.key}</span>
                <div class="relic-charges">
                    <button onclick="changeRelicCharges(${index}, -1)">-</button>
                    <span class="charge-display">${relic.charges}/${relicData.charges}</span>
                    <button onclick="changeRelicCharges(${index}, 1)">+</button>
                </div>
            </div>
            <div class="relic-effects">${relicData.effects.join(', ')}</div>
            <button onclick="unattuneRelic(${index})" style="margin-top:10px;" class="btn-secondary">Unattune</button>
        `;
        attunedRelics.appendChild(div);
    });
}

function setupRelicAttunement() {
    const relicSelect = document.getElementById('relic-select');
    relicSelect.innerHTML = '<option value="">Choose relic...</option>';
    
    GAME_DATA.magic.relics.forEach(relic => {
        const option = document.createElement('option');
        option.value = relic.key;
        option.textContent = `${relic.key} (Tier ${relic.tier})`;
        relicSelect.appendChild(option);
    });
    
    document.getElementById('attune-relic-btn').onclick = () => {
        const relicKey = relicSelect.value;
        if (!relicKey) {
            alert('Select a relic!');
            return;
        }
        
        if (currentCharacter.attunedRelics.length >= 2) {
            alert('Maximum attunement slots reached!');
            return;
        }
        
        const relicData = GAME_DATA.magic.relics.find(r => r.key === relicKey);
        currentCharacter.attunedRelics.push({
            key: relicKey,
            charges: relicData.charges
        });
        
        saveCharacter();
        displayRelics();
    };
}

function changeRelicCharges(index, delta) {
    const relic = currentCharacter.attunedRelics[index];
    const relicData = GAME_DATA.magic.relics.find(r => r.key === relic.key);
    
    relic.charges = Math.max(0, Math.min(relicData.charges, relic.charges + delta));
    saveCharacter();
    displayRelics();
}

function unattuneRelic(index) {
    currentCharacter.attunedRelics.splice(index, 1);
    saveCharacter();
    displayRelics();
}

// Dice Roller
function setupDiceRoller() {
    document.getElementById('roll-btn').addEventListener('click', rollD12);
    
    // Quick rolls
    document.querySelectorAll('[data-roll]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const rollType = e.target.dataset.roll;
            const die = e.target.dataset.die;
            
            if (rollType === 'damage' && die) {
                rollDamage(parseInt(die));
            } else if (rollType === 'reaction') {
                rollReaction();
            } else if (rollType === 'oracle') {
                rollOracle();
            }
        });
    });
}

function rollD12() {
    const modifier = parseInt(document.getElementById('roll-modifier').value) || 0;
    const hasEdge = document.getElementById('roll-edge').checked;
    
    let roll1 = Math.floor(Math.random() * 12) + 1;
    let roll2 = hasEdge ? Math.floor(Math.random() * 12) + 1 : null;
    let finalRoll = hasEdge ? Math.max(roll1, roll2) : roll1;
    let total = finalRoll + modifier;
    
    // Determine degree
    const TNs = GAME_DATA.core.resolution.target_numbers;
    let degree = 'Fail';
    let degreeClass = 'degree-fail';
    
    if (finalRoll === 12) {
        degree = 'Strong (Natural 12!)';
        degreeClass = 'degree-strong';
    } else if (total >= TNs[2]) {
        degree = 'Strong Success';
        degreeClass = 'degree-strong';
    } else if (total >= TNs[1]) {
        degree = 'Success';
        degreeClass = 'degree-success';
    } else if (total >= TNs[0]) {
        degree = 'Mixed Success';
        degreeClass = 'degree-mixed';
    } else if (finalRoll === 1) {
        degree = 'Critical Fail!';
        degreeClass = 'degree-fail';
    }
    
    displayRollResult(roll1, roll2, finalRoll, modifier, total, degree, degreeClass);
    addToRollHistory(`d12${modifier >= 0 ? '+' : ''}${modifier}${hasEdge ? ' (Edge)' : ''}`, total, degree);
}

function displayRollResult(roll1, roll2, finalRoll, modifier, total, degree, degreeClass) {
    const resultDiv = document.getElementById('roll-result');
    
    let rollDisplay = roll2 !== null ? 
        `🎲 ${roll1}, ${roll2} → <strong>${finalRoll}</strong>` : 
        `🎲 ${roll1}`;
    
    resultDiv.innerHTML = `
        <div class="roll-display">${rollDisplay}</div>
        <div class="roll-total">Total: ${total} ${modifier !== 0 ? `(${finalRoll}${modifier >= 0 ? '+' : ''}${modifier})` : ''}</div>
        <div class="roll-degree ${degreeClass}">${degree}</div>
    `;
}

function rollDamage(die) {
    const result = Math.floor(Math.random() * die) + 1;
    const resultDiv = document.getElementById('roll-result');
    resultDiv.innerHTML = `
        <div class="roll-display">🗡️ 1d${die}</div>
        <div class="roll-total">${result} damage</div>
    `;
    addToRollHistory(`1d${die} damage`, result, 'Damage');
}

function rollReaction() {
    const roll = Math.floor(Math.random() * 12) + 1;
    let reaction = '';
    
    if (roll <= 3) reaction = 'Hostile - attacks immediately';
    else if (roll <= 6) reaction = 'Wary - defensive, may flee';
    else if (roll <= 9) reaction = 'Neutral - indifferent unless provoked';
    else reaction = 'Open - willing to talk or trade';
    
    const resultDiv = document.getElementById('roll-result');
    resultDiv.innerHTML = `
        <div class="roll-display">🎭 ${roll}</div>
        <div class="roll-total">${reaction}</div>
    `;
    addToRollHistory('Reaction', roll, reaction);
}

function rollOracle() {
    const roll = Math.floor(Math.random() * 12) + 1;
    let result = '';
    
    if (roll <= 4) result = 'No';
    else if (roll <= 8) result = 'Maybe / Partial';
    else result = 'Yes';
    
    const resultDiv = document.getElementById('roll-result');
    resultDiv.innerHTML = `
        <div class="roll-display">🔮 ${roll}</div>
        <div class="roll-total">${result}</div>
    `;
    addToRollHistory('Oracle', roll, result);
}

function addToRollHistory(rollType, result, degree) {
    const historyList = document.getElementById('roll-history-list');
    const li = document.createElement('li');
    li.className = 'roll-history-item';
    li.innerHTML = `
        <span>${rollType}</span>
        <span><strong>${result}</strong> - ${degree}</span>
    `;
    historyList.insertBefore(li, historyList.firstChild);
    
    // Limit to 20 items
    while (historyList.children.length > 20) {
        historyList.removeChild(historyList.lastChild);
    }
}

// Dungeon Crawler
function setupDungeonCrawler() {
    document.getElementById('advance-turn-btn').addEventListener('click', advanceTurn);
    document.querySelector('.generate-room-btn').addEventListener('click', generateRoom);
    document.getElementById('end-combat-btn')?.addEventListener('click', endCombat);
}

function advanceTurn() {
    dungeonState.turn++;
    dungeonState.torchTurns = Math.max(0, dungeonState.torchTurns - 1);
    
    document.getElementById('turn-counter').textContent = dungeonState.turn;
    document.getElementById('torch-turns').textContent = dungeonState.torchTurns;
    
    if (dungeonState.torchTurns === 0) {
        addDungeonLog('⚠️ Your torch has burned out! You are in darkness (-2 to all checks).');
    }
    
    // Random encounter check
    const encounterRoll = Math.floor(Math.random() * 12) + 1;
    if (encounterRoll <= 2) {
        addDungeonLog('👹 You hear footsteps approaching... Roll for encounter!');
    }
}

function generateRoom() {
    const roll = Math.floor(Math.random() * 12) + 1;
    dungeonState.roomsExplored++;
    document.getElementById('rooms-explored').textContent = dungeonState.roomsExplored;
    
    let content = '';
    let roomDesc = '';
    
    // Room feature
    const featureRoll = Math.floor(Math.random() * 12) + 1;
    if (featureRoll <= 3) roomDesc = 'A damp chamber with moldy walls.';
    else if (featureRoll <= 6) roomDesc = 'Cracked stone walls with rubble scattered about.';
    else if (featureRoll <= 9) roomDesc = 'Ancient murals depicting forgotten battles.';
    else roomDesc = 'A strange altar stands in the center.';
    
    // Room contents
    if (roll <= 4) {
        content = '🔇 Empty';
        addDungeonLog(`Room ${dungeonState.roomsExplored}: ${roomDesc} The room is empty.`);
    } else if (roll <= 8) {
        content = '👹 Monster!';
        generateEncounter();
        addDungeonLog(`Room ${dungeonState.roomsExplored}: ${roomDesc} ${content}`);
    } else if (roll <= 10) {
        content = '⚠️ Trap!';
        const trapRoll = Math.floor(Math.random() * 12) + 1;
        let trapDesc = '';
        if (trapRoll <= 4) trapDesc = 'Poison dart trap (1d6 damage + save vs exhaustion)';
        else if (trapRoll <= 8) trapDesc = 'Pit trap (1d8 damage, prone)';
        else if (trapRoll <= 11) trapDesc = 'Alarm (triggers encounter check)';
        else trapDesc = 'Curse (random exhaustion or status)';
        addDungeonLog(`Room ${dungeonState.roomsExplored}: ${roomDesc} ${content} ${trapDesc}`);
    } else if (roll === 11) {
        content = '💎 Treasure!';
        const treasureRoll = Math.floor(Math.random() * 12) + 1;
        let treasure = '';
        if (treasureRoll <= 6) {
            const silver = (Math.floor(Math.random() * 6) + 1) * 10;
            treasure = `${silver} silver pieces`;
        } else if (treasureRoll <= 9) treasure = 'Weapon or armor';
        else if (treasureRoll <= 11) treasure = 'Valuable gems or art';
        else treasure = 'A mysterious relic!';
        addDungeonLog(`Room ${dungeonState.roomsExplored}: ${roomDesc} ${content} You find: ${treasure}`);
    } else {
        content = '✨ Special!';
        addDungeonLog(`Room ${dungeonState.roomsExplored}: ${roomDesc} ${content} Something unusual catches your eye...`);
    }
    
    const roomDisplay = document.getElementById('room-display');
    roomDisplay.innerHTML = `
        <p class="room-description">${roomDesc} ${content}</p>
        <div class="room-actions">
            <button class="btn-secondary generate-room-btn">Enter Next Room</button>
            <button class="btn-secondary" onclick="searchRoom()">Search Room</button>
        </div>
    `;
    
    document.querySelector('.generate-room-btn').addEventListener('click', generateRoom);
}

function generateEncounter() {
    const roll = Math.floor(Math.random() * 12) + 1;
    let enemies = [];
    
    if (roll <= 6) {
        const count = Math.floor(Math.random() * 3) + 1;
        enemies = Array(count).fill().map(() => ({
            name: 'Goblin Scout',
            hp: 6,
            maxHp: 6,
            attack: '+1, 1d6',
            armor: 'DR 1'
        }));
    } else if (roll <= 9) {
        const count = Math.floor(Math.random() * 6) + 1;
        enemies = Array(count).fill().map(() => ({
            name: 'Giant Rat',
            hp: 4,
            maxHp: 4,
            attack: '+0, 1d4',
            armor: 'DR 0'
        }));
    } else if (roll <= 11) {
        const count = Math.floor(Math.random() * 2) + 1;
        enemies = Array(count).fill().map(() => ({
            name: 'Skeleton Warrior',
            hp: 8,
            maxHp: 8,
            attack: '+2, 1d8',
            armor: 'DR 2'
        }));
    } else {
        enemies = [{
            name: 'Corrupted Knight (BOSS)',
            hp: 24,
            maxHp: 24,
            attack: '+3, 1d10+2',
            armor: 'DR 3'
        }];
    }
    
    dungeonState.inCombat = true;
    dungeonState.currentEncounter = enemies;
    displayEncounter();
}

function displayEncounter() {
    const encounterSection = document.getElementById('encounter-section');
    const encounterDisplay = document.getElementById('encounter-display');
    
    encounterSection.style.display = 'block';
    encounterDisplay.innerHTML = '';
    
    dungeonState.currentEncounter.forEach((enemy, index) => {
        const div = document.createElement('div');
        div.className = 'encounter-enemy';
        div.innerHTML = `
            <div class="enemy-header">
                <span class="enemy-name">${enemy.name}</span>
                <span class="enemy-hp">HP: <input type="number" value="${enemy.hp}" min="0" max="${enemy.maxHp}" onchange="updateEnemyHp(${index}, this.value)"> / ${enemy.maxHp}</span>
            </div>
            <div class="enemy-stats">
                <div>Attack: ${enemy.attack}</div>
                <div>Armor: ${enemy.armor}</div>
            </div>
        `;
        encounterDisplay.appendChild(div);
    });
}

function updateEnemyHp(index, value) {
    dungeonState.currentEncounter[index].hp = parseInt(value);
}

function endCombat() {
    dungeonState.inCombat = false;
    dungeonState.currentEncounter = null;
    document.getElementById('encounter-section').style.display = 'none';
    addDungeonLog('⚔️ Combat ended.');
}

function searchRoom() {
    const roll = Math.floor(Math.random() * 12) + 1;
    if (roll >= 8) {
        addDungeonLog('🔍 Your search reveals a hidden cache: 1d6×10 silver!');
    } else {
        addDungeonLog('🔍 Your search yields nothing of value.');
    }
}

function addDungeonLog(message) {
    const logList = document.getElementById('dungeon-log-list');
    const li = document.createElement('li');
    li.innerHTML = `
        <div class="log-turn">Turn ${dungeonState.turn}</div>
        <div>${message}</div>
    `;
    logList.insertBefore(li, logList.firstChild);
    
    // Limit to 50 entries
    while (logList.children.length > 50) {
        logList.removeChild(logList.lastChild);
    }
}

// Reference
function setupReference() {
    if (!GAME_DATA) return;
    
    // Equipment
    const equipmentRef = document.getElementById('equipment-reference');
    GAME_DATA.equipment.forEach(item => {
        const div = document.createElement('div');
        div.className = 'equipment-item';
        div.innerHTML = `
            <div class="item-name">${item.key}</div>
            <div class="item-details">
                ${item.price_silver}s | ${item.weight_slots} slot${item.weight_slots !== 1 ? 's' : ''}
            </div>
            <div class="item-tags">
                ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        `;
        equipmentRef.appendChild(div);
    });
    
    // Relics
    const relicsRef = document.getElementById('relics-reference');
    GAME_DATA.magic.relics.forEach(relic => {
        const div = document.createElement('div');
        div.className = 'relic-ref-item';
        div.innerHTML = `
            <div class="item-name">${relic.key}</div>
            <div class="item-details">
                Tier ${relic.tier} | ${relic.charges} charges | Recharge: ${relic.recharge}
            </div>
            <div class="item-details">${relic.effects.join(', ')}</div>
            <div class="item-tags">
                ${relic.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        `;
        relicsRef.appendChild(div);
    });
    
    // Creatures
    const creaturesRef = document.getElementById('creatures-reference');
    GAME_DATA.creatures.forEach(creature => {
        const div = document.createElement('div');
        div.className = 'creature-item';
        div.innerHTML = `
            <div class="item-name">${creature.key}</div>
            <div class="item-details">
                HP: ${creature.hp} | Armor: ${creature.armor} | Attack: ${creature.attack} | Morale: ${creature.morale}
            </div>
            <div class="item-details">${creature.special.join(', ')}</div>
        `;
        creaturesRef.appendChild(div);
    });
}

// Install Button
function setupInstallButton() {
    let deferredPrompt;
    const installBtn = document.getElementById('install-btn');
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.style.display = 'block';
    });
    
    installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response: ${outcome}`);
        deferredPrompt = null;
        installBtn.style.display = 'none';
    });
}

// Save/Load Character
function saveCharacter() {
    if (currentCharacter) {
        localStorage.setItem('zeth_character', JSON.stringify(currentCharacter));
    }
}

function loadCharacter() {
    const saved = localStorage.getItem('zeth_character');
    if (saved) {
        currentCharacter = JSON.parse(saved);
        displayCharacterSheet();
    }
}

// Make functions globally accessible
window.removeInventoryItem = removeInventoryItem;
window.changeRelicCharges = changeRelicCharges;
window.unattuneRelic = unattuneRelic;
window.updateEnemyHp = updateEnemyHp;
window.searchRoom = searchRoom;
