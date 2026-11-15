# RavanPlusGame project rules

## Workspace and knowledge access

- Game development, generated outputs, documentation, tests and backups belong in `D:\work\RavanPlusGame`.
- `D:\work\پایگاه دانش` is strictly READ-ONLY by the user's explicit instruction, even if tool permissions technically allow writes.
- Never create, edit, delete, rename, move, format or generate files inside the knowledge-base directory. Do not run tools there that could produce caches, logs or other side effects. Read relevant sources as needed; write all derived artifacts in the game workspace.
- Preserve existing files. Do not silently reorganize or overwrite imported assets.

## Responsibilities and approvals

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
- Mahdiar approved Unreal Engine as the production engine and an installable Windows game as the first release; mobile is a later phase. Exact Unreal version, C++/Blueprint split, Blender/MetaHuman dependencies, performance targets and remaining architecture are not yet approved.
- Mahdiar requires internet connectivity as a mandatory launch gate and online capabilities for license, player and results tracking. This supersedes the previous offline-first proposal. Mid-session disconnect behavior, entitlement protocol, personal data scope/retention, providers and live AI remain pending; do not infer unlimited surveillance or authorization to collect real user data from this requirement.
- Documentation should be exhaustive within each defined release scope, nested by subsystem, with Markdown specifications covering system design, domain models, data storage, interfaces, failures and acceptance. The assistant may choose documentation language/format for clarity; explanation language must remain accessible to Mohsen. Completeness must be measured, not claimed from file count.
- Preserve agreed narrative: character creation, professional resume, applications to multiple clinics, RavanPlus interview and offer, orientation, supervisor readiness review, then first client.

## Continuity

- Maintain clear scientific/content and technical work tracks, approval status, handoff notes, validation evidence and known gaps.
- Preserve a recoverable backup/checkpoint before material implementation changes. Backups must remain in the game workspace or a destination explicitly authorized for that purpose.
- Never describe syntax checks, ID checks or file existence checks as end-to-end gameplay or clinical validation.
