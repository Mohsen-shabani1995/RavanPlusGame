// Lightweight review prototype. Scientific review remains a separate workflow.
export type P4CaseId = 'ARA'|'SHI'|'ROZ'|'FAR'|'NIM'|'PAR'|'SAM'|'NEG'|'MAH'|'HAM'|'MAR';
export type P4EntryStatus = 'completed'|'partial'|'notDone'|'notAgreed'|'unknown';
export type P4Quality = 'appropriate'|'partial'|'problematic';
export type P4CareStatus = 'active_targeted'|'active_shared_care'|'spaced_review'|'ended_with_return_plan'|'transfer_pending'|'transferred_with_receipt'|'disengaged_outcome_unknown'|'paused_medical'|'paused_safety'|'unknown_legacy';
export type P4Note = {report:string;understanding:string;remaining:string;nextPlan:string};
export type P4TaskAgreement = {status:'agreed'|'declined'|'pending'|'unknown';text:string;sourceId?:string};
export type P4CaseState = {status:P4CareStatus;agreement:P4TaskAgreement;lastEncounterId?:string;intervalDays?:number;nextDueDay?:number;nextChapterDueDay?:number;appointmentAgreed?:boolean;continuationPaused?:boolean;transferRequested?:boolean;reason?:string};
export type P4History = {id:string;caseId:string;client:string;chapter:number;label:string;note:P4Note;fixture:boolean;at?:string;kind?:'session'|'addendum'|'closure';provenance?:string;revisions?:{note:P4Note;at:string;reason?:string}[]};
export type P4InheritedReview = {id:string;caseId:string;client:string;chapter:number;week?:number;label:string;text:string;kind:'case-supervision'|'case-learning';at?:string};
export type P4Growth = {id:string;chapter:number;week?:number;label:string;text:string;at?:string};
export type P4FinanceEntry = {id:string;chapter:number;label:string;kind:'session'|'expense'|'webinar';gross:number;center:number;net:number;unit:'game-credit';origin:'recorded-ledger'|'completed-visit'};
export type P4Source = {id:string;name:string;gender:'man'|'woman';avatar?:string;fixture:boolean;history:P4History[];supervisionHistory:P4InheritedReview[];growthHistory:P4Growth[];finance:P4FinanceEntry[];caseStates:Record<string,P4CaseState>;externalContactCounts?:Record<string,number>;niloufar:string;kamran:string;skills:string[];resume?:Record<string,unknown>;sourceChapter3Key?:string};
export type P4Encounter = {id:string;caseId:P4CaseId;client:string;day:number;time:string;durationMinutes:45;conditional:boolean;focus:string;raw:Record<string,any>};
export type P4CaseMeta = {id:P4CaseId;name:string;image:string;intake:string;details:Record<string,string>;focus:string;arrivalDay:number};
export type P4Choice = {id:string;text:string;reply:string;quality:P4Quality;reason:string;alternative:string;effects?:Record<string,string|boolean|number>;branchId?:string};
export type P4Frame = {id:string;turnId:string;kind:'exchange'|'decision';phase:string;therapistText:string;cue:string;choices:P4Choice[];branchId:string;followup?:string;effects?:Record<string,string|boolean|number>};
export type P4Answer = {frameId:string;turnId:string;choiceId?:string;phase:string;cue:string;therapistText:string;patientText:string;followup?:string;quality?:P4Quality;reason:string;alternative:string;branchId:string;effects?:Record<string,string|boolean|number>;at:string};
export type P4DialogueContext = {revision?:'p4-r233'|'p4-r236'|'p4-r237';entryStatus:P4EntryStatus;priorAgreement:P4TaskAgreement;answers:P4Answer[];facts:Record<string,string|boolean|number>;caseState:P4CaseState;privacy?:P4Privacy;seed:string};
export type P4Draft = {encounterId:string;revision:'p4-r233'|'p4-r236'|'p4-r237';view:'chart'|'session'|'note';reviewed:boolean;goal:string;entryStatus:P4EntryStatus;priorAgreement:P4TaskAgreement;answers:P4Answer[];facts:Record<string,string|boolean|number>;contextSnapshot?:{facts:Record<string,string|boolean|number>;caseState:P4CaseState;privacy?:P4Privacy};personalNote:string;note:P4Note;startedAt:string;seed:string};
export type P4Attempt = P4Draft & {completedAt:string;sessionNumber:number;agreement:P4TaskAgreement;careStatus:P4CareStatus;contactKind?:'therapy'|'coordination'};
export type P4Review = {week:number;reviewedIds:string[];caseNotes:Record<string,string>;casePlans:Record<string,string>;therapistNote:string;answers:Record<string,string>;completedAt?:string;page?:number};
export type P4Privacy = {started:boolean;answers:P4Answer[];completedAt?:string;disclosed:boolean;implicitDisclosure:boolean;responseHandled:boolean;patientInformed:boolean;note:string;page?:number};
export type P4Post = {id:string;day:number;title:string;text:string;publishedAt?:string};
export type P4Save = {version:1;revision:'p4-r234';fixture:boolean;source:P4Source;opening:number;openingDone:boolean;activeView:string;attempts:P4Attempt[];drafts:Record<string,P4Draft>;reviews:P4Review[];reviewDrafts:Record<number,P4Review>;caseStates:Record<string,P4CaseState>;readNotices:string[];chapterDone:boolean;endingPage:number;recordRevisions:{encounterId:string;note:P4Note;at:string;reason?:string}[];privacy?:P4Privacy;posts:P4Post[];professional?:Record<string,P4ProfessionalDraft>;medicalEvents:Record<string,boolean>;medicalReceipt?:{day:16;reviewedDay:number;requestedByEncounter:string;reviewedAt:string;scope:'farhad-bounded-activity-r233'};earnedResumeSkills:string[];continuation?:P4Continuation;updatedAt:string;runId:string};
export type P4Update = (fn:(save:P4Save)=>P4Save)=>void;
export type P4ContinuationCase = {caseId:P4CaseId;status:P4CareStatus;lastEncounterId?:string;lastChapter4Day?:number;sessionNumber?:number;chapter5Day?:number;intervalDays?:number;reason:string;note?:P4Note;agreement:P4TaskAgreement;supervisionNoteIds:string[]};
export type P4Continuation = {createdAt:string;sourceRunId:string;revision:'p4-r234';caseDue:P4ContinuationCase[];reviewWeeks:number[];growthNoteIds:string[]};


export type P4ProfessionalChoice={nodeId:string;choiceId:string;text:string;feedback:string;appropriate:boolean;at:string};
export type P4ProfessionalDraft={postId:string;titleChoiceId?:string;reviewedCardIds:string[];boundaryConfirmed:boolean;learningReviewed:boolean;commentAnswers:Record<string,string>;history:P4ProfessionalChoice[];publishedAt?:string;publishedDay?:number;page?:number};
