const STORAGE_KEY_PREFIX = 'lcj_week_';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// --- PASTE YOUR CHATGPT (OPENAI) KEY HERE ---
// const OPENAI_API_KEY = ""; 

let weeklyTasks = {};
let currentWeekStart = getStartOfWeek(new Date());
let notifications = [];
let currentEditTaskId = null;

// --- THEME TOGGLE ---
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

// Load saved theme or default to dark
const savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
updateThemeToggle();

themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggle();
});

function updateThemeToggle() {
    const theme = html.getAttribute('data-theme');
    const slider = themeToggle.querySelector('.theme-toggle-slider');
    if (theme === 'light') {
        themeToggle.classList.add('active');
        slider.textContent = '☀️';
    } else {
        themeToggle.classList.remove('active');
        slider.textContent = '🌙';
    }
}

// --- SOUND EFFECTS ---
function playSound(type) {
    const sounds = {
        success: document.getElementById('success-sound'),
        delete: document.getElementById('delete-sound'),
        complete: document.getElementById('complete-sound')
    };
    if (sounds[type]) {
        sounds[type].currentTime = 0;
        sounds[type].play().catch(e => console.log('Sound play failed:', e));
    }
}

// --- UTILS ---
function showNotify(title, message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const color = type === 'success' ? 'border-emerald-500' : type === 'warning' ? 'border-rose-500' : 'border-emerald-500';
    toast.className = `p-4 rounded-xl border-l-4 bg-slate-900 shadow-2xl transition-all duration-300 translate-x-10 opacity-0 ${color} text-white min-w-[280px]`;
    toast.innerHTML = `<p class="text-[9px] font-bold uppercase opacity-50 mb-1">${title}</p><p class="text-xs font-bold">${message}</p>`;
    container.appendChild(toast);
    setTimeout(() => toast.classList.remove('translate-x-10', 'opacity-0'), 100);
    setTimeout(() => { toast.classList.add('translate-x-10', 'opacity-0'); setTimeout(() => toast.remove(), 300); }, 4000);
    
    // Add to notifications
    addNotification(title, message);
    
    // Play sound effect
    if (type === 'success') playSound('success');
}

function addNotification(title, message) {
    notifications.push({ id: Date.now(), title, message, time: new Date().toLocaleTimeString() });
    updateNotificationBadge();
}

function updateNotificationBadge() {
    const badge = document.getElementById('notification-badge');
    if (notifications.length > 0) {
        badge.textContent = notifications.length;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function clearNotifications() {
    notifications = [];
    updateNotificationBadge();
    renderNotifications();
}

function renderNotifications() {
    const list = document.getElementById('notification-list');
    if (notifications.length === 0) {
        list.innerHTML = '<p class="text-xs opacity-50 text-center py-4">No notifications</p>';
    } else {
        list.innerHTML = [...notifications].reverse().map(n => `
            <div class="notification-item p-3 rounded-xl">
                <div class="flex justify-between items-start mb-1">
                    <p class="text-[9px] font-bold text-emerald-400 uppercase">${n.title}</p>
                    <p class="text-[8px] opacity-50">${n.time}</p>
                </div>
                <p class="text-[10px]">${n.message}</p>
            </div>
        `).join('');
    }
}

document.getElementById('notification-btn').onclick = function() {
    const panel = document.getElementById('notification-panel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
        renderNotifications();
    }
};

setInterval(() => {
    document.getElementById('live-clock').textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
    document.getElementById('live-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}, 1000);

// --- TIMER / STOPWATCH ---
let tmInterval, tmSecs = 0;
let timerMode = 'timer';
let alarmPlaying = false;

document.getElementById('timer-mode').addEventListener('change', function() {
    timerMode = this.value;
    resetTimer();
    if (timerMode === 'stopwatch') {
        document.getElementById('timer-input').style.display = 'none';
        document.getElementById('tm-display').textContent = '00:00:00';
    } else {
        document.getElementById('timer-input').style.display = 'block';
        const mins = parseInt(document.getElementById('timer-input').value) || 25;
        document.getElementById('tm-display').textContent = `${mins.toString().padStart(2,'0')}:00`;
    }
});

document.getElementById('timer-input').addEventListener('input', function() {
    if (timerMode === 'timer' && !tmInterval) {
        const mins = parseInt(this.value) || 25;
        tmSecs = mins * 60;
        const m = Math.floor(tmSecs/60).toString().padStart(2,'0');
        document.getElementById('tm-display').textContent = `${m}:00`;
    }
});

document.getElementById('tm-toggle').onclick = function() {
    if(tmInterval) { 
        clearInterval(tmInterval); 
        tmInterval = null; 
        this.textContent = "Start";
        if (alarmPlaying) {
            document.getElementById('timer-alarm').pause();
            document.getElementById('timer-alarm').currentTime = 0;
            alarmPlaying = false;
        }
    } else {
        if (timerMode === 'timer') {
            if(tmSecs <= 0) {
                tmSecs = (parseInt(document.getElementById('timer-input').value) || 25) * 60;
            }
            tmInterval = setInterval(() => {
                tmSecs--;
                if(tmSecs <= 0) {
                    clearInterval(tmInterval); 
                    tmInterval = null;
                    document.getElementById('timer-alarm').play();
                    alarmPlaying = true;
                    showNotify("TIMER", "Session Complete! Click Stop to silence alarm.", "success");
                    tmSecs = 0;
                    this.textContent = "Stop";
                }
                updateTimerDisplay();
            }, 1000);
        } else {
            // Stopwatch mode
            tmInterval = setInterval(() => {
                tmSecs++;
                updateTimerDisplay();
            }, 1000);
        }
        this.textContent = timerMode === 'timer' && tmSecs <= 0 ? "Stop" : "Stop";
    }
};

document.getElementById('tm-reset').onclick = resetTimer;

function resetTimer() {
    if(tmInterval) {
        clearInterval(tmInterval);
        tmInterval = null;
    }
    if (alarmPlaying) {
        document.getElementById('timer-alarm').pause();
        document.getElementById('timer-alarm').currentTime = 0;
        alarmPlaying = false;
    }
    tmSecs = 0;
    document.getElementById('tm-toggle').textContent = "Start";
    
    if (timerMode === 'timer') {
        const mins = parseInt(document.getElementById('timer-input').value) || 25;
        tmSecs = mins * 60;
        document.getElementById('tm-display').textContent = `${mins.toString().padStart(2,'0')}:00`;
    } else {
        document.getElementById('tm-display').textContent = '00:00:00';
    }
}

function updateTimerDisplay() {
    const hours = Math.floor(tmSecs / 3600);
    const mins = Math.floor((tmSecs % 3600) / 60);
    const secs = tmSecs % 60;
    
    if (timerMode === 'stopwatch' || hours > 0) {
        document.getElementById('tm-display').textContent = 
            `${hours.toString().padStart(2,'0')}:${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
    } else {
        document.getElementById('tm-display').textContent = 
            `${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
    }
}

// --- DATA LOGIC ---
function getStartOfWeek(date) {
    const d = new Date(date); const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(d.setDate(diff)); start.setHours(0,0,0,0); return start;
}

function loadTasks() {
    const key = STORAGE_KEY_PREFIX + currentWeekStart.toISOString().slice(0, 10);
    const stored = localStorage.getItem(key);
    weeklyTasks = stored ? JSON.parse(stored) : DAYS.reduce((acc, d) => ({ ...acc, [d]: [] }), {});
    document.getElementById('week-indicator').textContent = currentWeekStart.toLocaleDateString('en-US', {month:'short', day:'numeric'}) + " - STRATEGY LOG";
    renderAll();
}

function getTaskStats() {
    let total = 0, completed = 0;
    DAYS.forEach(d => {
        weeklyTasks[d].forEach(t => {
            total++;
            if (t.progress === '100') completed++;
        });
    });
    const remaining = total - completed;
    return { total, completed, remaining };
}

// --- NEW: Get Daily Stats ---
function getDayStats(day) {
    let total = 0, totalScore = 0;
    weeklyTasks[day].forEach(t => {
        total++;
        totalScore += parseInt(t.progress);
    });
    const efficiency = total > 0 ? Math.round(totalScore / (total * 100) * 100) : 0;
    return { total, efficiency };
}

function getProgressColor(progress) {
    const p = parseInt(progress);
    if (p === 0) return '#ef4444';
    if (p === 25) return '#fbbf24';
    if (p === 50) return '#3b82f6';
    if (p === 75) return '#8b5cf6';
    if (p === 100) return '#10b981';
    return '#6b7280';
}

function renderAll() {
    const stats = getTaskStats();
    let totalScore = 0, totalTasks = 0;
    DAYS.forEach(d => weeklyTasks[d].forEach(t => { totalTasks++; totalScore += parseInt(t.progress); }));
    const efficiency = totalTasks > 0 ? Math.round(totalScore / (totalTasks * 100) * 100) : 0;

    let statusBarColor = '#ef4444';
    if (efficiency >= 25 && efficiency < 50) statusBarColor = '#fbbf24';
    if (efficiency >= 50 && efficiency < 75) statusBarColor = '#3b82f6';
    if (efficiency >= 75 && efficiency < 100) statusBarColor = '#8b5cf6';
    if (efficiency === 100) statusBarColor = '#10b981';

    document.getElementById('stats-injector').innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div class="glass-panel p-6 rounded-3xl">
                <form onsubmit="addTask(event)" class="space-y-3">
                    <input type="text" id="t-desc" placeholder="New Mission..." required class="w-full bg-black/10 border border-white/10 p-3 rounded-xl text-xs outline-none">
                    <div class="grid grid-cols-2 gap-2">
                        <select id="t-day" class="bg-black/10 border border-white/10 p-2 rounded-xl text-[10px]">${DAYS.map(d=>`<option value="${d}">${d}</option>`).join('')}</select>
                        <input type="text" id="t-time" placeholder="Time" class="bg-black/10 border border-white/10 p-2 rounded-xl text-[10px]">
                    </div>
                    <button type="submit" class="w-full bg-emerald-600 py-3 rounded-xl text-xs font-bold uppercase text-white">Add Task</button>
                </form>
            </div>
            <div class="lg:col-span-3 glass-panel p-6 rounded-3xl flex flex-col justify-between">
                <div class="flex justify-between items-start">
                    <div>
                        <p class="text-[9px] font-bold opacity-50 uppercase tracking-widest">Weekly Efficiency</p>
                        <p class="text-4xl font-black text-emerald-500">${efficiency}%</p>
                        <div class="flex gap-4 mt-3">
                            <div><p class="text-[8px] opacity-50">TOTAL</p><p class="text-lg font-bold">${stats.total}</p></div>
                            <div><p class="text-[8px] opacity-50">DONE</p><p class="text-lg font-bold text-emerald-500">${stats.completed}</p></div>
                            <div><p class="text-[8px] opacity-50">PENDING</p><p class="text-lg font-bold text-amber-500">${stats.remaining}</p></div>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="forwardWeek('incomplete')" class="px-4 py-2 border border-amber-500 rounded-xl text-[10px] font-bold hover:bg-amber-500 transition-all">FORWARD PENDING</button>
                        <button onclick="forwardWeek('all')" class="px-4 py-2 border border-emerald-500 rounded-xl text-[10px] font-bold hover:bg-emerald-500 transition-all">FORWARD ALL</button>
                    </div>
                </div>
                <div class="mt-8 h-3 bg-black/20 rounded-full overflow-hidden border border-white/5">
                    <div class="h-full transition-all duration-700" style="width: ${efficiency}%; background: ${statusBarColor}"></div>
                </div>
            </div>
        </div>`;

    document.getElementById('days-container').innerHTML = DAYS.map(day => {
        const dayStats = getDayStats(day);
        const dayEfficiency = dayStats.efficiency;
        let dayProgressColor = '#ef4444';
        if (dayEfficiency >= 25 && dayEfficiency < 50) dayProgressColor = '#fbbf24';
        if (dayEfficiency >= 50 && dayEfficiency < 75) dayProgressColor = '#3b82f6';
        if (dayEfficiency >= 75 && dayEfficiency < 100) dayProgressColor = '#8b5cf6';
        if (dayEfficiency === 100) dayProgressColor = '#10b981';

        return `
        <div class="day-column flex flex-col gap-4">
            <div class="border-b border-white/10 pb-3">
                <div class="flex justify-between items-center mb-2">
                    <h3 class="text-[11px] font-black text-emerald-500 uppercase">${day}</h3>
                    <button onclick="clearDayTasks('${day}')" class="text-[8px] text-red-400 hover:text-red-300 font-bold" title="Clear all tasks">🗑️</button>
                </div>
                <div class="flex items-center gap-2 mb-1">
                    <span class="text-[9px] font-bold opacity-60">📊 ${dayEfficiency}%</span>
                    <span class="text-[8px] opacity-40">📝 ${dayStats.total} tasks</span>
                </div>
                <div class="day-progress-bar">
                    <div class="day-progress-fill" style="width: ${dayEfficiency}%; background: ${dayProgressColor}"></div>
                </div>
            </div>
            <div id="list-${day}" data-day="${day}" class="tasks-list space-y-3 min-h-[350px]">
                ${weeklyTasks[day].map(t => `
                    <div id="${t.id}" draggable="true" class="task-card p-4 rounded-2xl progress-${t.progress}">
                        <div class="flex justify-between text-[8px] font-bold opacity-50 mb-2">
                            <span>${t.timeSlot}</span>
                            <button onclick="deleteTask('${t.id}')" class="hover:text-red-400">✕</button>
                        </div>
                        <p class="text-xs font-semibold mb-4">${t.description}</p>
                        <select onchange="updateProgress('${t.id}', this.value)" class="w-full bg-black/10 text-[9px] p-2 rounded-lg border-none outline-none font-bold mb-2">
                            ${[0,25,50,75,100].map(v => `<option value="${v}" ${t.progress==v?'selected':''} style="background: ${getProgressColor(v)}; color: white;">${v}% ${v===0?'🔴':v===25?'🟡':v===50?'🔵':v===75?'🟣':'🟢'}</option>`).join('')}
                        </select>
                        <button onclick="openEditModal('${t.id}')" class="edit-btn text-[8px] bg-blue-500 px-2 py-1 rounded text-white font-bold">✏️ Edit</button>
                    </div>`).join('')}
            </div>
        </div>`;
    }).join('');

    const reportStats = getTaskStats();
    document.getElementById('report-container').innerHTML = `
        <div class="flex justify-between items-center mb-8">
            <div>
                <h2 class="text-2xl font-black uppercase">Weekly Audit Report</h2>
                <div class="flex gap-6 mt-2">
                    <div><span class="text-[9px] opacity-50">TOTAL TASKS:</span> <span class="font-bold">${reportStats.total}</span></div>
                    <div><span class="text-[9px] opacity-50">COMPLETED:</span> <span class="font-bold text-emerald-500">${reportStats.completed}</span></div>
                    <div><span class="text-[9px] opacity-50">REMAINING:</span> <span class="font-bold text-amber-500">${reportStats.remaining}</span></div>
                    <div><span class="text-[9px] opacity-50">EFFICIENCY:</span> <span class="font-bold text-blue-500">${efficiency}%</span></div>
                </div>
            </div>
            <button onclick="window.print()" class="no-print bg-emerald-600 px-6 py-2 rounded-xl text-[10px] font-bold uppercase text-white">Download PDF</button>
        </div>
        <table class="w-full text-left text-xs">
            <thead class="opacity-40 uppercase border-b border-white/10"><tr><th class="pb-4">Day</th><th class="pb-4">Mission</th><th class="pb-4">Time</th><th class="pb-4 text-right">Progress</th></tr></thead>
            <tbody>${DAYS.flatMap(d => weeklyTasks[d].map(t => `<tr class="border-b border-white/5"><td class="py-4 font-bold text-emerald-500">${d}</td><td class="py-4">${t.description}</td><td class="py-4 text-[10px] opacity-50">${t.timeSlot}</td><td class="py-4 text-right font-black" style="color: ${getProgressColor(t.progress)}">${t.progress}%</td></tr>`)).join('')}</tbody>
        </table>`;
    initDragEvents();
}

// --- EDIT TASK MODAL ---
function openEditModal(taskId) {
    currentEditTaskId = taskId;
    let task = null;
    DAYS.forEach(d => {
        const found = weeklyTasks[d].find(t => t.id === taskId);
        if (found) task = found;
    });
    if (task) {
        document.getElementById('edit-desc').value = task.description;
        document.getElementById('edit-time').value = task.timeSlot;
        document.getElementById('edit-modal').classList.remove('hidden');
    }
}

function closeEditModal() {
    document.getElementById('edit-modal').classList.add('hidden');
    currentEditTaskId = null;
}

function saveEdit() {
    if (!currentEditTaskId) return;
    const newDesc = document.getElementById('edit-desc').value.trim();
    const newTime = document.getElementById('edit-time').value.trim();
    
    if (!newDesc) {
        alert('Task description cannot be empty');
        return;
    }
    
    DAYS.forEach(d => {
        const task = weeklyTasks[d].find(t => t.id === currentEditTaskId);
        if (task) {
            task.description = newDesc;
            task.timeSlot = newTime;
        }
    });
    
    save();
    renderAll();
    closeEditModal();
    showNotify("UPDATED", "Task updated successfully", "success");
}

// --- CLEAR DAY TASKS ---
function clearDayTasks(day) {
    if (confirm(`Are you sure you want to clear all tasks for ${day}?`)) {
        weeklyTasks[day] = [];
        save();
        renderAll();
        playSound('delete');
        showNotify("CLEARED", `All tasks cleared for ${day}`, "warning");
    }
}

// --- OPENAI AI LOGIC ---
function toggleChat() { document.getElementById('chat-window').classList.toggle('hidden'); }

async function askAI() {
    const input = document.getElementById('chat-input'), msgs = document.getElementById('chat-messages'), txt = input.value.trim();
    if(!txt) return;

    appendMsg('user', txt);
    input.value = '';
    const loadId = "load-" + Date.now();
    appendMsg('ai', "GPT is Solving Your Query...", loadId);

    const messages = [
        { role: "system", content: `You are an elite productivity strategist. Helpful AI Assistant. Your Developer Name is Muqrrab Hussain Here are the user's tasks for the week: ${JSON.stringify(weeklyTasks)}. Provide specific, brief, and tactical advice.` },
        { role: "user", content: txt }
    ];

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({ 
                model: "gpt-4.1-nano",
                messages: messages,
                temperature: 0.3
            })
        });
        const data = await response.json();
        
        document.getElementById(loadId).remove();
        if(data.error) {
            appendMsg('ai', "OpenAI Error: " + data.error.message);
        } else {
            appendMsg('ai', data.choices[0].message.content);
        }
    } catch (e) {
        document.getElementById(loadId).remove();
        appendMsg('ai', "Connection failed. Check your API key.");
    }
}

function appendMsg(role, text, id = null) {
    const d = document.createElement('div');
    if(id) d.id = id;
    d.className = role === 'user' ? "bg-emerald-500/20 p-3 rounded-2xl ml-6 text-right" : "bg-white/5 p-3 rounded-2xl mr-6 " + (id ? "ai-loading" : "");
    d.textContent = text;
    document.getElementById('chat-messages').appendChild(d);
    document.getElementById('chat-messages').scrollTop = document.getElementById('chat-messages').scrollHeight;
}

document.getElementById('ask-ai-btn').onclick = askAI;
document.getElementById('chat-input').onkeypress = (e) => { if(e.key === 'Enter') askAI(); };

// --- SYSTEM HANDLERS ---
function addTask(e) {
    e.preventDefault();
    const day = document.getElementById('t-day').value;
    const desc = document.getElementById('t-desc').value.trim();
    const time = document.getElementById('t-time').value.trim();
    
    if (!desc) {
        alert('Please enter a task description');
        return;
    }
    
    weeklyTasks[day].push({ 
        id: Date.now().toString(), 
        description: desc, 
        timeSlot: time, 
        progress: '0' 
    });
    save(); 
    renderAll();
    showNotify("TASK ADDED", `New task added to ${day}`, "success");
    document.getElementById('t-desc').value = '';
    document.getElementById('t-time').value = '';
}

function updateProgress(id, val) {
    DAYS.forEach(d => { 
        const t = weeklyTasks[d].find(x => x.id == id); 
        if(t) {
            t.progress = val;
            if (val === '100') {
                playSound('complete');
            }
            showNotify("PROGRESS UPDATED", `Task progress updated to ${val}%`, "success");
        }
    });
    save(); 
    renderAll();
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        DAYS.forEach(d => weeklyTasks[d] = weeklyTasks[d].filter(x => x.id != id));
        save(); 
        renderAll();
        playSound('delete');
        showNotify("TASK DELETED", "Task removed successfully", "warning");
    }
}

function save() { 
    localStorage.setItem(STORAGE_KEY_PREFIX + currentWeekStart.toISOString().slice(0, 10), JSON.stringify(weeklyTasks)); 
}

function forwardWeek(mode = 'incomplete') {
    const nextDate = new Date(currentWeekStart); 
    nextDate.setDate(nextDate.getDate() + 7);
    const nextKey = STORAGE_KEY_PREFIX + nextDate.toISOString().slice(0, 10);
    let nextData = JSON.parse(localStorage.getItem(nextKey)) || DAYS.reduce((acc, d) => ({...acc, [d]: []}), {});
    
    let forwardedCount = 0;
    DAYS.forEach(d => {
        let tasksToForward;
        if (mode === 'all') {
            tasksToForward = weeklyTasks[d];
        } else {
            tasksToForward = weeklyTasks[d].filter(t => t.progress != '100');
        }
        nextData[d] = [...nextData[d], ...tasksToForward.map(t => ({...t, id: Date.now().toString() + Math.random(), progress: '0'}))];
        forwardedCount += tasksToForward.length;
    });
    
    localStorage.setItem(nextKey, JSON.stringify(nextData));
    const msg = mode === 'all' ? 'All tasks forwarded to next week' : 'Incomplete tasks forwarded to next week';
    showNotify("FORWARDED", `${forwardedCount} tasks moved to next week`, "success");
}

function initDragEvents() {
    document.querySelectorAll('.task-card').forEach(c => {
        c.ondragstart = () => c.classList.add('dragging');
        c.ondragend = () => c.classList.remove('dragging');
    });
    document.querySelectorAll('.tasks-list').forEach(l => {
        l.ondragover = e => { e.preventDefault(); l.classList.add('drag-over'); };
        l.ondragleave = () => l.classList.remove('drag-over');
        l.ondrop = () => {
            l.classList.remove('drag-over');
            const card = document.querySelector('.dragging');
            if(card) {
                let task;
                DAYS.forEach(d => { 
                    const i = weeklyTasks[d].findIndex(x => x.id == card.id); 
                    if(i != -1) task = weeklyTasks[d].splice(i, 1)[0]; 
                });
                if(task) { 
                    weeklyTasks[l.dataset.day].push(task); 
                    save(); 
                    renderAll();
                    showNotify("TASK MOVED", `Task moved to ${l.dataset.day}`, "success");
                }
            }
        };
    });
}

document.getElementById('prev-week-btn').onclick = () => { 
    currentWeekStart.setDate(currentWeekStart.getDate() - 7); 
    loadTasks(); 
};

document.getElementById('next-week-btn').onclick = () => { 
    currentWeekStart.setDate(currentWeekStart.getDate() + 7); 
    loadTasks(); 
};

// --- JSON IMPORT/EXPORT ---
document.getElementById('export-btn').onclick = () => {
    let data = {}; 
    for (let i = 0; i < localStorage.length; i++) {
        let k = localStorage.key(i); 
        if (k.startsWith(STORAGE_KEY_PREFIX)) data[k] = JSON.parse(localStorage.getItem(k));
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); 
    a.href = URL.createObjectURL(blob); 
    a.download = 'LCJ_Master_Backup_' + new Date().toISOString().slice(0,10) + '.json'; 
    a.click();
    showNotify("EXPORTED", "Data exported successfully", "success");
};

document.getElementById('import-btn').onclick = () => document.getElementById('import-file-input').click();

document.getElementById('import-file-input').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader(); 
    reader.onload = ev => {
        try {
            const d = JSON.parse(ev.target.result);
            Object.keys(d).forEach(k => localStorage.setItem(k, JSON.stringify(d[k])));
            showNotify("IMPORTED", "Data imported successfully", "success");
            setTimeout(() => location.reload(), 1000);
        } catch (error) {
            alert('Invalid JSON file. Please check your file and try again.');
        }
    };
    reader.readAsText(file);
};

loadTasks();