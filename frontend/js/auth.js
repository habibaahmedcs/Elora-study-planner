const SESSION_KEY = 'eloraSession';
const TOKEN_KEY = 'eloraToken';

async function api(path, method = 'GET', body) {
  const response = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

if (localStorage.getItem(SESSION_KEY) && localStorage.getItem(TOKEN_KEY)) location.replace('index.html');

const $ = id => document.getElementById(id);
const msg = text => { $('authMsg').textContent = text; };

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

  try {
    const created = await api('/users/signup', 'POST', { username: user, password: pass });
    localStorage.setItem(SESSION_KEY, created.id);
    localStorage.setItem(TOKEN_KEY, created.token);
    location.replace('index.html');
  } catch (err) {
    msg(err.message);
  }
});

$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const found = await api('/users/login', 'POST', {
      username: $('loginUser').value,
      password: $('loginPass').value
    });
    localStorage.setItem(SESSION_KEY, found.id);
    localStorage.setItem(TOKEN_KEY, found.token);
    location.replace('index.html');
  } catch (err) {
    msg(err.message);
  }
});