# ModelFluent curriculum

Status: draft for review. Questions exist for module 1.

**Learner:** a professional or leader, typically an engineering manager or product manager, not a software developer; uses chatbots a lot, knows some background from news and short videos. More in the [personas](personas.md).
**Aim:** understand how LLMs work and what follows for teams that use them, including for agentic coding: make decisions, spot risks, and check claims, both when the team builds with LLMs and when an LLM is part of the product.
**Out of scope:** formulas, derivations, writing code, product comparisons and prices.

**Size:** 9 modules, 31 units, 104 goals, 312 questions (6 to 12 per unit).
On top of that: 7 [cases](#cases) and a [checkpoint](#checkpoint).

Each goal gets three questions from different angles, normally one per depth:

- **Explain**: say what it is, in your own words.
- **Connect**: say why it happens or what follows from it.
- **Decide**: judge a realistic team situation. If a goal has no useful situation, it gets a second Connect question instead.

Every goal completes the sentence "You can ...".

## Module 1: How an LLM generates text

### 1.1 Tokens and embeddings
- **1.1.1** explain what a token is, why models do not work on words or letters, and which weaknesses follow, such as counting letters
- **1.1.2** explain how tokens drive context limits, cost and speed
- **1.1.3** explain what an embedding is and how it represents similarity in meaning

### 1.2 Inside the model
- **1.2.1** explain that an LLM predicts the next token, and how whole answers come from that
- **1.2.2** explain what attention does, without formulas
- **1.2.3** explain what parameters are, and what model size does and does not tell you
- **1.2.4** correct the idea that the model looks up answers in a database of its training texts

### 1.3 Sampling
- **1.3.1** explain how the model picks one token from many probabilities
- **1.3.2** explain what temperature changes, and when low or high values make sense
- **1.3.3** explain why the same prompt, or a slightly reworded one, can give different answers, even at low temperature

## Module 2: How models are trained

### 2.1 Pretraining
- **2.1.1** explain what a model learns in pretraining, and from what data
- **2.1.2** explain the knowledge cutoff, and how a product can still give current answers
- **2.1.3** explain how gaps and imbalances in training data show up in answers

### 2.2 Post-training
- **2.2.1** explain the difference between a base model and a chat assistant
- **2.2.2** explain how human or AI preferences shape model behaviour
- **2.2.3** explain why models can become too agreeable, and how to counter it
- **2.2.4** correct the idea that a model learns directly from each chat, and separate this from memory features and use of chats for later training

### 2.3 Reasoning and model choice
- **2.3.1** explain what reasoning models do differently, and what it costs
- **2.3.2** choose between a small, a large and a reasoning model for a task
- **2.3.3** decide between better prompting, adding knowledge and fine-tuning

## Module 3: Limits and failure modes

### 3.1 Hallucination
- **3.1.1** explain what a hallucination is, why models produce them, and why a confident tone says little about correctness
- **3.1.2** recognise situations with a high risk of invented content
- **3.1.3** choose measures that reduce hallucinations, and name what risk remains

### 3.2 Inconsistency and bias
- **3.2.1** explain why models can solve hard tasks and fail at easy ones
- **3.2.2** explain how bias gets into answers, and where it matters in a product
- **3.2.3** explain why a model's account of its own reasoning is not reliable evidence

### 3.3 Reading benchmarks
- **3.3.1** explain what a benchmark measures, what it leaves out, and how known test data or tuning to the test distorts scores
- **3.3.2** judge a claim such as "Model A beats Model B" for your own use case

## Module 4: Context and prompting

### 4.1 Context window and memory
- **4.1.1** explain what the context window contains during a conversation
- **4.1.2** explain why more context is not always better
- **4.1.3** explain what happens in long sessions, and when to start fresh or summarise
- **4.1.4** explain how "memory" is built around a model that keeps nothing between calls

### 4.2 Instructions and output
- **4.2.1** explain the roles of system prompt and user prompt
- **4.2.2** write an instruction with goal, context, constraints and a definition of done
- **4.2.3** explain when examples or smaller steps improve the result
- **4.2.4** explain structured output, and why a valid format does not mean correct content

### 4.3 RAG and knowledge
- **4.3.1** explain retrieval-augmented generation step by step
- **4.3.2** tell whether a wrong answer comes from retrieval or from generation
- **4.3.3** decide between RAG, long context and a direct tool query

### 4.4 Working with generated documents
- **4.4.1** check a generated document for invented facts, figures, sources and commitments, and match the effort to what a mistake would cost
- **4.4.2** explain what a summary can lose or distort, and check it against its sources
- **4.4.3** recognise a document that reads well but hides assumptions, stays vague or avoids the decision
- **4.4.4** decide which parts of a document a model may draft, and which judgement stays with you, such as the priorities in a roadmap

## Module 5: Agents and tools

### 5.1 The agent loop
- **5.1.1** explain what separates an agent from a chatbot, using the loop of planning, acting, observing and adjusting
- **5.1.2** explain why feedback such as tests or error messages makes agents better
- **5.1.3** decide whether a task needs an agent, a fixed workflow or a single LLM call

### 5.2 Tools and MCP
- **5.2.1** explain how a tool call works, and who actually runs the tool
- **5.2.2** explain what MCP standardises, and what it does not solve
- **5.2.3** judge a new tool or server: its risk, and how the number and description of tools affect quality

### 5.3 Failure and control
- **5.3.1** explain how small errors add up over many steps
- **5.3.2** recognise typical agent failures: loops, drift from the goal, false reports of success
- **5.3.3** choose limits and stop conditions for an agent

### 5.4 Autonomy and several agents
- **5.4.1** match the level of autonomy to risk and reversibility
- **5.4.2** explain when subagents help, and what they cost
- **5.4.3** explain why parallel agents need separate workspaces and clear task boundaries

## Module 6: Agentic coding in practice

### 6.1 Specifications
- **6.1.1** explain why unclear requirements cost more when an agent does the work
- **6.1.2** write acceptance criteria that an agent and a reviewer can check
- **6.1.3** explain when to ask for a plan before any code
- **6.1.4** explain how the roles of product and software engineers shift and overlap when code gets cheaper

### 6.2 Task size and suitability
- **6.2.1** cut work into pieces that an agent can finish and a person can review
- **6.2.2** recognise tasks that suit agents well and tasks that do not, including the effect of old or tightly coupled code
- **6.2.3** decide when a quick prototype may become production code, and what it needs first

### 6.3 Tests and review
- **6.3.1** explain why passing tests do not prove that a change is correct
- **6.3.2** recognise tests that were weakened or only mirror the implementation
- **6.3.3** explain what human review must focus on with generated code
- **6.3.4** deal with review as the new bottleneck without lowering the bar

### 6.4 Repository and workflow
- **6.4.1** explain what belongs in a project instruction file for agents, and what does not
- **6.4.2** explain why automated quality gates matter more with agents, and which come first
- **6.4.3** explain how small commits, branches and rollback limit damage
- **6.4.4** recognise growing technical debt and loss of understanding in the team

## Module 7: Evaluation, security, cost

### 7.1 Evaluation
- **7.1.1** explain how an eval differs from a classic software test
- **7.1.2** build a small, useful eval set from real cases
- **7.1.3** explain the strengths and weaknesses of using a model as a judge
- **7.1.4** decide whether a new model or prompt is good enough to ship

### 7.2 Security
- **7.2.1** explain direct and indirect prompt injection, and why a better prompt alone does not solve it
- **7.2.2** recognise the dangerous mix of private data, untrusted content and a way to send data out
- **7.2.3** apply least privilege, sandboxing and approvals to agents, and keep secrets out of prompts, logs and their environment

### 7.3 Privacy, law and supply chain
- **7.3.1** ask the right questions about data use, storage and training before adopting a provider
- **7.3.2** decide which data may go into a prompt, and know when to involve privacy or legal experts
- **7.3.3** explain the risks of generated code for licences, vulnerabilities and invented packages

### 7.4 Cost and latency
- **7.4.1** explain what drives the cost of an LLM feature, and of an agent run
- **7.4.2** name ways to lower cost or waiting time, including prompt caching, and their price in quality or effort
- **7.4.3** judge cost per useful result instead of cost per token

## Module 8: Building products with LLMs

### 8.1 Choosing the use case
- **8.1.1** recognise where an LLM gives users real value, and where it is only decoration
- **8.1.2** decide when conventional software is the better choice
- **8.1.3** agree on an acceptable error rate, based on what a mistake costs the user
- **8.1.4** explain why a good demo is far from a reliable product

### 8.2 Designing for uncertainty
- **8.2.1** set honest expectations in the interface, with sources and visible limits
- **8.2.2** make it easy for users to check, correct and undo results
- **8.2.3** decide where a person must approve, and avoid approval by habit
- **8.2.4** plan what the product does when the model fails, refuses or is too slow

### 8.3 Running it in production
- **8.3.1** monitor quality in production, not only uptime and errors
- **8.3.2** turn user feedback and real failures into improvements and new eval cases
- **8.3.3** roll out a model or prompt change safely
- **8.3.4** judge dependence on one provider, and which safeguards are worth the effort

## Module 9: Organising the work

### 9.1 Roles and ownership
- **9.1.1** make clear who is responsible for code that an agent wrote
- **9.1.2** agree on team rules for using agents
- **9.1.3** respond to exaggerated expectations and to blanket rejection

### 9.2 Measuring impact
- **9.2.1** explain why felt and measured productivity can differ
- **9.2.2** choose a few measures for speed, quality and team health, and reject misleading ones such as lines of code or number of pull requests
- **9.2.3** read a study or vendor claim critically

### 9.3 Skills and rollout
- **9.3.1** plan a rollout in small steps, with a goal and a stop criterion
- **9.3.2** keep core skills alive and help junior engineers learn
- **9.3.3** build shared learning in the team, including from failures

## Cases

Cases train judgement on realistic material: a specification, a pull request, a session log, a report. They come on top of the 312 questions.

**Flow:** read the material, then work through about five steps that build on each other. For each step: answer in your own words, reveal the worked solution, and give yourself points. The result at the end says what the decision would have meant for the team.

**Access:** a case opens once its module is completed. "Should we merge this?" is the sample case: open to everyone from the start, without an account.

| Case | Material | Module | What you decide |
|---|---|---|---|
| Should we merge this? | Requirement, an agent's pull request, its report "All tests pass" | 6 | Merge, rework or reject, and what to change so it does not happen again |
| The vague ticket | A requirement that an agent will misread | 6 | What to clarify before any code is written |
| The agent that got lost | Log of an agent session | 5 | Where it went wrong, and which limits would have helped |
| The poisoned email | An assistant with mailbox access and a manipulated message | 7 | Which rights the assistant may keep |
| Ship the new model? | Eval results of the old and the new model | 7 | Switch, wait or test further |
| The great demo | Product idea, convincing demo, first user feedback | 8 | Whether and how to build it |
| The 40 % claim | Report on alleged productivity gains | 9 | What to believe, and what to measure yourself |

"Should we merge this?" is written first and tests the format.

## Checkpoint

A mixed check across everything learned so far: 20 questions from the unlocked modules, mostly "Decide". No hints, and the model answers appear only at the end. There is no time limit and no pass mark: the result shows strengths and gaps per module. It follows once several modules are complete.

## Not planned for now

Separate tracks per role. The questions are written for engineering managers, product managers and other professionals and leaders; tracks, for example for software engineers, follow only if there is demand.

## Sources

Free to read online, except where noted. Every question links to its source and records the date it was last checked.

| Modules | Source |
|---|---|
| 1 | [Large Language Models explained briefly](https://www.youtube.com/watch?v=LPZh9BOjkQs) (video) |
| 1 | [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) |
| 1 | [How Transformer LLMs Work](https://www.deeplearning.ai/short-courses/how-transformer-llms-work/) (course; check whether it is still free) |
| 1 | [Hugging Face LLM Course: Tokenizers](https://huggingface.co/learn/llm-course/en/chapter2/4) |
| 1 | [Large Language Models Lack Understanding of Character Composition of Words](https://arxiv.org/abs/2405.11357) |
| 1 | [OpenAI: Understanding and counting tokens](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them) |
| 1 | [OpenAI: Latency optimization](https://developers.openai.com/api/docs/guides/latency-optimization) |
| 1 | [Google Machine Learning Crash Course: Embeddings](https://developers.google.com/machine-learning/crash-course/embeddings) |
| 1 | [Anthropic: Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) |
| 1 | [Anthropic: Tracing the thoughts of a large language model](https://www.anthropic.com/research/tracing-thoughts-language-model) |
| 1 | [Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556) |
| 1 | [Quantifying Memorization Across Neural Language Models](https://arxiv.org/abs/2202.07646) |
| 1 | [Extracting Training Data from Large Language Models](https://arxiv.org/abs/2012.07805) |
| 1 | [Hugging Face: How to generate text](https://huggingface.co/blog/how-to-generate) |
| 1 | [Anthropic: Glossary](https://platform.claude.com/docs/en/about-claude/glossary) |
| 1 | [Anthropic: Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations) |
| 1 | [Defeating Nondeterminism in LLM Inference](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) |
| 1 | [Quantifying Language Models' Sensitivity to Spurious Features in Prompt Design](https://arxiv.org/abs/2310.11324) |
| 1, 2, 3 | [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI) (video) |
| 4, 7, 8 | [What We've Learned From A Year of Building with LLMs](https://applied-llms.org/) |
| 5 | [Agents](https://huyenchip.com/2025/01/07/agents.html) |
| 5 | [Building effective AI agents](https://www.anthropic.com/engineering/building-effective-agents) |
| 5 | [What is the Model Context Protocol?](https://modelcontextprotocol.io/docs/getting-started/intro) |
| 6 | [Agentic Engineering Patterns](https://simonwillison.net/guides/agentic-engineering-patterns/) |
| 6 | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) |
| 7 | [AI Evals](https://hamel.dev/blog/posts/evals-faq/) |
| 7 | [OWASP risks for LLM applications](https://genai.owasp.org/llm-top-10/) |
| 7 | [The lethal trifecta for AI agents](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) |
| 8 | [PAIR Guidebook](https://pair.withgoogle.com/guidebook/) |
| 8 | [Common pitfalls when building generative AI applications](https://huyenchip.com/2025/01/16/ai-engineering-pitfalls.html) |
| 8 | [Building a generative AI platform](https://huyenchip.com/2024/07/25/genai-platform.html) |
| 9 | [DORA 2025: State of AI-assisted Software Development](https://dora.dev/research/2025/dora-report/) |
| 9 | [METR: update on measuring developer productivity, February 2026](https://metr.org/blog/2026-02-24-uplift-update/) |

Still open: free sources for training bias (2.1, 3.2), benchmarks (3.3), working with generated documents (4.4), and privacy and law (7.3).
