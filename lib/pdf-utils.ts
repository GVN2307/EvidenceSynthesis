interface TesseractWorker {
    recognize: (image: HTMLCanvasElement) => Promise<{ data: { text: string } }>;
    terminate: () => Promise<void>;
}

// function to extract text
export async function extractTextFromPDF(file: File, onProgress?: (progress: number) => void): Promise<string> {
    // Dynamic imports
    const pdfjs = await import("pdfjs-dist");
    const { createWorker } = await import("tesseract.js");

    // Set worker to local file in public folder (respects GitHub Pages basePath)
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
        pdfjs.GlobalWorkerOptions.workerSrc = `${basePath}/pdf.worker.mjs`;
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const numPages = pdf.numPages;
    let fullText = "";

    // Create Tesseract worker only if needed (lazy load)
    let tesseractWorker: TesseractWorker | null = null;

    for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageTextItems = content.items as Array<{ str?: string }>;
        let pageText = pageTextItems.map((item) => {
            if (item && typeof item === "object" && "str" in item) {
                return item.str || "";
            }
            return "";
        }).join(" ");

        // Check for scanned page (low text content)
        // Threshold: < 50 chars usually means it's an image or empty
        if (pageText.trim().length < 50) {
            console.log(`Page ${i} seems to be an image. Attempting OCR...`);

            // Initialize worker if not already done
            if (!tesseractWorker) {
                const worker = await createWorker("eng");
                tesseractWorker = worker as unknown as TesseractWorker;
            }

            // Render page to canvas
            const viewport = page.getViewport({ scale: 2.0 }); // Scale up for better OCR
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (context) {
                const renderContext = {
                    canvasContext: context,
                    viewport: viewport,
                };
                // @ts-expect-error - Render parameters vary across pdfjs exports
                await page.render(renderContext).promise;
                const { data: { text } } = await tesseractWorker.recognize(canvas);
                pageText = text;
            }
        }

        fullText += pageText + "\n";

        if (onProgress) {
            onProgress(Math.round((i / numPages) * 100));
        }
    }

    if (tesseractWorker) {
        await tesseractWorker.terminate();
    }

    // Return full text without arbitrary limits
    return fullText;
}

export function extractMetadata(file: File): { title: string; authors: string[]; year: number | null } {
    // Real metadata extraction from PDF info is complex on client, 
    // we'll use filename as fallback and basic info if available.
    return {
        title: file.name.replace(".pdf", ""),
        authors: ["Unknown"], // Will be refined by Gemini during analysis if needed
        year: new Date().getFullYear(),
    };
}
