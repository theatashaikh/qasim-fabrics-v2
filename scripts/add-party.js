// Initialize variables
let parties = [];
const partyForm = document.getElementById('partyForm');
const buyerNameInput = document.getElementById('buyerName');
const buyerGSTInput = document.getElementById('buyerGST');
const buyerAddressInput = document.getElementById('buyerAddress');
const buyerStateInput = document.getElementById('buyerState');
const buyerStateCodeInput = document.getElementById('buyerStateCode');
const editIndexInput = document.getElementById('editIndex');
const clearBtn = document.getElementById('clearBtn');
const partyTable = document.getElementById('partyTable').querySelector('tbody');

// Variables for confirmation modal
const confirmationModal = document.getElementById('confirmationModal');
const confirmationMessage = document.getElementById('confirmationMessage');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// Keep track of the party being deleted
let pendingDeleteIndex = -1;

// Indian States with codes
const indianStates = [
    { name: "Andhra Pradesh", code: 37 },
    { name: "Arunachal Pradesh", code: 12 },
    { name: "Assam", code: 18 },
    { name: "Bihar", code: 10 },
    { name: "Chhattisgarh", code: 22 },
    { name: "Goa", code: 30 },
    { name: "Gujarat", code: 24 },
    { name: "Haryana", code: 6 },
    { name: "Himachal Pradesh", code: 2 },
    { name: "Jharkhand", code: 20 },
    { name: "Karnataka", code: 29 },
    { name: "Kerala", code: 32 },
    { name: "Madhya Pradesh", code: 23 },
    { name: "Maharashtra", code: 27 },
    { name: "Manipur", code: 14 },
    { name: "Meghalaya", code: 17 },
    { name: "Mizoram", code: 15 },
    { name: "Nagaland", code: 13 },
    { name: "Odisha", code: 21 },
    { name: "Punjab", code: 3 },
    { name: "Rajasthan", code: 8 },
    { name: "Sikkim", code: 11 },
    { name: "Tamil Nadu", code: 33 },
    { name: "Telangana", code: 36 },
    { name: "Tripura", code: 16 },
    { name: "Uttar Pradesh", code: 9 },
    { name: "Uttarakhand", code: 5 },
    { name: "West Bengal", code: 19 },
    { name: "Andaman and Nicobar Islands", code: 35 },
    { name: "Chandigarh", code: 4 },
    { name: "Dadra and Nagar Haveli and Daman and Diu", code: 26 },
    { name: "Delhi", code: 7 },
    { name: "Jammu and Kashmir", code: 1 },
    { name: "Ladakh", code: 38 },
    { name: "Lakshadweep", code: 31 },
    { name: "Puducherry", code: 34 }
];

// Populate the state dropdown
function populateStateDropdown() {
    indianStates.forEach(state => {
        const option = document.createElement('option');
        option.value = state.name;
        option.textContent = `${state.name} (${state.code})`;
        option.dataset.code = state.code;
        buyerStateInput.appendChild(option);
    });

    // Add event listener to update state code automatically
    buyerStateInput.addEventListener('change', function() {
        const selectedOption = this.options[this.selectedIndex];
        if (selectedOption.dataset.code) {
            buyerStateCodeInput.value = selectedOption.dataset.code;
        } else {
            buyerStateCodeInput.value = '';
        }
    });
}

// Load parties from localStorage
function loadParties() {
    const storedParties = localStorage.getItem('parties');
    parties = storedParties ? JSON.parse(storedParties) : [];
    renderPartiesTable();
}

// Save parties to localStorage
function saveParties() {
    localStorage.setItem('parties', JSON.stringify(parties));
}

// Render parties in table
function renderPartiesTable() {
    partyTable.innerHTML = '';
    const listToRender = window.__partyFilterResult || parties;
    
    if (listToRender.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="6">No parties found. Add a new party above.</td>';
        partyTable.appendChild(row);
        return;
    }
    
    listToRender.forEach((party) => {
        const originalIndex = parties.indexOf(party);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${party.name}</td>
            <td>${party.gst}</td>
            <td>${party.address}</td>
            <td>${party.state || ''}</td>
            <td>${party.stateCode || ''}</td>
            <td class="action-buttons">
                <button class="edit-btn" data-index="${originalIndex}">Edit</button>
                <button class="delete-btn" data-index="${originalIndex}">Delete</button>
            </td>
        `;
        partyTable.appendChild(row);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', handleEdit);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', handleDelete);
    });
}

// Search parties by name or GST
const partySearchInput = document.getElementById('partySearch');
const clearSearchBtn = document.getElementById('clearSearchBtn');

function applyPartySearch() {
    const q = (partySearchInput && partySearchInput.value || '').trim().toLowerCase();
    if (!q) {
        delete window.__partyFilterResult;
        renderPartiesTable();
        return;
    }

    const filtered = parties.filter(p => {
        const name = (p.name || '').toLowerCase();
        const gst = (p.gst || '').toLowerCase();
        return name.includes(q) || gst.includes(q);
    });

    window.__partyFilterResult = filtered;
    renderPartiesTable();
}

if (partySearchInput) {
    partySearchInput.addEventListener('input', applyPartySearch);
}

if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', function() {
        if (partySearchInput) partySearchInput.value = '';
        delete window.__partyFilterResult;
        renderPartiesTable();
    });
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const party = {
        name: buyerNameInput.value.trim(),
        gst: buyerGSTInput.value.trim(),
        address: buyerAddressInput.value.trim(),
        state: buyerStateInput.value,
        stateCode: buyerStateCodeInput.value
    };
    
    const editIndex = parseInt(editIndexInput.value);
    
    // Check if name already exists (except when editing the same entry)
    const nameExists = parties.some((p, index) => 
        p.name.toLowerCase() === party.name.toLowerCase() && index !== editIndex
    );
    
    if (nameExists) {
        alert(`A party with the name "${party.name}" already exists!`);
        return;
    }
    
    if (editIndex >= 0) {
        // Update existing party
        parties[editIndex] = party;
    } else {
        // Add new party
        parties.push(party);
    }
    
    saveParties();
    renderPartiesTable();
    clearForm();
}

// Handle edit button click
function handleEdit(e) {
    const index = e.target.dataset.index;
    const party = parties[index];
    
    buyerNameInput.value = party.name;
    buyerGSTInput.value = party.gst;
    buyerAddressInput.value = party.address;
    buyerStateInput.value = party.state || '';
    buyerStateCodeInput.value = party.stateCode || '';
    editIndexInput.value = index;
    
    document.getElementById('saveBtn').textContent = 'Update Party';
    buyerNameInput.focus();
}

// Handle delete button click
function handleDelete(e) {
    const index = e.target.dataset.index;
    const party = parties[index];
    
    // Show the custom confirmation modal instead of using confirm()
    confirmationMessage.textContent = `Are you sure you want to delete "${party.name}"?`;
    confirmationModal.style.display = 'flex';
    pendingDeleteIndex = index;
}

// Confirm delete button handler
confirmDeleteBtn.addEventListener('click', function() {
    if (pendingDeleteIndex >= 0) {
        parties.splice(pendingDeleteIndex, 1);
        saveParties();
        renderPartiesTable();
        
        // If we were editing this party, clear the form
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
    partyForm.reset();
    editIndexInput.value = -1;
    document.getElementById('saveBtn').textContent = 'Save Party';
}

// Initialize event listeners
partyForm.addEventListener('submit', handleFormSubmit);
clearBtn.addEventListener('click', clearForm);

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    populateStateDropdown();
    loadParties();
});