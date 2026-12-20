# Draft Editorial FAQs — Multimodal AI Collections (Phase 2.3)

**Status:** Draft for owner review (not published verbatim until approved).
These FAQs expand on the concise, data-backed FAQ stubs shipped in `src/lib/seo/collections.ts` for the three new dedicated collections split out from `free-llm-apis`.

## 1. Free Image & Video Generation APIs (`/collections/free-image-generation-apis`)
- **Q:** What is the difference between hosted free image APIs and open-weight models like FLUX or SDXL?
  - **A (draft):** Hosted APIs give you an HTTPS endpoint with a provider-enforced free quota (often daily credits or rate-limited requests). Open-weight models can be run locally on your own GPU or through free inference hosts. Check each listing's official link for exact quota units and license terms before using outputs in production.
- **Q:** Do free image generators restrict commercial use?
  - **A (draft):** Commercial rights depend on both the model license (for example, Apache-2.0 vs non-commercial research weights) and the hosting provider's terms of service. Always confirm both linked official sources; FreeStack marks `commercial_use` as `unknown` unless stated explicitly.

## 2. Free Audio, Speech, TTS & Music APIs (`/collections/free-audio-speech-apis`)
- **Q:** How are free audio quotas typically measured?
  - **A (draft):** Speech-to-text (ASR) models are usually capped by audio minutes or seconds per hour/day, while text-to-speech (TTS) and voice cloning tools cap characters or generations per month. Music generation endpoints often use per-track daily credits.
- **Q:** Are all audio APIs free of phone verification or KYC?
  - **A (draft):** Not necessarily. Unless a provider's official documentation explicitly states that phone verification, ID/KYC, and waitlists are not required, FreeStack displays those fields as `unknown` rather than assuming zero friction.

## 3. Free Embedding & Reranker APIs (`/collections/free-embedding-apis`)
- **Q:** When should I add a reranker on top of an embedding model?
  - **A (draft):** Embeddings work well for fast initial vector recall across large document sets. Adding a reranker over the top 20–50 candidates typically improves RAG precision without indexing the corpus again.
- **Q:** Can I mix embeddings from one provider with chat completions from another?
  - **A (draft):** Yes. Use one consistent embedding model to index and query your vector database (mixing embedding spaces breaks cosine similarity), and pass the retrieved text chunks to any free chat model from `/collections/free-llm-apis`.
