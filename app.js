const form = document.getElementById('expense-form');
const descInput = document.getElementById('desc');
const amountInput = document.getElementById('amount');
const listEl = document.getElementById('list');
const totalEl = document.getElementById('total');
const countEl = document.getElementById('count');
const exportBtn = document.getElementById('export');
const clearBtn = document.getElementById('clear');

let items = JSON.parse(localStorage.getItem('expenses')) || [];

function save() {
  localStorage.setItem('expenses', JSON.stringify(items));
  render();
}

function render() {
  listEl.innerHTML = '';
  let total = 0;
  items.forEach((it, idx) => {
    total += Number(it.amount);
    const li = document.createElement('li');
    li.className = it.amount >= 0 ? 'income' : 'expense';
    li.innerHTML = `
      <span>${it.desc}</span>
      <div>
        <span class="amt">${Number(it.amount).toFixed(2)}</span>
        <button class="btn-small" data-index="${idx}">Remove</button>
      </div>
    `;
    listEl.appendChild(li);
  });
  totalEl.textContent = total.toFixed(2);
  countEl.textContent = items.length;
  // attach remove handlers
  listEl.querySelectorAll('button[data-index]').forEach(b=>{
    b.addEventListener('click', e=>{
      const i = Number(b.dataset.index);
      items.splice(i,1);
      save();
    });
  });
}

form.addEventListener('submit', e=>{
  e.preventDefault();
  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  if(!desc || isNaN(amount)) return;
  items.push({desc, amount});
  descInput.value = '';
  amountInput.value = '';
  save();
});

exportBtn.addEventListener('click', ()=>{
  if(items.length === 0) return alert('No data to export');
  const rows = [['Description','Amount']];
  items.forEach(it => rows.push([it.desc, it.amount]));
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'expenses.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

clearBtn.addEventListener('click', ()=>{
  if(!confirm('Clear all expenses?')) return;
  items = [];
  save();
});

// initial render
render();
