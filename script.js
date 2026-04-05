let patients = JSON.parse(localStorage.getItem('patients')) || [];
let currentEditId = null; // Variable para sa ine-edit na patient

// --- LOGIN LOGIC ---
function login() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    if (user === "admin" && pass === "123456") {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('app-section').style.display = 'block';
        updateDashboard();
        renderTable();
    } else {
        alert("Maling credentials!");
    }
}

function logout() { location.reload(); }

// --- CLOCK ---
setInterval(() => {
    const now = new Date();
    document.getElementById('realtime-clock').innerText = now.toLocaleTimeString();
    document.getElementById('current-date').innerText = now.toDateString();
}, 1000);

// --- NAVIGATION ---
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    document.getElementById(pageId).style.display = 'block';
}

// --- GET FORM DATA ---
function getFormData() {
    return {
        status: document.getElementById('patient_status').value,
        lname: document.getElementById('lname').value,
        fname: document.getElementById('fname').value,
        age: document.getElementById('age').value,
        barangay: document.getElementById('barangay').value,
        contact: document.getElementById('contact').value,
        arrival: document.getElementById('arrival_time').value,
        bp: document.getElementById('bp').value,
        hr: document.getElementById('hr').value,
        o2: document.getElementById('o2').value,
        temp: document.getElementById('temp').value,
        weight: document.getElementById('weight').value,
        height: document.getElementById('height').value,
        complaint: document.getElementById('complaint').value,
        meds: document.getElementById('medications').value,
        diag: document.getElementById('diagnosis').value,
        test: document.getElementById('test_results').value,
        plan: document.getElementById('plans').value,
        next_followup: document.getElementById('next_followup').value,
        remarks: document.getElementById('remarks').value
    };
}

// --- SAVE NEW RECORD ---
function saveRecord() {
    const data = getFormData();
    if(!data.lname || !data.fname) return alert("Pakisulat ang pangalan.");

    const patient = { id: Date.now(), ...data };
    patients.push(patient);
    saveAndRefresh();
    alert("Record Saved!");
    clearForm();
}

// --- EDIT RECORD (Load data to form) ---
function editRecord(id) {
    const p = patients.find(p => p.id === id);
    if (!p) return;

    currentEditId = id; // I-set ang ID na ine-edit

    // I-fill up ang form gamit ang data ng patient
    document.getElementById('patient_status').value = p.status;
    document.getElementById('lname').value = p.lname;
    document.getElementById('fname').value = p.fname;
    document.getElementById('age').value = p.age;
    document.getElementById('barangay').value = p.barangay;
    document.getElementById('contact').value = p.contact;
    document.getElementById('arrival_time').value = p.arrival;
    document.getElementById('bp').value = p.bp;
    document.getElementById('hr').value = p.hr;
    document.getElementById('o2').value = p.o2;
    document.getElementById('temp').value = p.temp;
    document.getElementById('weight').value = p.weight;
    document.getElementById('height').value = p.height;
    document.getElementById('complaint').value = p.complaint;
    document.getElementById('medications').value = p.meds;
    document.getElementById('diagnosis').value = p.diag;
    document.getElementById('test_results').value = p.test;
    document.getElementById('plans').value = p.plan;
    document.getElementById('next_followup').value = p.next_followup;
    document.getElementById('remarks').value = p.remarks;

    // Palitan ang buttons: Itago ang Save, Ipakita ang Update
    document.getElementById('btn-save').style.display = 'none';
    document.getElementById('btn-update').style.display = 'inline-block';

    showPage('entry-page'); // Balik sa form page
}

// --- UPDATE EXISTING RECORD ---
function updateRecord() {
    const data = getFormData();
    const index = patients.findIndex(p => p.id === currentEditId);

    if (index !== -1) {
        patients[index] = { id: currentEditId, ...data };
        saveAndRefresh();
        alert("Record Updated!");
        clearForm();
    }
}

function deleteRecord(id) {
    if(confirm("Sigurado ka na buburahin ito?")) {
        patients = patients.filter(p => p.id !== id);
        saveAndRefresh();
    }
}

function saveAndRefresh() {
    localStorage.setItem('patients', JSON.stringify(patients));
    renderTable();
    updateDashboard();
}

function clearForm() {
    document.getElementById('patient-form').reset();
    currentEditId = null;
    document.getElementById('btn-save').style.display = 'inline-block';
    document.getElementById('btn-update').style.display = 'none';
}

function renderTable() {
    const tbody = document.getElementById('record-body');
    tbody.innerHTML = ''; // Linisin muna ang table
    
    patients.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.status}</td>
                <td>${p.lname}, ${p.fname}</td>
                <td>${p.age}</td>
                <td>${p.barangay}</td>
                <td>${p.next_followup || 'N/A'}</td>
                <td>
                    <button onclick="viewRecord(${p.id})" style="background:#3498db; color:white">View</button>
                    <button onclick="editRecord(${p.id})" style="background:#f39c12; color:white">Edit</button>
                    <button onclick="deleteRecord(${p.id})" style="background:#e74c3c; color:white">Del</button>
                </td>
            </tr>
        `;
    });
}

function updateDashboard() {
    const todayStr = new Date().toISOString().split('T')[0];
    document.getElementById('count-total').innerText = patients.length;
    document.getElementById('count-new').innerText = patients.filter(p => p.status === 'New').length;
    document.getElementById('count-old').innerText = patients.filter(p => p.status === 'Old').length;
    document.getElementById('count-followup').innerText = patients.filter(p => p.status === 'Follow-up').length;
    document.getElementById('count-today').innerText = patients.filter(p => p.next_followup === todayStr).length;
}

function filterRecords() {
    const term = document.getElementById('search-bar').value.toLowerCase();
    const rows = document.querySelectorAll('#record-body tr');
    rows.forEach(row => {
        row.style.display = row.innerText.toLowerCase().includes(term) ? '' : 'none';
    });
}

function downloadExcel() {
    const worksheet = XLSX.utils.json_to_sheet(patients);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Patients");
    XLSX.writeFile(workbook, "PatientRecords.xlsx");
}

function viewRecord(id) {
    const p = patients.find(p => p.id === id);
    if (!p) return;

    // I-fill up ang data sa Modal
    document.getElementById('v-id').innerText = "REG-" + p.id.toString().slice(-5); // Sample ID format
    document.getElementById('v-name').innerText = `${p.lname}, ${p.fname}`;
    document.getElementById('v-age').innerText = p.age;
    document.getElementById('v-address').innerText = `Brgy. ${p.barangay}, Jaen, Nueva Ecija`;
    document.getElementById('v-contact').innerText = p.contact;
    document.getElementById('v-height').innerText = p.height + " cm";
    document.getElementById('v-weight').innerText = p.weight + " kg";
    document.getElementById('v-bp').innerText = p.bp;
    document.getElementById('v-hr').innerText = p.hr;
    document.getElementById('v-temp').innerText = p.temp + "°C";
    document.getElementById('v-complaint').innerText = p.complaint;
    document.getElementById('v-remarks').innerText = p.remarks;
    document.getElementById('v-meds').innerText = p.meds;

    // Ipakita ang Modal
    document.getElementById('view-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('view-modal').style.display = 'none';
}

// Isara ang modal kapag clinick ang labas ng box
window.onclick = function(event) {
    let modal = document.getElementById('view-modal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}


function viewRecord(id) {
    const p = patients.find(p => p.id === id);
    if (!p) return;

    // Paglalagay ng data sa Modal
    document.getElementById('v-id').innerText = "REG-" + p.id.toString().slice(-5);
    document.getElementById('v-name').innerText = p.lname + ", " + p.fname;
    document.getElementById('v-age').innerText = p.age;
    document.getElementById('v-address').innerText = "Brgy. " + p.barangay + ", Jaen, Nueva Ecija";
    document.getElementById('v-contact').innerText = p.contact;
    document.getElementById('v-current-meds').innerText = p.meds || "n/a";
    
    // Vitals
    document.getElementById('v-height').innerText = p.height + " cm";
    document.getElementById('v-weight').innerText = p.weight + " kg";
    document.getElementById('v-bp').innerText = p.bp;
    document.getElementById('v-hr').innerText = p.hr;
    document.getElementById('v-temp').innerText = p.temp + " °C";
    
    // SOAP/Notes
    document.getElementById('v-complaint').innerText = p.complaint;
    document.getElementById('v-remarks').innerText = p.remarks;
    document.getElementById('v-prescriptions').innerText = p.meds;

    // Ipakita ang Modal
    document.getElementById('view-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('view-modal').style.display = 'none';
}

// Para maisara ang modal kapag clinick ang labas nito
window.onclick = function(event) {
    if (event.target == document.getElementById('view-modal')) {
        closeModal();
    }
}


function viewRecord(id) {
    const p = patients.find(p => p.id === id);
    if (!p) return;

    // Pagpuno ng data sa View Modal base sa iyong image
    document.getElementById('v-id').innerText = "REG-" + p.id.toString().slice(-5);
    document.getElementById('v-name').innerText = p.lname + ", " + p.fname;
    document.getElementById('v-age').innerText = p.age;
    document.getElementById('v-address').innerText = "Brgy. " + p.barangay + ", Jaen, Nueva Ecija";
    document.getElementById('v-contact').innerText = p.contact;
    
    // Vitals
    document.getElementById('v-height').innerText = p.height || "---";
    document.getElementById('v-weight').innerText = p.weight || "---";
    document.getElementById('v-bp').innerText = p.bp || "---";
    document.getElementById('v-hr').innerText = p.hr || "---";
    document.getElementById('v-temp').innerText = (p.temp || "---") + " °C";
    
    // Clinical Notes
    document.getElementById('v-complaint').innerText = p.complaint || "n/a";
    document.getElementById('v-remarks').innerText = p.remarks || "n/a";
    document.getElementById('v-prescriptions').innerText = p.meds || "n/a";

    // Ipakita ang Modal
    document.getElementById('view-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('view-modal').style.display = 'none';
}
