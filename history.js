// history.js
document.addEventListener('DOMContentLoaded', () => {
  const id = getCurrentUserId();
  if(!id) { location.href='auth.html'; return; }
  const user = getUserById(id);
  if(!user){ clearCurrentUser(); location.href='auth.html'; return; }

  document.getElementById('btn-back').addEventListener('click', ()=> location.href='index.html');
  document.getElementById('btn-logout').addEventListener('click', ()=> { clearCurrentUser(); location.href='auth.html'; });

  const list = document.getElementById('history-list');
  const txs = user.transactions || [];
  if(txs.length === 0){
    list.innerHTML = '<p class="muted">No transactions yet.</p>';
    return;
  }
  txs.forEach(tx=>{
    const div = document.createElement('div');
    div.className = 'tx';
    const left = document.createElement('div');
    left.innerHTML = `<strong>${tx.title || (tx.type==='credit'?'Credit':'Debit')}</strong><small>${new Date(tx.date).toLocaleString()}</small>`;
    const right = document.createElement('div');
    right.innerHTML = `<div>${fmt(tx.type==='credit'?tx.amount:-Math.abs(tx.amount), user.currency)}</div>
      <small><button class="view-receipt" data-id="${tx.id}">Receipt</button></small>`;
    div.appendChild(left); div.appendChild(right);
    list.appendChild(div);
  });

  list.addEventListener('click', (e)=>{
    const b = e.target.closest('button.view-receipt');
    if(!b) return;
    const id = b.dataset.id;
    location.href = `receipt.html?id=${id}`;
  });
});