# EvidenceSynthesis 🔬

An AI-Powered literature review and evidence synthesis platform designed to bridge the gap between raw data extraction and meaningful cross-document analysis. The application runs **100% client-side** in the browser, offering infinite scalability and zero hosting cost.

---

## 🚀 Key Features

*   **Hybrid LLM Engine Selection**:
    *   **Local Browser Engine (WebGPU via WebLLM)**: Run open-source models (such as `Llama-3.2-1B-Instruct`) **entirely inside your browser** utilizing your local GPU. 100% free, unlimited, and fully private (no data leaves your machine).
    *   **Cloud Engine (Gemini API)**: Connect to Google's `gemini-1.5-flash` model using your personal free API Key from Google AI Studio.
*   **Dynamic Metadata & Claim Extraction**: The selected LLM dynamically parses research papers to extract authors, year, study type, sample sizes, and detailed findings, feeding them directly into interactive dashboard metrics.
*   **Agreement Map**: An interactive network graph (built with React Flow) visualizing how papers concur or contradict on core metrics.
*   **"What-If" Sensitivity Analysis**: Toggle individual papers off to dynamically recalculate the global consensus, update evidence quality charts, and see how overall confidence shifts in real-time.
*   **Interactive Onboarding Tour**: A guided onboarding walkthrough explaining graph views and sensitivity parameters for new users.

---

## 🏗️ Architecture

```mermaid
graph TD
    User((User)) -->|Upload PDFs / Paste Text| App[Next.js Frontend]
    App -->|Extract PDF Text| PDFParser[pdfjs-dist / Client-side]
    App -->|Dynamic Selection| Router{LLM Router}
    Router -->|1. WebGPU / WebLLM| LocalLLM[Llama 3.2 1B / Browser GPU]
    Router -->|2. Gemini API| Gemini[Gemini 1.5 Flash / Cloud]
    LocalLLM -->|JSON Synthesis| Store[Zustand Demo Store]
    Gemini -->|JSON Synthesis| Store
    Store -->|Real-time| Dashboard[Interactive Dashboard]
    Dashboard -->|React Flow| Graph[Agreement Map]
    Dashboard -->|Recharts| Quality[Evidence Quality Charts]
```

---

## 🛠️ Getting Started

### 1. Installation
Clone the repository and install the dependencies:
```bash
git clone https://github.com/GVN2307/EvidenceSynthesis.git
cd EvidenceSynthesis
npm install
```

### 2. Configure Environment Variables (Optional)
To use the Gemini Cloud Engine, create a `.env.local` file in the root directory:
```bash
NEXT_PUBLIC_GEMINI_API_KEY=your_free_google_ai_studio_api_key
```
*(If no environment variable is provided, users can still input their API Key directly in the UI, or use the 100% free local WebGPU engine).*

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔬 Tech Stack
*   **Framework**: Next.js 14 (App Router, Static Export)
*   **Local AI**: `@mlc-ai/web-llm` (WebGPU Llama 3.2 execution)
*   **Cloud AI**: `@google/generative-ai` (Gemini 1.5 Flash)
*   **State Management**: Zustand
*   **Visualizations**: React Flow (Network Graph), Recharts (Bar/Radar Charts)
*   **Styling**: Tailwind CSS + Framer Motion (Micro-animations)

