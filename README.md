# Omar Gharib · Portfolio

My personal portfolio website, with **Ask Omar**: an AI assistant that answers recruiters' questions about my skills, projects, and experience in **English or Arabic**, using retrieval-augmented generation (RAG) over my own knowledge base.

**Live site:** https://omar-portfolio-silk.vercel.app

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, and Framer Motion. Hosted on Vercel.

## Ask Omar: how the RAG assistant works

```
Visitor question (EN or AR)
        │
        ▼
 /api/chat  ──►  Gemini decides to call  search_portfolio("English keywords")
        │                                   │
        │                                   ▼
        │                     BM25 search over ~60 knowledge chunks
        │                     (site data + knowledge base + FAQ)
        │                                   │
        ◄───────────── top passages returned as the tool result
        │
        ▼
 Gemini answers only from those passages, in the visitor's language
        │
        ▼
 Answer streams to the chat widget, with the sources it used
```

- **Agentic retrieval.** Instead of always stuffing the whole CV into the prompt, the model calls a `search_portfolio` tool and can search again with different words if the first results miss. Search queries are always written in English, so Arabic questions retrieve English passages correctly.
- **BM25 search, no vector database.** The knowledge base is small, so a hand-written BM25 index (`src/lib/rag/knowledge.ts`) is fast, free, and easy to inspect. It is built once per server instance.
- **One source of truth.** Chunks are generated from `src/data/site.ts` (what the website shows), `src/data/knowledge.ts` (long-form knowledge base, split into one chunk per section and one per FAQ entry), and `src/data/bot-knowledge.ts` (extra facts). Updating the site updates the assistant.
- **Grounded answers.** The system prompt forbids inventing facts and the model only sees retrieved passages. Each answer lists its sources.
- **Streaming.** The route streams Gemini's SSE output to the browser as newline-delimited JSON, so answers appear as they are written.
- **Bilingual UI.** The widget switches to Arabic (right-to-left) automatically for Arabic questions or Arabic browsers, with a manual toggle.
- **Cost and abuse protection.** Per-visitor limits (6 per minute, 30 per day), a global daily cap, a same-origin check, and input length limits. Limits use Upstash Redis when configured, otherwise in-memory.

| File | Role |
| --- | --- |
| `src/app/api/chat/route.ts` | Chat endpoint: tool-calling loop with Gemini, streaming |
| `src/lib/rag/knowledge.ts` | Builds the chunks and the BM25 search |
| `src/lib/rate-limit.ts` | Rate limits and daily cap |
| `src/components/ChatWidget.tsx` | Chat UI (streaming, Arabic/RTL, sources) |
| `src/data/knowledge.ts`, `src/data/bot-knowledge.ts` | What the assistant knows |

## Run locally

```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000. The site works without a key; only the assistant needs one.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes, for the assistant | Google AI Studio API key |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite` |
| `CHAT_DAILY_CAP` | No | Max questions per day for all visitors (default 300) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | No | Shared rate limits across serverless instances |

Keys live in `.env.local` locally and in Vercel's project settings in production. They are never committed.

## Editing content

- Website content (projects, skills, experience, links): `src/data/site.ts`
- What the assistant knows: `src/data/knowledge.ts` and `src/data/bot-knowledge.ts`. Everything in these files can be repeated to any visitor, so keep private details out.

## Contact

- LinkedIn: https://www.linkedin.com/in/omar-gharib-348933367
- GitHub: https://github.com/GharibCodeNinja
