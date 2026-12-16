/* ============================================================
   Auth / Helpers
   ============================================================ */
const SESSION_KEY = 'eloraSession';
const TOKEN_KEY = 'eloraToken';

if (!localStorage.getItem(SESSION_KEY) || !localStorage.getItem(TOKEN_KEY)) location.replace('login.html');

const userId = localStorage.getItem(SESSION_KEY);
let me = {};

async function api(path, method = 'GET', body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch('/api' + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json();
    if (response.status === 401) {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(TOKEN_KEY);
        location.replace('login.html');
    }
    if (!response.ok) throw new Error(data.error);
    return data;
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
