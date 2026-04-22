# CyberSuite – Security Dashboard

A modern, professional cybersecurity toolkit dashboard built with pure HTML, CSS, and Vanilla JavaScript. No external libraries or frameworks required.

![CyberSuite Dashboard](https://via.placeholder.com/800x400/0a0e1a/00d4ff?text=CyberSuite+Security+Dashboard)

## 🚀 Features

### 🔐 Password Analyzer
- Real-time password strength evaluation
- Detailed requirements checklist (length, uppercase, lowercase, numbers, special characters)
- Visual strength meter with color-coded feedback
- Estimated crack time calculation based on entropy
- Personalized security recommendations

### 🎣 Phishing Detector
- URL analysis for potential phishing threats
- Checks for HTTPS encryption
- Detects suspicious domain patterns and TLDs
- Identifies brand impersonation attempts
- Analyzes URL structure and special characters
- Comprehensive threat scoring system

### 🔍 Breach Checker
- Email breach detection (simulated)
- Risk level assessment (Low/Medium/High)
- Lists specific breaches where email was found
- Actionable security recommendations
- Loading animations for realistic UX

### 📊 Dashboard Overview
- Quick access cards to all tools
- Live statistics tracking
- Overall security risk assessment
- Smooth navigation between sections

## 🛠️ Tech Stack

- **HTML5** - Semantic markup
- **CSS3** - Custom properties, Flexbox, Grid, animations
- **Vanilla JavaScript** - ES6+ modules, no dependencies
- **SVG Icons** - Inline, customizable icons

## 📁 Project Structure

```
CyberSuite/
├── index.html          # Main HTML file
├── style.css           # Complete stylesheet
├── script.js           # JavaScript application logic
└── README.md           # This file
```

## 🚀 Getting Started

### Option 1: Local File
Simply open `index.html` in any modern web browser.

### Option 2: Local Server (Recommended)
For the best experience, serve the files using a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (npx)
npx serve

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

## 🎨 Design Features

- **Dark Cybersecurity Theme** - Professional dark mode with cyan accents
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Smooth Animations** - Fade transitions, hover effects, loading spinners
- **Accessibility** - Semantic HTML, proper contrast ratios, keyboard navigation
- **Performance** - Lightweight, no external dependencies, fast loading

## 🔧 Customization

### Colors
All colors are defined as CSS variables in `:root`. Modify these to change the theme:

```css
:root {
    --accent-primary: #00d4ff;      /* Main accent color */
    --color-success: #00ff88;       /* Success/safe indicator */
    --color-warning: #ffaa00;       /* Warning indicator */
    --color-danger: #ff4466;        /* Danger/error indicator */
}
```

### Adding New Tools
1. Add navigation item in `index.html`
2. Create new section with unique ID
3. Add JavaScript module in `script.js`
4. Update navigation event handlers

## 📊 How It Works

### Password Strength Algorithm
- Base score from requirements (50 points max)
- Length bonus (up to 20 points)
- Character diversity bonus (up to 15 points)
- Penalties for common patterns (-10 to -20 points)
- Final score: 0-100

### Phishing Detection
Analyzes multiple factors:
- HTTPS encryption status
- Domain age patterns
- URL length
- IP address usage
- Phishing keywords
- Suspicious TLDs
- Subdomain count
- Special characters
- Brand impersonation

### Breach Simulation
Uses deterministic hashing to generate consistent, realistic results for any email address. Includes predefined results for common test emails.

## 🌐 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📝 License

MIT License - Feel free to use for personal or commercial projects.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 🙏 Acknowledgments

- Design inspired by modern cybersecurity dashboards
- Icons created with SVG for maximum compatibility
- Built with ❤️ for the security community

## 📧 Contact

Have questions or suggestions? Open an issue on GitHub!

---

**Note**: This is a demonstration project. The breach checker uses simulated data and should not be used for actual security assessments. For real breach checking, integrate with APIs like Have I Been Pwned.