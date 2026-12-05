/* ============================================================
   Dashboard
   ============================================================ */
function renderDashboard() {
    const statsEl = document.getElementById('dashStats');
    if (!statsEl) return;

    const now = Date.now();
    const todayKey = dateKey(new Date());

    const welcomeEl = document.getElementById('dashWelcome');
    if (welcomeEl) {
        const u = getUsers()[currentUser] || {};
        welcomeEl.textContent = '✮Welcome back, ' + (u.name || currentUser);
    }

    document.getElementById('dashDate').textContent = new Date()
        .toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    document.getElementById('dashFill').style.width = percent + '%';
    document.getElementById('dashProgressText').textContent = total
        ? `${percent}% — ${done} of ${total} tasks completed ✮`
        : 'No tasks yet. Add your first task!';

    const dueToday = tasks.filter(t => !t.completed && dateKey(new Date(t.time)) === todayKey).length;
    const overdue = tasks.filter(t => !t.completed && t.time < now).length;
    const todaySessions = sessionsOn(todayKey);
    const focusMin = todaySessions.reduce((sum, s) => sum + s.minutes, 0);

    statsEl.innerHTML = `
        <div class="stat-card"><span class="stat-num">${dueToday}</span><span class="stat-label">Due Today</span></div>
        <div class="stat-card overdue-card"><span class="stat-num">${overdue}</span><span class="stat-label">Overdue</span></div>
        <div class="stat-card"><span class="stat-num">${todaySessions.length}</span><span class="stat-label">Study Sessions</span></div>
        <div class="stat-card"><span class="stat-num">${focusMin}</span><span class="stat-label">Focus Minutes</span></div>
    `;

    const upcoming = tasks
        .filter(t => !t.completed && t.time >= now)
        .sort((a, b) => a.time - b.time)
        .slice(0, 3);
    document.getElementById('dashUpcoming').innerHTML = upcoming.length
        ? upcoming.map(t => createTaskCard(t, false)).join('')
        : '<p>No upcoming deadlines</p>';

    const todayClasses = getClassesForWeekday(new Date().getDay());
    document.getElementById('dashClasses').innerHTML = todayClasses.length
        ? todayClasses.map(createClassCard).join('')
        : '<p>No classes today.</p>';

    const sorted = todaySessions.slice().sort((a, b) => a.start - b.start);
    document.getElementById('dashStudy').innerHTML = sorted.length
        ? sorted.map(createSessionCard).join('')
        : '<p>No study sessions yet today.</p>';
}
