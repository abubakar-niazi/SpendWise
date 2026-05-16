// ============================================
// SEARCH.JS — Search & Filter Transactions
//
// Filters the full transaction list by:
// 1. Text search (description)
// 2. Category dropdown
// 3. Type dropdown (income/expense)
//
// HOW IT WORKS:
// User types/selects → we filter the array → pass to renderFull()
// We don't create a new page or fetch from server.
// It's all in-memory filtering on the existing array.
//
// Dependencies: transactions.js (for renderFull)
// ============================================

const Search = {

    // ---- APPLY ALL FILTERS ----
    // Reads current values from the search/filter inputs
    // and filters the transaction list accordingly
    applyFilters() {
        const searchText = document.getElementById('search-input').value.toLowerCase().trim();
        const categoryFilter = document.getElementById('filter-category').value;
        const typeFilter = document.getElementById('filter-type').value;
        // .toLowerCase() → makes search case-insensitive
        // "FOOD" and "food" and "Food" all match

        let results = TransactionStore.getAll();

        // ---- Filter by search text ----
        if (searchText) {
            results = results.filter(txn =>
                txn.description.toLowerCase().includes(searchText)
            );
            // includes() → checks if a string contains another string
            // "Freelance payment".includes("free") → true
            // We lowercase BOTH sides so "Free" matches "free"
        }

        // ---- Filter by category ----
        if (categoryFilter !== 'all') {
            results = results.filter(txn => txn.category === categoryFilter);
        }

        // ---- Filter by type (income/expense) ----
        if (typeFilter !== 'all') {
            results = results.filter(txn => txn.type === typeFilter);
        }

        // CHAINING FILTERS:
        // Notice how we keep reassigning `results`.
        // Each filter NARROWS the list further.
        // Start: all 100 transactions
        // After text filter: 20 matching "food"
        // After category filter: 8 in "Food" category
        // After type filter: 8 (all expenses, none removed)

        // Pass filtered results to the renderer
        Transactions.renderFull(results);
    },

    // ---- INITIALIZE ----
    // Attach event listeners to all search/filter elements
    init() {
        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('filter-category');
        const typeFilter = document.getElementById('filter-type');

        // 'input' event → fires on EVERY keystroke (real-time search)
        // 'change' event would wait until user clicks away
        searchInput.addEventListener('input', () => this.applyFilters());

        // 'change' event → fires when dropdown selection changes
        categoryFilter.addEventListener('change', () => this.applyFilters());
        typeFilter.addEventListener('change', () => this.applyFilters());

        // Populate the category filter dropdown with all categories
        Categories.populateFilterSelect(categoryFilter);
    }
};
