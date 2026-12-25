import { describe, it, expect } from "vitest";
import {
    validateResearchPaperUrl,
    parseArxivAtomXml,
    reconstructOpenAlexAbstract,
    parsePubMedXml,
} from "@/lib/paper-url";

describe("validateResearchPaperUrl", () => {
    it("accepts arXiv abs, pdf, and html URLs", () => {
        expect(validateResearchPaperUrl("https://arxiv.org/abs/2401.12345")).toMatchObject({
            type: "arxiv",
            id: "2401.12345",
            canonicalUrl: "https://arxiv.org/abs/2401.12345",
        });
        expect(validateResearchPaperUrl("https://arxiv.org/pdf/2401.12345v2.pdf")).toMatchObject({
            type: "arxiv",
            id: "2401.12345v2",
            canonicalUrl: "https://arxiv.org/abs/2401.12345v2",
        });
        expect(validateResearchPaperUrl("https://arxiv.org/html/2401.12345v1")).toMatchObject({
            type: "arxiv",
            id: "2401.12345v1",
        });
    });

    it("accepts DOI URLs and bare DOIs", () => {
        expect(validateResearchPaperUrl("https://doi.org/10.1038/s41586-024-07487-w")).toMatchObject({
            type: "doi",
            id: "10.1038/s41586-024-07487-w",
        });
        expect(validateResearchPaperUrl("10.1038/s41586-024-07487-w")).toMatchObject({
            type: "doi",
            canonicalUrl: "https://doi.org/10.1038/s41586-024-07487-w",
        });
    });

    it("accepts PubMed and PMC article URLs", () => {
        expect(validateResearchPaperUrl("https://pubmed.ncbi.nlm.nih.gov/38291123/")).toMatchObject({
            type: "pubmed",
            id: "38291123",
        });
        expect(validateResearchPaperUrl("https://pmc.ncbi.nlm.nih.gov/articles/PMC10987654/")).toMatchObject({
            type: "pmc",
            id: "PMC10987654",
        });
    });

    it("accepts direct HTTPS .pdf links", () => {
        expect(validateResearchPaperUrl("https://example.edu/papers/study-2026.pdf")).toMatchObject({
            type: "pdf",
            id: "study-2026.pdf",
        });
    });

    it("rejects non-research domains, insecure HTTP, javascript URIs, and empty strings", () => {
        expect(() => validateResearchPaperUrl("")).toThrow();
        expect(() => validateResearchPaperUrl("https://youtube.com/watch?v=abc")).toThrow(/Unsupported link/);
        expect(() => validateResearchPaperUrl("https://medium.com/some-blog-post")).toThrow(/Unsupported link/);
        expect(() => validateResearchPaperUrl("http://arxiv.org/abs/2401.12345")).toThrow(/HTTPS/);
        expect(() => validateResearchPaperUrl("javascript:alert(1)")).toThrow(/HTTPS/);
        expect(() => validateResearchPaperUrl("not a url at all")).toThrow(/Invalid URL/);
    });
});

describe("parseArxivAtomXml", () => {
    it("extracts title, authors, published date, and summary", () => {
        const xml = `
        <feed>
            <entry>
                <title>Test &amp; Synthesis Paper</title>
                <summary>We evaluate evidence synthesis across multiple RCTs.</summary>
                <published>2026-12-01T12:00:00Z</published>
                <author><name>Ada Lovelace</name></author>
                <author><name>Alan Turing</name></author>
            </entry>
        </feed>`;
        const meta = parseArxivAtomXml(xml);
        expect(meta.title).toBe("Test & Synthesis Paper");
        expect(meta.authors).toEqual(["Ada Lovelace", "Alan Turing"]);
        expect(meta.published).toBe("2026-12-01");
        expect(meta.summary).toContain("evidence synthesis");
    });

    it("throws when entry tag is missing", () => {
        expect(() => parseArxivAtomXml("<feed></feed>")).toThrow(/No paper entry/);
    });
});

describe("reconstructOpenAlexAbstract", () => {
    it("rebuilds abstract text in correct word order", () => {
        const idx = { Caffeine: [0], improves: [1], acute: [2], memory: [3] };
        expect(reconstructOpenAlexAbstract(idx)).toBe("Caffeine improves acute memory");
        expect(reconstructOpenAlexAbstract(null)).toBe("");
    });
});

describe("parsePubMedXml", () => {
    it("extracts title, authors, year, and abstract text", () => {
        const xml = `
        <PubmedArticle>
            <ArticleTitle>Acute Effects of Caffeine</ArticleTitle>
            <Abstract>
                <AbstractText>Background text.</AbstractText>
                <AbstractText>Results showed improvement.</AbstractText>
            </Abstract>
            <PubDate><Year>2025</Year></PubDate>
            <Author><LastName>Borota</LastName><ForeName>Daniel</ForeName></Author>
        </PubmedArticle>`;
        const meta = parsePubMedXml(xml);
        expect(meta.title).toBe("Acute Effects of Caffeine");
        expect(meta.year).toBe("2025");
        expect(meta.authors).toEqual(["Daniel Borota"]);
        expect(meta.abstract).toBe("Background text. Results showed improvement.");
    });
});
