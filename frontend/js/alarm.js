/* ============================================================
   Alarm / notifications
   ============================================================ */
let audioCtx = null;
let alarmQueue = [];
let alarmActive = null;
let alarmLoop = null;
let alarmAutoStop = null;

function getAudioCtx() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
    }
    return audioCtx;
}

document.addEventListener('click', () => {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
});

function beepPattern() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    [0, 0.3, 0.6].forEach(delay => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.25, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.22);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.25);
    });
}

function ringAlarm(alarm) {
    alarmQueue.push(alarm);
    if (!alarmActive) showNextAlarm();
}

function showNextAlarm() {
    const next = alarmQueue.shift();
    if (!next) {
        alarmActive = null;
        return;
    }
    alarmActive = next;

    const modal = document.getElementById('alarmModal');
    document.getElementById('alarmTitle').textContent = next.title;
    document.getElementById('alarmMsg').textContent = next.message;
    document.getElementById('alarmDone').style.display = next.taskId ? 'inline-block' : 'none';
    modal.classList.add('show');
    document.getElementById('alarmStop').focus();

    beepPattern();
    alarmLoop = setInterval(beepPattern, 2000);
    alarmAutoStop = setTimeout(dismissAlarm, 120000);

    if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(next.title, { body: next.message }); } catch (e) { }
    }
}

function dismissAlarm() {
    clearInterval(alarmLoop);
    clearTimeout(alarmAutoStop);
    alarmLoop = null;
    alarmAutoStop = null;
    document.getElementById('alarmModal').classList.remove('show');
    alarmActive = null;
    showNextAlarm();
}

const alarmStopBtn = document.getElementById('alarmStop');
const alarmDoneBtn = document.getElementById('alarmDone');

if (alarmStopBtn) alarmStopBtn.addEventListener('click', dismissAlarm);
if (alarmDoneBtn) {
    alarmDoneBtn.addEventListener('click', () => {
        if (alarmActive && alarmActive.taskId) completeTask(alarmActive.taskId);
        dismissAlarm();
    });
}

/* Ask for notification permission only after a user action */
function askNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}
