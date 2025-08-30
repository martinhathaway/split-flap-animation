/**
 * Split-Flap Display Animation Library
 * A reusable JavaScript library for creating split-flap display animations
 * 
 * This library is purely focused on the visual representation and animation
 * of data. It does not create, fetch, or manipulate the data itself.
 * Data must be provided in the correct format by the implementing application.
 */
class SplitFlapDisplay {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            flapWidth: options.flapWidth || 40,
            flapHeight: options.flapHeight || 60,
            flapSpacing: options.flapSpacing || 5,
            animationDuration: options.animationDuration || 300,
            characterSet: options.characterSet || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.- ',
            ...options
        };
        
        this.flaps = [];
        this.currentText = '';
        this.isAnimating = false;
        
        this.init();
    }
    
    init() {
        this.container.classList.add('split-flap-display');
        this.render();
    }
    
    render() {
        this.container.innerHTML = '';
        this.flaps = [];
        
        // Create header row (static, not split-flap style)
        const headerRow = this.createHeaderRow(['TIME', 'ORIGIN', 'PLAT', 'STATUS']);
        this.container.appendChild(headerRow);
        
        // Create data rows (initially with placeholder text)
        for (let i = 0; i < 8; i++) {
            const dataRow = this.createFlapRow(['        ', '            ', '   ', '        ']);
            this.container.appendChild(dataRow);
        }
    }
    
    createHeaderRow(labels) {
        const row = document.createElement('div');
        row.className = 'header-row';
        
        labels.forEach(label => {
            const headerCell = document.createElement('div');
            headerCell.className = 'header-cell';
            headerCell.textContent = label;
            row.appendChild(headerCell);
        });
        
        return row;
    }
    
    createFlapRow(labels) {
        const row = document.createElement('div');
        row.className = 'flap-row';
        
        labels.forEach(label => {
            const flapGroup = this.createFlapGroup(label);
            row.appendChild(flapGroup);
        });
        
        return row;
    }
    
    createFlapGroup(text) {
        const group = document.createElement('div');
        group.className = 'flap-group';
        group.style.display = 'flex';
        group.style.gap = '2px';
        group.style.justifyContent = 'center';
        group.style.minWidth = '120px'; // Match header cell width
        
        // Always create at least 8 flaps for consistent layout
        // This ensures we have flaps to update even when text is empty
        const minFlaps = 8;
        const textLength = Math.max(text.length, minFlaps);
        
        for (let i = 0; i < textLength; i++) {
            const character = text[i] || ' ';
            const flap = this.createFlap(character);
            group.appendChild(flap);
        }
        
        return group;
    }
    
    createFlap(character) {
        const flap = document.createElement('div');
        flap.className = 'flap';
        flap.style.width = this.options.flapWidth + 'px';
        flap.style.height = this.options.flapHeight + 'px';
        
        const content = document.createElement('div');
        content.className = 'flap-content front';
        content.textContent = character;
        
        flap.appendChild(content);
        
        return flap;
    }
    
    async updateDisplay(data) {
        console.log('SplitFlapDisplay.updateDisplay called with:', data);
        
        if (this.isAnimating) {
            console.log('Display is currently animating, skipping update');
            return;
        }
        
        this.isAnimating = true;
        
        // Update each row with new data
        const rows = this.container.querySelectorAll('.flap-row');
        console.log('Found rows:', rows.length);
        
        for (let i = 0; i < data.length && i < rows.length - 1; i++) {
            const row = rows[i + 1]; // Skip header row
            const rowData = data[i];
            console.log(`Updating row ${i + 1} with:`, rowData);
            
            await this.updateRow(row, rowData);
        }
        
        this.isAnimating = false;
        console.log('Display update complete');
    }
    
    async updateRow(row, rowData) {
        const flapGroups = row.querySelectorAll('.flap-group');
        
        // Update time
        if (flapGroups[0] && rowData.time) {
            await this.updateFlapGroup(flapGroups[0], rowData.time);
        }
        
        // Update origin
        if (flapGroups[1] && rowData.origin) {
            await this.updateFlapGroup(flapGroups[1], rowData.origin);
        }
        
        // Update platform
        if (flapGroups[2] && rowData.platform) {
            await this.updateFlapGroup(flapGroups[2], rowData.platform);
        }
        
        // Update status
        if (flapGroups[3] && rowData.status) {
            await this.updateFlapGroup(flapGroups[3], rowData.status);
        }
    }
    
    async updateFlapGroup(group, newText) {
        console.log(`Updating flap group with text: "${newText}"`);
        
        const flaps = group.querySelectorAll('.flap');
        console.log(`Found ${flaps.length} flaps in group`);
        
        const currentText = Array.from(flaps).map(flap => 
            flap.querySelector('.flap-content').textContent
        ).join('');
        
        console.log(`Current text in group: "${currentText}"`);
        
        if (currentText === newText) {
            console.log('Text unchanged, skipping update');
            return;
        }
        
        // Pad or truncate new text to match flap count
        const paddedText = newText.padEnd(flaps.length, ' ').substring(0, flaps.length);
        console.log(`Padded text: "${paddedText}"`);
        
        // Animate each flap that needs to change
        for (let i = 0; i < flaps.length; i++) {
            const flap = flaps[i];
            const currentChar = currentText[i] || ' ';
            const newChar = paddedText[i] || ' ';
            
            if (currentChar !== newChar) {
                await this.animateFlap(flap, newChar);
            }
        }
    }
    
    async animateFlap(flap, newCharacter) {
        return new Promise(resolve => {
            const content = flap.querySelector('.flap-content');
            
            // Add flipping class
            flap.classList.add('flipping');
            
            // Wait for flip animation to complete
            setTimeout(() => {
                // Change the character
                content.textContent = newCharacter;
                
                // Remove flipping class to return to normal
                flap.classList.remove('flipping');
                
                // Wait for return animation
                setTimeout(resolve, this.options.animationDuration);
            }, this.options.animationDuration);
        });
    }
    
    // Public method to set options
    setOptions(newOptions) {
        this.options = { ...this.options, ...newOptions };
        this.render();
    }
    
    // Public method to destroy the display
    destroy() {
        this.container.innerHTML = '';
        this.flaps = [];
    }
}
