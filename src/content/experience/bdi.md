---
role: AI & Automation Intern
place: Bank Danamon Indonesia
years: "2026"
scene: monas
order: 1
---

I did this internship for four months, May to September 2026, in Jakarta on the bank's AI and automation team. My job was building AI pilots and automations in a regulated environment where requirements are rarely clear.

## What I did

- **Credit analysis pilot.** I was the sole backend developer on a pilot that helps credit teams analyze credit documents. I built it in TypeScript, Node.js and Express, covering document processing with OCR, structured LLM prompts routed to different models, JSON outputs, Excel import and export, REST APIs, authentication and job logging. It was built to plug into an existing internal platform. This is where I learned the most about how embeddings and vector databases work, how Qdrant works, and how a RAG system connects to it.
- **Working with the business.** I met business users every week to demo progress and clarify requirements. The most important part was helping say what was feasible and what was not.
- **Improving an internal chatbot.** I investigated why an internal RAG chatbot struggled to find documents in its knowledge base. I traced the issues through retrieval and the vector database, tuned prompts, and documented my recommendations.
- **Frontier model proof of concept.** I built a proof of concept connecting a cloud AI platform to an on-premise knowledge base through a REST API, to test whether stronger models could work with internal data.
- **News summarization automation.** I built an automation with Power Automate and Copilot Studio that summarizes news relevant to the bank's business clients. It started as a pilot, and a business team now uses it every day.
- **AI safety research.** I researched ways to keep personal data out of LLM prompts, including PII detection and masking. I also tested a safety classifier against prompt-injection attempts.
- **Evaluating AI tools.** I helped evaluate enterprise AI assistants for leadership. I built a scoring rubric and looked at governance and data protection frameworks such as the NIST AI RMF.

## What I learned

- **How RAG actually works.** I learned how it goes from embeddings to a vector database, and how it retrieves information to answer a prompt.
- **Requirements change a lot.** They changed quite often from one sprint to the next, so communicating well between teams mattered more than I expected, especially in an agile environment.
- **Most LLM failures aren't model failures.** They are harness failures. With the chatbot, the problems were mostly in the retrieval part, not in the model. The model is just a tiny part of an AI system, and it's important to really look into everything around it.
- **AI safety is a big deal in Indonesia.** When I interned there were restrictions on which AI models we could use, and that was a big roadblock. Compared to what I see in other parts of the world, Indonesia felt pretty heavy on AI security.
