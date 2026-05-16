// ============================================
// CATEGORIES.JS — Category Management
//
// Categories are the labels you tag transactions with
// (e.g., "Food", "Rent", "Salary").
//
// We define PREDEFINED categories (not user-created)
// because for an MVP, this is simpler and prevents
// typos like "Food" vs "food" vs "Foood".
// ============================================

// ---- Category Definitions ----
// Each category has a name and an emoji icon.
// We separate income vs expense categories because
// "Salary" doesn't make sense for an expense.

const CATEGORIES = {

    income: [
        { name: 'Salary',      icon: '💼' },
        { name: 'Freelance',   icon: '💻' },
        { name: 'Investment',  icon: '📈' },
        { name: 'Gift',        icon: '🎁' },
        { name: 'Other',       icon: '💰' }
    ],

    expense: [
        { name: 'Food',        icon: '🍔' },
        { name: 'Transport',   icon: '🚗' },
        { name: 'Shopping',    icon: '🛍️' },
        { name: 'Bills',       icon: '📄' },
        { name: 'Health',      icon: '🏥' },
        { name: 'Education',   icon: '📚' },
        { name: 'Entertainment', icon: '🎮' },
        { name: 'Rent',        icon: '🏠' },
        { name: 'Other',       icon: '📦' }
    ]
};

// ============================================
// CATEGORY HELPER FUNCTIONS
// ============================================

const Categories = {

    // Get categories for a specific type (income or expense)
    getByType(type) {
        return CATEGORIES[type] || [];
        // If someone passes an invalid type, return empty array
        // instead of crashing with "cannot read property of undefined"
    },

    // Get ALL categories (both income + expense) as a flat list
    // Useful for the filter dropdown which shows ALL categories
    getAll() {
        // new Set() removes duplicates (both have "Other")
        // We spread both arrays into one, extract names, deduplicate
        const allNames = [
            ...CATEGORIES.income.map(c => c.name),
            ...CATEGORIES.expense.map(c => c.name)
        ];
        // WHY map(c => c.name)?
        // map() creates a NEW array by transforming each item.
        // We only want the name strings, not the full objects.
        // [{name:"Food", icon:"🍔"}, ...] → ["Food", ...]

        return [...new Set(allNames)];
        // new Set(array) → removes duplicates
        // [...set] → converts Set back to a regular array
        // This prevents "Other" from appearing twice in dropdowns
    },

    // Get the emoji icon for a category name
    getIcon(categoryName) {
        // Search in both income and expense categories
        const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense];
        const found = allCategories.find(c => c.name === categoryName);
        return found ? found.icon : '📦';
        // find() → returns the FIRST match, or undefined if none
        // If not found, default to 📦 (generic box)
    },

    // Populate a <select> dropdown with category options
    // This is called when the page loads AND when user switches
    // the transaction type between income/expense
    populateSelect(selectElement, type) {
        // Clear existing options (except the first "Select category" placeholder)
        selectElement.innerHTML = '<option value="">Select category</option>';

        const categories = this.getByType(type);
        categories.forEach(cat => {
            const option = document.createElement('option');
            // createElement → creates a new HTML element in memory
            // (not on the page yet — we add it with appendChild below)

            option.value = cat.name;
            option.textContent = `${cat.icon} ${cat.name}`;
            // textContent → sets the visible text of the element
            // Template literal (backticks) → lets us embed variables with ${}
            // Result: "🍔 Food"

            selectElement.appendChild(option);
            // appendChild → adds the element as the last child
            // NOW it appears on the page inside the <select>
        });
    },

    // Populate the filter dropdown (shows ALL categories)
    populateFilterSelect(selectElement) {
        selectElement.innerHTML = '<option value="all">All Categories</option>';

        const allNames = this.getAll();
        allNames.forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = `${this.getIcon(name)} ${name}`;
            selectElement.appendChild(option);
        });
    }
};
