/* ============================================================
   Routing
   ============================================================ */
const pageRoutes = {
    '#dashboard': 'dashboard',
    '#task': 'task',
    '#completed': 'completed',
    '#timetable': 'timetable',
    '#study': 'study',
    '#cal': 'cal',
    '#progress': 'progress',
    '#profile': 'profile'
};

document.addEventListener('DOMContentLoaded', async () => {
    try {
        [me, tasks, timetable, studyLog] = await Promise.all([
            api('/users/' + userId),
            api('/tasks?owner=' + userId),
            api('/timetable?owner=' + userId),
            api('/study?owner=' + userId)
        ]);
    } catch (err) {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(TOKEN_KEY);
        location.replace('login.html');
        return;
    }

    const navLinks = document.querySelectorAll('.links a');

    function showPage() {
        const hash = pageRoutes[location.hash] ? location.hash : '#dashboard';

        document.querySelectorAll('.page-section').forEach(section => {
            section.style.display = section.id === pageRoutes[hash] ? 'block' : 'none';
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === hash);
        });

        closeSidebar();
        renderNavUser();
        window.scrollTo(0, 0);
    }

    window.addEventListener('hashchange', showPage);

    renderTasksList();   // tasks + calendar + progress + dashboard
    renderTimetable();
    renderStudyStats();
    renderProfile();
    showPage();
});

/* ============================================================
   Logout
   ============================================================ */
document.querySelectorAll('[data-logout]').forEach(btn => {
    btn.addEventListener('click', () => {
        if (!confirm('Logout?')) return;
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(TOKEN_KEY);
        location.replace('login.html');
    });
});

/* ============================================================
   Event delegation for generated buttons
   ============================================================ */
document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const id = el.dataset.id;

    switch (el.dataset.action) {
        case 'complete-task':
            completeTask(id);
            break;
        case 'edit-task':
            startEditTask(id);
            break;
        case 'delete-task':
            if (confirm('Delete this task?')) deleteTask(id);
            break;
        case 'delete-class':
            if (confirm('Remove this class?')) deleteTimetableEntry(id);
            break;
        case 'delete-session':
            if (confirm('Delete this study session?')) deleteStudySession(id);
            break;
        case 'select-day':
            selectCalDay(el.dataset.key);
            break;
    }
});