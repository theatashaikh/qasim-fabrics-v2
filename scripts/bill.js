document.addEventListener("DOMContentLoaded", function () {
    // Load bill data from localStorage
    const billData = JSON.parse(localStorage.getItem('billData')) || {};
    
    // Populate invoice details
    document.getElementById("invoice-no").textContent = billData.invoiceNo || "";
    document.getElementById("broker").textContent = billData.broker || ""; // Changed from lrNo
    document.getElementById("invoice-date").textContent = formatDate(billData.invoiceDate) || "";
    document.getElementById("transport").textContent = billData.transport || "";
    
    // Updated to use ewayBillNo directly
    document.getElementById("eway-bill-no").textContent = billData.ewayBillNo || "";
    
    document.getElementById("supply-date").textContent = formatDate(billData.supplyDate) || "";
    document.getElementById("state-name").textContent = billData.stateName || "";
    document.getElementById("state-code").textContent = billData.stateCode || "";
    document.getElementById("supply-place").textContent = billData.placeOfSupply || "";
    
    // Populate bill to party details
    document.getElementById("bill-to-name").textContent = billData.billToName || "";
    document.getElementById("bill-to-address").textContent = billData.billToAddress || "";
    document.getElementById("bill-to-gstin").textContent = billData.billToGstin || "";
    document.getElementById("bill-to-state").textContent = billData.billToState || "";
    document.getElementById("bill-to-code").textContent = billData.billToCode || "";
    
    // Populate ship to party details
    document.getElementById("ship-to-name").textContent = billData.shipToName || "";
    document.getElementById("ship-to-address").textContent = billData.shipToAddress || "";
    document.getElementById("ship-to-gstin").textContent = billData.shipToGstin || "";
    document.getElementById("ship-to-state").textContent = billData.shipToState || "";
    document.getElementById("ship-to-code").textContent = billData.shipToCode || "";
    
    // Display the selected bank details - FIXED SECTION
    const selectedBank = billData.selectedBank || "baroda"; // Use consistent property name
    console.log("Selected bank from storage:", selectedBank); // Debug output

    // Get bank display elements
    const barodaBankDiv = document.getElementById('baroda-bank');
    const bharatBankDiv = document.getElementById('bharat-bank');
    
    // Show/hide banks based on selection
    if (selectedBank === 'baroda') {
        barodaBankDiv.style.display = 'block';
        bharatBankDiv.style.display = 'none';
    } else if (selectedBank === 'bharat') {
        barodaBankDiv.style.display = 'none';
        bharatBankDiv.style.display = 'block';
    } else if (selectedBank === 'both') {
        barodaBankDiv.style.display = 'block';
        bharatBankDiv.style.display = 'block';
    } else {
        // Default fallback
        barodaBankDiv.style.display = 'block';
        bharatBankDiv.style.display = 'none';
    }
    
    // Populate products
    const productsTable = document.getElementById("products-table");
    const products = billData.product || [];
    
    // Clear any existing product rows
    const existingRows = productsTable.querySelectorAll("tr:not(.header-row)");
    existingRows.forEach(row => {
        if (!row.classList.contains("header-row")) {
            row.remove();
        }
    });
    
    // Add product rows
    let totalTaxableAmount = 0;

    products.forEach((product, index) => {
        if (!product.product) return; // Skip empty products
        
        const row = document.createElement("tr");
        
        const taxableAmount = parseFloat(product.taxable) || 0;
        totalTaxableAmount += taxableAmount;
        
        // Create product description with mini description if it exists
        let productDisplay = `<b>${product.product}</b>`;
        if (product.miniDesc && product.miniDesc.trim() !== '') {
            productDisplay += `<br><span style="font-size: 0.9em; font-style: italic;">${product.miniDesc}</span>`;
        }
        
        row.innerHTML = `
            <td colspan="3" style="border: 0; border-right:2px solid #000">${productDisplay}</td>
            <td colspan="1" style="border: 0; border-right:2px solid #000">${product.hsn}</td>
            <td colspan="1" style="border: 0; border-right:2px solid #000">${product.quantity}</td>
            <td colspan="1" style="border: 0; border-right:2px solid #000">${product.meters}</td>
            <td colspan="1" style="border: 0; border-right:2px solid #000">${product.rate}</td>
            <td colspan="1" style="border: 0; border-right:2px solid #000; width: 70px;">${product.discount}%</td>
            <td colspan="1" style="border: 0; border-right:0px solid #000; width: 120px;">${formatNumber(taxableAmount)}</td>
        `;
        
        productsTable.appendChild(row);
    });
    
    // Add empty rows if needed (to fill space)
    const currentRows = productsTable.querySelectorAll("tr").length - 1; // -1 for header row
    const desiredRows = 10;
    const emptyRowsNeeded = desiredRows - currentRows;
    
    for (let i = 0; i < emptyRowsNeeded; i++) {
        const emptyRow = document.createElement("tr");
        emptyRow.innerHTML = `
            <td colspan="3" style="border: 0; border-right:2px solid #000"></td>
            <td colspan="1" style="border: 0; border-right:2px solid #000"></td>
            <td colspan="1" style="border: 0; border-right:2px solid #000"></td>
            <td colspan="1" style="border: 0; border-right:2px solid #000"></td>
            <td colspan="1" style="border: 0; border-right:2px solid #000"></td>
            <td colspan="1" style="border: 0; border-right:2px solid #000; width: 70px;"></td>
            <td colspan="1" style="border: 0; border-right:0; width: 120px;"></td>
        `;
        productsTable.appendChild(emptyRow);
    }
    
    // Calculate tax values
    const taxType = billData.taxType;
    const taxableAmount = totalTaxableAmount;
    const cgstRate = parseFloat(billData.cgstRate) || 2.5;
    const sgstRate = parseFloat(billData.sgstRate) || 2.5;
    const igstRate = parseFloat(billData.igstRate) || 5.0;

    let cgst = 0, sgst = 0, igst = 0;

    // Apply tax based on selected tax type instead of state comparison
    if (taxType === 'cgst_sgst') {
        cgst = (taxableAmount * cgstRate) / 100;
        sgst = (taxableAmount * sgstRate) / 100;
    } else {
        // igst type
        igst = (taxableAmount * igstRate) / 100;
    }

    // Calculate total amount - REMOVE discount calculation
    const totalAmount = taxableAmount + cgst + sgst + igst;
    const roundedTotal = Math.ceil(totalAmount); // Always round up to the nearest integer
    const roundOffValue = roundedTotal - totalAmount; // Calculate the round-off value

    // Update the table values
    document.getElementById("taxable-amount").textContent = `${formatNumber(taxableAmount)}`;
    document.getElementById("cgst-value").textContent = cgst ? `${formatNumber(cgst)}` : "";
    document.getElementById("sgst-value").textContent = sgst ? `${formatNumber(sgst)}` : "";
    document.getElementById("igst-value").textContent = igst ? `${formatNumber(igst)}` : "";
    document.getElementById("round-off-value").textContent = `${formatNumber(roundOffValue)}`;
    document.getElementById("bill-amount").textContent = `${formatNumber(roundedTotal)}`;
    
    // Remove this line or set to empty
    //document.getElementById("discount-value").textContent = "";  // No discount rate
    
    document.getElementById("amount-in-words").textContent = billData.amountInWords || "";

    // Add event listener for the download button
    document.getElementById('downloadPDF').addEventListener('click', function() {
        // Hide the header for PDF generation
        document.querySelector('.title-bar').style.display = 'none';
        
        // Add a PDF-specific class for styling adjustments
        document.body.classList.add('generating-pdf');
        
        // bill name should be bill_timestamp.pdf
        const timestamp = new Date().toISOString().replace(/[-:.]/g, "_").slice(0, 19);
        const pdfFilename = `Invoice_${timestamp}.pdf`;

        // Configure pdf options for better quality and layout
        const opt = {
            margin: [8, 8, 8, 8], // [top, right, bottom, left] in mm
            filename: pdfFilename,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: { 
                scale: 3, // Higher scale for better quality
                useCORS: true,
                logging: false,
                letterRendering: true,
                dpi: 600, // Higher DPI for better quality
                fontFace: "'Arial', sans-serif",
                backgroundColor: '#FFFFFF'
            },
            jsPDF: { 
                unit: 'mm', 
                format: 'a4', 
                orientation: 'portrait',
                compression: true,
                precision: 16,
                lineHeight: 1.2
            }
        };
        
        // Generate PDF with enhanced settings
        html2pdf().set(opt).from(document.querySelector('.container')).save().then(() => {
            // Restore the header display after PDF generation
            document.querySelector('.title-bar').style.display = 'flex';
            document.body.classList.remove('generating-pdf');
        });
    });
});

// Helper function to format date
function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '/');
}

// Helper function to format numbers with commas
function formatNumber(num) {
    return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Improved print function
function printBill() {
    // Hide the header for PDF generation
    document.querySelector('.title-bar').style.display = 'none';
    
    // Add a PDF-specific class for styling adjustments
    document.body.classList.add('generating-pdf');
    
    // Generate timestamp for unique filename
    const timestamp = new Date().toISOString().replace(/[-:.]/g, "_").slice(0, 19);
    const pdfFilename = `Invoice_${timestamp}.pdf`;

    // Configure pdf options for better quality and layout
    const opt = {
        margin: [8, 8, 8, 8], // [top, right, bottom, left] in mm
        filename: pdfFilename,
        image: { type: 'jpeg', quality: 1.0 },
        html2canvas: { 
            scale: 3, // Higher scale for better quality
            useCORS: true,
            logging: false,
            letterRendering: true,
            dpi: 1200,
            fontFace: "'Arial', sans-serif",
            backgroundColor: '#FFFFFF'
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait',
            compression: true,
            precision: 16,
            lineHeight: 1.2
        }
    };
    
    // Generate PDF and open print dialog
    html2pdf().set(opt).from(document.querySelector('.container')).toPdf().get('pdf').then(function(pdf) {
        // Get PDF as blob
        const blob = pdf.output('blob');
        
        // Create object URL for the blob
        const blobURL = URL.createObjectURL(blob);
        
        // Open PDF in new window
        const printWindow = window.open(blobURL, '_blank');
        
        // When the new window loads, trigger print dialog
        if (printWindow) {
            printWindow.addEventListener('load', function() {
                printWindow.print();
            });
        }
        
        // Restore the UI after a short delay
        setTimeout(() => {
            document.querySelector('.title-bar').style.display = 'flex';
            document.body.classList.remove('generating-pdf');
            // Cleanup blob URL after a delay
            setTimeout(() => URL.revokeObjectURL(blobURL), 5000);
        }, 500);
    });
}

// Function to go back to form
function goBackToForm() {
    window.location.href = 'billform.html';
}

// When creating product rows in the bill:

function populateProductTable(products) {
    const tableBody = document.getElementById('products-table');
    tableBody.innerHTML = '';
    
    products.forEach((product, index) => {
        const row = document.createElement('tr');
        
        // Product Description cell (with mini description)
        const descCell = document.createElement('td');
        descCell.colSpan = 3;
        descCell.style = 'border-right: 2;border-left: 0;';
        
        // Add main product name
        descCell.innerHTML = `<b>${product.product}</b>`;
        
        // Add mini description below main product name if it exists
        if (product.miniDesc && product.miniDesc.trim() !== '') {
            descCell.innerHTML += `<br><span style="font-size: 0.9em; font-style: italic;">${product.miniDesc}</span>`;
        }
        
        row.appendChild(descCell);
        
        // HSN Code cell
        const hsnCell = document.createElement('td');
        hsnCell.style = 'border-right: 2;border-left: 0;';
        hsnCell.textContent = product.hsn;
        row.appendChild(hsnCell);
        
        // Quantity cell
        const qtyCell = document.createElement('td');
        qtyCell.style = 'border-right: 2;border-left: 0;text-align: center;';
        qtyCell.textContent = product.quantity;
        row.appendChild(qtyCell);
        
        // Meters cell
        const metersCell = document.createElement('td');
        metersCell.style = 'border-right: 2;border-left: 0;text-align: center;';
        metersCell.textContent = parseFloat(product.meters).toFixed(2);
        row.appendChild(metersCell);
        
        // Rate cell
        const rateCell = document.createElement('td');
        rateCell.style = 'border-right: 2;border-left: 0;text-align: right;';
        rateCell.textContent = parseFloat(product.rate).toFixed(2);
        row.appendChild(rateCell);
        
        // Discount cell
        const discountCell = document.createElement('td');
        discountCell.style = 'border-right: 2;border-left: 0;text-align: right;';
        discountCell.textContent = product.discount + '%';
        row.appendChild(discountCell);
        
        // Taxable value cell
        const taxableCell = document.createElement('td');
        taxableCell.style = 'border-right: 0;border-left: 0;text-align: right;';
        taxableCell.textContent = '₹ ' + parseFloat(product.taxable).toFixed(2);
        row.appendChild(taxableCell);
        
        tableBody.appendChild(row);
    });
    
    calculateTotals(products);
}