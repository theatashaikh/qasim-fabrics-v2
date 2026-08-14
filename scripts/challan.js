// Function to download the page as a PDF with selectable text
document.getElementById('downloadPDF').addEventListener('click', function () {
    // Hide the navigation bar temporarily for PDF generation
    const titleBar = document.querySelector('.title-bar');
    titleBar.style.display = 'none';
    
    // Get today's date for filename
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10);
    const timeStr = today.toTimeString().slice(0, 8).replace(/:/g, '-');
    const challanNo = document.getElementById('challanNo').textContent;
    const filename = `Challan_${challanNo}_${dateStr}_${timeStr}.pdf`;
    
    // HTML to PDF configuration - optimized for text selection
    const opt = {
        margin: [10, 0, 0, 0],
        filename: filename,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { 
            scale: 3,
            useCORS: true,
            letterRendering: true
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait',
            compress: false
        },
        // This forces the use of text rendering where possible
        fontFaces: [
            {family: 'sans-serif', style: 'normal'}
        ]
    };
    
    // Generate PDF with better text handling
    html2pdf()
        .from(document.body)
        .set(opt)
        .toPdf()
        .get('pdf')
        .then(function(pdf) {
            // Add metadata to the PDF
            pdf.setProperties({
                title: `Challan ${challanNo}`,
                subject: 'Delivery Challan',
                creator: 'Challan App'
            });
            return pdf;
        })
        .save()
        .then(() => {
            // Restore the navigation bar after PDF is generated
            titleBar.style.display = 'flex';
        });
});

// Function to format date to DD/MM/YYYY
function formatDateToDDMMYYYY(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

// Add this helper function if not already present
function formatNumber(num) {
    if (num === undefined || num === null || isNaN(num)) return '0.00';
    // Return a non-breaking space for zero values to maintain cell height
    if (parseFloat(num) === 0) return '\u00A0'; // Unicode for non-breaking space
    // Always display with 2 decimal places
    return parseFloat(num).toFixed(2);
}

// Retrieve the data from localStorage
const challanData = JSON.parse(localStorage.getItem('challanData'));

// Populate the challan template
if (challanData) {
    // Populate buyer information
    document.getElementById('buyerName').textContent = challanData.buyerName;
    document.getElementById('challanNo').textContent = challanData.challanNo;

    // Display challanDate in DD/MM/YYYY format
    document.getElementById('challanDate').textContent = challanData.challanDate;

    document.getElementById('foldSize').textContent = challanData.foldSize;
    document.getElementById('buyerGST').textContent = challanData.buyerGST;
    document.getElementById('quality').textContent = challanData.quality;
    document.getElementById('pcs').textContent = challanData.pcs;
    document.getElementById('meters').textContent = challanData.meters;

    // Populate Meters Sheet
    const metersTableBody = document.getElementById('metersTableBody');
    const metersSheet = challanData.metersSheet || [];
    const totalRows = 12;
    const totalColumns = 5;

    // Clear the existing table rows
    metersTableBody.innerHTML = '';

    // Initialize column totals
    const columnTotals = Array(totalColumns).fill(0);

    // Generate rows for the Meters Sheet
    for (let i = 0; i < totalRows; i++) {
        const row = document.createElement('tr');

        for (let j = 0; j < totalColumns; j++) {
            const cell = document.createElement('td');
            cell.colSpan = 2;
            const value = metersSheet[i]?.[j] || 0; // Use form data if available, otherwise 0
            cell.textContent = formatNumber(value);
            row.appendChild(cell);

            // Add to column totals
            columnTotals[j] += value;
        }

        metersTableBody.appendChild(row);
    }

    // Add a final row for column totals
    const totalsRow = document.createElement('tr');
    columnTotals.forEach(total => {
        const cell = document.createElement('th');
        cell.colSpan = 2;
        cell.textContent = formatNumber(total);
        totalsRow.appendChild(cell);
    });
    metersTableBody.appendChild(totalsRow);

    // Populate delivery partner and address
    document.getElementById('deliveryPartner').textContent = challanData.deliveryPartner;
    document.getElementById('deliveryAddress').textContent = challanData.deliveryAddress;

    // Display receiptDate in DD/MM/YYYY format
    document.getElementById('receiptDate').textContent = challanData.receiptDate;

    // Populate receiver's signature
    document.getElementById('receiverSign').textContent = challanData.receiverSign;
}

    // Function to print the bill
    function printBill() {
            window.print();
    }