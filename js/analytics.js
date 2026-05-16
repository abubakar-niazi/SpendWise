const Analytics = {

    // ---- DRAW THE BAR CHART ----
    drawChart(yearMonth) {
        const canvas = document.getElementById('expense-chart');
        const ctx = canvas.getContext('2d');
    
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
    
        const width = rect.width;
        const height = rect.height;

        // ---- Clear previous drawing ----
        ctx.clearRect(0, 0, width, height);

        const transactions = TransactionStore.getAll();
        const monthTxns = transactions.filter(txn =>
            txn.date.startsWith(yearMonth) && txn.type === 'expense'
        );

        if (monthTxns.length === 0) {
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--color-text-secondary').trim();
            
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('No expenses for this month', width / 2, height / 2);
            return;
        }

        // ---- Group expenses by category ----
        const categoryTotals = {};
        monthTxns.forEach(txn => {
            const cat = txn.category;
            categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(txn.amount);
        });

        const categories = Object.keys(categoryTotals);
        const amounts = Object.values(categoryTotals);
        const maxAmount = Math.max(...amounts);


        // ---- Chart layout calculations ----
        const padding = { top: 40, right: 30, bottom: 60, left: 80 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        const barWidth = Math.min(60, (chartWidth / categories.length) - 20);
        const gap = (chartWidth - barWidth * categories.length) / (categories.length + 1);

        // ---- Color palette for bars ----
        const colors = [
            '#6366f1', '#10b981', '#f59e0b', '#ef4444',
            '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6', '#f97316'
        ];

        // ---- Draw Y-axis labels and grid lines ----
        ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--color-text-secondary').trim();
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'right';

        const gridLines = 5;
        for (let i = 0; i <= gridLines; i++) {
            const value = (maxAmount / gridLines) * i;
            const y = padding.top + chartHeight - (chartHeight * (i / gridLines));

            // Grid line
            ctx.strokeStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--color-border').trim();
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();


            // Y-axis label
            ctx.fillText(
                value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value.toFixed(0),
                padding.left - 10,
                y + 4
            );
        }

        // ---- Draw bars ----
        categories.forEach((cat, index) => {
            const amount = categoryTotals[cat];
            const barHeight = (amount / maxAmount) * chartHeight;

            const x = padding.left + gap + index * (barWidth + gap);
            const y = padding.top + chartHeight - barHeight;

            // Bar fill with rounded top
            ctx.fillStyle = colors[index % colors.length];
            

            // Draw rounded rectangle (top corners only)
            const radius = 4;
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + barWidth - radius, y);
            ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
            ctx.lineTo(x + barWidth, y + barHeight);
            ctx.lineTo(x, y + barHeight);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
            ctx.fill();
            // ---- Category label (below bar) ----
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--color-text-primary').trim();
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(cat, x + barWidth / 2, padding.top + chartHeight + 20);

            // ---- Amount label (above bar) ----
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--color-text-secondary').trim();
            ctx.font = '11px Inter, sans-serif';
            ctx.fillText(
                Number(amount).toLocaleString(),
                x + barWidth / 2,
                y - 8
            );
        });

        // ---- Chart title ----
        ctx.fillStyle = getComputedStyle(document.documentElement)
            .getPropertyValue('--color-text-primary').trim();
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Expenses by Category', padding.left, 20);
    },

    // ---- UPDATE MONTHLY SUMMARY CARDS ----
    updateMonthlySummary(yearMonth) {
        const transactions = TransactionStore.getAll();
        const monthTxns = transactions.filter(txn => txn.date.startsWith(yearMonth));

        const income = monthTxns
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const expenses = monthTxns
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        document.getElementById('month-income').textContent = formatCurrency(income);
        document.getElementById('month-expenses').textContent = formatCurrency(expenses);
    },

    // ---- GET CURRENT MONTH STRING ----
    getCurrentMonth() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');

        return `${year}-${month}`;
    },

    // ---- INITIALIZE ----
    init() {
        const monthInput = document.getElementById('analytics-month');

        // Set default to current month
        monthInput.value = this.getCurrentMonth();

        // Draw initial chart
        this.drawChart(this.getCurrentMonth());
        this.updateMonthlySummary(this.getCurrentMonth());

        // When user picks a different month, redraw
        monthInput.addEventListener('change', () => {
            const selected = monthInput.value;
            // monthInput.value → "2026-05" (from <input type="month">)
            this.drawChart(selected);
            this.updateMonthlySummary(selected);
        });

        // Redraw chart when window resizes (so it stays proportional)
        window.addEventListener('resize', () => {
            this.drawChart(monthInput.value);
        });
    }
};
