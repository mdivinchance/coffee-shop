// ===== I18N & THEME DEMO FEATURES =====
// This script provides demo functionality to showcase the i18n and theme features

class FeatureDemo {
    constructor() {
        this.demoActive = false;
        this.demoInterval = null;
        this.languages = ['en', 'fr', 'rw', 'sw'];
        this.themes = ['light', 'dark'];
        this.currentLangIndex = 0;
        this.currentThemeIndex = 0;
    }

    // Start automatic demo
    startDemo() {
        if (this.demoActive) return;
        
        this.demoActive = true;
        console.log('🎬 Starting I18n & Theme Demo...');
        
        // Create demo controls
        this.createDemoControls();
        
        // Start cycling through features
        this.startLanguageCycle();
        
        // Theme cycle every 10 seconds
        setTimeout(() => {
            this.startThemeCycle();
        }, 5000);
    }

    // Stop demo
    stopDemo() {
        this.demoActive = false;
        if (this.demoInterval) {
            clearInterval(this.demoInterval);
            this.demoInterval = null;
        }
        
        // Remove demo controls
        const demoControls = document.querySelector('.demo-controls');
        if (demoControls) {
            demoControls.remove();
        }
        
        console.log('🛑 Demo stopped');
    }

    // Create demo control panel
    createDemoControls() {
        const demoControls = document.createElement('div');
        demoControls.className = 'demo-controls';
        demoControls.innerHTML = `
            <div class="demo-panel">
                <h3>🎬 Feature Demo</h3>
                <div class="demo-buttons">
                    <button onclick="featureDemo.cycleLanguage()" class="demo-btn">
                        🌍 Next Language
                    </button>
                    <button onclick="featureDemo.cycleTheme()" class="demo-btn">
                        🎨 Toggle Theme
                    </button>
                    <button onclick="featureDemo.showAllLanguages()" class="demo-btn">
                        📋 Show All Languages
                    </button>
                    <button onclick="featureDemo.stopDemo()" class="demo-btn stop">
                        🛑 Stop Demo
                    </button>
                </div>
                <div class="demo-status">
                    <div>Language: <span id="demo-lang">English</span></div>
                    <div>Theme: <span id="demo-theme">Light</span></div>
                </div>
            </div>
        `;

        // Add demo styles
        const demoStyles = document.createElement('style');
        demoStyles.textContent = `
            .demo-controls {
                position: fixed;
                top: 20px;
                left: 20px;
                z-index: 2000;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            
            .demo-panel {
                background: var(--bg-primary, white);
                border: 2px solid var(--secondary-color, #f3961c);
                border-radius: 12px;
                padding: 15px;
                box-shadow: 0 8px 25px rgba(0,0,0,0.2);
                min-width: 250px;
            }
            
            .demo-panel h3 {
                margin: 0 0 10px 0;
                color: var(--primary-color, #3b141c);
                font-size: 1.1rem;
            }
            
            .demo-buttons {
                display: flex;
                flex-direction: column;
                gap: 8px;
                margin-bottom: 10px;
            }
            
            .demo-btn {
                padding: 8px 12px;
                border: none;
                border-radius: 6px;
                background: var(--secondary-color, #f3961c);
                color: white;
                cursor: pointer;
                font-size: 0.9rem;
                transition: all 0.3s ease;
            }
            
            .demo-btn:hover {
                background: var(--primary-color, #3b141c);
                transform: translateY(-1px);
            }
            
            .demo-btn.stop {
                background: #dc3545;
            }
            
            .demo-btn.stop:hover {
                background: #c82333;
            }
            
            .demo-status {
                font-size: 0.85rem;
                color: var(--text-secondary, #666);
                border-top: 1px solid var(--border-color, #ddd);
                padding-top: 8px;
            }
            
            .demo-status div {
                margin: 2px 0;
            }
            
            @media (max-width: 768px) {
                .demo-controls {
                    top: 10px;
                    left: 10px;
                    right: 10px;
                }
                
                .demo-panel {
                    padding: 12px;
                }
                
                .demo-buttons {
                    flex-direction: row;
                    flex-wrap: wrap;
                }
                
                .demo-btn {
                    flex: 1;
                    min-width: 100px;
                    font-size: 0.8rem;
                    padding: 6px 8px;
                }
            }
        `;
        
        document.head.appendChild(demoStyles);
        document.body.appendChild(demoControls);
        
        this.updateDemoStatus();
    }

    // Start language cycling
    startLanguageCycle() {
        this.demoInterval = setInterval(() => {
            if (!this.demoActive) return;
            this.cycleLanguage();
        }, 4000); // Change language every 4 seconds
    }

    // Start theme cycling
    startThemeCycle() {
        setInterval(() => {
            if (!this.demoActive) return;
            this.cycleTheme();
        }, 8000); // Change theme every 8 seconds
    }

    // Cycle to next language
    cycleLanguage() {
        this.currentLangIndex = (this.currentLangIndex + 1) % this.languages.length;
        const nextLang = this.languages[this.currentLangIndex];
        
        if (window.i18nThemeManager) {
            window.i18nThemeManager.changeLanguage(nextLang);
            this.updateDemoStatus();
            
            // Show notification
            this.showNotification(`🌍 Language changed to: ${this.getLanguageName(nextLang)}`);
        }
    }

    // Cycle theme
    cycleTheme() {
        if (window.i18nThemeManager) {
            window.i18nThemeManager.toggleTheme();
            this.updateDemoStatus();
            
            const currentTheme = window.i18nThemeManager.getCurrentTheme();
            this.showNotification(`🎨 Theme changed to: ${currentTheme} mode`);
        }
    }

    // Show all languages in sequence
    async showAllLanguages() {
        const originalLang = window.i18nThemeManager?.getCurrentLanguage() || 'en';
        
        for (const lang of this.languages) {
            if (window.i18nThemeManager) {
                window.i18nThemeManager.changeLanguage(lang);
                this.showNotification(`🌍 ${this.getLanguageName(lang)}: ${this.getGreeting(lang)}`);
                await this.delay(2000);
            }
        }
        
        // Return to original language
        if (window.i18nThemeManager) {
            window.i18nThemeManager.changeLanguage(originalLang);
        }
    }

    // Get language display name
    getLanguageName(code) {
        const names = {
            'en': 'English',
            'fr': 'Français',
            'rw': 'Kinyarwanda',
            'sw': 'Kiswahili'
        };
        return names[code] || code;
    }

    // Get greeting in language
    getGreeting(code) {
        const greetings = {
            'en': 'Welcome to our coffee shop!',
            'fr': 'Bienvenue dans notre café!',
            'rw': 'Murakaza neza mu kawa yacu!',
            'sw': 'Karibu kwenye duka letu la kahawa!'
        };
        return greetings[code] || 'Hello!';
    }

    // Update demo status display
    updateDemoStatus() {
        const langSpan = document.getElementById('demo-lang');
        const themeSpan = document.getElementById('demo-theme');
        
        if (langSpan && window.i18nThemeManager) {
            const currentLang = window.i18nThemeManager.getCurrentLanguage();
            langSpan.textContent = this.getLanguageName(currentLang);
        }
        
        if (themeSpan && window.i18nThemeManager) {
            const currentTheme = window.i18nThemeManager.getCurrentTheme();
            themeSpan.textContent = currentTheme.charAt(0).toUpperCase() + currentTheme.slice(1);
        }
    }

    // Show notification
    showNotification(message) {
        // Remove existing notification
        const existing = document.querySelector('.demo-notification');
        if (existing) existing.remove();
        
        const notification = document.createElement('div');
        notification.className = 'demo-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--primary-color, #3b141c);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 3000;
            font-size: 1rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            animation: fadeInOut 2s ease-in-out;
        `;
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInOut {
                0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // Remove after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 2000);
    }

    // Utility delay function
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize demo
const featureDemo = new FeatureDemo();

// Auto-start demo after page load
document.addEventListener('DOMContentLoaded', () => {
    // Wait for i18n system to initialize
    setTimeout(() => {
        console.log('🎬 Feature demo available! Type "featureDemo.startDemo()" in console to begin.');
        // Demo button removed - controls now integrated in navigation bar
    }, 1000);
});

// Export for global access
window.featureDemo = featureDemo;
