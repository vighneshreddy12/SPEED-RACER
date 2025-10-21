# 🏎️ Speed Racer - Car Racing Game

A modern, responsive car racing game built with HTML5 Canvas, JavaScript, and Node.js. Features real-time gameplay, leaderboards, and a beautiful user interface.

![Game Preview](https://img.shields.io/badge/Status-Live-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-14+-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎮 Game Features

- **Smooth Gameplay**: HTML5 Canvas-based racing with 60fps performance
- **Dynamic Obstacles**: Cars, trucks, and traffic cones with collision detection
- **Collectible Coins**: Earn points by collecting golden coins
- **Real-time Scoring**: Live score tracking with high score persistence
- **Leaderboard System**: Global leaderboard with player statistics
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Beautiful gradient design with smooth animations
- **Particle Effects**: Visual feedback for collisions and coin collection

## 🚀 Quick Start

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/speed-racer-game.git
   cd speed-racer-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to play the game!

### Development Mode

For development with auto-restart:
```bash
npm run dev
```

## 🎯 How to Play

### Controls
- **Arrow Keys**: Move your car left/right and control speed
- **Spacebar**: Pause/Resume the game
- **Mouse**: Click buttons for menu navigation

### Objective
- Avoid obstacles (cars, trucks, traffic cones)
- Collect golden coins to increase your score
- Survive as long as possible to achieve the highest score
- Compete with other players on the global leaderboard

### Scoring System
- **Survival**: +1 point per frame survived
- **Coins**: +10 points per coin collected
- **Speed Bonus**: Higher speeds increase point multiplier

## 🏗️ Technical Architecture

### Frontend Technologies
- **HTML5 Canvas**: Game rendering and graphics
- **Vanilla JavaScript**: Game logic and mechanics
- **CSS3**: Modern styling with gradients and animations
- **Responsive Design**: Mobile-first approach

### Backend Technologies
- **Node.js**: Server runtime
- **Express.js**: Web framework and API
- **SQLite**: Lightweight database for score storage
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API protection

### Project Structure
```
speed-racer-game/
├── index.html          # Main game page
├── styles.css          # Game styling and animations
├── game.js            # Core game logic and mechanics
├── api.js             # Frontend API utilities
├── server.js          # Express server and API endpoints
├── package.json       # Dependencies and scripts
├── .gitignore         # Git ignore rules
└── README.md          # Project documentation
```

## 🔧 API Endpoints

### Game API
- `GET /api/health` - Server health check
- `GET /api/leaderboard` - Get top scores
- `POST /api/scores` - Save player score
- `GET /api/player/:name` - Get player statistics
- `GET /api/stats` - Get game statistics

### Example API Usage
```javascript
// Get leaderboard
fetch('/api/leaderboard')
  .then(response => response.json())
  .then(data => console.log(data));

// Save score
fetch('/api/scores', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ player_name: 'Player1', score: 1500 })
});
```

## 🎨 Game Mechanics

### Car Physics
- Smooth horizontal movement with boundary detection
- Variable speed control (accelerate/decelerate)
- Realistic collision detection with obstacles

### Obstacle System
- **Cars**: Standard vehicles with collision boxes
- **Trucks**: Larger obstacles requiring more skill
- **Traffic Cones**: Smaller obstacles for precision driving

### Visual Effects
- Particle systems for explosions and coin collection
- Smooth animations and transitions
- Dynamic road lines and background scrolling

## 🚀 Deployment

### Local Deployment
1. Install dependencies: `npm install`
2. Start server: `npm start`
3. Access at: `http://localhost:3000`

### Production Deployment

#### Heroku
1. Create a Heroku app
2. Set environment variables
3. Deploy: `git push heroku main`

#### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Deploy: `vercel --prod`

#### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🧪 Testing

### Manual Testing
- Test all game controls and mechanics
- Verify leaderboard functionality
- Check responsive design on different devices
- Test API endpoints with different inputs

### Performance Testing
- Monitor frame rate during gameplay
- Test with multiple concurrent users
- Verify database performance with large datasets

## 🔒 Security Features

- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Sanitizes user inputs
- **CORS Protection**: Configurable cross-origin policies
- **SQL Injection Prevention**: Parameterized queries

## 📱 Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

### Development Guidelines
- Follow JavaScript ES6+ standards
- Use meaningful variable and function names
- Add comments for complex game logic
- Test on multiple browsers and devices

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)
- Email: your.email@example.com

## 🙏 Acknowledgments

- HTML5 Canvas documentation
- Express.js community
- Game development tutorials and resources
- Open source contributors

## 📊 Project Statistics

- **Lines of Code**: 1000+
- **Technologies Used**: 8
- **API Endpoints**: 5
- **Game Features**: 10+
- **Browser Support**: 5+

## 🎯 Future Enhancements

- [ ] Multiplayer support
- [ ] Power-ups and special abilities
- [ ] Different car models and customization
- [ ] Sound effects and background music
- [ ] Tournament mode
- [ ] Social sharing features
- [ ] Progressive Web App (PWA) support
- [ ] Advanced analytics dashboard

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/speed-racer-game/issues) page
2. Create a new issue with detailed description
3. Contact the author directly

---

**Enjoy playing Speed Racer! 🏎️💨**

*Built with ❤️ using modern web technologies*
