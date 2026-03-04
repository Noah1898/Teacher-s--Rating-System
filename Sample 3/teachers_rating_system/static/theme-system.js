/* ==========================================
   THEME COLOR SYSTEM
   Multiple Themes with CSS Variables & localStorage
   ========================================== */

// Theme Configuration
const THEMES = {
    'green-classic': {
        name: '🌿 Green Classic',
        primary: '#1A3C34',
        secondary: '#6BBF59',
        accent: '#F2C57C',
        background: '#FAFBF9',
        text: '#2C3E50',
        light: '#E8F3F0',
        dark: '#0F2620'
    },
    'blue-tech': {
        name: '🔵 Blue Tech',
        primary: '#0066CC',
        secondary: '#00D4FF',
        accent: '#FFB84D',
        background: '#F0F4FF',
        text: '#1A1A2E',
        light: '#E3F2FD',
        dark: '#0A1E4D'
    },
    'purple-modern': {
        name: '🟣 Purple Modern',
        primary: '#7C3AED',
        secondary: '#A78BFA',
        accent: '#FCD34D',
        background: '#F5F3FF',
        text: '#3F1F6B',
        light: '#F3E8FF',
        dark: '#3F1F6B'
    },
    'orange-energy': {
        name: '🟠 Orange Energy',
        primary: '#FF6B35',
        secondary: '#FF8C42',
        accent: '#FFD839',
        background: '#FFF8F3',
        text: '#5C3D2E',
        light: '#FFE8D6',
        dark: '#8B4513'
    },
    'dark-mode': {
        name: '⚫ Dark Mode',
        primary: '#1E1E2E',
        secondary: '#45A29E',
        accent: '#F39C12',
        background: '#0F0F0F',
        text: '#E0E0E0',
        light: '#2A2A3E',
        dark: '#000000'
    },
    'light-mode': {
        name: '⚪ Light Mode',
        primary: '#2C3E50',
        secondary: '#3498DB',
        accent: '#E74C3C',
        background: '#FFFFFF',
        text: '#2C3E50',
        light: '#ECF0F1',
        dark: '#34495E'
    },
    'gradient-premium': {
        name: '🌈 Gradient Premium',
        primary: '#FF6B9D',
        secondary: '#C44569',
        accent: '#00D4FF',
        background: '#1A1A2E',
        text: '#FFFFFF',
        light: '#16213E',
        dark: '#0F3460'
    }
};

// Initialize Theme System
class ThemeSystem {
    constructor() {
        console.log('🎨 Initializing Theme System...');
        this.currentTheme = localStorage.getItem('selectedTheme') || 'green-classic';
        this.initializeTheme();
    }

    // Apply theme colors as CSS variables
    applyTheme(themeName) {
        console.log(`🎨 Applying theme: ${themeName}`);
        
        const theme = THEMES[themeName];
        if (!theme) {
            console.warn(`⚠️ Theme not found: ${themeName}`);
            return;
        }

        // Set CSS variables
        const root = document.documentElement;
        root.style.setProperty('--color-primary', theme.primary);
        root.style.setProperty('--color-secondary', theme.secondary);
        root.style.setProperty('--color-accent', theme.accent);
        root.style.setProperty('--color-background', theme.background);
        root.style.setProperty('--color-text', theme.text);
        root.style.setProperty('--color-light', theme.light);
        root.style.setProperty('--color-dark', theme.dark);

        // Update theme class
        document.body.classList.remove('theme-green-classic', 'theme-blue-tech', 'theme-purple-modern', 
                                       'theme-orange-energy', 'theme-dark-mode', 'theme-light-mode', 'theme-gradient-premium');
        document.body.classList.add(`theme-${themeName}`);

        // Store preference
        localStorage.setItem('selectedTheme', themeName);
        this.currentTheme = themeName;

        console.log(`✅ Theme "${theme.name}" applied successfully`);
    }

    // Initialize theme
    initializeTheme() {
        this.applyTheme(this.currentTheme);
        this.createThemeSelector();
    }

    // Create and inject theme selector button
    createThemeSelector() {
        console.log('🎨 Creating theme selector...');
        
        const existingSelector = document.getElementById('themeSelector');
        if (existingSelector) {
            console.log('ℹ️ Theme selector already exists');
            return;
        }

        let navWrapper = document.querySelector('.premium-navbar .nav-wrapper');
        if (!navWrapper) {
            navWrapper = document.querySelector('.header-actions');
        }

        if (!navWrapper) {
            this._retryCount = (this._retryCount || 0) + 1;
            if (this._retryCount > 5) {
                console.warn('⚠️ Navbar not found after 5 retries, aborting theme selector injection');
                return;
            }
            console.warn('⚠️ Navbar not found, theme selector will be injected later');
            setTimeout(() => this.createThemeSelector(), 1000);
            return;
        }
        
        // Create theme selector dropdown
        const themeSelector = document.createElement('div');
        themeSelector.id = 'themeSelector';
        themeSelector.className = 'theme-selector';
        
        let themesHTML = '<button class="theme-trigger" title="Select Theme"><i class="fas fa-palette"></i> Theme</button><div class="theme-menu">';
        
        Object.keys(THEMES).forEach(themeKey => {
            const theme = THEMES[themeKey];
            const isActive = themeKey === this.currentTheme ? 'active' : '';
            themesHTML += `
                <button class="theme-option ${isActive}" data-theme="${themeKey}" title="${theme.name}">
                    <span class="theme-dot" style="background-color: ${theme.primary}"></span>
                    ${theme.name}
                </button>
            `;
        });
        
        themesHTML += '</div>';
        themeSelector.innerHTML = themesHTML;

        // Insert theme selector into navbar
        navWrapper.appendChild(themeSelector);

        // Attach event listeners
        const trigger = themeSelector.querySelector('.theme-trigger');
        const options = themeSelector.querySelectorAll('.theme-option');

        trigger.addEventListener('click', () => {
            themeSelector.classList.toggle('active');
            console.log('🎨 Theme menu toggled');
        });

        options.forEach(option => {
            option.addEventListener('click', (e) => {
                const selectedTheme = e.currentTarget.dataset.theme;
                this.applyTheme(selectedTheme);

                // Update UI
                options.forEach(opt => opt.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                // Close menu
                themeSelector.classList.remove('active');
                console.log(`✅ Theme changed to: ${THEMES[selectedTheme].name}`);
            });
        });

        console.log('✅ Theme selector created');
    }

    // Get current theme
    getCurrentTheme() {
        return this.currentTheme;
    }

    // Get theme object
    getThemeData(themeName = null) {
        const name = themeName || this.currentTheme;
        return THEMES[name];
    }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.themeSystem = new ThemeSystem();
        console.log('✅ Theme System initialized');
    });
} else {
    window.themeSystem = new ThemeSystem();
    console.log('✅ Theme System initialized');
}

// Export for other scripts
window.THEMES = THEMES;
window.applyTheme = (themeName) => {
    if (window.themeSystem) {
        window.themeSystem.applyTheme(themeName);
    }
};
