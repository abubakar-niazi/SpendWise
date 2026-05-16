const App = {

    // ---- PAGE NAVIGATION (SPA Pattern) ----
    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        const pages = document.querySelectorAll('.page');

        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = btn.dataset.page;
                
                // ---- Update nav button styles ----
                navButtons.forEach(b => {
                    b.classList.remove('active');
                    b.removeAttribute('aria-current');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-current', 'page');
    
                pages.forEach(page => {
                    page.classList.remove('active');
                });
                document.getElementById(`page-${targetPage}`).classList.add('active');
    
                if (targetPage === 'analytics') {
                    const monthInput = document.getElementById('analytics-month');
                    Analytics.drawChart(monthInput.value);
                    Analytics.updateMonthlySummary(monthInput.value);
                }

                // ---- Refresh budget bars when switching to budgets ----
                if (targetPage === 'budgets') {
                    Budget.renderBudgets();
                }
            });
        });
    },

    // ---- INITIALIZE THE ENTIRE APP ----
    init() {
        console.log('🚀 SpendWise initializing...');

        Theme.init();
        Transactions.init();
        Search.init();
        Analytics.init();
        Budget.init();
        Export.init();
        this.setupNavigation();

        console.log('✅ SpendWise ready!');
    }
};

// START THE APP
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
