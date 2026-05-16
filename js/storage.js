// ============================================
// STORAGE.JS — Data Layer (LocalStorage)
//
// This is the ONLY file that talks to localStorage.
// Every other module calls these functions instead
// of touching localStorage directly.
//
// WHY? If we ever switch to a database, IndexedDB,
// or a cloud API, we only change THIS file.
// ============================================

// ---- Storage Keys ----
// We define key names as constants so we don't
// risk typos like "transactons" vs "transactions"
const STORAGE_KEYS = {
    TRANSACTIONS: 'spendwise_transactions',
    BUDGETS: 'spendwise_budgets',
    THEME: 'spendwise_theme'
};
// WHY the "spendwise_" prefix?
// localStorage is shared by ALL apps on the same domain.
// Prefixing prevents collisions with other projects.

// ============================================
// GENERIC CRUD FUNCTIONS
// CRUD = Create, Read, Update, Delete
// These are reusable for ANY data type.
// ============================================

const Storage = {

    // ---- GET: Read data from localStorage ----
    // Returns the parsed array/object, or a fallback value
    get(key, fallback = []) {
        try {
            const data = localStorage.getItem(key);
            // If key doesn't exist, getItem returns null
            // JSON.parse(null) returns null, so we use fallback
            return data ? JSON.parse(data) : fallback;
        } catch (error) {
            // If data is corrupted (invalid JSON), don't crash
            // Instead, return the fallback and log the error
            console.error(`Storage.get error for "${key}":`, error);
            return fallback;
        }
        // WHY try-catch?
        // If someone manually edits localStorage in DevTools
        // and puts invalid JSON, JSON.parse would throw an error
        // and crash the whole app. This prevents that.
    },

    // ---- SAVE: Write data to localStorage ----
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;  // Success
        } catch (error) {
            // This can happen if localStorage is FULL (~5MB limit)
            console.error(`Storage.save error for "${key}":`, error);
            return false;  // Let caller know it failed
        }
    },

    // ---- REMOVE: Delete a key entirely ----
    remove(key) {
        localStorage.removeItem(key);
    },

    // ---- CLEAR ALL: Nuclear option — removes EVERYTHING ----
    // Only for "reset app" functionality
    clearAll() {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        // WHY not localStorage.clear()?
        // clear() removes ALL localStorage for this domain,
        // including data from other apps. We only want to
        // remove OUR data (keys with spendwise_ prefix).
    }
};

// ============================================
// TRANSACTION-SPECIFIC HELPERS
//
// These wrap the generic CRUD functions with
// transaction-specific logic. This keeps the
// calling code clean and readable.
// ============================================

const TransactionStore = {

    // Get all transactions
    getAll() {
        return Storage.get(STORAGE_KEYS.TRANSACTIONS, []);
    },

    // Add a new transaction
    // Returns the new transaction with a generated ID
    add(transaction) {
        const all = this.getAll();

        // Generate a unique ID using timestamp + random number
        // WHY not just use array index? 
        // If you delete item at index 2, indexes shift. 
        // A unique ID stays with the item forever.
        const newTransaction = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
            // Date.now() → milliseconds since 1970 (e.g., 1736000000000)
            // .toString(36) → converts to base-36 (a-z, 0-9) = shorter string
            // Math.random() → adds randomness to prevent duplicates
            // Example ID: "lxyz123_a8k2p"
            ...transaction,
            // Spread operator (...) copies all properties from
            // the transaction object (type, description, amount, etc.)
            createdAt: new Date().toISOString()
            // ISO format: "2026-05-15T10:30:00.000Z"
            // Always store dates in ISO format — it's sortable and universal
        };

        all.unshift(newTransaction);
        // unshift → adds to the BEGINNING of array (newest first)
        // push → would add to the END (oldest first)
        // We want newest transactions at the top

        Storage.save(STORAGE_KEYS.TRANSACTIONS, all);
        return newTransaction;
    },

    // Delete a transaction by its ID
    delete(id) {
        const all = this.getAll();
        // filter → creates a NEW array with only items that pass the test
        // We keep everything EXCEPT the one with matching id
        const filtered = all.filter(txn => txn.id !== id);
        Storage.save(STORAGE_KEYS.TRANSACTIONS, filtered);
        return filtered;
    },

    // Get transactions filtered by month (for analytics)
    // month format: "2026-05" (YYYY-MM)
    getByMonth(yearMonth) {
        const all = this.getAll();
        return all.filter(txn => txn.date.startsWith(yearMonth));
        // date is stored as "2026-05-15"
        // startsWith("2026-05") → matches all May 2026 transactions
    }
};

// ============================================
// BUDGET-SPECIFIC HELPERS
// ============================================

const BudgetStore = {

    // Get all budgets (returns an object: { Food: 5000, Transport: 3000, ... })
    getAll() {
        return Storage.get(STORAGE_KEYS.BUDGETS, {});
        // WHY an object instead of an array?
        // We access budgets BY CATEGORY NAME.
        // Object: budgets["Food"] → instant access (O(1))
        // Array: budgets.find(b => b.category === "Food") → search required (O(n))
    },

    // Set budget for a specific category
    set(category, limit) {
        const all = this.getAll();
        all[category] = limit;
        // This either adds a new key or updates an existing one
        Storage.save(STORAGE_KEYS.BUDGETS, all);
    },

    // Remove a budget for a category
    remove(category) {
        const all = this.getAll();
        delete all[category];
        // The delete operator removes a property from an object
        Storage.save(STORAGE_KEYS.BUDGETS, all);
    }
};

// ============================================
// THEME HELPERS
// ============================================

const ThemeStore = {
    get() {
        return Storage.get(STORAGE_KEYS.THEME, 'light');
        // Default to 'light' if no preference saved
    },

    save(theme) {
        Storage.save(STORAGE_KEYS.THEME, theme);
    }
};
