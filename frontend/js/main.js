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

document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.links a');

    function handleRouting() {
        const currentHash = pageRoutes[window.location.hash] ? window.location.hash : '#dashboard';

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === currentHash);
        });

        Object.values(pageRoutes).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });

        const target = document.getElementById(pageRoutes[currentHash]);
        if (target) target.style.display = 'block';

        closeSidebar();
        window.scrollTo(0, 0);

        renderDashboard();
        renderProfile();
        renderCalendar();
        renderProgress();
        renderStudyStats();
    }

    handleRouting();
    window.addEventListener('hashchange', handleRouting);

    renderTasksList();
    renderTimetable();
});

/* ============================================================
   Logout
   ============================================================ */
document.querySelectorAll('[data-logout]').forEach(btn => {
    btn.addEventListener('click', () => {
        if (!confirm('Logout?')) return;
        localStorage.removeItem(SESSION_KEY);
        location.replace('login.html');
    });
});

/* ============================================================
   Event delegation for generated buttons
   ============================================================ */
document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const id = Number(el.dataset.id);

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
