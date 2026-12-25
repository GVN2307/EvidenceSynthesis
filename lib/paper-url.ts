import { extractTextFromPDF } from "@/lib/pdf-utils";

export type PaperUrlSourceType = "arxiv" | "doi" | "pubmed" | "pmc" | "pdf";

export interface ValidatedPaperUrl {
    type: PaperUrlSourceType;
    id: string;
    canonicalUrl: string;
    originalUrl: string;
}

export interface FetchedPaper {
    title: string;
    text: string;
    sourceType: PaperUrlSourceType;
    canonicalUrl: string;
}

const BARE_DOI_RE = /^10\.\d{4,9}\/[^\s]+$/i;
const ARXIV_PATH_RE = /^\/(?:abs|pdf|html)\/([a-z\-]+\/\d{7}|\d{4}\.\d{4,5}(?:v\d+)?)(?:\.pdf)?\/?$/i;
const PUBMED_PATH_RE = /^\/(\d{4,10})\/?$/;
const PMC_PATH_RE = /^\/articles\/(PMC\d{4,10})\/?$/i;

/**
 * Strictly validates that an input string points to a recognized research paper
 * source (arXiv, DOI, PubMed, PMC) or a direct HTTPS PDF URL.
 */
export function validateResearchPaperUrl(input: string): ValidatedPaperUrl {
    const trimmed = input.trim();
    if (!trimmed) {
        throw new Error("Please paste a research paper URL or DOI.");
    }

    // Support bare DOI like "10.1038/s41586-024-07487-w"
    if (BARE_DOI_RE.test(trimmed)) {
        const doi = trimmed.replace(/[.,;)]+$/, "");
        return {
            type: "doi",
            id: doi,
            canonicalUrl: `https://doi.org/${doi}`,
            originalUrl: trimmed,
        };
    }

    let parsed: URL;
    try {
        parsed = new URL(trimmed);
    } catch {
        throw new Error("Invalid URL format. Paste an HTTPS link to arXiv, DOI, PubMed, PMC, or a direct .pdf file.");
    }

    if (parsed.protocol !== "https:") {
        throw new Error("Only secure HTTPS links to research papers are accepted.");
    }

    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;

    // 1. arXiv (abs / pdf / html)
    if (host === "arxiv.org" || host === "www.arxiv.org" || host === "export.arxiv.org") {
        const match = pathname.match(ARXIV_PATH_RE);
        if (match) {
            const arxivId = match[1];
            return {
                type: "arxiv",
                id: arxivId,
                canonicalUrl: `https://arxiv.org/abs/${arxivId}`,
                originalUrl: trimmed,
            };
        }
        throw new Error("Invalid arXiv paper link. Use an /abs/, /pdf/, or /html/ paper URL.");
    }

    // 2. DOI links
    if (host === "doi.org" || host === "dx.doi.org") {
        const doi = decodeURIComponent(pathname.replace(/^\/+/, "")).replace(/[.,;)]+$/, "");
        if (BARE_DOI_RE.test(doi)) {
            return {
                type: "doi",
                id: doi,
                canonicalUrl: `https://doi.org/${doi}`,
                originalUrl: trimmed,
            };
        }
        throw new Error("Invalid DOI link. Expected format: https://doi.org/10.xxxx/...");
    }

    // 3. PubMed
    if (host === "pubmed.ncbi.nlm.nih.gov") {
        const match = pathname.match(PUBMED_PATH_RE);
        if (match) {
            const pmid = match[1];
            return {
                type: "pubmed",
                id: pmid,
                canonicalUrl: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
                originalUrl: trimmed,
            };
        }
        throw new Error("Invalid PubMed article link. Expected format: https://pubmed.ncbi.nlm.nih.gov/<PMID>/");
    }

    // 4. PubMed Central (PMC)
    if (host === "pmc.ncbi.nlm.nih.gov") {
        const match = pathname.match(PMC_PATH_RE);
        if (match) {
            const pmcId = match[1].toUpperCase();
            return {
                type: "pmc",
                id: pmcId,
                canonicalUrl: `https://pmc.ncbi.nlm.nih.gov/articles/${pmcId}/`,
                originalUrl: trimmed,
            };
        }
        throw new Error("Invalid PMC article link. Expected format: https://pmc.ncbi.nlm.nih.gov/articles/PMC<ID>/");
    }

    // 5. Direct HTTPS PDF link
    if (pathname.toLowerCase().endsWith(".pdf")) {
        return {
            type: "pdf",
            id: pathname.split("/").pop() || "paper.pdf",
            canonicalUrl: parsed.toString(),
            originalUrl: trimmed,
        };
    }

    throw new Error(
        "Unsupported link. Only research paper URLs (arXiv, DOI, PubMed, PMC) or direct HTTPS .pdf links are accepted."
    );
}

function decodeXmlEntities(text: string): string {
    return text
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/\s+/g, " ")
        .trim();
}

export function parseArxivAtomXml(xml: string): { title: string; summary: string; authors: string[]; published: string } {
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/i);
    if (!entryMatch) {
        throw new Error("No paper entry found for that arXiv ID.");
    }
    const entry = entryMatch[1];
    const titleMatch = entry.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const summaryMatch = entry.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);
    const publishedMatch = entry.match(/<published[^>]*>([\s\S]*?)<\/published>/i);
    const authorMatches = Array.from(entry.matchAll(/<author>\s*<name[^>]*>([\s\S]*?)<\/name>/gi));

    const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : "";
    const summary = summaryMatch ? decodeXmlEntities(summaryMatch[1]) : "";
    const published = publishedMatch ? decodeXmlEntities(publishedMatch[1]).slice(0, 10) : "";
    const authors = authorMatches.map((m) => decodeXmlEntities(m[1])).filter(Boolean);

    if (!title || !summary) {
        throw new Error("arXiv returned incomplete metadata for this paper.");
    }

    return { title, summary, authors, published };
}

export function reconstructOpenAlexAbstract(invertedIndex?: Record<string, number[]> | null): string {
    if (!invertedIndex) return "";
    const words: string[] = [];
    for (const [word, positions] of Object.entries(invertedIndex)) {
        for (const pos of positions) {
            words[pos] = word;
        }
    }
    return words.filter(Boolean).join(" ").trim();
}

export function parsePubMedXml(xml: string): { title: string; abstract: string; authors: string[]; year: string } {
    const titleMatch = xml.match(/<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/i);
    const abstractMatches = Array.from(xml.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/gi));
    const yearMatch = xml.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/i);
    const authorMatches = Array.from(
        xml.matchAll(/<Author[^>]*>[\s\S]*?<LastName>([\s\S]*?)<\/LastName>[\s\S]*?<ForeName>([\s\S]*?)<\/ForeName>/gi)
    );

    const title = titleMatch ? decodeXmlEntities(titleMatch[1].replace(/<[^>]+>/g, "")) : "";
    const abstract = abstractMatches
        .map((m) => decodeXmlEntities(m[1].replace(/<[^>]+>/g, "")))
        .filter(Boolean)
        .join(" ");
    const authors = authorMatches.map((m) => `${decodeXmlEntities(m[2])} ${decodeXmlEntities(m[1])}`.trim());
    const year = yearMatch ? yearMatch[1] : "";

    if (!title || !abstract) {
        throw new Error("PubMed returned incomplete article text (missing title or abstract).");
    }

    return { title, abstract, authors, year };
}

/**
 * Fetches paper title and text directly from a validated research paper link
 * or direct PDF URL without leaving the browser.
 */
export async function fetchPaperFromUrl(rawUrl: string): Promise<FetchedPaper> {
    const validated = validateResearchPaperUrl(rawUrl);

    try {
        if (validated.type === "arxiv") {
            const apiUrl = `https://export.arxiv.org/api/query?id_list=${encodeURIComponent(validated.id)}`;
            const res = await fetch(apiUrl);
            if (!res.ok) {
                throw new Error(`arXiv API returned HTTP ${res.status}.`);
            }
            const xml = await res.text();
            const meta = parseArxivAtomXml(xml);
            const header = [
                `Title: ${meta.title}`,
                meta.authors.length ? `Authors: ${meta.authors.join(", ")}` : "",
                meta.published ? `Published: ${meta.published}` : "",
                `Source: ${validated.canonicalUrl}`,
            ]
                .filter(Boolean)
                .join("\n");

            return {
                title: meta.title,
                text: `${header}\n\nAbstract:\n${meta.summary}`,
                sourceType: "arxiv",
                canonicalUrl: validated.canonicalUrl,
            };
        }

        if (validated.type === "doi") {
            const apiUrl = `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(validated.id)}`;
            const res = await fetch(apiUrl);
            if (!res.ok) {
                throw new Error(`OpenAlex DOI lookup returned HTTP ${res.status}.`);
            }
            const data = (await res.json()) as {
                title?: string;
                publication_year?: number;
                authorships?: Array<{ author?: { display_name?: string } }>;
                abstract_inverted_index?: Record<string, number[]> | null;
            };
            const title = (data.title || "").trim();
            const abstract = reconstructOpenAlexAbstract(data.abstract_inverted_index);
            const authors = (data.authorships || [])
                .map((a) => a.author?.display_name || "")
                .filter(Boolean);

            if (!title) {
                throw new Error("Could not find metadata for that DOI.");
            }
            if (!abstract) {
                throw new Error(
                    "Found the paper metadata for this DOI, but no open abstract is indexed. Please paste the abstract or upload the PDF."
                );
            }

            const header = [
                `Title: ${title}`,
                authors.length ? `Authors: ${authors.join(", ")}` : "",
                data.publication_year ? `Year: ${data.publication_year}` : "",
                `Source: ${validated.canonicalUrl}`,
            ]
                .filter(Boolean)
                .join("\n");

            return {
                title,
                text: `${header}\n\nAbstract:\n${abstract}`,
                sourceType: "doi",
                canonicalUrl: validated.canonicalUrl,
            };
        }

        if (validated.type === "pubmed" || validated.type === "pmc") {
            const db = validated.type === "pubmed" ? "pubmed" : "pmc";
            const idParam = validated.type === "pubmed" ? validated.id : validated.id.replace(/^PMC/i, "");
            const apiUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=${db}&id=${encodeURIComponent(
                idParam
            )}&retmode=xml`;
            const res = await fetch(apiUrl);
            if (!res.ok) {
                throw new Error(`NCBI E-utilities returned HTTP ${res.status}.`);
            }
            const xml = await res.text();
            const meta = parsePubMedXml(xml);
            const header = [
                `Title: ${meta.title}`,
                meta.authors.length ? `Authors: ${meta.authors.join(", ")}` : "",
                meta.year ? `Year: ${meta.year}` : "",
                `Source: ${validated.canonicalUrl}`,
            ]
                .filter(Boolean)
                .join("\n");

            return {
                title: meta.title,
                text: `${header}\n\nAbstract:\n${meta.abstract}`,
                sourceType: validated.type,
                canonicalUrl: validated.canonicalUrl,
            };
        }

        // Direct HTTPS .pdf URL
        const res = await fetch(validated.canonicalUrl);
        if (!res.ok) {
            throw new Error(`Failed to download PDF (HTTP ${res.status}).`);
        }
        const contentType = res.headers.get("content-type") || "";
        if (contentType && !contentType.includes("pdf") && !contentType.includes("octet-stream")) {
            throw new Error("The URL did not return a PDF document.");
        }
        const buffer = await res.arrayBuffer();
        const fileName = validated.id.toLowerCase().endsWith(".pdf") ? validated.id : `${validated.id}.pdf`;
        const file = new File([buffer], fileName, { type: "application/pdf" });
        const extractedText = await extractTextFromPDF(file);

        if (extractedText.trim().length < 50) {
            throw new Error("The fetched PDF contained insufficient extractable text.");
        }

        return {
            title: fileName.replace(/\.pdf$/i, ""),
            text: extractedText,
            sourceType: "pdf",
            canonicalUrl: validated.canonicalUrl,
        };
    } catch (err) {
        if (err instanceof TypeError) {
            throw new Error(
                "Could not fetch directly from browser (blocked by CORS or network). Download the PDF and upload it directly, or paste the abstract."
            );
        }
        throw err;
    }
}
