# BCA AI Assistant Project Plan

A conversational support feature for Banco Comercial do Atlântico’s mobile banking app, built on mock data by a student team, then proposed to the bank.

Dec 23, 2026 · @Andy

## Tech stack, tools and models

Everything here runs on a laptop and free tiers. The only possible cost is an LLM API, and that part is optional. No GPU cluster, no vector database, no Kubernetes.

### Models

Four model slots. Only the first is required.

| Slot | Model | Size | Job |
| --- | --- | --- | --- |
| Embedding (core) | `intfloat/multilingual-e5-base` | 278M params, 768-dim output | Turns a sentence into numbers so intents can be matched by similarity |
| Fine-tune base (phase 2) | `xlm-roberta-base` | 279M params, 100 languages | Backbone for a trained intent classifier once labeled data exists |
| Language ID (optional) | `papluca/xlm-roberta-base-language-detection` | 279M params | Tags each message as Portuguese or other, so accuracy can be reported per language |
| Generative LLM (optional) | Claude or GPT via API | n/a, hosted | Week one feasibility test, and optional phrasing of final responses |

**Embedding model alternatives worth benchmarking.** All three come from Hugging Face through the `sentence-transformers` library.

| Model | Size | Dim | Trade-off |
| --- | --- | --- | --- |
| `paraphrase-multilingual-MiniLM-L12-v2` | 118M, about 470 MB | 384 | Fastest, runs comfortably on CPU, weakest quality |
| `intfloat/multilingual-e5-base` | 278M, about 1.1 GB | 768 | Best balance, strong on retrieval, needs `query:` and `passage:` prefixes on inputs |
| `LaBSE` | 471M, about 1.8 GB | 768 | Strongest cross-lingual alignment, trained on translation pairs, heaviest |

**Fine-tuning base alternatives.** Benchmark both, report both.

| Model | Size | Why consider it |
| --- | --- | --- |
| `xlm-roberta-base` | 279M, 100 languages | The standard multilingual encoder for classification fine-tuning |
| `neuralmind/bert-base-portuguese-cased` (BERTimbau) | 110M, Portuguese only | Smaller and Portuguese-native, may handle Kriolu better through lexical overlap |

### Language scope

Version one is Portuguese only. Portuguese is well covered by every model listed above, so the pipeline can be proved without the harder language question sitting in the way.

Cape Verdean Creole is deferred to phase two. None of these models list it among their training languages, though Portuguese overlap and subword tokenization mean they likely read it partially rather than not at all. How partially is an open question, and answering it is the natural extension once the Portuguese system works.

### Libraries

| Purpose | Package | Notes |
| --- | --- | --- |
| Embeddings | `sentence-transformers` | Loads and runs the embedding models |
| Fine-tuning | `transformers`, `torch`, `accelerate` | Standard Hugging Face training loop |
| Parameter-efficient tuning | `peft` | Only if a larger base model is attempted |
| Dataset handling | `datasets`, `pandas` | Loading and splitting labeled utterances |
| Similarity search | `numpy` | For a few hundred examples, plain cosine similarity is enough |
| Metrics and baselines | `scikit-learn` | Accuracy, macro F1, per-intent precision and recall, confusion matrix |
| Charts | `matplotlib` | Result figures for the report and the pitch |
| Fake data | `faker` | Generating mock accounts and transactions in CVE |
| Testing | `pytest` | Intent routing and guardrail tests |

FAISS and Chroma are not needed. A vector database earns its place past roughly 100,000 vectors, and this project will have a few thousand.

### Backend services

Two separate FastAPI services, kept apart on purpose so the banking side can be swapped for BCA’s real endpoints without touching the assistant.

| Service | Stack | Responsibility |
| --- | --- | --- |
| Assistant API | FastAPI, `uvicorn`, `pydantic` v2 | Receives a message, classifies intent, calls the banking service, returns a response |
| Mock banking API | FastAPI, seeded JSON or Postgres | Fake accounts, balances, transactions, transfers, card status |
| Logging store | PostgreSQL 16, `sqlalchemy` 2.0 async, `asyncpg`, `alembic` | Every message, predicted intent, confidence, outcome. This is the feedback loop |
| Orchestration | Docker Compose | Both services plus the database, one command to run |

The interface contract between the two services is a deliverable in its own right. It is the document BCA’s engineers would read first.

### Frontend

| Option | Stack | When to pick it |
| --- | --- | --- |
| Mobile demo | React Native via Expo | Recommended. The pitch is about their mobile app, so the demo should look like one |
| Web demo | React with Vite | Faster to build, weaker for the pitch video |

### Infrastructure and dev environment

| Item | Choice |
| --- | --- |
| Version control | GitHub, one branch per team member |
| Dependency management | `uv` or Poetry |
| Fine-tuning compute | Google Colab free tier. A T4 handles XLM-R base on 2,000 examples in well under an hour |
| Local development | Windows with WSL for shell work, which avoids PowerShell quoting problems with curl and JSON |
| Data labeling | A shared spreadsheet. Label Studio is overkill at 2,000 rows |
| Utterance collection | A simple web form or Google Form, shared with family, friends and Uni-CV students |

### Deliberately excluded

Worth naming in the writeup, because leaving things out is a design decision.

- **No speech or voice.** Voice adds significant cost and complexity for a small share of real use.
- **No LLM in the critical path.** Every number shown to a user comes from an API call, never from a model. This is the single thing that makes the system defensible to a bank.
- **No training from scratch.** Fine-tuning a pretrained multilingual encoder is the realistic ceiling.
- **No money movement.** Read operations and card blocking only. No transfers initiated by the assistant.
- **No contact with BCA production systems.** Mock data and public web content only.

## Scope and intent list

Twelve intents, two safety routes, and an explicit list of what the system refuses. The narrow scope is the design, not a limitation: everything outside the list goes to a human with no partial answer attached.

### The twelve intents

| ID | What the user wants | Example phrasing | Data source |
| --- | --- | --- | --- |
| `balance.check` | Current balance on an account or card | Qual é o meu saldo | Banking API |
| `transactions.recent` | The last few movements | Últimas transações, o que gastei ontem | Banking API |
| `transactions.search` | Spending filtered by time, merchant or category | Quanto gastei este mês | Banking API |
| `remittance.status` | Whether money sent from abroad has landed, and the amount after fees | Já chegou o dinheiro | Banking API |
| `transfer.status` | State of a transfer the user initiated | A minha transferência já saiu | Banking API |
| `card.block` | Block a lost or stolen card | Perdi o cartão, bloqueia | Banking API, write operation |
| `card.limits` | Spending and withdrawal limits | Qual é o limite do cartão | Banking API |
| `fx.rates` | Exchange rate for a currency pair | Quanto está o euro hoje | Banking API |
| `branch.info` | Branch hours, addresses, which island | A que horas abre o balcão | Public BCA content |
| `account.health` | Reassurance. Is everything fine, can I afford this | Está tudo bem na conta | Banking API, derived |
| `help.howto` | How to do something in the app or at the bank | Como faço uma transferência para Portugal | Retrieval over public BCA content |
| `escalate.human` | Speak to a person | Quero falar com alguém | Handoff |

### Two notes on this list

**`remittance.status` is the Cabo Verde specific intent.** Diaspora transfers are a large part of household income here, and no assistant built for a US bank would prioritize it. It is likely to be one of the highest value intents and should be tested with real phrasings early.

**`account.health` is the reassurance intent.** Large assistants find that what people most often want is confirmation that nothing is wrong, rather than a specific figure. It is the hardest of the twelve to define well, so treat its exact wording as an open question until the collected utterances settle it.

### Two safety routes

These sit above intent classification and fire before it.

| Route | Trigger | Behaviour |
| --- | --- | --- |
| `safety.distress` | Bereavement, fraud panic, financial crisis language | Immediate handoff to a person, no automated answer, no figures |
| `safety.out_of_scope` | Confidence below threshold, or a request outside the twelve | Says plainly that it cannot help with this, offers a person |

### Explicitly refused

The assistant does not attempt these, and saying so in the proposal is part of the pitch.

- Initiating transfers or any movement of money
- Loan, credit or investment advice of any kind
- Opening, closing or changing accounts
- Disputing a charge or filing a complaint
- Anything requiring identity verification beyond the session the user is already in
- Anything about another person’s account

### Scope discipline

Adding a thirteenth intent is the easiest way to lose the project. Each new intent needs 80 labeled utterances, a defined data source, a failure mode, and a place in the test set. If the team wants to add one, something else comes off the list.

## Data collection

Sentences are the one input that cannot be generated. Start writing them in week one, because every model result waits on them.

### Kriolu, deferred to phase two

Version one is Portuguese only. Kriolu remains the project’s distinctive contribution and stays in the proposal as the next phase, but building it second means the pipeline is already proven when the harder language arrives.

| Phase two adds | Why it waits |
| --- | --- |
| Kriolu and code-switched utterances | The Portuguese pipeline should be working first, so a drop in score is clearly attributable to the language |
| Accuracy reported per language | Only meaningful once there are two languages to compare |
| Spelling normalization | Portuguese spelling is standardized. Kriolu is not, which is a separate problem |

A cheap first probe, worth running the week phase two starts: write 20 Kriolu sentences, ask an LLM to classify them against the twelve labels, and count the hits. The result says how much collection the phase actually needs.

### Collection targets

| Target | Number |
| --- | --- |
| Seed sentences, written by the team | 240, which is 20 per intent |
| Per intent minimum | 20, none below 15 |
| Test sentences, written by others | 100 minimum |
| Distinct test-set contributors | 3 minimum |
| Registers per intent | formal, normal and texting, roughly evenly |

These are the numbers to start coding against. Expanding to 80 per intent comes after the first measured result, once it is clear which intents are actually confusing the classifier.

### How to ask

The collection method determines whether the data is worth anything.

1. Do not show people the intent list. Showing categories produces sentences shaped like the categories, which is circular.
2. Ask situationally instead. “You think money arrived from your cousin in Boston. You open the bank app. What do you type?”
3. Ask for how they would actually text, not how they would write formally. Abbreviations, missing accents and inconsistent spelling are the real input, not noise to clean up.
4. Collect three to five phrasings per person per situation, not one. People’s second and third attempts are often more natural.
5. Record who wrote each utterance, so the set can be split by contributor rather than at random.

### The split rule that matters most

Split train and test by contributor, never randomly.

If one person’s sentences appear in both sets, the model learns that person’s phrasing and the test score measures memorization. Hold out four or five contributors entirely for the test set. Expect the score to drop when you do this. That drop is the honest number.

### Labeling

- Two labelers work independently on a shared 200-sentence overlap, so Cohen’s kappa can be computed.
- Below 0.75 agreement, the intents are badly defined rather than the labelers being careless. Merge or redefine, then relabel.
- Everything else is labeled once, in a shared spreadsheet, exported to CSV.
- Ambiguous sentences get a third column with a short note, not a forced label.

### Contributor privacy

No real account numbers, balances, names or transaction data enters the dataset, ever. Contributors supply phrasings only, about imagined situations. Tell them plainly what the sentences are for and that nothing about their own banking is recorded.

This keeps the dataset outside personal data territory entirely, which is what lets the team publish or share it later.

## System architecture and message flow

*Diagram: No figure reaches the customer without an API call behind it (message flow · 8 stages, 1 decision gate)*

+ One message, start to finish
+ Incoming message · Portuguese, any register
+ Safety screen · Distress and bereavement first · A match goes straight to a person
+ Embed and classify · multilingual-e5-base embeds the text · Cosine match against stored examples · Returns an intent and a confidence
+ Above threshold?
+ Human handoff · Live chat, phone or branch · No partial answer is given
+ Action layer · Calls the endpoint per intent · Plain Python, no model
+ Mock banking API · Fake accounts and transactions
+ Retrieval over FAQ · BCA public web content only
+ Response builder (highlighted) · Templates only. Every figure comes from an API call, never the model
+ Logging store (PostgreSQL) · Every message, predicted intent, confidence and outcome. This is the retraining loop
+ Incoming message → Safety screen
+ Safety screen → Embed and classify
+ Embed and classify → Above threshold?
+ Above threshold? → Human handoff: no
+ Above threshold? → Action layer: yes
+ Action layer → Mock banking API
+ Action layer → Retrieval over FAQ
+ Mock banking API → Response builder
+ Retrieval over FAQ → Response builder
+ Response builder → Logging store (PostgreSQL)

The safety screen runs before classification, so a distressed message never reaches the model. Everything below the confidence gate either produces an answer grounded in an API call or hands off, with nothing in between.

### Two boundaries worth noting

**The model stops at the gate.** It decides which of the twelve intents a message matches and how confident it is. It never chooses what to say, never formats a response, and never produces a number. Everything after the gate is ordinary Python.

**The banking API is a seam, not a component.** It exists to be replaced. The assistant knows only the interface, so swapping the mock service for BCA’s real endpoints should require no change above the action layer. Keeping that boundary clean is what makes the integration ask credible.

## Evaluation plan and benchmarks

The headline number is macro F1 on intent classification. The number that decides whether a bank takes the project seriously is how often the system confidently answers something it should have handed to a human.

### Two test sets, both held out

| Set | Size | Contents | Purpose |
| --- | --- | --- | --- |
| In-scope | 100 utterances minimum | Portuguese phrasings of the twelve intents, across registers | Measures whether it understands |
| Out-of-scope | about 40 utterances | Deliberately unsupported requests: mortgage advice, complaints, small talk, nonsense | Measures whether it knows when to stop |

Both sets must come from people who did not write any training sentences. This is the rule most easily broken and the one that most often inflates a result. If the team writes both halves, the score measures memorization of a few writing styles rather than real generalization.

### Primary benchmarks

| Metric | Baseline target | End-of-project target | Why this metric |
| --- | --- | --- | --- |
| Macro F1, twelve intents | 0.75 | 0.90 | Averages across intents, so rare intents cannot be hidden by common ones |
| Accuracy | 0.80 | 0.92 | Reported alongside, never as the headline, since the intent distribution is uneven |
| Out-of-scope routed to a human | 80% | 95% | A bank reads this before it reads the accuracy |
| Confident wrong answers on out-of-scope input | under 10% | under 3% | The single most damaging failure mode |
| Retrieval recall at 3, for FAQ answers | 0.75 | 0.90 | Whether the right source document surfaces at all |
| Response time, 95th percentile, on CPU | under 3 seconds | under 1.5 seconds | BCA customers are often on slow mobile connections |

A score above 0.95 should be treated as a warning rather than a success. At this dataset size it almost always means leakage between the training and test sets, usually because the same person wrote both.

Phase two adds the Kriolu figures: macro F1 on Kriolu and code-switched input, and the gap between it and the Portuguese score. Closing that gap is the contribution that makes the project publishable.

### The confidence threshold trade-off

The system answers only when similarity to a known intent clears a threshold, and hands off otherwise. Moving that threshold trades coverage against precision, and the right setting is a business decision rather than a technical one.

The deliverable is a curve, not a single point: at each threshold, report what share of messages the system answers (coverage) and how often those answers are correct (precision). Then state the recommended operating point, for example 95% precision at 65% coverage.

Presenting this curve is what separates a measured system from a demo.

### Hard invariants, tested not sampled

These are pass or fail unit tests, run on every commit. A single failure blocks the build.

- Zero responses containing a figure that did not come from an API call.
- Zero responses that state a balance, fee or date when the API call failed. The system says it cannot reach the service instead.
- Every intent outside the supported set routes to a human, with no partial answer attached.
- Every message flagged as distress or bereavement routes to a human, with 100% recall accepted even at the cost of false positives.

### Dataset quality benchmarks

Process targets, checked before any model result is reported.

| Check | Target |
| --- | --- |
| Seed sentences written | 240 |
| Per intent | 20 minimum, none below 15 |
| Test sentences from outside the team | 100 minimum |
| Distinct test-set contributors | 3 minimum |
| Inter-annotator agreement (Cohen’s kappa) on a 100-sentence overlap | at least 0.75 |

The agreement check matters more than it looks. If two labelers cannot agree on which intent a sentence belongs to, no model will learn it either, and the fix is to merge or redefine the intents.

### What the report will not claim

- No single accuracy figure presented as the result.
- No comparison against published figures from large banks’ production systems. Different task, different data volume, different years of tuning.
- No claim of readiness for production. The claim is feasibility, measured on mock data, with the integration work scoped but not done.

## Data protection and compliance notes

The prototype touches no real customer data, so nothing here constrains the build. It is written because it is the first question BCA’s risk team will ask, and having the answer ready is most of what separates a student demo from a proposal.

None of this is legal advice. It is the set of questions to be ready for, and a lawyer or BCA’s own compliance function answers them properly.

### Who regulates what

| Body | Scope | Relevance |
| --- | --- | --- |
| Comissão Nacional de Proteção de Dados (CNPD) | Personal data of natural persons in Cabo Verde | Any processing of customer messages or account data |
| Banco de Cabo Verde (BCV) | Banking supervision | BCA is classified as a bank of high systemic importance, so supervision is heavier than for a small fintech |

The general regime for protection of personal data of natural persons is the governing law, and digital banks are explicitly required to protect personal data under it.

### The deployment question

The technical choice that carries the whole compliance story is where customer text is processed.

| Option | What happens to customer text | Trade-off |
| --- | --- | --- |
| Hosted model API | Leaves the country, processed by a third party abroad | Cheapest and most capable. Hardest to defend. Likely needs a cross-border transfer assessment |
| Private cloud under BCA control | Stays inside infrastructure BCA controls | The approach large banks converge on. Moderate cost |
| Self-hosted on BCA hardware | Never leaves the building | Most defensible, most restrictive, needs the most engineering |

The prototype’s architecture is deliberately compatible with option three. The embedding model is small enough to run on ordinary hardware, and no LLM sits in the critical path. That is a design decision made for this reason, and the proposal should say so.

### Questions to have answers for

- Where is customer message text processed, and does it cross a border?
- How long are messages retained, and what is the deletion policy?
- Can a customer see what the assistant recorded about their session?
- What is logged for audit, and who can read those logs?
- How is a wrong answer traced back to the input that caused it?
- What is the human escalation path, and how fast is it?
- Who is accountable when the assistant is wrong about money?

### Governance as a design input

Large banks treat legal, risk and compliance as co-designers from the start rather than final approvers, and scenario plan failures in advance.

For a student team, the practical version is a written failure scenario list, drafted in month one before any code. What happens when the balance shown is stale. What happens when a grieving customer asks about a deceased relative’s account. What happens when the API times out mid-answer. Each scenario gets a defined behaviour, and the hard invariants in the evaluation section are the tests that enforce them.

Bringing a law student onto the team for this section would strengthen it considerably.

## Timeline and team roles

*Chart: A measured result arrives by late February (four month plan · 8 workstreams, 2 milestones)*

+ Four months part time, Portuguese only. Kriolu follows as phase two
+ Jan · Feb · Mar · Apr · May
+ Scope and intent list · Jan 5 to Jan 19
+ Seed sentences (240) · Jan 5 to Jan 19
+ Test set from others · Jan 19 to Feb 16
+ Mock banking API · Jan 19 to Feb 9
+ Assistant service · Jan 26 to Feb 23
+ First evaluation · Feb 23
+ Demo app · Feb 23 to Mar 23
+ Expand and fine-tune · Mar 2 to Mar 30
+ Evaluation and writeup · Mar 30 to Apr 20
+ Pitch sent to BCA (highlighted) · Apr 27

Dates are indicative and assume part time work alongside coursework. The shape matters more than the exact weeks: the seed sentences and the mock API run in parallel in January, the first real number arrives in late February, and everything after that is improvement on a system that already works.

The test set from outside the team starts in January for a reason. It depends on other people replying, which is the slowest thing on this chart and the only item the team cannot finish by working harder.

### Roles for a team of four

| Role | Owns | Requirement |
| --- | --- | --- |
| Data lead | Seed sentences, contributor outreach, labeling, agreement check | Writes the seed sentences and recruits test-set contributors. Native Portuguese required |
| Model lead | Embedding baseline, fine-tuning, evaluation harness, result tables | Comfortable with PyTorch and Hugging Face |
| Backend lead | Assistant API, mock banking API, interface contract, logging store | FastAPI and Postgres |
| Demo and pitch lead | Expo app, demo video, deck, compliance writeup | Design sense and writing, not necessarily the strongest coder |

### What slips first

If the timeline compresses, cut in this order:

1. Fine-tuning. Ship the baseline and report it as the result, with fine-tuning as future work.
2. The Expo app. A web demo is weaker for the pitch but much faster.
3. Retrieval over the FAQ. Drop `help.howto` and run eleven intents.

Do not cut the externally written test set, the out-of-scope measurement, or the compliance writeup. Those three are what make it a proposal rather than a class project.

## Pitch to BCA

Do not ask for API access. Send a working thing and let the only open question be integration, which is their side of the wall.

### What to send

| Item | Length | Purpose |
| --- | --- | --- |
| Demo video | 2 to 3 minutes | Shows the assistant answering in Kriolu and in Portuguese, and handing off when unsure |
| Two page summary | 2 pages | The result, the method, the integration ask |
| Measured results | 1 page | The benchmark table, including where it fails |
| Interface contract | appendix | The API the assistant expects, so their engineers can see the integration shape immediately |

### The framing

Lead with the measured result, not the architecture. Something close to:

“We built an assistant that handles the twelve most common BCA support questions in Portuguese, at X% accuracy on sentences written by people outside our team, running entirely on mock accounts. It was built by Cape Verdean students, and Kriolu support is the next phase. The next step would be a pilot against a sandbox environment.”

Then three supporting points, in this order:

1. **It knows when to stop.** Quote the out-of-scope routing figure. No number shown to a customer comes from a model.
2. **Kriolu is the phase nobody else will build.** Version one is Portuguese. Phase two is Cape Verdean Creole, which no vendor assistant will handle and which no one can sell BCA. That dataset would be the team’s own work.
3. **It is designed to run on your infrastructure.** No customer text needs to leave BCA, by design, not retrofit.

### Who to approach

Target IT, digital or innovation, not customer service. Customer service will see a chatbot. Engineering will see an interface contract.

If BCA has no obvious innovation contact, reasonable adjacent routes are Cabo Verde Digital, the planned Digital Excellence and AI Centre, and the Web Summit Spotlight event in Cabo Verde, which is a place where this kind of work gets seen.

### The argument that is already made for you

Bank of America’s Head of Digital Platforms has publicly advised smaller banks not to copy large assistants but to copy the discipline behind them, and to start narrow in one area to get a quick visible win. That is precisely this proposal. It is worth citing directly in the deck, because it lets a senior figure at the world’s reference implementation make the case for you.

### What not to do

- Do not test anything against the live app or live systems.
- Do not use personal BCA credentials in any part of the build.
- Do not inspect the app’s network traffic or attempt to decompile it.
- Do not replicate BCA’s exact branding in the demo. Evoke the app, do not clone it.
- Do not claim production readiness. The claim is measured feasibility.

The moment the project touches production, it stops being a proposal and becomes a security incident. Mock data and public content only, throughout.
