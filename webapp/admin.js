let tg = window.Telegram.WebApp;
let teachers = [];
let schedule = {};
let currentClass = 9;

tg.ready();
tg.expand();

// Загрузка данных
function loadData() {
    tg.sendData(JSON.stringify({ action: 'get_admin_data' }));
}

tg.onEvent('webAppData', function(event) {
    try {
        const data = JSON.parse(event.data);
        if (data.teachers) {
            teachers = data.teachers;
            schedule = data.schedule || {};
            renderClassSelector();
            renderSchedule();
        }
    } catch (e) {
        console.error('Ошибка:', e);
    }
});

// Отрисовка селектора классов
function renderClassSelector() {
    const container = document.getElementById('classSelector');
    if (!container) return;
    
    let html = '<select id="classSelect" class="lesson-input">';
    for (let classNum = 4; classNum <= 11; classNum++) {
        html += `<option value="${classNum}">${classNum} класс</option>`;
    }
    html += '</select>';
    
    container.innerHTML = html;
    
    document.getElementById('classSelect').addEventListener('change', (e) => {
        currentClass = parseInt(e.target.value);
        renderSchedule();
    });
}

// Отрисовка расписания
function renderSchedule() {
    const container = document.getElementById('scheduleDays');
    if (!container) return;
    
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    let html = '';
    
    days.forEach((day, index) => {
        const dayNum = index + 1;
        const daySchedule = schedule[currentClass]?.[dayNum] || [];
        
        html += `
            <div class="day-section">
                <div class="day-title">${day}</div>
        `;
        
        // Показываем до 7 уроков
        for (let lessonNum = 1; lessonNum <= 7; lessonNum++) {
            const lesson = daySchedule.find(l => l.lesson_num === lessonNum) || {};
            html += `
                <div class="lesson-row">
                    <div class="lesson-num">Урок ${lessonNum}</div>
                    <input type="text" 
                           class="lesson-input" 
                           placeholder="Предмет"
                           data-class="${currentClass}"
                           data-day="${dayNum}"
                           data-lesson="${lessonNum}"
                           data-field="subject"
                           value="${lesson.subject || ''}">
                    <select class="teacher-select"
                            data-class="${currentClass}"
                            data-day="${dayNum}"
                            data-lesson="${lessonNum}"
                            data-field="teacher">
                        <option value="">Выберите учителя</option>
                        ${teachers.map(t => `
                            <option value="${t.id}" ${lesson.teacher_id == t.id ? 'selected' : ''}>
                                ${t.short_name} (${t.subject})
                            </option>
                        `).join('')}
                    </select>
                    <input type="text" 
                           class="lesson-input" 
                           placeholder="Время"
                           data-class="${currentClass}"
                           data-day="${dayNum}"
                           data-lesson="${lessonNum}"
                           data-field="time"
                           value="${lesson.start || ''}">
                </div>
            `;
        }
        
        html += `</div>`;
    });
    
    container.innerHTML = html;
}

// Сохранение
document.getElementById('saveScheduleBtn')?.addEventListener('click', () => {
    const changes = [];
    
    document.querySelectorAll('[data-field]').forEach(input => {
        const classNum = input.dataset.class;
        const dayNum = input.dataset.day;
        const lessonNum = input.dataset.lesson;
        const field = input.dataset.field;
        const value = input.value;
        
        changes.push({
            class: parseInt(classNum),
            day: parseInt(dayNum),
            lesson: parseInt(lessonNum),
            field: field,
            value: value
        });
    });
    
    tg.sendData(JSON.stringify({
        action: 'save_schedule',
        changes: changes
    }));
    
    tg.showAlert('✅ Изменения сохранены!');
});

// Загрузка данных
loadData();