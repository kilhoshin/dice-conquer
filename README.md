# 🎲 Dice Conquer

A strategy game where you roll dice to recruit troops and conquer territories to unify Japan!

## 🎮 Play Now

**[Play Dice Conquer →](https://kilhoshin.github.io/dice-conquer)**

## 📖 About

Dice Conquer is a turn-based strategy game set in feudal Japan. Use dice rolls to recruit troops and strategic thinking to conquer all territories!

### Key Features

- 🎲 **Dice-based recruitment**: Roll dice to recruit troops each turn
- ⚔️ **Strategic conquest**: Attack adjacent enemy territories
- 🏆 **Region bonuses**: Complete regions to boost your recruitment
- 🤖 **AI opponents**: Battle against multiple AI factions
- 📚 **Interactive tutorial**: Learn the game mechanics step by step
- 💾 **Save/Load**: Continue your conquest anytime

## 🎯 How to Play

1. **Choose a faction** from the scenario selection screen
2. **Recruit troops** by rolling dice at the start of your turn
3. **Attack territories** adjacent to your own
4. **Complete regions** to increase your max recruit dice
5. **Conquer all territories** to achieve total victory!

### Battle System

- Each territory has 1-2 defense numbers
- Roll a 6-sided die when attacking
- If your roll matches a defense number, you **conquer** the territory!
- Each attack costs 1 troop (win or lose)

### Region Bonus

When you control all territories in a region (same color):
- Your recruit dice max increases by the region's bonus points
- Example: Base 1-6 → +2 Bonus → 1-8

## 🛠️ Technology Stack

- **Frontend**: Pure HTML5, CSS3, Vanilla JavaScript
- **No frameworks** required
- Runs entirely in the browser
- Game data loaded from CSV files

## 📁 Project Structure

```
dice-conquer/
├── index.html              # Main HTML
├── css/
│   └── style.css          # Styles
├── js/
│   ├── game.js           # Main game logic
│   ├── data-loader.js    # CSV data loader
│   ├── map.js            # Map rendering
│   ├── ai.js             # AI logic
│   └── tutorial.js       # Tutorial system
├── data/
│   └── Scenarios/        # Scenario CSV files
└── Resources/
    ├── Portraits/        # Faction portraits
    ├── UI/              # UI images
    └── provinces_data.json # Map polygon data
```

## 🚀 Local Development

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx http-server -p 8000
```

Then open `http://localhost:8000` in your browser.

## 📜 License

Created with ❤️ by [kilhoshin](https://github.com/kilhoshin)

---

☕ **Enjoying the game?** [Buy me a coffee!](https://buymeacoffee.com/giroshin)
