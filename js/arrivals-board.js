/**
 * Arrivals Board Implementation
 * Uses the SplitFlapDisplay library to show Manchester Piccadilly train arrivals
 */

class ArrivalsBoard {
    constructor() {
        this.display = null;
        this.updateInterval = null;
        this.stationCode = 'MAN'; // Manchester Piccadilly
        this.stationName = 'Manchester Piccadilly';
        
        this.init();
    }
    
    init() {
        const container = document.getElementById('split-flap-display');
        
        // Initialize the split-flap display
        this.display = new SplitFlapDisplay(container, {
            flapWidth: 40,
            flapHeight: 60,
            animationDuration: 300
        });
        
        // Start fetching data
        this.startDataUpdates();
        
        // Set up periodic refresh
        this.updateInterval = setInterval(() => {
            this.fetchArrivals();
        }, 30000); // 30 seconds
    }
    
    async startDataUpdates() {
        console.log('Starting data updates...');
        
        // Show initial loading state
        console.log('Showing loading state...');
        await this.display.updateDisplay([
            { time: 'LOADING', origin: 'DATA', platform: 'PLEASE', status: 'WAIT' }
        ]);
        
        // Fetch initial data
        console.log('Fetching arrivals data...');
        await this.fetchArrivals();
    }
    
    async fetchArrivals() {
        try {
            console.log('Fetching arrivals...');
            
            // Use Transport API (free tier available)
            // For demo purposes, we'll use mock data since the API requires registration
            // In production, you would use the actual API endpoint
            const arrivals = await this.getMockArrivals();
            console.log('Mock arrivals received:', arrivals);
            
            // Format data for display - only send what the split-flap library needs
            const displayData = arrivals.map(arrival => ({
                time: this.formatTime(arrival),
                origin: this.formatOrigin(arrival.origin),
                platform: arrival.platform || 'TBC',
                status: this.formatStatus(arrival.status)
            }));
            
            console.log('Formatted display data:', displayData);
            
            // Update the display
            console.log('Updating display with data...');
            await this.display.updateDisplay(displayData);
            console.log('Display updated successfully');
            
        } catch (error) {
            console.error('Error fetching arrivals:', error);
            
            // Show error state
            await this.display.updateDisplay([
                { time: 'ERROR', origin: 'FETCHING', platform: 'DATA', status: 'FAILED' }
            ]);
        }
    }
    
    async getMockArrivals() {
        // Realistic Manchester Piccadilly arrivals data based on National Rail format
        // This simulates what you'd get from a real GB rail API
        const mockArrivals = [
            {
                scheduledTime: '13:40',
                origin: 'CREWE (CRE)',
                platform: '8',
                status: 'ON TIME',
                operator: 'Northern'
            },
            {
                scheduledTime: '13:19',
                origin: 'LONDON EUSTON',
                platform: '1',
                status: 'DELAYED',
                expectedTime: '13:49',
                delayReason: 'Fault on train earlier',
                operator: 'Avanti West Coast'
            },
            {
                scheduledTime: '13:25',
                origin: 'BIRMINGHAM NEW ST',
                platform: '2',
                status: 'ON TIME',
                operator: 'CrossCountry'
            },
            {
                scheduledTime: '13:32',
                origin: 'LEEDS',
                platform: '3',
                status: 'ON TIME',
                operator: 'TransPennine Express'
            },
            {
                scheduledTime: '13:35',
                origin: 'LIVERPOOL LIME ST',
                platform: '4',
                status: 'ON TIME',
                operator: 'Northern'
            },
            {
                scheduledTime: '13:38',
                origin: 'SHEFFIELD',
                platform: '5',
                status: 'CANCELLED',
                operator: 'TransPennine Express'
            },
            {
                scheduledTime: '13:42',
                origin: 'CARDIFF CENTRAL',
                platform: '6',
                status: 'ON TIME',
                operator: 'Transport for Wales'
            },
            {
                scheduledTime: '13:45',
                origin: 'GLASGOW CENTRAL',
                platform: '7',
                status: 'ON TIME',
                operator: 'TransPennine Express'
            }
        ];
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        return mockArrivals;
    }
    
    formatTime(arrival) {
        if (arrival.status === 'DELAYED' && arrival.expectedTime) {
            return `${arrival.scheduledTime}→${arrival.expectedTime}`;
        }
        return arrival.scheduledTime;
    }
    
    formatOrigin(origin) {
        // Truncate long station names to fit the display
        if (origin.length > 12) {
            return origin.substring(0, 12);
        }
        return origin;
    }
    
    formatStatus(status) {
        // Format status for display - keep it concise for split-flap display
        switch (status.toUpperCase()) {
            case 'ON TIME':
                return 'ON TIME';
            case 'DELAYED':
                return 'DELAYED';
            case 'CANCELLED':
                return 'CANCELLED';
            case 'LATE':
                return 'LATE';
            default:
                return status.toUpperCase();
        }
    }
    
    // Method to manually refresh data
    async refreshData() {
        await this.fetchArrivals();
    }
    
    // Method to change station (for future use)
    changeStation(stationCode, stationName) {
        this.stationCode = stationCode;
        this.stationName = stationName;
        
        // Update page title
        document.querySelector('.title').textContent = stationName;
        
        // Refresh data for new station
        this.fetchArrivals();
    }
    
    // Cleanup method
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        if (this.display) {
            this.display.destroy();
        }
    }
}

// Initialize the arrivals board when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.arrivalsBoard = new ArrivalsBoard();
});

// Add keyboard shortcut for manual refresh (R key)
document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 'r' && window.arrivalsBoard) {
        window.arrivalsBoard.refreshData();
    }
});
