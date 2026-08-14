// Replace the hardcoded buyersData array with loading from localStorage
 let buyersData = [];
        
 // Function to load parties from localStorage
 function loadParties() {
     const storedParties = localStorage.getItem('parties');
     if (storedParties) {
         buyersData = JSON.parse(storedParties);
     }
     
     // Populate the buyer dropdown with data from localStorage
     populateBuyerDropdown();
 }
 
 // Function to populate the buyer dropdown
 function populateBuyerDropdown() {
     const buyerDropdown = document.getElementById('buyerName');
     
     // Clear existing options except the default one
     while (buyerDropdown.options.length > 1) {
         buyerDropdown.remove(1);
     }
     
     // Add each buyer to the dropdown
     buyersData.forEach(buyer => {
         const option = document.createElement('option');
         option.value = buyer.name;
         option.textContent = buyer.name;
         buyerDropdown.appendChild(option);
     });
 }

 // Function to load qualities from localStorage
 function loadQualities() {
     const storedQualities = localStorage.getItem('qualities');
     let qualityData = [];
     
     if (storedQualities) {
         qualityData = JSON.parse(storedQualities);
         
         // Handle old format if needed
         if (qualityData.length > 0 && typeof qualityData[0] === 'string') {
             qualityData = qualityData.map(quality => ({
                 name: quality,
                 hsnCode: '5407' // Default HSN code for fabrics
             }));
         }
     } else {
         // Default quality if none exists
         qualityData = [{
             name: "60*60/92*88 - Super Semi",
             hsnCode: "5407"
         }];
     }
     
     // Populate the quality dropdown with data from localStorage
     populateQualityDropdown(qualityData);
 }

 // Function to populate the quality dropdown
 function populateQualityDropdown(qualityData) {
     const qualityDropdown = document.getElementById('quality');
     
     // Clear existing options
     qualityDropdown.innerHTML = '';
     
     // Add each quality to the dropdown
     qualityData.forEach(quality => {
         const option = document.createElement('option');
         option.value = quality.name;
         option.textContent = quality.name;
         option.dataset.hsnCode = quality.hsnCode;  // Store HSN code as a data attribute
         qualityDropdown.appendChild(option);
     });
     
     // If empty, add a placeholder option
     if (qualityData.length === 0) {
         const option = document.createElement('option');
         option.value = "";
         option.textContent = "No qualities available";
         qualityDropdown.appendChild(option);
     }
 }

 // Function to load delivery partners from localStorage
 function loadDeliveryPartners() {
     let deliveryPartnersData = [];
     
     const storedPartners = localStorage.getItem('deliveryPartners');
     if (storedPartners) {
         deliveryPartnersData = JSON.parse(storedPartners);
     } else {
         // Default partner if none exists
         deliveryPartnersData = [{
             delivery_partner: "MAJID PRESS",
             address: "Kalyan Road, Bhiwandi - 421302"
         }];
     }
     
     // Populate the delivery partner dropdown
     populateDeliveryPartnerDropdown(deliveryPartnersData);
     
     return deliveryPartnersData;
 }

 // Function to populate the delivery partner dropdown
 function populateDeliveryPartnerDropdown(partnersData) {
     const deliveryPartnerDropdown = document.getElementById('deliveryPartner');
     
     // Clear existing options except the default one
     while (deliveryPartnerDropdown.options.length > 1) {
         deliveryPartnerDropdown.remove(1);
     }
     
     // Add each delivery partner to the dropdown
     partnersData.forEach(partner => {
         const option = document.createElement('option');
         option.value = partner.delivery_partner;
         option.textContent = partner.delivery_partner;
         option.dataset.address = partner.address; // Store address as a data attribute
         deliveryPartnerDropdown.appendChild(option);
     });
 }

 // Function to calculate pieces and meters
 function calculatePiecesAndMeters() {
     const inputs = document.querySelectorAll('#metersTable input[type="number"]');
     let piecesCount = 0;
     let metersSum = 0;

     inputs.forEach(input => {
         const value = parseFloat(input.value);
         // Fix this line - the logic has a syntax error
         if (value && !isNaN(value) && value > 0) {
             piecesCount++;
             metersSum += value;
         }
     });

     // Update the readonly fields
     document.getElementById('pcs').value = piecesCount;
     document.getElementById('meters').value = metersSum.toFixed(2);
 }

 // Add event listeners to all meter inputs
 document.querySelectorAll('#metersTable input[type="number"]').forEach(input => {
     input.addEventListener('input', calculatePiecesAndMeters);
 });

 // Initialize the calculation when the page loads
 window.addEventListener('load', calculatePiecesAndMeters);

 // Function to format date to DD/MM/YYYY
 function formatDateToDDMMYYYY(dateString) {
     const date = new Date(dateString);
     const day = String(date.getDate()).padStart(2, '0');
     const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
     const year = date.getFullYear();
     return `${day}/${month}/${year}`;
 }

 // Store the loaded delivery partners data
 let deliveryPartnersData = [];

 // Handle form submission
 document.getElementById('challanForm').addEventListener('submit', function (e) {
     e.preventDefault(); // Prevent default form submission
     
     // Recalculate pieces and meters before submission to ensure accuracy
     calculatePiecesAndMeters();

     // Capture form data
     const formData = new FormData(this);
     const data = Object.fromEntries(formData.entries());

     // Format challanDate to DD/MM/YYYY
     if (data.challanDate) {
         data.challanDate = formatDateToDDMMYYYY(data.challanDate);
     }

     // Capture Meters Sheet data
     const metersTable = document.querySelectorAll('#metersTable tbody tr');
     const metersData = Array.from(metersTable).map(row => {
         return Array.from(row.querySelectorAll('input')).map(input => {
             if (input.value && !isNaN(parseFloat(input.value))) {
                 // Format with 2 decimal places to preserve trailing zeros
                 return parseFloat(parseFloat(input.value).toFixed(2));
             }
             return 0;
         });
     });

     // Add Meters Sheet data to the form data
     data.metersSheet = metersData;

     // Get delivery partner address from dropdown's data attribute
     const deliveryPartnerDropdown = document.getElementById('deliveryPartner');
     const selectedOption = deliveryPartnerDropdown.options[deliveryPartnerDropdown.selectedIndex];
     if (selectedOption && selectedOption.dataset.address) {
         data.deliveryAddress = selectedOption.dataset.address;
     } else {
         // Fallback to finding the address in the array (backward compatibility)
         const selectedPartner = deliveryPartnersData.find(
             partner => partner.delivery_partner === data.deliveryPartner
         );
         if (selectedPartner) {
             data.deliveryAddress = selectedPartner.address;
         }
     }

     // Get HSN code for the selected quality
     const qualityDropdown = document.getElementById('quality');
     const selectedQualityOption = qualityDropdown.options[qualityDropdown.selectedIndex];
     if (selectedQualityOption && selectedQualityOption.dataset.hsnCode) {
         data.hsnCode = selectedQualityOption.dataset.hsnCode;
     }

     // Store the data in localStorage
     localStorage.setItem('challanData', JSON.stringify(data));

     // Redirect to the challan template
     window.location.href = 'challan.html';
 });

 // Handle buyer selection
 const buyerDropdown = document.getElementById('buyerName');
 const buyerAddressField = document.getElementById('buyerAddress');
 const buyerGSTField = document.getElementById('buyerGST');

 buyerDropdown.addEventListener('change', function () {
     const selectedBuyer = buyersData.find(buyer => buyer.name === this.value);
     if (selectedBuyer) {
         buyerAddressField.value = selectedBuyer.address;
         buyerGSTField.value = selectedBuyer.gst;
     } else {
         buyerAddressField.value = '';
         buyerGSTField.value = '';
     }
 });

 // Initialize the app
 window.addEventListener('load', function() {
     // Load data from localStorage
     loadParties();
     loadQualities();
     deliveryPartnersData = loadDeliveryPartners();
     
     // Check if there's saved challan data
     const savedChallanData = JSON.parse(localStorage.getItem('challanData'));
     
     if (savedChallanData) {
         // Restore buyer information
         document.getElementById('buyerName').value = savedChallanData.buyerName || '';
         // Trigger the change event to update related fields (GST and address)
         const changeEvent = new Event('change');
         document.getElementById('buyerName').dispatchEvent(changeEvent);
         
         // Restore challan details
         document.getElementById('challanNo').value = savedChallanData.challanNo || '';
         // For date, convert DD/MM/YYYY back to YYYY-MM-DD for input field
         if (savedChallanData.challanDate) {
             const parts = savedChallanData.challanDate.split('/');
             if (parts.length === 3) {
                 const dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
                 document.getElementById('challanDate').value = dateStr;
             }
         }
         document.getElementById('foldSize').value = savedChallanData.foldSize || '98';
         
         // Restore quality
         document.getElementById('quality').value = savedChallanData.quality || '';
         
         // Restore meters sheet data
         if (savedChallanData.metersSheet && Array.isArray(savedChallanData.metersSheet)) {
             const rows = document.querySelectorAll('#metersTable tbody tr');
             savedChallanData.metersSheet.forEach((rowData, rowIndex) => {
                 if (rowIndex < rows.length) {
                     const inputs = rows[rowIndex].querySelectorAll('input');
                     rowData.forEach((value, colIndex) => {
                         if (colIndex < inputs.length && value > 0) {
                             inputs[colIndex].value = value;
                         }
                     });
                 }
             });
         }
         
         // Restore delivery partner
         document.getElementById('deliveryPartner').value = savedChallanData.deliveryPartner || '';
         
         // Recalculate totals
         calculatePiecesAndMeters();
     }
 });

 // Set current date for challan date field
 document.addEventListener('DOMContentLoaded', function() {
     const today = new Date();
     const yyyy = today.getFullYear();
     const mm = String(today.getMonth() + 1).padStart(2, '0'); // January is 0!
     const dd = String(today.getDate()).padStart(2, '0');
     const formattedDate = `${yyyy}-${mm}-${dd}`;
     
     document.getElementById('challanDate').value = formattedDate;
 });

// Function to clear form fields
function clearForm() {
    // Reset buyer dropdown to default
    document.getElementById('buyerName').selectedIndex = 0;
    
    // Clear buyer GST and address (readonly fields)
    document.getElementById('buyerGST').value = '';
    document.getElementById('buyerAddress').value = '';
    
    // Reset challan number
    document.getElementById('challanNo').value = '';
    
    // Reset date to current date
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById('challanDate').value = `${yyyy}-${mm}-${dd}`;
    
    // Reset fold size to default (98")
    document.getElementById('foldSize').value = '98';
    
    // Reset quality dropdown to first option
    document.getElementById('quality').selectedIndex = 0;
    
    // Clear all meter inputs
    document.querySelectorAll('#metersTable input[type="number"]').forEach(input => {
        input.value = '';
    });
    
    // Reset pieces and meters counts
    document.getElementById('pcs').value = '0';
    document.getElementById('meters').value = '0.00';
    
    // Reset delivery partner dropdown
    document.getElementById('deliveryPartner').selectedIndex = 0;
    
    // Remove stored challan data from localStorage
    localStorage.removeItem('challanData');
    
    // Show custom modal instead of alert
    showModal('Form has been cleared.');
    
    // Set focus back to the first field after clearing
    document.getElementById('challanNo').focus();
}

// Enhanced modal function that supports both confirmation and notification
function showModal(options) {
    const modal = document.getElementById('customModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalFooter = document.getElementById('modalFooter');
    
    // Clear any existing buttons
    modalFooter.innerHTML = '';
    
    // Set default options
    const settings = {
        title: 'Notification',
        message: '',
        type: 'notification', // 'notification' or 'confirmation'
        onConfirm: null,
        confirmText: 'Yes',
        cancelText: 'No'
    };
    
    // Override with provided options
    if (typeof options === 'string') {
        settings.message = options;
    } else {
        Object.assign(settings, options);
    }
    
    modalTitle.textContent = settings.title;
    modalMessage.textContent = settings.message;
    
    // Add appropriate buttons based on modal type
    if (settings.type === 'confirmation') {
        // Confirm button
        const confirmButton = document.createElement('button');
        confirmButton.textContent = settings.confirmText;
        confirmButton.className = 'modal-confirm-btn';
        confirmButton.onclick = function() {
            modal.style.display = 'none';
            if (typeof settings.onConfirm === 'function') {
                settings.onConfirm();
            }
        };
        
        // Cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = settings.cancelText;
        cancelButton.className = 'modal-cancel-btn';
        cancelButton.onclick = function() {
            modal.style.display = 'none';
        };
        
        modalFooter.appendChild(cancelButton);
        modalFooter.appendChild(confirmButton);
    } else {
        // OK button for notifications
        const okButton = document.createElement('button');
        okButton.textContent = 'OK';
        okButton.onclick = function() {
            modal.style.display = 'none';
        };
        modalFooter.appendChild(okButton);
        
        // Auto-dismiss for notifications
        setTimeout(function() {
            modal.style.display = 'none';
        }, 2000);
    }
    
    // Display the modal
    modal.style.display = 'block';
    
    // Close when clicking X
    document.querySelector('.close-modal').onclick = function() {
        modal.style.display = 'none';
    };
    
    // Close when clicking outside
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

// Add event listener to the clear form button
document.addEventListener('DOMContentLoaded', function() {
    const clearFormButton = document.getElementById('clearForm');
    if (clearFormButton) {
        clearFormButton.addEventListener('click', function() {
            // Show confirmation dialog
            showModal({
                title: 'Confirm Clear',
                message: 'Are you sure you want to clear all form fields?',
                type: 'confirmation',
                onConfirm: function() {
                    // Execute the actual form clearing
                    executeClearForm();
                    
                    // Show success notification
                    setTimeout(function() {
                        showModal({
                            title: 'Success',
                            message: 'Form has been cleared.',
                            type: 'notification'
                        });
                    }, 300);
                }
            });
        });
    }
});

// Actual form clearing logic (renamed from clearForm to executeClearForm)
function executeClearForm() {
    // Reset buyer dropdown to default
    document.getElementById('buyerName').selectedIndex = 0;
    
    // Clear buyer GST and address (readonly fields)
    document.getElementById('buyerGST').value = '';
    document.getElementById('buyerAddress').value = '';
    
    // Reset challan number
    document.getElementById('challanNo').value = '';
    
    // Reset date to current date
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById('challanDate').value = `${yyyy}-${mm}-${dd}`;
    
    // Reset fold size to default (98")
    document.getElementById('foldSize').value = '98';
    
    // Reset quality dropdown to first option
    document.getElementById('quality').selectedIndex = 0;
    
    // Clear all meter inputs
    document.querySelectorAll('#metersTable input[type="number"]').forEach(input => {
        input.value = '';
    });
    
    // Reset pieces and meters counts
    document.getElementById('pcs').value = '0';
    document.getElementById('meters').value = '0.00';
    
    // Reset delivery partner dropdown
    document.getElementById('deliveryPartner').selectedIndex = 0;
    
    // Remove stored challan data from localStorage
    localStorage.removeItem('challanData');
    
    // Set focus back to the first field after clearing
    document.getElementById('challanNo').focus();
}