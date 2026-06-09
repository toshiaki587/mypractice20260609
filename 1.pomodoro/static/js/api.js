/**
 * API Communication Layer
 * Handles all API calls to the backend
 */

const API = {
    /**
     * Get current timer status
     */
    async getStatus() {
        try {
            const response = await fetch('/api/status');
            if (!response.ok) throw new Error('Failed to get status');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    },
    
    /**
     * Start the timer
     */
    async startTimer() {
        try {
            const response = await fetch('/api/start', { method: 'POST' });
            if (!response.ok) throw new Error('Failed to start timer');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    },
    
    /**
     * Pause the timer
     */
    async pauseTimer() {
        try {
            const response = await fetch('/api/pause', { method: 'POST' });
            if (!response.ok) throw new Error('Failed to pause timer');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    },
    
    /**
     * Reset the timer
     */
    async resetTimer() {
        try {
            const response = await fetch('/api/reset', { method: 'POST' });
            if (!response.ok) throw new Error('Failed to reset timer');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    },
    
    /**
     * Get today's statistics
     */
    async getStatistics() {
        try {
            const response = await fetch('/api/statistics');
            if (!response.ok) throw new Error('Failed to get statistics');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    }
};
