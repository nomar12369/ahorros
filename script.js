let db = JSON.parse(localStorage.getItem('financeDB_final')) || [];
let salaryBase = parseFloat(localStorage.getItem('salaryBase')) || 0;
let chart;

const filterDate = document.getElementById('filter-date');
const entryDate = document.getElementById('entry-date');
const today = new Date().toISOString().split('T')[0];
filterDate.value = today;
entryDate.value = today;

const btnExpense = document.getElementById('btn-expense');
const btnIncome = document.getElementById('btn-income');
const entryTypeInput = document.getElementById('entry-type');

function setType(type) {
    if (type === 'expense') {
        btnExpense.classList.add('active'); btnIncome.classList.remove('active');
        entryTypeInput.value = 'expense';
    } else {
        btnIncome.classList.add('active'); btnExpense.classList.remove('active');
        entryTypeInput.value = 'income';
    }
}

btnExpense.addEventListener('click', () => setType('expense'));
btnIncome.addEventListener('click', () => setType('income'));

function setSalary() {
    const val = prompt("Sueldo mensual base:", salaryBase);
    if (val !== null) { salaryBase = parseFloat(val) || 0; localStorage.setItem('salaryBase', salaryBase); render(); }
}

function quickAddSalary() {
    if(salaryBase <= 0) return alert("Configura tu sueldo.");
    const newItem = { id: Date.now(), date: today, desc: "Sueldo Mensual", cat: "💰 Sueldo", amount: salaryBase, type: "income" };
    db.unshift(newItem); saveAndRender();
}

document.getElementById('finance-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('main-btn');
    const newItem = {
        id: Date.now(),
        date: entryDate.value,
        desc: document.getElementById('entry-desc').value,
        cat: document.getElementById('entry-cat').value,
        amount: parseFloat(document.getElementById('entry-amount').value),
        type: document.getElementById('entry-type').value
    };
    db.unshift(newItem);
    
    btn.innerText = '¡REGISTRADO!';
    setTimeout(() => { btn.innerText = 'REGISTRAR AHORA'; }, 1200);

    document.getElementById('entry-desc').value = '';
    document.getElementById('entry-amount').value = '';
    saveAndRender();
});

function saveAndRender() { localStorage.setItem('financeDB_final', JSON.stringify(db)); render(); }

function render() {
    const selected = filterDate.value;
    const currentMonth = selected.substring(0, 7);
    const monthlyData = db.filter(item => item.date.startsWith(currentMonth));
    let mExp = 0;
    monthlyData.forEach(i => { if(i.type === 'expense') mExp += i.amount; });

    document.getElementById('display-salary').innerText = `$${salaryBase.toFixed(2)}`;
    const percent = salaryBase > 0 ? Math.min((mExp / salaryBase) * 100, 100) : 0;
    document.getElementById('salary-bar').style.width = percent + '%';
    document.getElementById('remaining-text').innerText = `Disponible: $${(salaryBase - mExp).toFixed(2)}`;
    
    const dayData = db.filter(item => item.date === selected);
    let dInc = 0, dExp = 0;
    let html = '';
    dayData.forEach(item => {
        if(item.type === 'income') dInc += item.amount; else dExp += item.amount;
        html += `<div class="item ${item.type === 'income' ? 'inc' : 'exp'}">
                    <div><b>${item.desc}</b><small style="display:block; opacity:0.6;">${item.cat}</small></div>
                    <span style="color:${item.type === 'income' ? 'var(--neon-green)' : 'var(--neon-red)'}">${item.type === 'income' ? '+' : '-'}$${item.amount.toFixed(2)}</span>
                 </div>`;
    });
    document.getElementById('history-list').innerHTML = html || '<p style="text-align:center; opacity:0.4;">Sin datos</p>';
    updateChart(dInc, dExp);
}

function updateChart(inc, exp) {
    const ctx = document.getElementById('dayChart').getContext('2d');
    if(chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: ['Ingresos', 'Gastos'], datasets: [{ data: [inc, exp], backgroundColor: ['#39ff14', '#ff0055'], borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '80%' }
    });
}

function exportCSV() {
    let csv = "Fecha,Descripcion,Categoria,Monto,Tipo\n";
    db.forEach(r => csv += `${r.date},${r.desc},${r.cat},${r.amount},${r.type}\n`);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'Finanzas.csv'; a.click();
}

function clearAll() { if(confirm("¿Borrar todo el historial?")) { db = []; saveAndRender(); } }
filterDate.addEventListener('change', render);
render();