// auth.js
document.addEventListener('DOMContentLoaded', () => {
  const tabLogin = document.getElementById('tab-login');
  const tabCreate = document.getElementById('tab-create');
  const loginForm = document.getElementById('login-form');
  const createForm = document.getElementById('create-form');

  tabLogin.addEventListener('click', ()=>{ tabLogin.classList.add('active'); tabCreate.classList.remove('active'); loginForm.hidden=false; createForm.hidden=true; });
  tabCreate.addEventListener('click', ()=>{ tabCreate.classList.add('active'); tabLogin.classList.remove('active'); loginForm.hidden=true; createForm.hidden=false; });

  // Auto redirect if already logged in and remember enabled
  const currentId = getCurrentUserId();
  if(currentId && localStorage.getItem(STORAGE_REMEMBER) === "1"){
    location.href = 'index.html';
    return;
  }

  // Login
  document.getElementById('btn-login').addEventListener('click', async (e)=>{
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const pass = document.getElementById('login-password').value;
    const remember = document.getElementById('remember').checked;
    if(!email || !pass){ alert('Enter email and password'); return; }

    showLoader(true);
    const users = getUsers();
    const user = users.find(u => u.email === email);
    if(!user){ showLoader(false); alert('Account not found'); return; }
    const hash = await hashPassword(pass, user.salt);
    if(hash !== user.passwordHash){ showLoader(false); alert('Wrong password'); return; }

    setCurrentUserId(user.id, remember);
    showLoader(false);
    location.href = 'index.html';
  });

  // Create account
  document.getElementById('btn-create').addEventListener('click', async (e)=>{
    e.preventDefault();
    const name = document.getElementById('create-name').value.trim();
    const email = document.getElementById('create-email').value.trim().toLowerCase();
    const cur = document.getElementById('create-currency').value;
    const p1 = document.getElementById('create-password').value;
    const p2 = document.getElementById('create-password-2').value;
    if(!name || !email || !p1){ alert('Fill required fields'); return; }
    if(p1 !== p2){ alert('Passwords do not match'); return; }

    // check duplicate
    const users = getUsers();
    if(users.some(u => u.email === email)){ alert('Email already in use'); return; }

    showLoader(true);
    const salt = await randomSalt();
    const passwordHash = await hashPassword(p1, salt);

    const user = {
      id: uid('usr_'),
      name, email, passwordHash, salt,
      balance: 0,
      currency: cur,
      createdAt: new Date().toISOString(),
      transactions: []
    };
    saveNewUser(user);
    setCurrentUserId(user.id, true);
    showLoader(false);
    location.href = 'index.html';
  });
});