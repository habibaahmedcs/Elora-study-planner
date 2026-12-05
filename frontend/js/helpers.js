/* ============================================================
   Auth / Helpers
   ============================================================ */
const USERS_KEY = 'eloraUsers';
const SESSION_KEY = 'eloraSession';

if (!localStorage.getItem(SESSION_KEY)) location.replace('login.html');

const currentUser = localStorage.getItem(SESSION_KEY);

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
    catch { return {}; }
}
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

async function hashPassword(pw, salt) {
    const data = new TextEncoder().encode(salt + pw);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function makeSalt() {
    return [...crypto.getRandomValues(new Uint8Array(16))]
        .map(b => b.toString(16).padStart(2, '0')).join('');
}

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function pad2(n) {
    return String(n).padStart(2, '0');
}

function dateKey(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function formatClock(ms) {
    return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/* Safe localStorage wrappers (JSON values) */
function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        console.error('Load failed:', key, e);
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Save failed:', key, e);
    }
}

/* Safe wrappers for plain-string values (theme, palette, autoStart) */
function loadStr(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : v;
    } catch (e) {
        return fallback;
    }
}

function saveStr(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (e) {
        console.error('Save failed:', key, e);
    }
}

const dayIndexByName = {
    sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
    thursday: 4, friday: 5, saturday: 6
};
