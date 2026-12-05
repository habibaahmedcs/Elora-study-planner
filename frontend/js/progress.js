/* ============================================================
   Progress
   ============================================================ */
function buildBarRow(label, done, total) {
    const percent = total ? Math.round((done / total) * 100) : 0;
    return `
        <div class="bar-row">
            <span>${label}</span>
            <div class="progress-bar-wrap">
                <div class="progress-bar-fill" style="width: ${percent}%;"></div>
            </div>
            <span class="bar-count">${done}/${total} (${percent}%)</span>
        </div>
    `;
}

function renderProgress() {
    const overallFill = document.getElementById('overallFill');
    const overallText = document.getElementById('overallText');
    const statsGrid = document.getElementById('statsGrid');
    const categoryBars = document.getElementById('categoryBars');
    const weekBars = document.getElementById('weekBars');
    if (!overallFill || !overallText || !statsGrid || !categoryBars || !weekBars) return;

    const now = Date.now();
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const remaining = total - done;
    const overdue = tasks.filter(t => !t.completed && t.time < now).length;
    const percent = total ? Math.round((done / total) * 100) : 0;

    overallFill.style.width = percent + '%';
    overallText.textContent = total
        ? `${percent}% — ${done} of ${total} tasks completed ✮`
        : 'No tasks yet. Add some from the Tasks page!';

    statsGrid.innerHTML = `
        <div class="stat-card"><span class="stat-num">${total}</span><span class="stat-label">Total Tasks</span></div>
        <div class="stat-card"><span class="stat-num">${done}</span><span class="stat-label">Completed</span></div>
        <div class="stat-card"><span class="stat-num">${remaining}</span><span class="stat-label">Remaining</span></div>
        <div class="stat-card overdue-card"><span class="stat-num">${overdue}</span><span class="stat-label">Overdue</span></div>
    `;

    const categories = ['study', 'assignment', 'exam', 'project', 'personal', 'other'];
    let catHTML = '';
    categories.forEach(cat => {
        const catTasks = tasks.filter(t => (t.category || 'other') === cat);
        if (catTasks.length > 0) {
            const catDone = catTasks.filter(t => t.completed).length;
            catHTML += buildBarRow(cat.charAt(0).toUpperCase() + cat.slice(1), catDone, catTasks.length);
        }
    });
    categoryBars.innerHTML = catHTML || '<p>No tasks yet.</p>';

    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 1) % 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weekTasks = tasks.filter(t => t.time >= weekStart.getTime() && t.time < weekEnd.getTime());
    const weekDone = weekTasks.filter(t => t.completed).length;

    weekBars.innerHTML = weekTasks.length
        ? buildBarRow('This week', weekDone, weekTasks.length)
        : '<p>No tasks due this week.</p>';
}
