/**
 * Timer Core Logic
 * Handles timer state and timing logic
 */

const Timer = {
    state: {
        isRunning: false,
        isPaused: false,
        timeRemaining: 25 * 60, // 25 minutes in seconds
        phase: 'work', // 'work' or 'break'
        sessionNumber: 1,
        totalSessions: 0,
        completedSessions: 0,
        totalTime: 0
    },
    
    /**
     * Format seconds to MM:SS format
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    },
    
    /**
     * Start the timer
     */
    start() {
        if (this.state.isRunning) return;
        this.state.isRunning = true;
        this.state.isPaused = false;
        console.log('Timer started');
    },
    
    /**
     * Pause the timer
     */
    pause() {
        if (!this.state.isRunning || this.state.isPaused) return;
        this.state.isPaused = true;
        console.log('Timer paused');
    },
    
    /**
     * Reset the timer
     */
    reset() {
        this.state.isRunning = false;
        this.state.isPaused = false;
        this.state.timeRemaining = 25 * 60;
        this.state.phase = 'work';
        this.state.sessionNumber = 1;
        console.log('Timer reset');
    },
    
    /**
     * Get current state
     */
    getState() {
        return { ...this.state };
    }
};
