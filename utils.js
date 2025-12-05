// utils.js - shared utilities
// Note: For simplicity functions use localStorage keys prefixed "skrillex_"

const STORAGE_USERS = 'skrillex_users';
const STORAGE_CURRENT = 'skrillex_currentUser';
const STORAGE_REMEMBER = 'skrillex_remember';

// Load users array
function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch(e){
    return [];
  }
}
function saveUsers(users){ localStorage.setItem(STORAGE_USERS, JSON.stringify(users)); }

function setCurrentUserId(id, remember=false){
  localStorage.setItem(STORAGE_CURRENT, id);
  if(remember) localStorage.setItem(STORAGE_REMEMBER, "1");
  else localStorage.removeItem(STORAGE_REMEMBER);
}
function getCurrentUserId(){ return localStorage.getItem(STORAGE_CURRENT); }
function clearCurrentUser(){ localStorage.removeItem(STORAGE_CURRENT); localStorage.removeItem(STORAGE_REMEMBER); }

function uid(prefix='u'){
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function showLoader(show=true){
  const el = document.getElementById('global-loader');
  if(!el) return;
  if(show){ el.hidden = false; }
  else { el.hidden = true; }
}

// currency formatter
function fmt(amount, currency='NGN'){
  const opts = {style:'currency', currency, maximumFractionDigits:2};
  try{
    return new Intl.NumberFormat(undefined, opts).format(Number(amount)||0);
  }catch(e){
    // fallback
    return `${currency} ${Number(amount||0).toFixed(2)}`;
  }
}

// crypto: generate salt and hash (SHA-256)
async function randomSalt(len=12){
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function hashPassword(password, salt){
  const enc = new TextEncoder();
  const data = enc.encode(password + salt);
  const hash = await crypto.subtle.digest('SHA-256', data);
  const arr = Array.from(new Uint8Array(hash));
  return arr.map(b=>b.toString(16).padStart(2,'0')).join('');
}

// get user by id
function getUserById(id){
  return getUsers().find(u=>u.id===id);
}

// update user (by id)
function updateUser(updated){
  const users = getUsers();
  const idx = users.findIndex(u=>u.id===updated.id);
  if(idx>=0){ users[idx]=updated; saveUsers(users); }
}

// Add transaction
function addTransactionToUser(userId, tx){
  const users = getUsers();
  const u = users.find(x=>x.id===userId);
  if(!u) return false;
  u.transactions = u.transactions || [];
  u.transactions.unshift(tx); // newest first
  u.balance = Number(u.balance || 0) + (tx.type==='credit' ? Number(tx.amount) : -Number(tx.amount));
  updateUser(u);
  return true;
}

// convenience: save new user
function saveNewUser(user){
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}