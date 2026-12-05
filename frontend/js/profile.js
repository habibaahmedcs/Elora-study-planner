/* ============================================================
   Profile
   ============================================================ */
function renderProfile() {
    renderNavUser();

    const form = document.getElementById('profileForm');
    if (!form) return;
    const u = getUsers()[currentUser] || {};

    document.getElementById('profUsername').value = currentUser || '';
    document.getElementById('profName').value = u.name || '';
    document.getElementById('profEmail').value = u.email || '';
    document.getElementById('profAge').value = u.age || '';

    /* Side card */
    const shownName = u.name || currentUser || '';
    document.getElementById('profCardName').textContent = shownName;
    document.getElementById('profCardUser').textContent = '@' + (currentUser || '');

    const ageEl = document.getElementById('profCardAge');
    ageEl.textContent = u.age ? `${u.age} years old` : 'Age not set';

    const avatar = document.getElementById('profAvatar');
    const initial = document.getElementById('profAvatarInitial');
    if (u.avatar) {
        avatar.style.backgroundImage = `url("${u.avatar}")`;
        initial.style.display = 'none';
    } else {
        avatar.style.backgroundImage = '';
        initial.style.display = '';
        initial.textContent = (shownName.charAt(0) || '?').toUpperCase();
    }
    document.getElementById('avatarRemove').style.display = u.avatar ? 'inline-block' : 'none';

    /* Stats */
    const doneTasks = tasks.filter(t => t.completed).length;
    const focusMin = studyLog.reduce((sum, s) => sum + (s.minutes || 0), 0);
    document.getElementById('profStatTasks').textContent = doneTasks;
    document.getElementById('profStatSessions').textContent = studyLog.length;
    document.getElementById('profStatMinutes').textContent = focusMin;
}

function setProfileMsg(text) {
    const el = document.getElementById('profileMsg');
    if (el) el.textContent = text;
}

/* Resize + center-crop to a small square so localStorage stays light */
function resizeImageToDataURL(file, size = 256) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('read failed'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('bad image'));
            img.onload = () => {
                const side = Math.min(img.width, img.height);
                const sx = (img.width - side) / 2;
                const sy = (img.height - side) / 2;
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
                resolve(canvas.toDataURL('image/jpeg', 0.85));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

const avatarBtn = document.getElementById('avatarBtn');
const avatarFile = document.getElementById('avatarFile');
const avatarRemove = document.getElementById('avatarRemove');

if (avatarBtn && avatarFile) {
    avatarBtn.addEventListener('click', () => avatarFile.click());

    avatarFile.addEventListener('change', async () => {
        const file = avatarFile.files[0];
        avatarFile.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setProfileMsg('Please choose an image file.');
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            setProfileMsg('Image is too large (max 8 MB).');
            return;
        }

        try {
            const dataUrl = await resizeImageToDataURL(file);
            const users = getUsers();
            if (!users[currentUser]) return;
            users[currentUser].avatar = dataUrl;
            saveUsers(users);
            setProfileMsg('Photo updated ✮');
            renderProfile();
        } catch (err) {
            setProfileMsg('Could not load this image.');
        }
    });
}

if (avatarRemove) {
    avatarRemove.addEventListener('click', () => {
        const users = getUsers();
        if (!users[currentUser]) return;
        delete users[currentUser].avatar;
        saveUsers(users);
        setProfileMsg('Photo removed.');
        renderProfile();
    });
}

const profileForm = document.getElementById('profileForm');
if (profileForm) {
    profileForm.addEventListener('submit', e => {
        e.preventDefault();
        const users = getUsers();
        if (!users[currentUser]) return;

        const ageRaw = document.getElementById('profAge').value.trim();
        let age = '';
        if (ageRaw !== '') {
            age = Number(ageRaw);
            if (!Number.isInteger(age) || age < 5 || age > 120) {
                setProfileMsg('Please enter a valid age (5 - 120).');
                return;
            }
        }

        users[currentUser].name = document.getElementById('profName').value.trim();
        users[currentUser].email = document.getElementById('profEmail').value.trim();
        users[currentUser].age = age;
        saveUsers(users);
        setProfileMsg('Profile saved ✮');
        renderProfile();
        renderDashboard();
    });
}

const passwordForm = document.getElementById('passwordForm');
if (passwordForm) {
    passwordForm.addEventListener('submit', async e => {
        e.preventDefault();
        const out = document.getElementById('passwordMsg');
        const users = getUsers();
        const u = users[currentUser];
        const cur = document.getElementById('curPass').value;
        const np = document.getElementById('newPass').value;
        const np2 = document.getElementById('newPass2').value;

        if (!u) { out.textContent = 'Account not found.'; return; }
        if ((await hashPassword(cur, u.salt)) !== u.hash) { out.textContent = 'Current password is wrong.'; return; }
        if (np.length < 6) { out.textContent = 'New password must be at least 6 characters.'; return; }
        if (np !== np2) { out.textContent = 'Passwords do not match.'; return; }

        const salt = makeSalt();
        users[currentUser] = { ...u, salt, hash: await hashPassword(np, salt) };
        saveUsers(users);
        passwordForm.reset();
        out.textContent = 'Password updated ✮';
    });
}

/* ============================================================
   Navbar user menu (avatar circle + dropdown)
   ============================================================ */
const userBtn = document.getElementById('userBtn');
const userMenu = document.getElementById('userMenu');

function renderNavUser() {
    if (!userBtn) return;
    const u = getUsers()[currentUser] || {};
    const shownName = u.name || currentUser || '';

    const initial = document.getElementById('navAvatarInitial');
    if (u.avatar) {
        userBtn.style.backgroundImage = `url("${u.avatar}")`;
        initial.style.display = 'none';
    } else {
        userBtn.style.backgroundImage = '';
        initial.style.display = '';
        initial.textContent = (shownName.charAt(0) || '?').toUpperCase();
    }

    document.getElementById('navUserName').textContent = shownName;
    document.getElementById('navUserHandle').textContent = '@' + (currentUser || '');

    const h = window.location.hash;
    userBtn.classList.toggle('active', h === '#profile' || h === '#progress');
}

function closeUserMenu() {
    if (!userMenu) return;
    userMenu.classList.remove('show');
    if (userBtn) userBtn.setAttribute('aria-expanded', 'false');
}

if (userBtn && userMenu) {
    userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof closePaletteMenu === 'function') closePaletteMenu();
        const open = userMenu.classList.toggle('show');
        userBtn.setAttribute('aria-expanded', String(open));
    });

    userMenu.addEventListener('click', closeUserMenu);

    document.addEventListener('click', (e) => {
        if (!userMenu.contains(e.target)) closeUserMenu();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeUserMenu();
    });

    const palBtn = document.getElementById('paletteBtn');
    if (palBtn) palBtn.addEventListener('click', closeUserMenu);
}