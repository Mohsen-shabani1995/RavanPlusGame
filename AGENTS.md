# RavanPlusGame project rules

## Review 268 collaboration — Mohsen, 2026-12-13

- Mohsen explicitly selected the existing public `Mohsen-shabani1995/RavanPlusGame` repository for the publicly visible 268 review branch. Keep this review on its own branch. Mahdiar's confirmed collaborator account is `MahdiarMansouri` and requires write access. This decision covers the repository's current visibility and this review delivery.

## GitHub synchronization — Mohsen, 2026-11-16

- Keep this project in a private GitHub repository. After each coherent change made in this workspace, review the diff, run relevant checks, commit and push before ending the task. Report any authentication, connectivity or push failure explicitly; never claim synchronization without verification.
- Before editing, inspect Git status and fetch the remote when available. Preserve other contributors' changes, avoid force pushes, and resolve divergent work without overwriting Mahdiar's changes. Do not run a background file watcher that commits incomplete edits.
- Never commit credentials, tokens, browser profiles, dependency caches or private runtime authentication data. Preserve project source, specifications, assets, review evidence and historical checkpoints; explicitly document any upload exclusions.

## Latest direction — Mahdiar, 2026-09-21

- Follow two ordered content passes: first finish the full in-scope story/content/detail package with Mohsen; only then conduct a new joint walkthrough with him from the very beginning through all twelve chapters and the ending/update continuation.
- In the second pass, explicitly ask Mohsen about every genuinely missing, unrecorded or ambiguous content/player-experience decision, including small details. Read prior answers first: show clearly recorded decisions in the walkthrough without unnecessarily re-asking them; do not invent an answer when earlier discussion cannot be traced.
- Persist each answer into its canonical specification, decision/source trace, affected cross-stage rules and handoff. A previous assistant-only audit, file count or general approval does not count as this joint review.
- Mahdiar returns for final consolidation and foundational technical/development-start discussions after that walkthrough is complete. This is not authorization to implement, install a stack or select technologies. Keep technical decisions with him; never shift infrastructure questions to Mohsen.
- Current state must be read from docs/00-project/CURRENT-STATE.md and the round-176 content audit. The round-175 blanket completion claim was qualified after concrete authoring and propagation gaps were found; preserve prior approvals, record actual new answers separately, and never treat assistant reconciliation as new scene-by-scene Mohsen signoff. The 2026-09-17 architecture deferral and read-only knowledge-base restriction remain in force.

## Latest direction — Mahdiar, 2026-09-17

- Mahdiar did not approve the combined backend proposal. Final architecture, languages, databases, stack, hosting, and the 3D asset production pipeline are deferred until the content is complete and stable, then reviewed with him in simple terms.
- Treat the installed Windows game, the website linked to the existing RavanPlus site (introduction/download/license purchase), and the supporting online services as distinct responsibility domains. This does not decide the number of deployments or require separate stacks. Local Windows execution does not revoke the existing online launch requirement.
- Earlier baseline records remain history and inputs to that later review; do not treat their exact versions or choices as a final implementation authorization or as approval of the rejected combined proposal.
- Continue detailed discovery with Mohsen. First read his recorded answers. Ask only unresolved player-experience questions in plain Persian, then independently document the resulting logical states, data, rules, failures, acceptance scenarios, asset needs, and AUTHORED/LOCAL/CLOUD routing. Routine logical specifications are delegated; material infrastructure, cost, integration, and asset sourcing choices remain with Mahdiar.
- No new immediate technical blocker was identified at this review. Keep unresolved TDs open/deferred, do not ask Mahdiar to approve the same infrastructure package again during content work. See docs/technical-decisions-mahdiar/sessions/2026-09-17-CONTENT-FIRST-AND-ARCHITECTURE-DEFERRED.md.

## Workspace and knowledge access

- Game development, generated outputs, documentation, tests and backups belong in `D:\work\RavanPlusGame`.
- `D:\work\پایگاه دانش` is strictly READ-ONLY by the user's explicit instruction, even if tool permissions technically allow writes.
- Never create, edit, delete, rename, move, format or generate files inside the knowledge-base directory. Do not run tools there that could produce caches, logs or other side effects. Read relevant sources as needed; write all derived artifacts in the game workspace.
- Preserve existing files. Do not silently reorganize or overwrite imported assets.

## Responsibilities and approvals

- Mohsen's round-094 instruction supersedes routine question-by-question approval for Phase 2: complete the entire documentation/content package autonomously within the agreed cast, encounters and product scope. Decide routine details using read-only knowledge sources; consolidate only genuine director/scientific choices into one final review. Do not interrupt for repeated approval. This delegates drafting/detail decisions, not independent clinical validation or Mahdiar's technical authority.

- Current phase is DOCUMENTATION-FIRST DISCOVERY, explicitly requested by Mahdiar. Do not implement the production game, install its development stack, or treat the previous implementation plan as active. Lightweight local web demos and visual mockups are allowed solely for Mohsen's review and approval; they are not production architecture or validated gameplay.
- Elicit details iteratively with Mohsen in manageable, contextual question rounds. After each answered round, persist decisions in the relevant specification, update the decision/open-question log and handoff, and distinguish approved requirements from proposals, assumptions, conflicts and unanswered questions.
- Deliver a portable, indexed PRD and companion specifications inside this workspace for another development agent. Do not rely on conversation memory or absolute links to external local folders for essential handoff information. Respect source redistribution rights and explicitly list unavailable or external dependencies.

- Mohsen is the collection director and scientific/content decision owner. Explain each stage's scientific and content proposals to him in simple Persian, including the player experience and choices requiring his decision. Record explicit stage-specific approval before implementing those content decisions. Drafts may be prepared for review but must be marked pending approval.
- Mahdiar is the technical lead. Coordinate architecture, software, dependencies and technical constraints with him. During the current documentation-only phase, document the agreed baseline without implementing it; technical decisions outside delegated authority remain pending Mahdiar, not questions for Mohsen.
- Material technical changes outside the agreed baseline go back to Mahdiar. Do not treat a proposed stack as an approved architecture.
- Persist each unresolved technical choice as a separate detailed record in `docs/technical-decisions-mahdiar/pending/`, indexed in that folder's README. Notify Mohsen briefly that the choice was queued, without asking him to decide it. Continue unaffected discovery. When Mahdiar returns, present pending decisions, record his explicit answers, propagate them to affected specs, and preserve the decision history. Never silently approve or close a queued decision.
- Product/content approval is distinct from clinical validation; do not label content clinically validated because it has source IDs or because automated checks pass.

## Product direction

- Target is an independent, installable, scene-based 3D game. The HTML prototype is a design/logic experiment, not the final product shell.
- Mahdiar's 2026-09-15 response accepts a Windows x64 / Unreal 5.8.2 baseline, C++ core state/save/network/evaluation, Data Assets/Blueprint authored orchestration and UMG/CommonUI UI. MetaHuman is not mandatory; asset dependencies, compatibility tests and player hardware/performance budgets remain pending. Mobile is later. See docs/technical-decisions-mahdiar/sessions/2026-09-15-CORE-ARCHITECTURE-RESPONSE.md; this does not authorize implementation or installation.
- Internet is a mandatory launch gate. Server-authoritative license/progress/results with a protected local transactional cache and graceful reconnect/pause is the agreed direction; exact login, token/grace duration, device policy and hosting remain pending. Local inference or periodic cloud jobs do not authorize offline launch.
- Mahdiar approved comprehensive in-game activity/content capture including free text, notes, revisions and model inputs/outputs for analysis/evaluation/dataset generation. Design it with an upfront real player-data notice distinct from the fictional employment contract. This is not authorization for off-game surveillance, microphone/camera/files, or actual data collection in the documentation phase. Blanket agreement does not confer unlimited legal rights: purposes, recipients, jurisdiction, retention, access and rights handling require explicit documentation/legal review (TD-004).
- Classify each new content package as AUTHORED (no runtime inference), LOCAL (bundled efficient on-device LLM) or CLOUD (rare advanced model tasks). Follow docs/content/ai/THREE-TIER-CONTENT-POLICY.md and maintain its routing register. More than 90% authored runtime interactions is a design target, not measured coverage. Elicit educational needs from Mohsen; local model/runtime/hardware and cloud provider/live-vs-batch/budget go to Mahdiar in TD-013/014. AI does not directly decide safety gates or final rewards.
- Modular, SOLID, versioned architecture is required. ASP.NET Core/.NET 10 LTS with a modular backend and async workers is the current evidence-backed assistant proposal, not an unqualified Mahdiar selection or demonstrated scale. Preserve the future human multiplayer vision as roadmap; real therapy is a separate product/legal/clinical scope, not implied V1 authorization.
- Documentation should be exhaustive within each defined release scope, nested by subsystem, with Markdown specifications covering system design, domain models, data storage, interfaces, failures and acceptance. The assistant may choose documentation language/format for clarity; explanation language must remain accessible to Mohsen. Completeness must be measured, not claimed from file count.
- Preserve agreed narrative: character creation, professional resume, applications to multiple clinics, RavanPlus interview and offer, orientation, supervisor readiness review, then first client.

## Continuity

- Mahdiar's closing instruction on 2026-09-15 defers model selection until an end-to-end review of the planned game content and a consolidated inventory of expected model tasks, especially LOCAL, are ready. During Mohsen discovery, record inputs, expected outputs, representative/edge examples, quality criteria, frequency, context size and fallback without choosing model names. TD-013/014 are deliberately deferred, not immediate questions or blockers for content work. Revisit candidates with Mahdiar after the workload is understood; do not start early model selection/installation or treat tentative tier assignments as final.
- Maintain clear scientific/content and technical work tracks, approval status, handoff notes, validation evidence and known gaps.
- Preserve a recoverable backup/checkpoint before material implementation changes. Backups must remain in the game workspace or a destination explicitly authorized for that purpose.
- Never describe syntax checks, ID checks or file existence checks as end-to-end gameplay or clinical validation.
