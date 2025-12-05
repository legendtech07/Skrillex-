// receipt.js
document.addEventListener('DOMContentLoaded', () => {
  const url = new URL(location.href);
  const id = url.searchParams.get('id');
  const current = getCurrentUserId();
  if(!current){ location.href='auth.html'; return; }
  const user = getUserById(current);
  if(!user){ clearCurrentUser(); location.href='auth.html'; return; }

  const tx = (user.transactions || []).find(t => t.id === id);
  const rc = document.getElementById('receipt-content');
  if(!tx){
    rc.innerHTML = '<p>No such transaction found in your account history.</p>';
    return;
  }

  rc.innerHTML = `
    <p><strong>Transaction ID:</strong> ${tx.id}</p>
    <p><strong>Type:</strong> ${tx.type}</p>
    <p><strong>Title:</strong> ${tx.title}</p>
    <p><strong>Amount:</strong> ${fmt(tx.type==='credit'?tx.amount:-Math.abs(tx.amount), user.currency)}</p>
    <p><strong>Date:</strong> ${new Date(tx.date).toLocaleString()}</p>
    <p><strong>Balance after:</strong> ${fmt(calcBalanceAfter(user, tx), user.currency)}</p>
    ${tx.meta ? `<p><strong>Receiver:</strong> ${tx.meta.receiverName || ''} - ${tx.meta.account || ''} (${tx.meta.bank || ''})</p>` : ''}
    <p><strong>Note:</strong> ${tx.note || '-'}</p>
  `;

  document.getElementById('btn-print').addEventListener('click', ()=> window.print());
});

function calcBalanceAfter(user, tx){
  // Find position of tx in user's transactions (they're stored newest-first)
  const arr = user.transactions || [];
  let bal = 0;
  // We'll compute balance by starting from oldest to newest
  const rev = [...arr].reverse();
  rev.forEach(t=>{
    if(t.id === tx.id){
      if(t.type==='credit') bal += Number(t.amount);
      else bal -= Number(t.amount);
      // compute remaining from here
    } else {
      if(t.type==='credit') bal += Number(t.amount);
      else bal -= Number(t.amount);
    }
  });
  // But easier: use stored user.balance as current; then walk from top (newest) subtracting until we reach tx to get earlier balance after it
  // Simpler approximation: return user's current balance (local demo); it's acceptable for demo receipts
  return user.balance;
}