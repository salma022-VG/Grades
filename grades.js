const groupRubric = [
    {
        id: 2,
        title: "2. Arquitectura de Nube y Secuencia Funcional",
        description: "Doble diagramación especializada: 1) Diagrama de Arquitectura (Infra): Exhaustivo a nivel de red (VPC, Subredes, Instancias, Balanceador explícito, BD, servidor de aplicaciones, Sistema operativo y recursos de instancias). 2) Diagrama de Secuencia (Funcional): Enfocado netamente en la lógica del negocio y procesos del software (Ej. Petición -> Frontend -> Backend -> DB), abstrayendo la capa de infraestructura.",
        weight: 0.10
    },
    {
        id: 3,
        title: "3. Balanceo de Carga (Prueba de Caída en Vivo)",
        description: "El balanceador está activo y configurado. Prueba en vivo: El docente pedirá apagar una instancia desde la consola o matar el proceso (kill -9) vía SSH. El equipo debe demostrar que el balanceador redirige el tráfico a un nodo sano sin que caiga el servicio. Justifican la capacidad de las máquinas.",
        weight: 0.10
    },
    {
        id: 5,
        title: "5. Scripting y Alertas S.O. (Auditoría en Vivo)",
        description: "Tienen scripts locales (bash/shell/cronjobs) para monitorear CPU, RAM o Disco. Auditoría en vivo: A través de la conexión SSH, el equipo ejecutará el script (o simulará el estrés del servidor) y el docente verificará en tiempo real la llegada efectiva del correo o alerta automatizada.",
        weight: 0.10
    },
    {
        id: 4,
        title: "4. Avance Tangible del Software",
        description: "Software funcional y desplegado: Demuestran en vivo al menos el 50% de las funcionalidades pactadas en el alcance (Corte 1). El software corre sobre la infraestructura balanceada y soporta las peticiones demostradas sin errores en pantalla o caídas del servicio.",
        weight: 0.13
    },
    {
        id: 6,
        title: "6. Participación y Pensamiento Crítico de Alto Nivel",
        description: "Cada integrante del equipo formula al menos una (1) pregunta a los demás proyectos durante la sesión. La pregunta debe demostrar alto pensamiento crítico, cuestionando justificadamente decisiones de arquitectura, comandos de SO, balanceo, escalabilidad o código de sus compañeros. Preguntas triviales o la falta de participación resultan en pérdida de este porcentaje.",
        weight: 0.07
    }
];

let students = [];

function init() {
    const container = document.getElementById('rubric-container');
    const dateInput = document.getElementById('evaluation-date');
    
    // Set current date
    const now = new Date();
    dateInput.value = now.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

    // Inject group rubric items
    groupRubric.forEach(item => {
        const div = document.createElement('div');
        div.className = 'rubric-item';
        div.innerHTML = `
            <div class="item-info">
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <span class="weight-tag">Peso: ${item.weight * 100}%</span>
            </div>
            <div class="score-input">
                <label>Nota (0-5)</label>
                <input type="number" step="0.1" min="0" max="5" value="0" 
                       oninput="calculateAll()" data-weight="${item.weight}" class="group-score-field">
            </div>
        `;
        container.appendChild(div);
    });

    // Add first student by default
    addStudent();
    calculateAll();
}

function addStudent() {
    const id = Date.now();
    students.push({ id, name: '', score: 0 });
    document.getElementById('student-count').value = students.length;
    renderStudents();
    calculateAll();
}

function updateStudentCount(count) {
    const targetCount = parseInt(count) || 1;
    if (targetCount < 1) return;

    if (targetCount > students.length) {
        while (students.length < targetCount) {
            students.push({ id: Date.now() + students.length, name: '', score: 0 });
        }
    } else {
        students = students.slice(0, targetCount);
    }
    renderStudents();
    calculateAll();
}

function removeStudent(id) {
    if (students.length > 1) {
        students = students.filter(s => s.id !== id);
        document.getElementById('student-count').value = students.length;
        renderStudents();
        calculateAll();
    }
}

function updateStudentData(id, field, value) {
    const student = students.find(s => s.id === id);
    if (student) {
        student[field] = field === 'score' ? parseFloat(value) || 0 : value;
        calculateAll();
    }
}

function renderStudents() {
    const list = document.getElementById('student-list');
    list.innerHTML = '';
    
    students.forEach(student => {
        const div = document.createElement('div');
        div.className = 'student-row';
        div.innerHTML = `
            <input type="text" placeholder="Nombre del Estudiante" value="${student.name}" 
                   oninput="updateStudentData(${student.id}, 'name', this.value)">
            <input type="number" step="0.1" min="0" max="5" placeholder="Nota Sust." value="${student.score}" 
                   oninput="updateStudentData(${student.id}, 'score', this.value)">
            <button class="btn-icon" onclick="removeStudent(${student.id})">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
        `;
        list.appendChild(div);
    });
}

function calculateAll() {
    const groupFields = document.querySelectorAll('.group-score-field');
    let groupTotal = 0;

    groupFields.forEach(field => {
        const score = parseFloat(field.value) || 0;
        const weight = parseFloat(field.getAttribute('data-weight'));
        groupTotal += score * weight;
    });

    const resultsBody = document.getElementById('results-body');
    const resultsCard = document.getElementById('results-card');
    resultsBody.innerHTML = '';

    if (students.length > 0) {
        resultsCard.style.display = 'block';
    }

    let teamAverage = 0;

    students.forEach(student => {
        const individualPortion = student.score * 0.50;
        const finalGrade = individualPortion + groupTotal;
        teamAverage += finalGrade;

        const row = document.createElement('tr');
        const passClass = finalGrade >= 3.0 ? 'badge-pass' : 'badge-fail';
        
        row.innerHTML = `
            <td><strong>${student.name || 'Sin nombre'}</strong></td>
            <td>${student.score.toFixed(1)} <small>(${individualPortion.toFixed(2)})</small></td>
            <td>${groupTotal.toFixed(2)}</td>
            <td><span class="badge-grade ${passClass}">${finalGrade.toFixed(2)}</span></td>
        `;
        resultsBody.appendChild(row);
    });

    const average = teamAverage / (students.length || 1);
    const display = document.getElementById('final-score');
    display.textContent = average.toFixed(2);

    const status = document.getElementById('grade-status');
    status.textContent = `Promedio del Equipo (${students.length} integrantes)`;
}

function resetForm() {
    if (confirm('¿Estás seguro de que deseas reiniciar todo?')) {
        location.reload();
    }
}

function exportData() {
    const teamName = document.getElementById('student-name').value || 'Equipo_Sin_Nombre';
    const date = document.getElementById('evaluation-date').value;
    
    // Prepare data for Excel
    const data = [];
    
    // Header Info
    data.push(["REPORTE DE EVALUACIÓN CLOUD"]);
    data.push(["Equipo:", teamName]);
    data.push(["Fecha:", date]);
    data.push([]); // Empty row
    
    // Table Headers
    data.push(["Estudiante", "Sustentación (50%)", "Componentes Grupales (50%)", "Nota Final", "Estado"]);

    // Calculate group total once
    const groupFields = document.querySelectorAll('.group-score-field');
    let groupTotal = 0;
    groupFields.forEach(f => groupTotal += (parseFloat(f.value) || 0) * (parseFloat(f.getAttribute('data-weight'))));

    // Student Rows
    students.forEach(s => {
        const individualPortion = s.score * 0.5;
        const final = individualPortion + groupTotal;
        const status = final >= 3.0 ? "Aprobado" : "Reprobado";
        
        data.push([
            s.name || "Sin nombre",
            s.score,
            groupTotal.toFixed(2),
            final.toFixed(2),
            status
        ]);
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);

    // Set column widths
    const wscols = [
        {wch: 30}, // Student
        {wch: 20}, // Sust
        {wch: 25}, // Group
        {wch: 15}, // Final
        {wch: 15}  // Status
    ];
    ws['!cols'] = wscols;

    XLSX.utils.book_append_sheet(wb, ws, "Calificaciones");

    // Download file
    const fileName = `Reporte_${teamName.replace(/\s+/g, '_')}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

document.addEventListener('DOMContentLoaded', init);
