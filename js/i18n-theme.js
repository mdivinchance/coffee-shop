// ===== INTERNATIONALIZATION & THEME MANAGEMENT SYSTEM =====

class I18nThemeManager {
    constructor() {
        this.currentLanguage = this.getStoredLanguage() || 'en';
        this.currentTheme = this.getStoredTheme() || 'light';
        this.init();
    }

    // ===== INITIALIZATION =====
    init() {
        this.createControls();
        this.applyTheme(this.currentTheme);
        this.applyLanguage(this.currentLanguage);
        this.bindEvents();
        console.log('🌍 I18n & Theme Manager initialized');
    }

    // ===== LANGUAGE MANAGEMENT =====
    getStoredLanguage() {
        return localStorage.getItem('coffee-website-language');
    }

    setStoredLanguage(language) {
        localStorage.setItem('coffee-website-language', language);
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }

    changeLanguage(language) {
        if (translations[language]) {
            this.currentLanguage = language;
            this.setStoredLanguage(language);
            this.applyLanguage(language);
            console.log(`🌍 Language changed to: ${language}`);
        }
    }

    applyLanguage(language) {
        const t = translations[language];
        if (!t) return;

        // Update document language
        document.documentElement.lang = language;

        // Update navigation
        this.updateElement('[data-i18n="nav.home"]', t.nav.home);
        this.updateElement('[data-i18n="nav.about"]', t.nav.about);
        this.updateElement('[data-i18n="nav.menu"]', t.nav.menu);
        this.updateElement('[data-i18n="nav.gallery"]', t.nav.gallery);
        this.updateElement('[data-i18n="nav.contact"]', t.nav.contact);

        // Update hero section
        this.updateElement('[data-i18n="hero.title"]', t.hero.title);
        this.updateElement('[data-i18n="hero.subtitle"]', t.hero.subtitle);
        this.updateElement('[data-i18n="hero.description"]', t.hero.description);
        this.updateElement('[data-i18n="hero.bookNow"]', t.hero.bookNow);
        this.updateElement('[data-i18n="hero.contactUs"]', t.hero.contactUs);

        // Update about section
        this.updateElement('[data-i18n="about.title"]', t.about.title);
        this.updateElement('[data-i18n="about.description"]', t.about.description);

        // Update menu section
        this.updateElement('[data-i18n="menu.title"]', t.menu.title);
        this.updateElement('[data-i18n="menu.description"]', t.menu.description);
        this.updateElement('[data-i18n="menu.viewCart"]', t.menu.viewCart);

        // Update contact section
        this.updateElement('[data-i18n="contact.title"]', t.contact.title);
        this.updateElement('[data-i18n="contact.getInTouch"]', t.contact.getInTouch);
        this.updateElement('[data-i18n="contact.description"]', t.contact.description);
        this.updateElement('[data-i18n="contact.name"]', t.contact.name);
        this.updateElement('[data-i18n="contact.email"]', t.contact.email);
        this.updateElement('[data-i18n="contact.subject"]', t.contact.subject);
        this.updateElement('[data-i18n="contact.message"]', t.contact.message);
        this.updateElement('[data-i18n="contact.sendMessage"]', t.contact.sendMessage);

        // Update gallery section
        this.updateElement('[data-i18n="gallery.title"]', t.gallery.title);

        // Update footer
        this.updateElement('[data-i18n="footer.description"]', t.footer.description);
        this.updateElement('[data-i18n="footer.quickLinks"]', t.footer.quickLinks);
        this.updateElement('[data-i18n="footer.followUs"]', t.footer.followUs);
        this.updateElement('[data-i18n="footer.copyright"]', t.footer.copyright);

        // Update placeholders
        this.updatePlaceholder('[data-i18n-placeholder="contact.name"]', t.contact.name);
        this.updatePlaceholder('[data-i18n-placeholder="contact.email"]', t.contact.email);
        this.updatePlaceholder('[data-i18n-placeholder="contact.subject"]', t.contact.subject);
        this.updatePlaceholder('[data-i18n-placeholder="contact.message"]', t.contact.message);

        // Update language selector
        this.updateLanguageSelector();

        // Trigger custom event for other components
        document.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { language, translations: t } 
        }));
    }

    updateElement(selector, text) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (element) element.textContent = text;
        });
    }

    updatePlaceholder(selector, text) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (element) element.placeholder = text;
        });
    }

    // ===== THEME MANAGEMENT =====
    getStoredTheme() {
        return localStorage.getItem('coffee-website-theme');
    }

    setStoredTheme(theme) {
        localStorage.setItem('coffee-website-theme', theme);
    }

    getCurrentTheme() {
        return this.currentTheme;
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.changeTheme(newTheme);
    }

    changeTheme(theme) {
        this.currentTheme = theme;
        this.setStoredTheme(theme);
        this.applyTheme(theme);
        console.log(`🎨 Theme changed to: ${theme}`);
    }

    applyTheme(theme) {
        document.body.classList.remove('light-theme', 'dark-theme');
        document.body.classList.add(`${theme}-theme`);
        
        // Update theme toggle button
        this.updateThemeToggle();
        
        // Trigger custom event
        document.dispatchEvent(new CustomEvent('themeChanged', { 
            detail: { theme } 
        }));
    }

    // ===== UI CONTROLS =====
    createControls() {
        // Find the navigation menu to add controls
        const navMenu = document.querySelector('.nav-menu');
        if (!navMenu) {
            console.warn('Navigation menu not found, creating controls in body');
            this.createFallbackControls();
            return;
        }

        // Create controls container
        const controlsContainer = document.createElement('li');
        controlsContainer.className = 'nav-item i18n-theme-controls';
        controlsContainer.innerHTML = `
            <div class="controls-toggle">
                <i class="fas fa-cog"></i>
            </div>
            <div class="controls-panel">
                <div class="control-group">
                    <label data-i18n="settings.language">Language</label>
                    <select id="languageSelector" class="language-selector">
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="rw">Kinyarwanda</option>
                        <option value="sw">Kiswahili</option>
                    </select>
                </div>
                <div class="control-group">
                    <label data-i18n="settings.theme">Theme</label>
                    <div class="theme-toggle">
                        <button id="themeToggle" class="theme-toggle-btn">
                            <i class="fas fa-sun light-icon"></i>
                            <i class="fas fa-moon dark-icon"></i>
                        </button>
                        <span class="theme-label" data-i18n="settings.lightMode">Light Mode</span>
                    </div>
                </div>
            </div>
        `;

        // Add to navigation menu
        navMenu.appendChild(controlsContainer);
    }

    // Fallback method for creating controls if nav menu not found
    createFallbackControls() {
        const controlsContainer = document.createElement('div');
        controlsContainer.className = 'i18n-theme-controls fallback';
        controlsContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
        `;
        controlsContainer.innerHTML = `
            <div class="controls-toggle">
                <i class="fas fa-cog"></i>
            </div>
            <div class="controls-panel">
                <div class="control-group">
                    <label data-i18n="settings.language">Language</label>
                    <select id="languageSelector" class="language-selector">
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="rw">Kinyarwanda</option>
                        <option value="sw">Kiswahili</option>
                    </select>
                </div>
                <div class="control-group">
                    <label data-i18n="settings.theme">Theme</label>
                    <div class="theme-toggle">
                        <button id="themeToggle" class="theme-toggle-btn">
                            <i class="fas fa-sun light-icon"></i>
                            <i class="fas fa-moon dark-icon"></i>
                        </button>
                        <span class="theme-label" data-i18n="settings.lightMode">Light Mode</span>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(controlsContainer);
    }

    updateLanguageSelector() {
        const selector = document.getElementById('languageSelector');
        if (selector) {
            selector.value = this.currentLanguage;
        }
    }

    updateThemeToggle() {
        const toggle = document.getElementById('themeToggle');
        const label = document.querySelector('.theme-label');
        
        if (toggle) {
            toggle.classList.remove('light', 'dark');
            toggle.classList.add(this.currentTheme);
        }
        
        if (label) {
            const t = translations[this.currentLanguage];
            label.textContent = this.currentTheme === 'light' ? 
                t.settings.lightMode : t.settings.darkMode;
        }
    }

    // ===== EVENT BINDING =====
    bindEvents() {
        // Language selector
        document.addEventListener('change', (e) => {
            if (e.target.id === 'languageSelector') {
                this.changeLanguage(e.target.value);
            }
        });

        // Theme toggle
        document.addEventListener('click', (e) => {
            if (e.target.closest('#themeToggle')) {
                this.toggleTheme();
            }
            
            // Controls toggle
            if (e.target.closest('.controls-toggle')) {
                const panel = document.querySelector('.controls-panel');
                panel.classList.toggle('active');
            }
        });

        // Close controls when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.i18n-theme-controls')) {
                const panel = document.querySelector('.controls-panel');
                if (panel) panel.classList.remove('active');
            }
        });
    }

    // ===== UTILITY METHODS =====
    translate(key, language = null) {
        const lang = language || this.currentLanguage;
        const keys = key.split('.');
        let value = translations[lang];
        
        for (const k of keys) {
            value = value?.[k];
        }
        
        return value || key;
    }

    // Get translations for current language
    getTranslations() {
        return translations[this.currentLanguage];
    }
}

// Initialize the manager
const i18nThemeManager = new I18nThemeManager();

// Export for global access
window.i18nThemeManager = i18nThemeManager;
