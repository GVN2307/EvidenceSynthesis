const fs = require('fs');
const path = require('path');
const { createWorker } = require('tesseract.js');
// canvas is required for Tesseract.js in Node.js environment
const { createCanvas, loadImage } = require('canvas');

// Test files found in root
const testFiles = [
    'scripts/test.pdf',
    'IJRTI2304061.pdf',
    '2024-wttc-introduction-to-ai.pdf'
];

async function extractText(filePath) {
    // Dynamic import for ESM-only package
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');

    const absolutePath = path.resolve(__dirname, '..', filePath);

    if (!fs.existsSync(absolutePath)) {
        console.log(`[SKIP] File not found: ${filePath}`);
        return null;
    }

    console.log(`[TEST] Extracting: ${filePath}`);
    const data = new Uint8Array(fs.readFileSync(absolutePath));

    let tesseractWorker = null;

    try {
        const pdf = await pdfjs.getDocument(data).promise;
        const numPages = pdf.numPages;
        let fullText = "";

        for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            let pageText = content.items.map((item) => {
                if ("str" in item) return item.str;
                return "";
            }).join(" ");

            // Check for scanned page
            if (pageText.trim().length < 50) {
                console.log(`   Page ${i}/${numPages}: Detecting image... Attempting OCR.`);

                if (!tesseractWorker) {
                    tesseractWorker = await createWorker('eng');
                }

                // Node.js canvas setup
                const viewport = page.getViewport({ scale: 2.0 });
                const canvas = createCanvas(viewport.width, viewport.height);
                const context = canvas.getContext('2d');

                // Render to canvas
                const renderContext = {
                    canvasContext: context,
                    viewport: viewport,
                    canvasFactory: {
                        create: (width, height) => {
                            const canvas = createCanvas(width, height);
                            const context = canvas.getContext('2d');
                            return { canvas, context };
                        },
                        reset: (canvasAndContext, width, height) => {
                            canvasAndContext.canvas.width = width;
                            canvasAndContext.canvas.height = height;
                        },
                        destroy: (canvasAndContext) => {
                            canvasAndContext.canvas = null;
                            canvasAndContext.context = null;
                        }
                    }
                };

                await page.render(renderContext).promise;

                // OCR
                const { data: { text } } = await tesseractWorker.recognize(canvas);
                pageText = text;
                console.log(`   -> OCR Result: ${pageText.length} chars`);
            }

            fullText += pageText + "\n";
        }

        console.log(`[SUCCESS] Extracted ${fullText.length} characters from ${numPages} pages.`);

        if (tesseractWorker) {
            await tesseractWorker.terminate();
        }

        return { success: true, length: fullText.length, pages: numPages };

    } catch (error) {
        console.error(`[FAIL] Error extracting ${filePath}:`, error.message);
        if (tesseractWorker) {
            await tesseractWorker.terminate();
        }
        return { success: false, error: error.message };
    }
}

async function runTests() {
    let successCount = 0;
    let total = 0;

    for (const file of testFiles) {
        // Skip files that already worked to save time, focus on the problem file
        if (!file.includes('IJRTI')) continue;

        const result = await extractText(file);
        if (result) {
            total++;
            if (result.success && result.length > 100) successCount++;
        }
    }

    console.log(`\n--- SUMMARY ---`);
    console.log(`OCR Verification: ${successCount}/${total}`);
}

runTests();
