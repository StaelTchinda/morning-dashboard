# 🌅 Morning Dashboard

A minimal, single-page HTML dashboard for starting your day with intention.

## Overview

Display your morning information at a glance on any screen (Fire TV, desktop monitor, tablet) including:

- ⏰ Current time and date
- 🌡️ Weather (temperature, condition, rain forecast)
- 📖 Daily Bible verse (random rotation from curated list)
- 📅 Today's calendar events (next 5 events)
- 🚌 Next transport departures (lines, times, destinations)
- ⏱️ Morning routine timer with sub-block timers for each activity
- 🎵 Music player placeholder

## Quick Start

```bash
# Clone or open the project folder
cd morning-dashboard

# Run the local server
python3 -m http.server 8080

# Open in browser
# Desktop: http://localhost:8080
# Fire TV (replace with your Mac's IP): http://192.168.x.x:8080
```

## Customization

All data is configured directly in the HTML file - no build step required.

### Activity Durations (seconds)

```javascript
const ACTIVITY_CONFIG = {
    meditation: 600,        // 10 minutes
    hygiene: 900,           // 15 minutes
    dressing: 1200,         // 20 minutes
    packing: 600            // 10 minutes
};
```

### Calendar

Use **Connect calendar** in the dashboard and follow the steps to add a Google Calendar embed URL. The calendar must be
public for Google’s embed to work; use a separate calendar if you do not want personal event details visible to others.
The embed is automatically opened in schedule view, and its URL is saved in the current browser.

### Transport Routes

```javascript
const TRANSPORT = [
    { 
        line: 'Line 46', 
        destination: 'Downtown', 
        station: 'Home Station', 
        time: '08:25' 
    },
    // ... add your routes
];
```

### Weather Configuration

```javascript
const WEATHER = {
    temperature: 22,
    condition: 'Sunny',
    icon: '☀️',
    rainChance: 10  // 0-100
};
```

### Bible Verses

```javascript
const BIBLE_VERSES = [
    { text: "Your verse here...", ref: "Book Chapter:Verse" },
    // ... add your verses
];
```

## Architecture

This is a **single-file HTML dashboard** with:
- Tailwind CSS (CDN)
- Inter font (Google Fonts)
- Vanilla JavaScript (no dependencies)
- No build step, no npm scripts needed

The `index.html` file contains everything - styles, data, and logic.

## Design Philosophy

- **Minimal**: Clean typography, generous whitespace, single-page layout
- **TV-optimized**: Large fonts, high contrast, designed for remote viewing
- **Dark mode ready**: Auto-switches based on system preference
- **No scrolling**: Everything fits on one screen at TV distance

## Future Enhancements

- Private calendar API integration
- Music player integration (Spotify/Apple Music control)
- Editable config files instead of inline JavaScript
- Custom verse selection per day of week
- Routine auto-advance based on current time
- Notifications for next departure times

## Requirements

- Any modern web browser
- Python 3 (for local server, or use any HTTP server)
- For Fire TV: HDMI connection with Chrome browser or built-in web browser

## License

MIT License - Feel free to use, modify, and distribute.

See [LICENSE](./LICENSE) for details.

---

Built for starting the day with intention. 🙏

## Deployment to GitHub Pages

### Setup (One-time)

1. Initialize git repository (if not already):
```bash
git init
git add .
git commit -m "Initial commit: morning dashboard"
```

2. Create a personal access token on GitHub:
- Go to GitHub Settings > Developer settings > Personal access tokens > Tokens (classic)
- Create new token with `public_repo` scope

3. Add token to GitHub Pages config:
```bash
# First, check current config
npx gh-pages -l  # shows your login

# Then deploy with token (replace YOUR_TOKEN_HERE)
npm run deploy -- --token YOUR_TOKEN_HERE
```

Or for automatic deployment:
1. Enable "Automatic Deployments" in GitHub Pages settings
2. Set source to `main` branch

### Automatic Deployment

After enabling automatic deployments in GitHub Settings:

1. Push to main branch:
```bash
git push origin main
```

2. GitHub will automatically deploy and you'll get a URL like:
https://yourusername.github.io/morning-dashboard

---

## Project Structure

```
morning-dashboard/
├── index.html          # Main dashboard (single file!)
├── package.json        # NPM package config
├── dist/              # Build output (generated)
└── .github/
    └── workflows/
        └── deploy.yml # GitHub Pages automation
```

## Quick Reference

- **Local development**: `npm start` → http://localhost:8080
- **Build for deployment**: `npm run build`
- **Deploy to GitHub Pages**: Push to `main` branch (automatic)
