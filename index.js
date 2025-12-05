// index.js
document.addEventListener('DOMContentLoaded', () => {
  const id = getCurrentUserId();
  if(!id){ location.href = 'auth.html'; return; }
  const user = getUserById(id);
  if(!user){ clearCurrentUser(); location.href='auth.html'; return; }

  // display info
  document.getElementById('display-name').innerText = `Hi, ${user.name}`;
  document.getElementById('display-balance').innerText = fmt(user.balance || 0, user.currency || 'NGN');
  document.getElementById('display-tier').innerText = calcTier(user.balance || 0);

  // currency selector
  const curSel = document.getElementById('currency-select');
  ['NGN','USD','EUR','GBP'].forEach(c=>{
    const o = document.createElement('option'); o.value=c; o.textContent=c; if(c===user.currency) o.selected=true; curSel.appendChild(o);
  });
  curSel.addEventListener('change', ()=>{
    user.currency = curSel.value;
    updateUser(user);
    location.reload();
  });

  // recent 3 tx
  const recent = user.transactions ? user.transactions.slice(0,3) : [];
  const list = document.getElementById('recent-list');
  if(recent.length === 0){
    list.innerHTML = '<li class="muted">No recent transactions</li>';
  }else{
    recent.forEach(tx=>{
      const li = document.createElement('li');
      li.innerHTML = `<div>
        <strong>${tx.title || (tx.type==='credit'?'Credit':'Debit')}</strong>
        <small>${new Date(tx.date).toLocaleString()}</small>
      </div>
      <div>${fmt(tx.type==='credit'?tx.amount:-Math.abs(tx.amount), user.currency)}</div>`;
      li.addEventListener('click', ()=> location.href = `receipt.html?id=${tx.id}`);
      list.appendChild(li);
    });
  }

  // quick action buttons
  document.getElementById('quick-deposit').addEventListener('click', ()=> location.href='transaction.html#deposit');
  document.getElementById('quick-withdraw').addEventListener('click', ()=> location.href='transaction.html#withdraw');
  document.getElementById('quick-transfer').addEventListener('click', ()=> location.href='transaction.html#transfer');

  document.getElementById('btn-trans').addEventListener('click', ()=> location.href='transaction.html');
  document.getElementById('btn-history').addEventListener('click', ()=> location.href='history.html');

  document.getElementById('btn-logout').addEventListener('click', ()=>{
    clearCurrentUser();
    location.href = 'auth.html';
  });
});

function calcTier(balance){
  const b = Number(balance||0);
  if(b >= 100000) return 'Platinum';
  if(b >= 50000) return 'Gold';
  if(b >= 10000) return 'Silver';
  return 'Basic';
}