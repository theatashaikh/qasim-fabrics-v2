// Initialize variables
let partners = [];
const partnerForm = document.getElementById('partnerForm');
const partnerNameInput = document.getElementById('partnerName');
const partnerAddressInput = document.getElementById('partnerAddress');
const editIndexInput = document.getElementById('editIndex');
const clearBtn = document.getElementById('clearBtn');
const partnerTable = document.getElementById('partnerTable').querySelector('tbody');

// Variables for confirmation modal
const confirmationModal = document.getElementById('confirmationModal');
const confirmationMessage = document.getElementById('confirmationMessage');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// Keep track of the partner being deleted
let pendingDeleteIndex = -1;

// Load delivery partners from localStorage
function loadPartners() {
    const storedPartners = localStorage.getItem('deliveryPartners');
    if (storedPartners) {
        partners = JSON.parse(storedPartners);
    } else {
        // Default partner if none exists
        partners = [{
            delivery_partner: "MAJID PRESS",
            address: "Kalyan Road, Bhiwandi - 421302"
        }];
    }
    renderPartnersTable();
}

// Save delivery partners to localStorage
function savePartners() {
    localStorage.setItem('deliveryPartners', JSON.stringify(partners));
}

// Render delivery partners in table
function renderPartnersTable() {
    partnerTable.innerHTML = '';
    const listToRender = window.__partnerFilterResult || partners;
    
    if (listToRender.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="3">No delivery partners found. Add a new partner above.</td>';
        partnerTable.appendChild(row);
        return;
    }
    
    listToRender.forEach((partner) => {
        const originalIndex = partners.indexOf(partner);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${partner.delivery_partner}</td>
            <td>${partner.address}</td>
            <td class="action-buttons">
                <button class="edit-btn" data-index="${originalIndex}">Edit</button>
                <button class="delete-btn" data-index="${originalIndex}">Delete</button>
            </td>
        `;
        partnerTable.appendChild(row);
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
    
    const partnerName = partnerNameInput.value.trim();
    const partnerAddress = partnerAddressInput.value.trim();
    
    if (!partnerName || !partnerAddress) {
        alert('Please enter both delivery partner name and address.');
        return;
    }
    
    const editIndex = parseInt(editIndexInput.value);
    
    // Check if partner already exists (except when editing the same entry)
    const partnerExists = partners.some((p, index) => 
        p.delivery_partner.toLowerCase() === partnerName.toLowerCase() && index !== editIndex
    );
    
    if (partnerExists) {
        alert(`A delivery partner "${partnerName}" already exists!`);
        return;
    }
    
    const partnerData = {
        delivery_partner: partnerName,
        address: partnerAddress
    };
    
    if (editIndex >= 0) {
        // Update existing partner
        partners[editIndex] = partnerData;
    } else {
        // Add new partner
        partners.push(partnerData);
    }
    
    savePartners();
    renderPartnersTable();
    clearForm();
}

// Handle edit button click
function handleEdit(e) {
    const index = e.target.dataset.index;
    const partner = partners[index];
    
    partnerNameInput.value = partner.delivery_partner;
    partnerAddressInput.value = partner.address;
    editIndexInput.value = index;
    
    document.getElementById('saveBtn').textContent = 'Update Partner';
    partnerNameInput.focus();
}

// Handle delete button click
function handleDelete(e) {
    const index = e.target.dataset.index;
    const partner = partners[index];
    
    // Show the custom confirmation modal instead of using confirm()
    confirmationMessage.textContent = `Are you sure you want to delete "${partner.delivery_partner}"?`;
    confirmationModal.style.display = 'flex';
    pendingDeleteIndex = index;
}

// Confirm delete button handler
confirmDeleteBtn.addEventListener('click', function() {
    if (pendingDeleteIndex >= 0) {
        partners.splice(pendingDeleteIndex, 1);
        savePartners();
        renderPartnersTable();
        
        // If we were editing this partner, clear the form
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
    partnerForm.reset();
    editIndexInput.value = -1;
    document.getElementById('saveBtn').textContent = 'Save Partner';
}

// Initialize event listeners
partnerForm.addEventListener('submit', handleFormSubmit);
clearBtn.addEventListener('click', clearForm);

// Search delivery partners by name
const partnerSearchInput = document.getElementById('partnerSearch');
const clearPartnerSearchBtn = document.getElementById('clearPartnerSearchBtn');

function applyPartnerSearch() {
    const q = (partnerSearchInput && partnerSearchInput.value || '').trim().toLowerCase();
    if (!q) {
        delete window.__partnerFilterResult;
        renderPartnersTable();
        return;
    }

    const filtered = partners.filter(p => {
        const name = (p.delivery_partner || '').toLowerCase();
        return name.includes(q);
    });

    window.__partnerFilterResult = filtered;
    renderPartnersTable();
}

if (partnerSearchInput) partnerSearchInput.addEventListener('input', applyPartnerSearch);
if (clearPartnerSearchBtn) clearPartnerSearchBtn.addEventListener('click', function() {
    if (partnerSearchInput) partnerSearchInput.value = '';
    delete window.__partnerFilterResult;
    renderPartnersTable();
});

// Initialize the app
document.addEventListener('DOMContentLoaded', loadPartners);