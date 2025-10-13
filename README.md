#Real-Time Stock Ticker

A modern responsive web application that displays live stock prices with animated updates, sparkline graphs, and real-time feedback — built using HTML, CSS, and JavaScript.

This project simulates a live stock ticker using either a WebSocket connection (if available) or a local simulation mode for offline testing. It provides smooth transitions, color-coded changes, and a visually appealing interface.

#Features

- Real-Time Price Updates(via WebSocket or Simulation)
- Sparkline Chartsshowing short-term price movement
- Modern UI/UX with gradient styling and soft animations
- Auto Fallback to simulated data feed when offline
- Fully Responsive Design (works across desktop & mobile)
- Connection Status Indicator for live/simulated mode
- Optimized Performance using efficient DOM updates

#Project Overview

The Real-Time Stock Ticker tracks major company symbols like:
AAPL, GOOGL, MSFT, TSLA, AMZN, NVDA, and META.

Prices are updated every second, with automatic visual indicators:
- Green → Price Increase
- Red → Price Decrease
- Gray → No Change

Each stock also includes a sparkline mini-graph, rendered using the Canvas API, to represent recent trends visually.

#Technologies Used

| Component | Description |
|------------|--------------|
| HTML5 | Structure of the dashboard and data table |
| CSS3 | Styling, layout, and responsive interface |
| JavaScript (ES6)| Core functionality and live updates |
| Canvas API | Used for drawing mini sparkline trend lines |
| WebSocket | Real-time data streaming support |

#Project Structure

```
 Real-Time-Stock-Ticker
│
├── index.html         # Main application page (with logic)
├── style.css          # Styling and animations
├── show.html          # Simple preview page
└── README.md          # Project documentation (this file)
```
#Installation & Setup

Follow these steps to set up and run the project locally:

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/realtime-stock-ticker.git
   ```

2. Open the project folder:
   ```bash
   cd realtime-stock-ticker
   ```

3. Run the project:
   - Open `index.html` in your browser.
   - The ticker will automatically simulate live stock updates.
   - If you have a WebSocket server running at `ws://localhost`, it will connect automatically.


#Testing

- Tested across major browsers: Chrome, Edge, and Firefox.
- Verified responsive design on desktop and mobile devices.
- Ensured smooth performance and accurate data simulation.
- Validated color accessibility and contrast for readability.

#Future Enhancements

- Integrate with real financial APIs (e.g., Yahoo Finance, Alpha Vantage).
- Add user controls to select or search stock symbols.
- Include historical trend charts and advanced analytics.
- Implement a dark/light theme switch.

#Author

Developed by: Ace_Darkwhite  
Email: vikasaurcm07@gmail.com 
GitHub: https://github.com/AcEdArKwhIt
