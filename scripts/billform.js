// Add this at the beginning of your script

// Complete list of Indian states and union territories with codes
const indianStates = [
    { name: "Andhra Pradesh", code: "37" },
    { name: "Arunachal Pradesh", code: "12" },
    { name: "Assam", code: "18" },
    { name: "Bihar", code: "10" },
    { name: "Chhattisgarh", code: "22" },
    { name: "Goa", code: "30" },
    { name: "Gujarat", code: "24" },
    { name: "Haryana", code: "06" },
    { name: "Himachal Pradesh", code: "02" },
    { name: "Jharkhand", code: "20" },
    { name: "Karnataka", code: "29" },
    { name: "Kerala", code: "32" },
    { name: "Madhya Pradesh", code: "23" },
    { name: "Maharashtra", code: "27" },
    { name: "Manipur", code: "14" },
    { name: "Meghalaya", code: "17" },
    { name: "Mizoram", code: "15" },
    { name: "Nagaland", code: "13" },
    { name: "Odisha", code: "21" },
    { name: "Punjab", code: "03" },
    { name: "Rajasthan", code: "08" },
    { name: "Sikkim", code: "11" },
    { name: "Tamil Nadu", code: "33" },
    { name: "Telangana", code: "36" },
    { name: "Tripura", code: "16" },
    { name: "Uttar Pradesh", code: "09" },
    { name: "Uttarakhand", code: "05" },
    { name: "West Bengal", code: "19" },
    { name: "Andaman and Nicobar Islands", code: "35" },
    { name: "Chandigarh", code: "04" },
    { name: "Dadra and Nagar Haveli and Daman and Diu", code: "26" },
    { name: "Delhi", code: "07" },
    { name: "Jammu and Kashmir", code: "01" },
    { name: "Ladakh", code: "38" },
    { name: "Lakshadweep", code: "31" },
    { name: "Puducherry", code: "34" }
];

// Function to populate state dropdowns
function populateStateDropdowns() {
    const stateSelects = [
        document.getElementById('stateName'),
        document.getElementById('billToState'),
        document.getElementById('shipToState')
    ];
    
    stateSelects.forEach(select => {
        if (!select) return;
        
        // Keep the first option (Select State)
        const firstOption = select.options[0];
        select.innerHTML = '';
        select.appendChild(firstOption);
        
        // Add all states alphabetically
        indianStates.forEach(state => {
            const option = document.createElement('option');
            option.value = state.name;
            option.textContent = state.name;
            option.dataset.stateCode = state.code;
            select.appendChild(option);
        });
    });
}

// Function to update state code when state is selected
function handleStateChange(e) {
    const stateSelect = e.target;
    const selectedOption = stateSelect.options[stateSelect.selectedIndex];
    const stateCode = selectedOption.dataset.stateCode;
    
    if (stateSelect.id === 'stateName') {
        document.getElementById('stateCode').value = stateCode || '';
    } else if (stateSelect.id === 'billToState') {
        document.getElementById('billToCode').value = stateCode || '';
    } else if (stateSelect.id === 'shipToState') {
        document.getElementById('shipToCode').value = stateCode || '';
    }
    
    // Update tax visibility
    updateTaxVisibility();
}

// Add these functions at the beginning of your script section
let partiesData = [];
        
// Function to load parties from localStorage
function loadParties() {
    const storedParties = localStorage.getItem('parties');
    if (storedParties) {
        partiesData = JSON.parse(storedParties);
        populatePartyDropdown();
    }
}

// Function to populate the bill-to party dropdown
function populatePartyDropdown() {
    const partyDropdown = document.getElementById('billToName');
    
    // Clear existing options
    partyDropdown.innerHTML = '';
    
    // Add empty first option
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = 'Select Party';
    partyDropdown.appendChild(emptyOption);
    
    // Add each party to the dropdown
    partiesData.forEach(party => {
        const option = document.createElement('option');
        option.value = party.name;
        option.textContent = party.name;
        partyDropdown.appendChild(option);
    });
}

// Function to handle party selection
function handlePartySelection() {
    const selectedPartyName = document.getElementById('billToName').value;
    const selectedParty = partiesData.find(party => party.name === selectedPartyName);
    
    if (selectedParty) {
        // Populate party details
        document.getElementById('billToGstin').value = selectedParty.gst || '';
        document.getElementById('billToAddress').value = selectedParty.address || '';
        document.getElementById('billToState').value = selectedParty.state || '';
        document.getElementById('billToCode').value = selectedParty.stateCode || '';
        
        // If same as bill to is checked, also update ship to fields
        if (document.getElementById('sameAsBillTo').checked) {
            document.getElementById('shipToName').value = selectedParty.name || '';
            document.getElementById('shipToGstin').value = selectedParty.gst || '';
            document.getElementById('shipToAddress').value = selectedParty.address || '';
            document.getElementById('shipToState').value = selectedParty.state || '';
            document.getElementById('shipToCode').value = selectedParty.stateCode || '';
        }
        
        // Update tax visibility based on state selection
        updateTaxVisibility();
    }
}

// Initialize the app with party loading
document.addEventListener('DOMContentLoaded', function() {
    // Populate state dropdowns
    populateStateDropdowns();
    
    // Add event listeners for state selection
    document.getElementById('stateName').addEventListener('change', handleStateChange);
    document.getElementById('billToState').addEventListener('change', handleStateChange);
    document.getElementById('shipToState').addEventListener('change', handleStateChange);
    
    // Load parties from localStorage
    loadParties();
    
    // Add event listener to party dropdown
    document.getElementById('billToName').addEventListener('change', handlePartySelection);
    
    // Continue with existing initialization code...
    loadQualities();
    updateTaxVisibility();
    
    // Rest of your existing DOMContentLoaded code
    // ...
});

// Function to load qualities from localStorage
function loadQualities() {
    const storedQualities = localStorage.getItem('qualities');
    let qualitiesData = [];
    
    if (storedQualities) {
        qualitiesData = JSON.parse(storedQualities);
    } else {
        // Default quality if none exists
        qualitiesData = [{
            name: "60*60/92*88-Super Semi",
            hsnCode: "520811"
        }];
    }
    
    populateProductDropdowns(qualitiesData);
}

// Function to populate product dropdowns with qualities
function populateProductDropdowns(qualitiesData) {
    const productRows = document.querySelectorAll('.product-row');
    
    productRows.forEach(row => {
        const index = row.dataset.index;
        const productDropdown = document.getElementById(`product${index}`);
        
        // Clear existing options
        productDropdown.innerHTML = '';
        
        // Add each quality to the dropdown
        qualitiesData.forEach(quality => {
            const option = document.createElement('option');
            option.value = quality.name;
            option.textContent = quality.name;
            option.dataset.hsnCode = quality.hsnCode;
            productDropdown.appendChild(option);
        });
        
        // Add event listener to update HSN code on selection
        productDropdown.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            const hsnCode = selectedOption.dataset.hsnCode || '';
            document.getElementById(`hsn${index}`).value = hsnCode;
        });
    });
}

// Function to handle the "Same as Bill to Party" checkbox
document.getElementById('sameAsBillTo').addEventListener('change', function() {
    const shipToDetails = document.getElementById('shipToDetails');
    if (this.checked) {
        // Copy all values from bill-to to ship-to
        document.getElementById('shipToName').value = document.getElementById('billToName').value;
        document.getElementById('shipToGstin').value = document.getElementById('billToGstin').value;
        document.getElementById('shipToAddress').value = document.getElementById('billToAddress').value;
        document.getElementById('shipToState').value = document.getElementById('billToState').value;
        document.getElementById('shipToCode').value = document.getElementById('billToCode').value;
        
        // Disable ship to fields but ensure values are still submitted
        Array.from(shipToDetails.querySelectorAll('input, textarea')).forEach(el => {
            el.setAttribute('readonly', true);
        });
        
        // For select elements, make them appear disabled but don't use the disabled attribute
        Array.from(shipToDetails.querySelectorAll('select')).forEach(el => {
            // Style to look disabled but keep functionality
            el.style.backgroundColor = '#f5f5f5';
            el.style.color = '#888';
            el.style.pointerEvents = 'none'; // Prevents interaction
            // Don't set disabled attribute so the value is still submitted
        });
    } else {
        // Enable ship to fields
        Array.from(shipToDetails.querySelectorAll('input, textarea')).forEach(el => {
            el.removeAttribute('readonly');
        });
        
        // Reset select elements
        Array.from(shipToDetails.querySelectorAll('select')).forEach(el => {
            el.style.backgroundColor = '';
            el.style.color = '';
            el.style.pointerEvents = '';
        });
    }
});

// Add this to ensure bill-to state changes update ship-to state when checkbox is checked
document.getElementById('billToState').addEventListener('change', function() {
    if (document.getElementById('sameAsBillTo').checked) {
        document.getElementById('shipToState').value = this.value;
    }
});

// Function to calculate taxable amount for a product row
function calculateTaxableAmount(index) {
    const meters = parseFloat(document.getElementById(`meters${index}`).value) || 0;
    const rate = parseFloat(document.getElementById(`rate${index}`).value) || 0;
    const discount = parseFloat(document.getElementById(`discount${index}`).value) || 0;
    
    let taxableAmount = meters * rate;
    if (discount > 0) {
        taxableAmount = taxableAmount * (1 - discount / 100);
    }
    
    document.getElementById(`taxable${index}`).value = taxableAmount.toFixed(2);
    calculateTotalAmount();
}

// Update the calculateTotalAmount function to use the selected tax type
function calculateTotalAmount() {
    const rows = document.querySelectorAll('#productsContainer .product-row');
    let totalTaxableAmount = 0;
    
    rows.forEach(row => {
        const index = row.dataset.index;
        const taxableAmount = parseFloat(document.getElementById(`taxable${index}`).value) || 0;
        totalTaxableAmount += taxableAmount;
    });
    
    const taxType = document.getElementById('taxType').value;
    const cgstRate = parseFloat(document.getElementById('cgstRate').value) || 0;
    const sgstRate = parseFloat(document.getElementById('sgstRate').value) || 0;
    const igstRate = parseFloat(document.getElementById('igstRate').value) || 0;
    
    let cgst = 0, sgst = 0, igst = 0;
    
    // Apply tax based on selected tax type
    if (taxType === 'cgst_sgst') {
        cgst = (totalTaxableAmount * cgstRate) / 100;
        sgst = (totalTaxableAmount * sgstRate) / 100;
    } else {
        // igst
        igst = (totalTaxableAmount * igstRate) / 100;
    }
    
    // Calculate total amount
    const totalAmount = totalTaxableAmount + cgst + sgst + igst;
    const roundedTotal = Math.ceil(totalAmount);
    
    document.getElementById('amountInWords').value = numberToWords(roundedTotal);
}

// Function to convert number to words
function numberToWords(num) {
    const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const double = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const formatTenth = (num) => num < 10 ? single[num] : num < 20 ? double[num - 10] : `${tens[Math.floor(num / 10)]} ${single[num % 10]}`.trim();
    
    if (num === 0) return 'Zero';
    
    const convert = (num) => {
        if (num < 100) return formatTenth(num);
        if (num < 1000) return `${single[Math.floor(num / 100)]} Hundred ${convert(num % 100)}`.trim();
        if (num < 100000) return `${convert(Math.floor(num / 1000))} Thousand ${convert(num % 1000)}`.trim();
        if (num < 10000000) return `${convert(Math.floor(num / 100000))} Lakh ${convert(num % 100000)}`.trim();
        return `${convert(Math.floor(num / 10000000))} Crore ${convert(num % 10000000)}`.trim();
    };
    
    return convert(Math.floor(num)) + ' Only';
}

// Handle form submission
document.getElementById('billForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Collect all form data
    const formData = new FormData(this);
    const billData = {};
    
    for (let [key, value] of formData.entries()) {
        if (key.includes('[')) {
            // Handle array data (products)
            const match = key.match(/(\w+)\[(\d+)\]\[(\w+)\]/);
            if (match) {
                const [_, arrayName, index, prop] = match;
                if (!billData[arrayName]) billData[arrayName] = [];
                if (!billData[arrayName][index]) billData[arrayName][index] = {};
                billData[arrayName][index][prop] = value;
            }
        } else {
            billData[key] = value;
        }
    }
    
    // Store data in localStorage
    localStorage.setItem('billData', JSON.stringify(billData));
    
    // Redirect to the bill page
    window.location.href = 'bill.html';
});

// Add event listeners for inputs that affect calculations
document.querySelectorAll('#productsContainer input').forEach(input => {
    input.addEventListener('input', function() {
        const rowIndex = this.closest('.product-row').dataset.index;
        calculateTaxableAmount(rowIndex);
    });
});

document.getElementById('stateName').addEventListener('change', calculateTotalAmount);
document.getElementById('billToState').addEventListener('change', calculateTotalAmount);
document.getElementById('cgstRate').addEventListener('input', calculateTotalAmount);
document.getElementById('sgstRate').addEventListener('input', calculateTotalAmount);
document.getElementById('igstRate').addEventListener('input', calculateTotalAmount);

// Add this to the existing event listeners section
function updateTaxVisibility() {
    const ourState = document.getElementById('stateName').value;
    const partyState = document.getElementById('billToState').value;
    const sameState = ourState === partyState;
    
    // Add a visual indicator to show which tax applies
    const cgstGroup = document.getElementById('cgstRate').parentElement;
    const sgstGroup = document.getElementById('sgstRate').parentElement;
    const igstGroup = document.getElementById('igstRate').parentElement;
    
    cgstGroup.classList.toggle('active-tax', sameState);
    sgstGroup.classList.toggle('active-tax', sameState);
    igstGroup.classList.toggle('active-tax', !sameState);
    
    // Automatically select the appropriate tax type based on states
    if (ourState && partyState) {
        const taxTypeSelect = document.getElementById('taxType');
        if (sameState) {
            taxTypeSelect.value = 'cgst_sgst'; // Same state -> CGST+SGST
        } else {
            taxTypeSelect.value = 'igst'; // Different states -> IGST
        }
    }
    
    // Add a helpful note to the tax section
    const taxNote = document.getElementById('taxNote') || document.createElement('p');
    taxNote.id = 'taxNote';
    taxNote.style.margin = '10px 0';
    taxNote.style.fontStyle = 'italic';
    
    if (ourState && partyState) {
        taxNote.textContent = sameState ? 
            "Same state transaction: CGST and SGST applicable" : 
            "Interstate transaction: Only IGST applicable";
        
        if (!document.getElementById('taxNote')) {
            document.querySelector('.form-section:nth-of-type(5)').appendChild(taxNote);
        }
    }
    
    // Recalculate totals since tax type may have changed
    calculateTotalAmount();
}

// Connect event listeners
document.getElementById('stateName').addEventListener('change', updateTaxVisibility);
document.getElementById('billToState').addEventListener('change', updateTaxVisibility);

// Add this at the end of your script section
// Initialize tax visibility on page load
document.addEventListener('DOMContentLoaded', function() {
    updateTaxVisibility();
});

// Function to save form data to localStorage while editing
function saveFormDataToLocalStorage() {
    // Create an object to store all form data
    const formData = new FormData(document.getElementById('billForm'));
    const billData = {};
    
    // Basic fields
    for (let [key, value] of formData.entries()) {
        if (key.includes('[')) {
            // Handle array data (products)
            const match = key.match(/(\w+)\[(\d+)\]\[(\w+)\]/);
            if (match) {
                const [_, arrayName, index, prop] = match;
                if (!billData[arrayName]) billData[arrayName] = [];
                if (!billData[arrayName][index]) billData[arrayName][index] = {};
                billData[arrayName][index][prop] = value;
            }
        } else {
            billData[key] = value;
        }
    }
    
    // Handle checkbox state
    billData.sameAsBillToChecked = document.getElementById('sameAsBillTo').checked;
    
    // Store as draft data (separate from submitted data)
    localStorage.setItem('billFormDraft', JSON.stringify(billData));
}

// Add event listeners to save data during form editing
document.getElementById('billForm').addEventListener('input', saveFormDataToLocalStorage);
document.getElementById('billForm').addEventListener('change', saveFormDataToLocalStorage);
document.getElementById('sameAsBillTo').addEventListener('change', saveFormDataToLocalStorage);

// Restore form data when loading the page
document.addEventListener('DOMContentLoaded', function() {
    // Try to get draft data first, or full submitted data as fallback
    const savedData = localStorage.getItem('billFormDraft') || localStorage.getItem('billData');
    
    if (savedData) {
        const billData = JSON.parse(savedData);
        
        // Restore basic form fields
        for (const field in billData) {
            if (field !== 'product' && field !== 'sameAsBillToChecked' && 
                typeof billData[field] !== 'object' && 
                document.getElementById(field)) {
                document.getElementById(field).value = billData[field];
            }
        }
        
        // Handle product rows
        if (billData.product && Array.isArray(billData.product)) {
            // Make sure we have enough product rows
            const currentRows = document.querySelectorAll('#productsContainer .product-row').length;
            const neededRows = billData.product.length;
            
            // If we need more rows, add them
            for (let i = currentRows; i < neededRows; i++) {
                addProductRow();
            }
            
            // Restore product data 
            billData.product.forEach((product, index) => {
                if (document.getElementById(`product${index}`)) {
                    for (const prop in product) {
                        const field = document.getElementById(`${prop}${index}`);
                        if (field) {
                            field.value = product[prop];
                        }
                    }
                    // Recalculate taxable amount for each product
                    calculateTaxableAmount(index);
                }
            });
        }
        
        // Restore checkbox state
        if (billData.sameAsBillToChecked) {
            document.getElementById('sameAsBillTo').checked = billData.sameAsBillToChecked;
            // Trigger the change event to update dependent fields
            document.getElementById('sameAsBillTo').dispatchEvent(new Event('change'));
        }
        
        // Trigger calculation and visibility updates
        calculateTotalAmount();
        updateTaxVisibility();
    }
});

// Clear draft data after successful form submission
document.getElementById('billForm').addEventListener('submit', function() {
    // Form submission already saves data to billData
    // We can now remove the draft
    localStorage.removeItem('billFormDraft');
});

// Variables for alert modal
const alertModal = document.getElementById('alertModal');
const alertMessage = document.getElementById('alertMessage');
const alertOkBtn = document.getElementById('alertOkBtn');

// Function to show alert modal
function showAlert(message) {
    alertMessage.textContent = message;
    alertModal.style.display = 'flex';
}

// Alert OK button handler
alertOkBtn.addEventListener('click', function() {
    alertModal.style.display = 'none';
});

// Close alert modal if clicked outside
window.addEventListener('click', function(event) {
    if (event.target === alertModal) {
        alertModal.style.display = 'none';
    }
});

// Function to add a new product row
function addProductRow() {
    // Get the products container
    const productsContainer = document.getElementById('productsContainer');
    
    // Get the current number of rows
    const currentRowCount = productsContainer.querySelectorAll('.product-row').length;
    
    // Create a new index for the new row
    const newIndex = currentRowCount;
    
    // Create the new row element
    const newRow = document.createElement('div');
    newRow.className = 'product-row';
    newRow.dataset.index = newIndex;
    
    // HTML for the new row
    newRow.innerHTML = `
        <div class="form-group">
            <label for="product${newIndex}">Product</label>
            <select id="product${newIndex}" name="product[${newIndex}][product]" required>
                <option value="60*60/92*88-Super Semi">60*60/92*88-Super Semi</option>
            </select>
        </div>
        <div class="form-group">
            <label for="miniDesc${newIndex}">Mini Description</label>
            <input type="text" id="miniDesc${newIndex}" name="product[${newIndex}][miniDesc]" placeholder="(less 2% meters)">
        </div>
        <div class="form-group">
            <label for="hsn${newIndex}">HSN Code</label>
            <input value="520811" type="text" id="hsn${newIndex}" name="product[${newIndex}][hsn]" required>
        </div>
        <div class="form-group">
            <label for="quantity${newIndex}">Quantity</label>
            <input type="number" id="quantity${newIndex}" name="product[${newIndex}][quantity]" required>
        </div>
        <div class="form-group">
            <label for="meters${newIndex}">Meters</label>
            <input type="number" id="meters${newIndex}" name="product[${newIndex}][meters]" step="0.01" required>
        </div>
        <div class="form-group">
            <label for="rate${newIndex}">Rate</label>
            <input type="number" id="rate${newIndex}" name="product[${newIndex}][rate]" step="0.01" required onchange="calculateTaxableAmount(${newIndex})">
        </div>
        <div class="form-group">
            <label for="discount${newIndex}">Discount %</label>
            <input type="number" id="discount${newIndex}" name="product[${newIndex}][discount]" step="0.01" value="6" required onchange="calculateTaxableAmount(${newIndex})">
        </div>
        <div class="form-group">
            <label for="taxable${newIndex}">Taxable Amount</label>
            <input type="number" id="taxable${newIndex}" name="product[${newIndex}][taxable]" step="0.01" readonly>
        </div>
        <div class="product-actions">
            <button type="button" class="btn-remove" onclick="removeProductRow(this)">✕</button>
        </div>
    `;
    
    // Add the new row to the container
    productsContainer.appendChild(newRow);
    
    // Add event listeners for the new row inputs
    const inputs = newRow.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            calculateTaxableAmount(newIndex);
        });
    });
    
    // Populate product dropdown with qualities (if available)
    const storedQualities = localStorage.getItem('qualities');
    if (storedQualities) {
        const qualitiesData = JSON.parse(storedQualities);
        const productDropdown = document.getElementById(`product${newIndex}`);
        
        // Clear existing options
        productDropdown.innerHTML = '';
        
        // Add each quality to the dropdown
        qualitiesData.forEach(quality => {
            const option = document.createElement('option');
            option.value = quality.name;
            option.textContent = quality.name;
            option.dataset.hsnCode = quality.hsnCode;
            productDropdown.appendChild(option);
        });
        
        // Add event listener to update HSN code on selection
        productDropdown.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            const hsnCode = selectedOption.dataset.hsnCode || '';
            document.getElementById(`hsn${newIndex}`).value = hsnCode;
        });
    }
    
    // Save form data
    saveFormDataToLocalStorage();
}

// Function to remove a product row
function removeProductRow(button) {
    const row = button.closest('.product-row');
    const rowIndex = parseInt(row.dataset.index);
    
    // Don't remove if it's the only row
    const totalRows = document.querySelectorAll('.product-row').length;
    if (totalRows <= 1) {
        // Replace native alert with custom modal
        showAlert('Cannot remove the only product row.');
        return;
    }
    
    // Remove the row
    row.remove();
    
    // Recalculate and update indexing for all remaining rows
    updateProductRowIndexes();
    
    // Update calculations
    calculateTotalAmount();
    
    // Save form data
    saveFormDataToLocalStorage();
}

// Function to update indexes for all product rows after removal
function updateProductRowIndexes() {
    const rows = document.querySelectorAll('.product-row');
    
    rows.forEach((row, newIndex) => {
        // Update data-index attribute
        row.dataset.index = newIndex;
        
        // Update all input IDs and names within the row
        const inputs = row.querySelectorAll('input, select');
        inputs.forEach(input => {
            const fieldName = input.id.replace(/\d+$/, '');
            
            // Update ID
            input.id = fieldName + newIndex;
            
            // Update name attribute for array fields
            if (input.name.includes('[')) {
                input.name = input.name.replace(/\[\d+\]/, `[${newIndex}]`);
            }
            
            // Update onchange handlers if they exist
            if (input.hasAttribute('onchange') && input.getAttribute('onchange').includes('calculateTaxableAmount')) {
                input.setAttribute('onchange', `calculateTaxableAmount(${newIndex})`);
            }
        });
        
        // Update label's "for" attributes
        const labels = row.querySelectorAll('label');
        labels.forEach(label => {
            const forAttr = label.getAttribute('for');
            if (forAttr) {
                const fieldName = forAttr.replace(/\d+$/, '');
                label.setAttribute('for', fieldName + newIndex);
            }
        });
    });
}