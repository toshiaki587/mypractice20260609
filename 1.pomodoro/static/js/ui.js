/**
 * UI Interaction Handler
 * Handles all DOM interactions and UI updates
 */

document.addEventListener('DOMContentLoaded', () => {
    initializeUI();
});

function initializeUI() {
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    
    // Event listeners
    startBtn.addEventListener('click', handleStart);
    pauseBtn.addEventListener('click', handlePause);
    resetBtn.addEventListener('click', handleReset);
    
    console.log('UI initialized');
}

async function handleStart() {
    const result = await API.startTimer();
    if (result) {
        updateTimerDisplay(result);
        updateButtonStates(true);
    }
}

async function handlePause() {
    const result = await API.pauseTimer();
    if (result) {
        updateTimerDisplay(result);
        updateButtonStates(false);
    }
}

async function handleReset() {
    const result = await API.resetTimer();
    if (result) {
        updateTimerDisplay(result);
        updateButtonStates(false);
    }
}

function updateTimerDisplay(data) {
    // To be implemented when backend is ready
    console.log('Updating timer display:', data);
}

function updateButtonStates(isRunning) {
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    
    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;
}

function updateStatistics(stats) {
    // To be implemented when backend is ready
    console.log('Updating statistics:', stats);
}
