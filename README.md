# Arrivals Board - Split-Flap Display Demo

A demonstration micro-site showcasing a JavaScript split-flap display animation library, displaying real-time train arrivals for Manchester Piccadilly station.

## Features

- **Authentic Split-Flap Display**: Mimics the classic mechanical split-flap displays found in train stations and airports
- **Real-Time Updates**: Refreshes train arrival data every 30 seconds
- **Smooth Animations**: Each character flap animates individually when data changes
- **Responsive Design**: Works on desktop and mobile devices
- **Manchester Piccadilly Focus**: Hardcoded to display arrivals for this high-traffic station

## Project Structure

```
arrivals-board/
├── index.html              # Main demo page
├── styles.css              # Split-flap display styling
├── js/
│   ├── split-flap-library.js  # Reusable animation library
│   └── arrivals-board.js      # Demo implementation
└── README.md               # This file
```

## Split-Flap Animation Library

The `split-flap-library.js` file contains a reusable JavaScript class that can be extracted for use in other projects:

### Features
- Configurable flap dimensions and spacing
- Smooth flip animations with CSS transforms
- Character-by-character updates
- Customizable animation timing
- Clean API for integration

### Usage
```javascript
const display = new SplitFlapDisplay(container, {
    flapWidth: 40,
    flapHeight: 60,
    animationDuration: 300
});

await display.updateDisplay([
    { time: '14:32', origin: 'LONDON', platform: '1', status: 'ON TIME' }
]);
```

## Demo Implementation

The `arrivals-board.js` file demonstrates how to use the library:
- Initializes the split-flap display
- Fetches train arrival data (currently using mock data)
- Updates the display every 30 seconds
- Handles loading and error states

## Data Source

Currently uses mock data representing typical Manchester Piccadilly arrivals. In production, this would integrate with:
- National Rail's open data feeds
- Transport API
- Other free GB rail data sources

## Getting Started

1. Clone or download the repository
2. Open `index.html` in a web browser
3. Watch the split-flap display animate with train arrival data
4. Press 'R' key for manual refresh

## Future Enhancements

- Integration with real GB rail APIs
- Station selection functionality
- Departure board option
- Customizable display layouts
- Export library as npm package

## Browser Compatibility

- Modern browsers with CSS transform support
- ES6+ JavaScript features
- Responsive CSS Grid/Flexbox

## License

This project is open source and available under the MIT License.

