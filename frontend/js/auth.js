const USERS_KEY = 'eloraUsers';
const SESSION_KEY = 'eloraSession';

if (localStorage.getItem(SESSION_KEY)) location.replace('index.html');

const $ = id => document.getElementById(id);
const msg = text => { $('authMsg').textContent = text; };

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
  catch { return {}; }
}

async function hashPassword(pw, salt) {
  const data = new TextEncoder().encode(salt + pw);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function makeSalt() {
  return [...crypto.getRandomValues(new Uint8Array(16))]
    .map(b => b.toString(16).padStart(2, '0')).join('');
}

function showTab(login) {
  $('loginForm').style.display = login ? 'flex' : 'none';
  $('signupForm').style.display = login ? 'none' : 'flex';
  $('tabLogin').classList.toggle('active-mode', login);
  $('tabSignup').classList.toggle('active-mode', !login);
  msg('');
}
$('tabLogin').addEventListener('click', () => showTab(true));
$('tabSignup').addEventListener('click', () => showTab(false));

$('signupForm').addEventListener('submit', async e => {
  e.preventDefault();
  const user = $('signupUser').value.trim().toLowerCase();
  const pass = $('signupPass').value;

  if (!/^[a-z0-9_]{3,20}$/.test(user)) return msg('Username: 3-20 letters/numbers/_ only.');
  if (pass.length < 6) return msg('Password must be at least 6 characters.');
  if (pass !== $('signupPass2').value) return msg('Passwords do not match.');

  const users = getUsers();
  if (users[user]) return msg('Username already taken.');

  const salt = makeSalt();
  users[user] = { salt, hash: await hashPassword(pass, salt) };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, user);
  location.replace('index.html');
});

$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const user = $('loginUser').value.trim().toLowerCase();
  const u = getUsers()[user];
  if (!u || (await hashPassword($('loginPass').value, u.salt)) !== u.hash) {
    return msg('Wrong username or password.');
  }
  localStorage.setItem(SESSION_KEY, user);
  location.replace('index.html');
});