// Game Data Loader
let GAME_DATA = null;

// Load game data from JSON
async function loadGameData() {
    try {
        const response = await fetch('zeth-d12-game.json');
        GAME_DATA = await response.json();
        console.log('Game data loaded successfully');
        return GAME_DATA;
    } catch (error) {
        console.error('Error loading game data:', error);
        // Fallback minimal data
        GAME_DATA = {
            game: { title: "Zeth d12 RPG" },
            core: {
                die: "d12",
                resolution: {
                    target_numbers: [5, 8, 11],
                    degrees: ["Fail", "Mixed", "Success", "Strong"]
                }
            },
            character: {
                attributes: [],
                skills: [],
                creation: { packages: [] }
            }
        };
        return GAME_DATA;
    }
}

// Initialize data on load
document.addEventListener('DOMContentLoaded', async () => {
    await loadGameData();
    initializeApp();
});
