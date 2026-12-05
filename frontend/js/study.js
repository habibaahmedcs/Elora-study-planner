/* ============================================================
   Study timer
   ============================================================ */
const timerDisplay = document.getElementById('timerDisplay');
const timerModeLabel = document.getElementById('timerModeLabel');
const timerCircle = document.getElementById('timerCircle');
const timerStartBtn = document.getElementById('timerStart');
const timerResetBtn = document.getElementById('timerReset');
const timerSkipBtn = document.getElementById('timerSkip');
const customMinutes = document.getElementById('customMinutes');
const studySubject = document.getElementById('studySubject');
const autoStartBox = document.getElementById('autoStart');
const modeBtns = document.querySelectorAll('.mode-btn');

const modeLabels = { focus: 'Focus', short: 'Short Break', long: 'Long Break' };
const modeDefaults = { focus: 25, short: 5, long: 15 };
const SESSIONS_BEFORE_LONG_BREAK = 4;

let timerMode = 'focus';
let timerTotal = 25 * 60;
let timerRemaining = timerTotal;
let timerEndTime = null;
let timerInterval = null;
let timerSessionStart = null;

let studyLog = load('studyLog', []);
if (!Array.isArray(studyLog)) studyLog = [];
studyLog = studyLog.map(s => {
    if (!s.start) {
        const st = new Date(s.day).getTime() || Date.now();
        return { ...s, start: st, end: st + (s.minutes || 0) * 60000 };
    }
    return s;
});

function saveStudyLog() {
    save('studyLog', studyLog);
}

function sessionsOn(key) {
    return studyLog.filter(s => dateKey(new Date(s.start)) === key);
}

function createSessionCard(s) {
    return `
        <div class="task-item">
            <div class="task-details">
                <strong>${esc(s.subject)}</strong>
                <small>⌛︎ ${formatClock(s.start)} - ${formatClock(s.end)} · ${s.minutes} min</small>
            </div>
            <div style="display: flex; align-items: center;">
                <button type="button" class="delete-btn" data-action="delete-session" data-id="${s.id}">Delete</button>
            </div>
        </div>
    `;
}

function deleteStudySession(id) {
    studyLog = studyLog.filter(s => s.id !== id);
    saveStudyLog();
    renderStudyStats();
    renderCalendar();
    renderDashboard();
}

function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${pad2(m)}:${pad2(s)}`;
}

function updateTimerDisplay() {
    if (!timerDisplay) return;
    timerDisplay.textContent = formatTimer(timerRemaining);
    timerModeLabel.textContent = modeLabels[timerMode];
    const deg = (1 - timerRemaining / timerTotal) * 360;
    timerCircle.style.setProperty('--progress', deg + 'deg');
    document.title = timerInterval
        ? `${formatTimer(timerRemaining)} - ${modeLabels[timerMode]}`
        : 'Elora Planner';
}

function setTimerMode(mode, minutes) {
    stopTimerInterval();
    timerMode = mode;
    timerTotal = minutes * 60;
    timerRemaining = timerTotal;
    timerSessionStart = null;
    customMinutes.value = minutes;
    timerStartBtn.textContent = 'Start';
    modeBtns.forEach(b => b.classList.toggle('active-mode', b.dataset.mode === mode));
    updateTimerDisplay();
    renderStudyStats();
}

function stopTimerInterval() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function tickTimer() {
    timerRemaining = Math.max(0, Math.ceil((timerEndTime - Date.now()) / 1000));
    updateTimerDisplay();
    if (timerRemaining <= 0) finishTimer();
}

function startTimer() {
    if (timerInterval) return;
    if (!timerSessionStart && timerRemaining === timerTotal) {
        timerSessionStart = Date.now();
    }
    const ctx = getAudioCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    askNotificationPermission();
    timerEndTime = Date.now() + timerRemaining * 1000;
    timerInterval = setInterval(tickTimer, 250);
    timerStartBtn.textContent = 'Pause';
}

function toggleTimer() {
    if (timerInterval) {
        tickTimer();
        if (timerInterval) {
            stopTimerInterval();
            timerStartBtn.textContent = 'Resume';
            updateTimerDisplay();
        }
    } else {
        startTimer();
    }
}

function resetTimer() {
    stopTimerInterval();
    timerRemaining = timerTotal;
    timerSessionStart = null;
    timerStartBtn.textContent = 'Start';
    updateTimerDisplay();
}

function goToNextPhase(autoStart) {
    if (timerMode === 'focus') {
        const todayCount = sessionsOn(dateKey(new Date())).length;
        const nextIsLong = todayCount > 0 && todayCount % SESSIONS_BEFORE_LONG_BREAK === 0;
        setTimerMode(nextIsLong ? 'long' : 'short', modeDefaults[nextIsLong ? 'long' : 'short']);
    } else {
        setTimerMode('focus', modeDefaults.focus);
    }
    if (autoStart) startTimer();
}

function finishTimer() {
    stopTimerInterval();

    let title, message;
    if (timerMode === 'focus') {
        const end = Date.now();
        const start = timerSessionStart || (end - timerTotal * 1000);
        studyLog.push({
            id: end,
            day: new Date(start).toDateString(),
            subject: (studySubject.value || '').trim() || 'General',
            minutes: Math.round(timerTotal / 60),
            start: start,
            end: end
        });
        saveStudyLog();

        const todayCount = sessionsOn(dateKey(new Date())).length;
        const longBreak = todayCount % SESSIONS_BEFORE_LONG_BREAK === 0;
        title = `Session ${todayCount} done!`;
        message = longBreak ? 'Great job! Time for a long break ✮' : 'Time for a short break ✮';
    } else {
        title = 'Break is over';
        message = 'Back to studying ✮';
    }

    goToNextPhase(autoStartBox && autoStartBox.checked);
    ringAlarm({ title, message });
    renderCalendar();
    renderDashboard();
}

function renderStudyStats() {
    const statsEl = document.getElementById('studyStats');
    const logEl = document.getElementById('studyLogList');
    const infoEl = document.getElementById('studyInfo');
    if (!statsEl || !logEl) return;

    const today = sessionsOn(dateKey(new Date())).sort((a, b) => a.start - b.start);
    const totalMin = today.reduce((sum, s) => sum + s.minutes, 0);
    const untilLong = SESSIONS_BEFORE_LONG_BREAK - (today.length % SESSIONS_BEFORE_LONG_BREAK);

    statsEl.innerHTML = `
        <div class="stat-card"><span class="stat-num">${today.length}</span><span class="stat-label">Sessions today</span></div>
        <div class="stat-card"><span class="stat-num">${totalMin}</span><span class="stat-label">Focus minutes</span></div>
        <div class="stat-card"><span class="stat-num">${untilLong}</span><span class="stat-label">Until long break</span></div>
    `;

    if (infoEl) {
        infoEl.textContent = timerMode === 'focus'
            ? `Session #${today.length + 1} today`
            : `${today.length} session${today.length === 1 ? '' : 's'} done today`;
    }

    logEl.innerHTML = today.length
        ? today.slice().reverse().map(createSessionCard).join('')
        : '<p>No sessions yet today. Start one!</p>';
}

if (timerStartBtn) {
    timerStartBtn.addEventListener('click', toggleTimer);
    timerResetBtn.addEventListener('click', resetTimer);

    timerSkipBtn.addEventListener('click', () => goToNextPhase(false));

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setTimerMode(btn.dataset.mode, Number(btn.dataset.minutes));
        });
    });

    customMinutes.addEventListener('change', () => {
        if (timerInterval) return;
        const mins = Math.min(180, Math.max(1, Number(customMinutes.value) || 25));
        customMinutes.value = mins;
        timerTotal = mins * 60;
        timerRemaining = timerTotal;
        timerSessionStart = null;
        updateTimerDisplay();
    });

    if (autoStartBox) {
        autoStartBox.checked = loadStr('studyAutoStart', '0') === '1';
        autoStartBox.addEventListener('change', () => {
            saveStr('studyAutoStart', autoStartBox.checked ? '1' : '0');
        });
    }

    updateTimerDisplay();
    renderStudyStats();
}
