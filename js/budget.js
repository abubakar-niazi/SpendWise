
const Budget = {

    // ---- CALCULATE SPENDING PER CATEGORY (current month) ----
    getCurrentMonthSpending() {
        const now = new Date();
        const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        const monthExpenses = TransactionStore.getAll().filter(txn =>
            txn.date.startsWith(yearMonth) && txn.type === 'expense'
        );

        const spending = {};
        monthExpenses.forEach(txn => {
            spending[txn.category] = (spending[txn.category] || 0) + Number(txn.amount);
        });

        return spending;
    },

    // ---- RENDER BUDGET PROGRESS BARS ----
    renderBudgets() {
        const container = document.getElementById('budget-list');
        const budgets = BudgetStore.getAll();
        const spending = this.getCurrentMonthSpending();

        const categoryNames = Object.keys(budgets);
        // Object.keys({Food: 5000, Rent: 15000}) → ["Food", "Rent"]

        container.innerHTML = '';

        if (categoryNames.length === 0) {
            container.innerHTML = '<p class="empty-state">No budgets set yet.</p>';
            return;
        }

        categoryNames.forEach(category => {
            const limit = budgets[category];
            const spent = spending[category] || 0;
            const percentage = Math.min((spent / limit) * 100, 100);

            const actualPercentage = (spent / limit) * 100;


            // Determine color based on percentage
            let statusClass = 'budget-safe';       // Green
            if (actualPercentage >= 80) {
                statusClass = 'budget-danger';      // Red
            } else if (actualPercentage >= 50) {
                statusClass = 'budget-warning';     // Amber
            }

            const icon = Categories.getIcon(category);

            // Build the progress bar HTML
            const budgetItem = document.createElement('div');
            budgetItem.className = 'budget-item';
            budgetItem.innerHTML = `
                <div class="budget-header">
                    <span class="budget-category">${icon} ${category}</span>
                    <span class="budget-numbers">
                        ${formatCurrency(spent)} / ${formatCurrency(limit)}
                    </span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${statusClass}" 
                         style="width: ${percentage}%">
                    </div>
                </div>
                <div class="budget-footer">
                    <span class="budget-percentage">${actualPercentage.toFixed(0)}% used</span>
                    <button class="btn-remove-budget" data-category="${category}">
                        Remove
                    </button>
                </div>
            `;

            container.appendChild(budgetItem);
        });

        // ---- Attach remove budget listeners ----
        container.querySelectorAll('.btn-remove-budget').forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                if (confirm(`Remove budget for ${category}?`)) {
                    BudgetStore.remove(category);
                    this.renderBudgets();  // Re-render after removal
                }
            });
        });
    },

    // ---- HANDLE BUDGET FORM SUBMISSION ----
    handleFormSubmit(e) {
        e.preventDefault();

        const category = document.getElementById('budget-category').value;
        const limit = Number(document.getElementById('budget-limit').value);

        if (!category || !limit) {
            alert('Please select a category and enter a limit.');
            return;
        }

        BudgetStore.set(category, limit);

        this.renderBudgets();

        // Reset only the limit input, keep category selected
        document.getElementById('budget-limit').value = '';
    },

    // ---- INITIALIZE ----
    init() {
        // Populate the budget category dropdown (expense categories only)
        const budgetCategorySelect = document.getElementById('budget-category');
        Categories.populateSelect(budgetCategorySelect, 'expense');
        // Only expense categories — budgeting income doesn't make sense

        // Form submit handler
        const form = document.getElementById('budget-form');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Initial render
        this.renderBudgets();
    }
};
