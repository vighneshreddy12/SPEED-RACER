// API utility functions for the car game
class GameAPI {
    constructor() {
        this.baseURL = window.location.origin;
    }
    
    async fetchWithErrorHandling(url, options = {}) {
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    async getLeaderboard() {
        try {
            return await this.fetchWithErrorHandling(`${this.baseURL}/api/leaderboard`);
        } catch (error) {
            // Fallback to local storage if server is not available
            return this.getLocalLeaderboard();
        }
    }
    
    async saveScore(playerName, score) {
        try {
            return await this.fetchWithErrorHandling(`${this.baseURL}/api/scores`, {
                method: 'POST',
                body: JSON.stringify({
                    player_name: playerName,
                    score: score
                })
            });
        } catch (error) {
            // Fallback to local storage if server is not available
            return this.saveLocalScore(playerName, score);
        }
    }
    
    async getPlayerStats(playerName) {
        try {
            return await this.fetchWithErrorHandling(`${this.baseURL}/api/player/${encodeURIComponent(playerName)}`);
        } catch (error) {
            return null;
        }
    }
    
    // Local storage fallback methods
    getLocalLeaderboard() {
        const scores = JSON.parse(localStorage.getItem('localScores') || '[]');
        return scores.sort((a, b) => b.score - a.score).slice(0, 10);
    }
    
    saveLocalScore(playerName, score) {
        const scores = JSON.parse(localStorage.getItem('localScores') || '[]');
        scores.push({
            player_name: playerName,
            score: score,
            date: new Date().toISOString()
        });
        
        // Keep only top 50 scores locally
        const sortedScores = scores.sort((a, b) => b.score - a.score).slice(0, 50);
        localStorage.setItem('localScores', JSON.stringify(sortedScores));
        
        return { success: true, message: 'Score saved locally' };
    }
    
    // Utility method to check if server is available
    async checkServerStatus() {
        try {
            const response = await fetch(`${this.baseURL}/api/health`, {
                method: 'GET',
                timeout: 5000
            });
            return response.ok;
        } catch (error) {
            return false;
        }
    }
}

// Export for use in other files
window.GameAPI = GameAPI;
