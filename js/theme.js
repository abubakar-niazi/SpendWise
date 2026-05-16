// ============================================
// THEME.JS — Dark/Light Mode Toggle
//
// HOW IT WORKS:
// 1. On load: read saved preference from localStorage
// 2. Apply it by setting data-theme on <html>
// 3. On toggle click: flip the theme, save preference
//
// WHY data-theme on <html>?
// Our CSS uses [data-theme="dark"] selector.
// Changing this ONE attribute swaps ALL colors instantly
// because they're all CSS variables.
//
// Dependencies: storage.js (ThemeStore)
// ============================================

const Theme = {

    // ---- APPLY THEME ----
    // Sets the data-theme attribute and updates the toggle button icon
    apply(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        // document.documentElement → the <html> element
        // setAttribute → sets/changes an HTML attribute
        // Result: <html data-theme="dark"> or <html data-theme="light">

        // Update the button emoji
        const toggleBtn = document.getElementById('theme-toggle');
        toggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
        // Dark mode → show sun (click to go light)
        // Light mode → show moon (click to go dark)
        // Ternary: condition ? valueIfTrue : valueIfFalse
    },

    // ---- TOGGLE THEME ----
    // Flips between light and dark
    toggle() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        // If currently dark → switch to light, and vice versa

        this.apply(next);
        ThemeStore.save(next);
        // Save to localStorage so it persists after page reload
    },

    // ---- INITIALIZE ----
    init() {
        // Load saved theme (defaults to 'light' if none saved)
        const savedTheme = ThemeStore.get();
        this.apply(savedTheme);

        // Attach click listener to toggle button
        const toggleBtn = document.getElementById('theme-toggle');
        toggleBtn.addEventListener('click', () => this.toggle());
    }
};
