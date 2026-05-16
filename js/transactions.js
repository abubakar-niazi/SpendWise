// ============================================
// TRANSACTIONS.JS — Transaction Logic
//
// Responsibilities:
// 1. Handle form submission (add new transaction)
// 2. Render transaction lists (dashboard + full list)
// 3. Calculate & display totals (income, expense, balance)
// 4. Delete transactions
//
// Dependencies: storage.js, categories.js
// ============================================

// ============================================
// FORMAT HELPERS
// 
// These small functions format data for display.
// We define them first because they're used everywhere.
// ============================================

function formatCurrency(amount) {
    // toLocaleString adds commas: 50000 → "50,000"
    // maximumFractionDigits: 2 → show up to 2 decimal places
    // minimumFractionDigits: 2 → always show 2 decimals (50 → "50.00")
    return 'Rs ' + Number(amount).toLocaleString('en-PK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    // WHY Number(amount)?
    // The form gives us strings. Number() converts "500" → 500.
    // toLocaleString only works correctly on numbers, not strings.
}

function formatDate(dateString) {
    // dateString comes as "2026-05-15" from the <input type="date">
    // We convert it to a more readable format: "15 May 2026"
    const date = new Date(dateString + 'T00:00:00');
    // WHY + 'T00:00:00'?
    // Without it, new Date("2026-05-15") can be off by a day
    // due to timezone issues. Adding time makes it explicit.
    return date.toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    // toLocaleDateString formats dates based on locale
    // 'en-PK' → Pakistani English format
    // Result: "15 May 2026"
}

// ============================================
// THE TRANSACTIONS MODULE
// ============================================

const Transactions = {

    // ---- CALCULATE TOTALS ----
    // Loops through all transactions and sums up income/expense
    calculateTotals() {
        const all = TransactionStore.getAll();

        // reduce() → loops through array, accumulating a single result
        // Think of it like a running tally:
        // Start at 0, for each transaction, add to the sum
        const income = all
            .filter(txn => txn.type === 'income')
            .reduce((sum, txn) => sum + Number(txn.amount), 0);
        // Step by step:
        // 1. filter → keep only income transactions
        // 2. reduce → start with sum=0, add each amount
        //    Iteration 1: sum=0 + 5000 = 5000
        //    Iteration 2: sum=5000 + 3000 = 8000
        //    Final: 8000

        const expense = all
            .filter(txn => txn.type === 'expense')
            .reduce((sum, txn) => sum + Number(txn.amount), 0);

        const balance = income - expense;

        return { income, expense, balance };
        // Shorthand for { income: income, expense: expense, balance: balance }
        // When key name matches variable name, JS lets you shorten it
    },

    // ---- UPDATE DASHBOARD CARDS ----
    // Takes the calculated totals and puts them in the HTML
    updateDashboard() {
        const { income, expense, balance } = this.calculateTotals();
        // This is DESTRUCTURING — pulling specific properties
        // out of an object into individual variables.
        // Same as:
        //   const totals = this.calculateTotals();
        //   const income = totals.income;
        //   const expense = totals.expense;

        document.getElementById('total-income').textContent = formatCurrency(income);
        document.getElementById('total-expenses').textContent = formatCurrency(expense);
        document.getElementById('total-balance').textContent = formatCurrency(balance);

        // Color the balance based on positive/negative
        const balanceEl = document.getElementById('total-balance');
        if (balance >= 0) {
            balanceEl.style.color = 'var(--color-income)';   // Green = positive
        } else {
            balanceEl.style.color = 'var(--color-expense)';  // Red = negative
        }
    },

    // ---- CREATE A SINGLE TRANSACTION HTML ELEMENT ----
    // This builds ONE <li> element for a transaction.
    // Called in a loop for each transaction.
    createTransactionElement(txn) {
        const li = document.createElement('li');
        li.className = 'transaction-item';
        // className sets the CSS class(es) on the element

        // Dataset stores custom data ON the HTML element
        // We'll use this to find the transaction when deleting
        li.dataset.id = txn.id;
        // In HTML, this becomes: <li data-id="lxyz123">

        const icon = Categories.getIcon(txn.category);
        const isIncome = txn.type === 'income';
        const sign = isIncome ? '+' : '-';
        const colorClass = isIncome ? 'income' : 'expense';

        // Build the inner HTML of the list item
        li.innerHTML = `
            <div class="txn-info">
                <span class="txn-icon">${icon}</span>
                <div class="txn-details">
                    <span class="txn-description">${txn.description}</span>
                    <span class="txn-meta">${txn.category} • ${formatDate(txn.date)}</span>
                </div>
            </div>
            <div class="txn-right">
                <span class="txn-amount txn-${colorClass}">
                    ${sign}${formatCurrency(txn.amount)}
                </span>
                <button class="btn-delete" data-id="${txn.id}" title="Delete transaction">
                    🗑️
                </button>
            </div>
        `;
        // Template literals (backticks) let us:
        // 1. Write multi-line strings
        // 2. Embed variables with ${...}
        // 3. Use expressions like ${isIncome ? '+' : '-'}
        //    This is a TERNARY OPERATOR: condition ? ifTrue : ifFalse

        return li;
    },

    // ---- RENDER THE RECENT TRANSACTIONS (Dashboard) ----
    // Shows the latest 5 transactions on the dashboard
    renderRecent() {
        const list = document.getElementById('recent-list');
        const all = TransactionStore.getAll();

        // Clear the list before re-rendering
        list.innerHTML = '';
        // WHY clear first?
        // If we don't, new renders APPEND to existing items,
        // creating duplicates. Always clear → then rebuild.

        if (all.length === 0) {
            list.innerHTML = '<li class="empty-state">No transactions yet. Add one to get started!</li>';
            return;  // Exit early — nothing else to do
            // EARLY RETURN pattern: handle the edge case first,
            // then the main logic doesn't need an else block.
        }

        // slice(0, 5) → take only the first 5 items
        // Our transactions are already newest-first (we used unshift)
        const recent = all.slice(0, 5);
        recent.forEach(txn => {
            list.appendChild(this.createTransactionElement(txn));
        });
    },

    // ---- RENDER THE FULL TRANSACTION LIST (Transactions page) ----
    // Shows ALL transactions with delete buttons
    renderFull(filteredList = null) {
        const list = document.getElementById('full-transaction-list');
        // If a filtered list is provided (from search), use that
        // Otherwise, show all transactions
        const transactions = filteredList || TransactionStore.getAll();

        list.innerHTML = '';

        if (transactions.length === 0) {
            list.innerHTML = '<li class="empty-state">No transactions found.</li>';
            return;
        }

        transactions.forEach(txn => {
            list.appendChild(this.createTransactionElement(txn));
        });

        // ---- Attach DELETE event listeners ----
        // We attach listeners AFTER rendering because the buttons
        // didn't exist in the DOM before this point
        this.attachDeleteListeners(list);
    },

    // ---- ATTACH DELETE BUTTON LISTENERS ----
    // WHY a separate function?
    // Because we call this from renderFull() AND renderRecent()
    // DRY principle: Don't Repeat Yourself
    attachDeleteListeners(container) {
        const deleteButtons = container.querySelectorAll('.btn-delete');
        // querySelectorAll → finds ALL elements matching the CSS selector
        // Returns a NodeList (like an array)

        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // e = the Event object. Contains info about what happened.
                e.stopPropagation();
                // stopPropagation → prevents the click from bubbling up
                // to parent elements. Without this, clicking delete
                // might also trigger a click on the <li> parent.

                const id = btn.dataset.id;
                // dataset.id reads the data-id attribute we set earlier

                // Confirm before deleting (prevents accidents)
                if (confirm('Delete this transaction?')) {
                    TransactionStore.delete(id);
                    // Re-render everything after deletion
                    this.renderRecent();
                    this.renderFull();
                    this.updateDashboard();
                }
            });
        });
    },

    // ---- HANDLE FORM SUBMISSION ----
    // Called when user clicks "Add Transaction"
    handleFormSubmit(e) {
        e.preventDefault();
        // preventDefault() → stops the form from doing its DEFAULT
        // behavior, which is to RELOAD the page. We handle it with JS instead.

        // Read values from form inputs
        const type = document.getElementById('txn-type').value;
        const description = document.getElementById('txn-description').value.trim();
        const amount = document.getElementById('txn-amount').value;
        const category = document.getElementById('txn-category').value;
        const date = document.getElementById('txn-date').value;
        // .value → gets whatever the user typed/selected
        // .trim() → removes whitespace from start/end
        //   "  Hello  ".trim() → "Hello"
        //   Prevents " " (just spaces) from being saved

        // Validation — make sure all fields are filled
        if (!description || !amount || !category || !date) {
            // This shouldn't happen because HTML has 'required' attribute,
            // but it's good to double-check in JS (defense in depth)
            alert('Please fill in all fields.');
            return;
        }

        // Create the transaction object
        const transaction = { type, description, amount, category, date };
        // Shorthand: { type: type, description: description, ... }

        // Save to localStorage via our storage layer
        TransactionStore.add(transaction);

        // Update ALL displays
        this.renderRecent();
        this.renderFull();
        this.updateDashboard();

        // Reset the form (clear all inputs)
        document.getElementById('transaction-form').reset();
        // reset() → built-in form method that clears all inputs
        // back to their default values

        // Set the date back to today (reset clears it)
        document.getElementById('txn-date').valueAsDate = new Date();
    },

    // ---- INITIALIZE ----
    // Called once when app starts. Sets up event listeners
    // and renders initial data.
    init() {
        // 1. Set up form submission handler
        const form = document.getElementById('transaction-form');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        // WHY arrow function wrapper?
        // If we wrote: form.addEventListener('submit', this.handleFormSubmit)
        // the 'this' inside handleFormSubmit would refer to the <form> element,
        // NOT to our Transactions object. Arrow functions preserve 'this'.
        // This is one of the trickiest parts of JavaScript!

        // 2. Set today's date as default in the date input
        document.getElementById('txn-date').valueAsDate = new Date();
        // valueAsDate → sets the date picker's value using a Date object
        // new Date() → current date and time

        // 3. Populate category dropdown based on selected type
        const typeSelect = document.getElementById('txn-type');
        const categorySelect = document.getElementById('txn-category');

        // Set initial categories (income is selected by default)
        Categories.populateSelect(categorySelect, typeSelect.value);

        // When user switches type, update the category options
        typeSelect.addEventListener('change', () => {
            Categories.populateSelect(categorySelect, typeSelect.value);
        });
        // 'change' event fires when a <select> value changes

        // 4. Render existing data (from localStorage)
        this.renderRecent();
        this.renderFull();
        this.updateDashboard();
    }
};
