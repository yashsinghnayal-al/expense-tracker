document.addEventListener('DOMContentLoaded', () => {
    const expenseForm = document.getElementById('expense-form');
    const titleInput = document.getElementById('title');
    const amountInput = document.getElementById('amount');
    const dateInput = document.getElementById('date');
    const categoryInput = document.getElementById('category');
    const expenseList = document.getElementById('expense-list');
    const totalAmountDisplay = document.getElementById('total-amount');
    const emptyState = document.getElementById('empty-state');
    const chartCanvas = document.getElementById('expense-chart');

    let expenseChart = null;

    
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        
        const dateObj = new Date(dateString + 'T00:00:00');
        return dateObj.toLocaleDateString('en-US', options);
    };

    
    const generateID = () => {
        return Math.random().toString(36).substr(2, 9);
    };

    
    const updateChart = () => {
        const categoryTotals = {};
        expenses.forEach(expense => {
            if (categoryTotals[expense.category]) {
                categoryTotals[expense.category] += expense.amount;
            } else {
                categoryTotals[expense.category] = expense.amount;
            }
        });

        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);

        
        const backgroundColors = [
            '#8b5cf6', 
            '#3b82f6', 
            '#10b981', 
            '#f59e0b', 
            '#ef4444', 
            '#ec4899', 
            '#06b6d4', 
            '#a855f7'  
        ];

        if (expenseChart) {
            expenseChart.data.labels = labels;
            expenseChart.data.datasets[0].data = data;
            expenseChart.update();
        } else {
            const ctx = chartCanvas.getContext('2d');

           
            if (window.Chart) {
                Chart.defaults.color = '#94a3b8';
                Chart.defaults.font.family = "'Outfit', sans-serif";
            }

            expenseChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: backgroundColors,
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                padding: 20,
                                usePointStyle: true,
                                pointStyle: 'circle'
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(15, 23, 42, 0.9)',
                            titleFont: { size: 13, family: "'Outfit', sans-serif" },
                            bodyFont: { size: 14, family: "'Outfit', sans-serif", weight: 'bold' },
                            padding: 12,
                            cornerRadius: 8,
                            displayColors: true,
                            callbacks: {
                                label: function (context) {
                                    let label = context.label || '';
                                    if (label) {
                                        label += ': ';
                                    }
                                    if (context.parsed !== null) {
                                        label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.parsed);
                                    }
                                    return label;
                                }
                            }
                        }
                    },
                    cutout: '70%'
                }
            });
        }
    };

   
    const updateTotal = () => {
        const total = expenses.reduce((acc, expense) => acc + expense.amount, 0);
        totalAmountDisplay.textContent = formatCurrency(total);

        
        totalAmountDisplay.style.transform = 'scale(1.05)';
        totalAmountDisplay.style.color = '#a78bfa';
        setTimeout(() => {
            totalAmountDisplay.style.transform = 'scale(1)';
            totalAmountDisplay.style.color = '#f8fafc';
        }, 200);
    };

    
    const saveToLocalStorage = () => {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    };

  
    window.deleteExpense = (id) => {
        expenses = expenses.filter(expense => expense.id !== id);
        saveToLocalStorage();
        renderExpenses();
    };

   
    const renderExpenses = () => {
        
        expenseList.innerHTML = '';

        if (expenses.length === 0) {
            expenseList.appendChild(emptyState);
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';

            
            const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

            sortedExpenses.forEach(expense => {
                const expenseElement = document.createElement('div');
                expenseElement.classList.add('expense-item');
                expenseElement.innerHTML = `
                    <div class="expense-info">
                        <span class="expense-title">${expense.title}</span>
                        <div class="expense-meta">
                            <span class="category-tag">${expense.category}</span>
                            <span>${formatDate(expense.date)}</span>
                        </div>
                    </div>
                    <div class="expense-actions">
                        <span class="expense-amount">${formatCurrency(expense.amount)}</span>
                        <button class="btn-delete" onclick="deleteExpense('${expense.id}')" title="Delete Expense">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                `;
                expenseList.appendChild(expenseElement);
            });
            
            expenseList.appendChild(emptyState);
        }

        updateTotal();
        updateChart();
    };

    
    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault();

        
        const title = titleInput.value.trim();
        const amount = parseFloat(amountInput.value);
        const date = dateInput.value;
        const category = categoryInput.value;

        
        if (!title || isNaN(amount) || amount <= 0 || !date || !category) {
            alert('Please provide valid details for all fields.');
            return;
        }

        const newExpense = {
            id: generateID(),
            title,
            amount,
            date,
            category
        };

       
        expenses.push(newExpense);

        
        saveToLocalStorage();
        renderExpenses();

        
        titleInput.value = '';
        amountInput.value = '';
        titleInput.focus();
    });

    
    renderExpenses();
});
