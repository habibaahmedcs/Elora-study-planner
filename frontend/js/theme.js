/* ============================================================
   Theme & palettes
   ============================================================ */
const themeBtn = document.getElementById('themeToggleBtn');
const paletteBtn = document.getElementById('paletteBtn');
const paletteMenu = document.getElementById('paletteMenu');
const paletteOptionBtns = document.querySelectorAll('.palette-option-btn');
const htmlElement = document.documentElement;

const colBg = document.getElementById('colBg');
const colCard = document.getElementById('colCard');
const colText = document.getElementById('colText');
const colPage = document.getElementById('colPage');

const savedTheme = loadStr('theme', 'light');
htmlElement.setAttribute('data-theme', savedTheme);
updateButtonIcon(savedTheme);

const savedPalette = loadStr('palette', 'pink');
if (savedPalette === 'custom') {
    const customColors = load('customMultiColors', {});
    applyCustomMultiColors(customColors);
    if (colBg) colBg.value = customColors.bg || '#fde1ed';
    if (colCard) colCard.value = customColors.card || '#fdcde2';
    if (colText) colText.value = customColors.text || '#2a090e';
    if (colPage) colPage.value = customColors.page || '#f9e9e9';
} else {
    applyPresetPalette(savedPalette);
}

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        htmlElement.setAttribute('data-theme', newTheme);
        saveStr('theme', newTheme);
        updateButtonIcon(newTheme);
    });
}

function updateButtonIcon(theme) {
    if (themeBtn) {
        themeBtn.textContent = theme === 'dark' ? '✮' : '˚☾⭒';
    }
}

function closePaletteMenu() {
    if (!paletteMenu) return;
    paletteMenu.classList.remove('show');
    if (paletteBtn) paletteBtn.setAttribute('aria-expanded', 'false');
}

if (paletteBtn && paletteMenu) {
    paletteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = paletteMenu.classList.toggle('show');
        paletteBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
        if (!paletteMenu.contains(e.target)) closePaletteMenu();
    });
}

paletteOptionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const paletteName = btn.getAttribute('data-palette');
        applyPresetPalette(paletteName);
        saveStr('palette', paletteName);
    });
});

function applyPresetPalette(name) {
    htmlElement.removeAttribute('style');
    if (name === 'pink') {
        htmlElement.removeAttribute('data-palette');
    } else {
        htmlElement.setAttribute('data-palette', name);
    }

    paletteOptionBtns.forEach(btn => {
        btn.classList.toggle('active-option', btn.getAttribute('data-palette') === name);
    });
}

function handleCustomColorChange() {
    const colors = {
        bg: colBg.value,
        card: colCard.value,
        text: colText.value,
        page: colPage.value
    };
    applyCustomMultiColors(colors);
    saveStr('palette', 'custom');
    save('customMultiColors', colors);
    paletteOptionBtns.forEach(btn => btn.classList.remove('active-option'));
}

if (colBg) colBg.addEventListener('input', handleCustomColorChange);
if (colCard) colCard.addEventListener('input', handleCustomColorChange);
if (colText) colText.addEventListener('input', handleCustomColorChange);
if (colPage) colPage.addEventListener('input', handleCustomColorChange);

function applyCustomMultiColors(c) {
    htmlElement.removeAttribute('data-palette');
    htmlElement.style.setProperty('--bg-color', c.bg);
    htmlElement.style.setProperty('--card-bg', c.card);
    htmlElement.style.setProperty('--input-bg', c.card);
    htmlElement.style.setProperty('--border-color', c.text);
    htmlElement.style.setProperty('--border-color-rev', c.bg);
    htmlElement.style.setProperty('--text-color', c.text);
    htmlElement.style.setProperty('--primary-color', c.text);
    htmlElement.style.setProperty('--prime-page-color', c.page);
    htmlElement.style.setProperty('--text-color-rev', c.bg);
    htmlElement.style.setProperty('--primary-hover', c.bg);
}

/* ============================================================
   Sidebar
   ============================================================ */
const menuBtn = document.getElementById('menuBtn');
const menuClose = document.getElementById('menuClose');
const sidebarLinks = document.getElementById('sidebarLinks');
const navOverlay = document.getElementById('navOverlay');

function openSidebar() {
    if (!sidebarLinks) return;
    sidebarLinks.classList.add('open');
    navOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeSidebar() {
    if (!sidebarLinks) return;
    sidebarLinks.classList.remove('open');
    navOverlay.classList.remove('show');
    document.body.style.overflow = '';
}

if (menuBtn) menuBtn.addEventListener('click', openSidebar);
if (menuClose) menuClose.addEventListener('click', closeSidebar);
if (navOverlay) navOverlay.addEventListener('click', closeSidebar);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeSidebar();
        closePaletteMenu();
    }
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 1100) closeSidebar();
});
