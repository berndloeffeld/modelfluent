# ModelFluent personas

Status: draft for review. How the personas use LLMs comes from the owner; the rest is assumption until people from the target group confirm or correct it.

Who we write for. Use them to pick situations for "Decide" questions and cases, to check which terms need explaining, and to settle product questions. What learners learn is in [curriculum.md](curriculum.md), how the product works in [plan.md](plan.md).

Items marked *(proposed)* are not decided yet.

## Engineering manager

- **Uses LLMs to:** develop alongside the team, with a coding agent.
- **Decides:** whether a generated change is good enough to merge, how much an agent may do alone, which rules the team follows.
- **Knows already:** software development, reviews and tests; prompting from daily use. Not how a model works inside.
- **Typical mistake:** trusts a change because the tests pass and the agent reports success.
- **Gives up when:** questions explain software basics, or ask for model theory with no consequence for the work.

## Product manager

- **Uses LLMs to:** create documentation, presentations, roadmaps and similar documents.
- **Decides:** what in a draft is true and can be shared, which internal data may go into a prompt, what to ask of an LLM feature in the product.
- **Knows already:** the product, its users and the stakeholders; chatbots from daily use. Cannot be expected to read code.
- **Typical mistake:** takes a polished document for a correct one, and overlooks invented figures, sources or commitments.
- **Gives up when:** a question needs knowledge of code or developer tools that it does not explain.

## Leader outside product and engineering *(proposed)*

- **Uses LLMs to:** summarise, draft and prepare decisions.
- **Decides:** whether to believe a vendor's or a team's claim, what to fund, which risks to accept.
- **Knows already:** the business; LLMs from chatbots, news and short videos.
- **Typical mistake:** concludes from a good demo that the product is nearly finished.
- **Gives up when:** terms are used without an explanation, or the benefit for their own decisions stays unclear.

## Not for

Software engineers who want to learn how to build with LLMs: code, frameworks, model internals. An engineering manager who codes is still addressed as the person responsible for the result.

## Keeping them true

- Correct a persona when interviews or the beta contradict it, and say here what it is based on.
- This repo is public: never describe a real person or employer in a recognisable way.
- Add a persona only if it would change a question or a product decision.
