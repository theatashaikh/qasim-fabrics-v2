// Initialize variables
let qualities = [];
const qualityForm = document.getElementById('qualityForm');
const qualityNameInput = document.getElementById('qualityName');
const hsnCodeInput = document.getElementById('hsnCode');
const editIndexInput = document.getElementById('editIndex');
const clearBtn = document.getElementById('clearBtn');
const qualityTable = document.getElementById('qualityTable').querySelector('tbody');

// Variables for confirmation modal
const confirmationModal = document.getElementById('confirmationModal');
const confirmationMessage = document.getElementById('confirmationMessage');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// Keep track of the quality being deleted
let pendingDeleteIndex = -1;

// Load qualities from localStorage
function loadQualities() {
    const storedQualities = localStorage.getItem('qualities');
    if (storedQualities) {
        qualities = JSON.parse(storedQualities);
        
        // Convert old format (array of strings) to new format (array of objects)
        if (qualities.length > 0 && typeof qualities[0] === 'string') {
            qualities = qualities.map(quality => ({
                name: quality,
                hsnCode: '5407' // Default HSN code for fabrics
            }));
            saveQualities(); // Save the converted format
        }
    } else {
        // Default quality if none exists
        qualities = [{
            name: "60*60/92*88 - Super Semi",
            hsnCode: "5407"
        }];
    }
    renderQualitiesTable();
}

// Save qualities to localStorage
function saveQualities() {
    localStorage.setItem('qualities', JSON.stringify(qualities));
}

// Render qualities in table
function renderQualitiesTable() {
    qualityTable.innerHTML = '';
    
    if (qualities.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="3">No qualities found. Add a new quality above.</td>';
        qualityTable.appendChild(row);
        return;
    }
    
    qualities.forEach((quality, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${quality.name}</td>
            <td>${quality.hsnCode}</td>
            <td class="action-buttons">
                <button class="edit-btn" data-index="${index}">Edit</button>
                <button class="delete-btn" data-index="${index}">Delete</button>
            </td>
        `;
        qualityTable.appendChild(row);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', handleEdit);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', handleDelete);
    });
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const qualityName = qualityNameInput.value.trim();
    const hsnCode = hsnCodeInput.value.trim();
    
    if (!qualityName || !hsnCode) {
        alert('Please enter both quality name and HSN code.');
        return;
    }
    
    const editIndex = parseInt(editIndexInput.value);
    
    // Check if quality already exists (except when editing the same entry)
    const qualityExists = qualities.some((q, index) => 
        q.name.toLowerCase() === qualityName.toLowerCase() && index !== editIndex
    );
    
    if (qualityExists) {
        alert(`A quality "${qualityName}" already exists!`);
        return;
    }
    
    const qualityData = {
        name: qualityName,
        hsnCode: hsnCode
    };
    
    if (editIndex >= 0) {
        // Update existing quality
        qualities[editIndex] = qualityData;
    } else {
        // Add new quality
        qualities.push(qualityData);
    }
    
    saveQualities();
    renderQualitiesTable();
    clearForm();
}

// Handle edit button click
function handleEdit(e) {
    const index = e.target.dataset.index;
    const quality = qualities[index];
    
    qualityNameInput.value = quality.name;
    hsnCodeInput.value = quality.hsnCode || '';
    editIndexInput.value = index;
    
    document.getElementById('saveBtn').textContent = 'Update Quality';
    qualityNameInput.focus();
}

// Handle delete button click
function handleDelete(e) {
    const index = e.target.dataset.index;
    const quality = qualities[index];
    
    // Show the custom confirmation modal instead of using confirm()
    confirmationMessage.textContent = `Are you sure you want to delete "${quality.name}"?`;
    confirmationModal.style.display = 'flex';
    pendingDeleteIndex = index;
}

// Confirm delete button handler
confirmDeleteBtn.addEventListener('click', function() {
    if (pendingDeleteIndex >= 0) {
        qualities.splice(pendingDeleteIndex, 1);
        saveQualities();
        renderQualitiesTable();
        
        // If we were editing this quality, clear the form
        if (parseInt(editIndexInput.value) === parseInt(pendingDeleteIndex)) {
            clearForm();
        }
        
        // Reset and hide modal
        pendingDeleteIndex = -1;
        confirmationModal.style.display = 'none';
    }
});

// Cancel delete button handler
cancelDeleteBtn.addEventListener('click', function() {
    pendingDeleteIndex = -1;
    confirmationModal.style.display = 'none';
});

// Close modal if clicked outside
window.addEventListener('click', function(event) {
    if (event.target === confirmationModal) {
        pendingDeleteIndex = -1;
        confirmationModal.style.display = 'none';
    }
});

// Clear form fields
function clearForm() {
    qualityForm.reset();
    editIndexInput.value = -1;
    document.getElementById('saveBtn').textContent = 'Save Quality';
}

// Initialize event listeners
qualityForm.addEventListener('submit', handleFormSubmit);
clearBtn.addEventListener('click', clearForm);

// Initialize the app
document.addEventListener('DOMContentLoaded', loadQualities);