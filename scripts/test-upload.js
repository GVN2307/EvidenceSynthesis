const fs = require('fs');
const path = require('path');

async function testUpload() {
    // 1. Create a dummy PDF file content if it doesn't exist
    const pdfPath = path.join(__dirname, 'test.pdf');
    if (!fs.existsSync(pdfPath)) {
        // Minimal valid PDF header
        fs.writeFileSync(pdfPath, '%PDF-1.4\n%\n1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n3 0 obj\n<</Type/Page/MediaBox[0 0 595 842]>>\nendobj\ntrailer\n<</Size 4/Root 1 0 R>>\n%%EOF');
        console.log('Created dummy PDF at', pdfPath);
    }

    const formData = new FormData();
    const fileBuffer = fs.readFileSync(pdfPath);
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    formData.append('file', blob, 'test.pdf');

    try {
        console.log('Sending request to http://localhost:3000/api/analyze-pdf...');
        const response = await fetch('http://localhost:3000/api/analyze-pdf', {
            method: 'POST',
            body: formData
        });

        const text = await response.text();
        console.log('Response Status:', response.status);
        console.log('Response Body:', text);

        if (!response.ok) {
            console.error('FAILED: API returned error');
        } else {
            console.log('SUCCESS: API processed PDF');
        }
    } catch (error) {
        console.error('NETWORK ERROR:', error);
    }
}

testUpload();
