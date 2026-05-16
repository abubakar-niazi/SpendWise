// ============================================
// EXPORT.JS — CSV Export
//
// Generates a .csv file from all transactions
// and triggers a browser download.
//
// WHAT IS CSV?
// Comma-Separated Values — a simple text format
// that spreadsheet apps (Excel, Google Sheets) can open.
//
// Example:
// Type,Description,Amount,Category,Date
// income,Salary,50000,Salary,2026-05-01
// expense,Groceries,3500,Food,2026-05-02
//
// Dependencies: storage.js (TransactionStore)
// ============================================

const Export = {

    // ---- GENERATE CSV STRING ----
    generateCSV() {
        const transactions = TransactionStore.getAll();

        if (transactions.length === 0) {
            alert('No transactions to export!');
            return null;
            // Return null so the caller knows there's nothing to download
        }

        // CSV Header row
        const headers = ['Type', 'Description', 'Amount', 'Category', 'Date'];

        // CSV Data rows — one per transaction
        const rows = transactions.map(txn => {
            // Each field needs to be properly escaped for CSV
            // If description contains commas, wrap in quotes
            const description = txn.description.includes(',')
                ? `"${txn.description}"`
                : txn.description;
            // WHY escape commas?
            // CSV uses commas as separators.
            // "Buy milk, eggs" without quotes → 3 columns instead of 1
            // "Buy milk, eggs" WITH quotes → 1 column (correct)

            return [
                txn.type,
                description,
                txn.amount,
                txn.category,
                txn.date
            ].join(',');
            // .join(',') → combines array items into a string with commas
            // ['income', 'Salary', '50000'] → "income,Salary,50000"
        });

        // Combine header + all rows with newlines
        return [headers.join(','), ...rows].join('\n');
        // Result:
        // "Type,Description,Amount,Category,Date\nincome,Salary,50000..."
    },

    // ---- TRIGGER BROWSER DOWNLOAD ----
    download() {
        const csv = this.generateCSV();
        if (!csv) return;  // No data, generateCSV already showed alert

        // Create a Blob (Binary Large Object) — a file-like object in memory
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        // WHY Blob?
        // We can't directly write files to the user's computer (security!).
        // Instead, we create a file IN MEMORY and trigger a download.

        // Create a temporary download link
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        // URL.createObjectURL → creates a temporary URL pointing to our blob
        // Something like: "blob:http://localhost/abc-123-def"

        // Set the filename for download
        const date = new Date().toISOString().split('T')[0];
        // "2026-05-15T10:30:00.000Z".split('T')[0] → "2026-05-15"
        link.download = `spendwise_transactions_${date}.csv`;
        // The 'download' attribute tells the browser to download
        // instead of navigate, and sets the filename

        // Trigger the download
        link.click();
        // Programmatically "clicks" the link → starts download
        // The link was never added to the page — it exists only in memory.
        // click() still works because it fires the browser's download behavior.

        // Clean up the temporary URL
        URL.revokeObjectURL(link.href);
        // Frees the memory used by the blob URL
    },

    // ---- INITIALIZE ----
    init() {
        const exportBtn = document.getElementById('btn-export-csv');
        exportBtn.addEventListener('click', () => this.download());
    }
};
