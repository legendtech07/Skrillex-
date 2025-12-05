// transaction.js
document.addEventListener('DOMContentLoaded', () => {
  const id = getCurrentUserId();
  if(!id) { location.href='auth.html'; return; }
  const user = getUserById(id);
  if(!user){ clearCurrentUser(); location.href='auth.html'; return; }

  // tabs and forms
  const tDep = document.getElementById('tab-deposit');
  const tW = document.getElementById('tab-withdraw');
  const tT = document.getElementById('tab-transfer');
  const fDep = document.getElementById('form-deposit');
  const fW = document.getElementById('form-withdraw');
  const fT = document.getElementById('form-transfer');

  function showTab(which){
    tDep.classList.remove('active'); tW.classList.remove('active'); tT.classList.remove('active');
    fDep.hidden = fW.hidden = fT.hidden = true;
    if(which==='dep'){ tDep.classList.add('active'); fDep.hidden=false; }
    if(which==='wit'){ tW.classList.add('active'); fW.hidden=false; }
    if(which==='tra'){ tT.classList.add('active'); fT.hidden=false; }
  }

  // route from hash
  const h = location.hash.replace('#','');
  if(h==='withdraw') showTab('wit'); else if(h==='transfer') showTab('tra'); else showTab('dep');

  tDep.addEventListener('click', ()=> showTab('dep'));
  tW.addEventListener('click', ()=> showTab('wit'));
  tT.addEventListener('click', ()=> showTab('tra'));

  document.getElementById('btn-back').addEventListener('click', ()=> location.href='index.html');
  document.getElementById('btn-logout').addEventListener('click', ()=> { clearCurrentUser(); location.href='auth.html'; });

  // deposit
  document.getElementById('btn-deposit').addEventListener('click', (e)=>{
    e.preventDefault();
    const amt = Number(document.getElementById('deposit-amount').value);
    const note = document.getElementById('deposit-note').value.trim();
    if(!amt || amt <= 0){ alert('Enter valid amount'); return; }
    showLoader(true);
    const tx = {
      id: uid('tx_'),
      type: 'credit',
      amount: Number(amt.toFixed(2)),
      date: new Date().toISOString(),
      title: 'Deposit',
      note,
      currency: user.currency
    };
    addTransactionToUser(user.id, tx);
    showLoader(false);
    // redirect to receipt
    location.href = `receipt.html?id=${tx.id}`;
  });

  // withdraw
  document.getElementById('btn-withdraw').addEventListener('click', (e)=>{
    e.preventDefault();
    const amt = Number(document.getElementById('withdraw-amount').value);
    const note = document.getElementById('withdraw-note').value.trim();
    if(!amt || amt <= 0){ alert('Enter valid amount'); return; }
    if(amt > Number(user.balance)){ alert('Insufficient funds'); return; }
    showLoader(true);
    const tx = {
      id: uid('tx_'),
      type: 'debit',
      amount: Number(amt.toFixed(2)),
      date: new Date().toISOString(),
      title: 'Withdrawal',
      note,
      currency: user.currency
    };
    addTransactionToUser(user.id, tx);
    showLoader(false);
    location.href = `receipt.html?id=${tx.id}`;
  });

  // transfer
  document.getElementById('btn-transfer').addEventListener('click', (e)=>{
    e.preventDefault();
    const rname = document.getElementById('transfer-name').value.trim();
    const acct = document.getElementById('transfer-account').value.trim();
    const bank = document.getElementById('transfer-bank').value.trim();
    const amt = Number(document.getElementById('transfer-amount').value);
    if(!rname || !acct || !bank || !amt || amt <= 0){ alert('Fill all fields'); return; }
    if(amt > Number(user.balance)){ alert('Insufficient funds'); return; }
    showLoader(true);

    const tx = {
      id: uid('tx_'),
      type: 'debit',
      amount: Number(amt.toFixed(2)),
      date: new Date().toISOString(),
      title: `Transfer to ${rname}`,
      meta: { receiverName: rname, account: acct, bank },
      currency: user.currency
    };
    addTransactionToUser(user.id, tx);

    // Optionally add a pseudo incoming tx for the receiver (local only, no real receiver account)
    // Skipped — in local demo we only record sender side.

    showLoader(false);
    location.href = `receipt.html?id=${tx.id}`;
  });
});