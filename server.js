const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Database setup
const db = new sqlite3.Database('./game.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

function initializeDatabase() {
    // Create scores table
    db.run(`CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_name TEXT NOT NULL,
        score INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error creating scores table:', err.message);
        } else {
            console.log('Scores table ready');
        }
    });

    // Create players table for future user management
    db.run(`CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        total_score INTEGER DEFAULT 0,
        games_played INTEGER DEFAULT 0,
        best_score INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error creating players table:', err.message);
        } else {
            console.log('Players table ready');
        }
    });
}

// Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    
    db.all(
        `SELECT player_name, score, created_at 
         FROM scores 
         ORDER BY score DESC 
         LIMIT ?`,
        [limit],
        (err, rows) => {
            if (err) {
                console.error('Error fetching leaderboard:', err.message);
                res.status(500).json({ error: 'Failed to fetch leaderboard' });
            } else {
                res.json(rows);
            }
        }
    );
});

// Save score
app.post('/api/scores', (req, res) => {
    const { player_name, score } = req.body;
    
    // Validation
    if (!player_name || !score) {
        return res.status(400).json({ error: 'Player name and score are required' });
    }
    
    if (typeof score !== 'number' || score < 0) {
        return res.status(400).json({ error: 'Score must be a positive number' });
    }
    
    if (player_name.length > 50) {
        return res.status(400).json({ error: 'Player name too long' });
    }
    
    // Insert score
    db.run(
        `INSERT INTO scores (player_name, score) VALUES (?, ?)`,
        [player_name.trim(), score],
        function(err) {
            if (err) {
                console.error('Error saving score:', err.message);
                res.status(500).json({ error: 'Failed to save score' });
            } else {
                res.json({ 
                    success: true, 
                    id: this.lastID,
                    message: 'Score saved successfully' 
                });
            }
        }
    );
});

// Get player statistics
app.get('/api/player/:name', (req, res) => {
    const playerName = req.params.name;
    
    db.all(
        `SELECT score, created_at 
         FROM scores 
         WHERE player_name = ? 
         ORDER BY score DESC`,
        [playerName],
        (err, rows) => {
            if (err) {
                console.error('Error fetching player stats:', err.message);
                res.status(500).json({ error: 'Failed to fetch player statistics' });
            } else {
                const stats = {
                    player_name: playerName,
                    total_games: rows.length,
                    best_score: rows.length > 0 ? rows[0].score : 0,
                    average_score: rows.length > 0 ? 
                        Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length) : 0,
                    recent_scores: rows.slice(0, 5)
                };
                res.json(stats);
            }
        }
    );
});

// Get game statistics
app.get('/api/stats', (req, res) => {
    db.all(
        `SELECT 
            COUNT(*) as total_scores,
            COUNT(DISTINCT player_name) as unique_players,
            MAX(score) as highest_score,
            AVG(score) as average_score
         FROM scores`,
        [],
        (err, rows) => {
            if (err) {
                console.error('Error fetching game stats:', err.message);
                res.status(500).json({ error: 'Failed to fetch game statistics' });
            } else {
                const stats = rows[0];
                res.json({
                    total_scores: stats.total_scores,
                    unique_players: stats.unique_players,
                    highest_score: stats.highest_score,
                    average_score: Math.round(stats.average_score || 0)
                });
            }
        }
    );
});

// Serve the main game page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚗 Speed Racer Game Server running on port ${PORT}`);
    console.log(`🌐 Open http://localhost:${PORT} to play the game`);
    console.log(`📊 API endpoints available at http://localhost:${PORT}/api/`);
});

module.exports = app;
