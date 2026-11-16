/** Data foundations only. None of these systems is enabled in this review build.
 * Activation needs a separate authored/reviewed package; a restored save or query flag
 * cannot activate payments, assessments, rewards or workload gates.
 */
export type P4DeferredFeatureId='educationAndAssessment'|'capacityAndWorkload'|'courseSales'|'memberDiscount'|'storyGift';
export type P4DeferredFeature={enabled:false;status:'deferred';capabilities:readonly string[];activationRequires:readonly string[]};
export const p4DeferredFeatureRegistry:Readonly<Record<P4DeferredFeatureId,P4DeferredFeature>>=Object.freeze({
 educationAndAssessment:Object.freeze({enabled:false,status:'deferred',capabilities:Object.freeze(['library','freeLessons','structuredPractice','assessmentIntroduction','exactAssessmentAdministration']),activationRequires:Object.freeze(['reviewed versioned lesson and assessment definitions','exact instructions/scoring/source match','questionnaire rights and distribution scope record','end-to-end review'])}),
 capacityAndWorkload:Object.freeze({enabled:false,status:'deferred',capabilities:Object.freeze(['caseCapacity','workload','contractChange','roomRental','clinicReadiness']),activationRequires:Object.freeze(['approved progression rules','versioned contracts and accounting rules','non-blocking migration from existing calendars'])}),
 courseSales:Object.freeze({enabled:false,status:'deferred',capabilities:Object.freeze(['optionalCourseCatalog','purchase','courseEntitlement']),activationRequires:Object.freeze(['real approved course information','separate technical/payment integration decision','price/currency/refund information','verified entitlement handling'])}),
 memberDiscount:Object.freeze({enabled:false,status:'deferred',capabilities:Object.freeze(['playerMembershipId','fivePercentDiscount']),activationRequires:Object.freeze(['eligible course rules','membership verification','server validation and non-stacking policy'])}),
 storyGift:Object.freeze({enabled:false,status:'deferred',capabilities:Object.freeze(['voluntaryStoryClaim','inGameCreditGift']),activationRequires:Object.freeze(['approved verification method','consent and data-minimisation rules','one-claim rules','game-credit-only ledger entry'])})
});

export type P4LessonDefinition={id:string;version:string;title:string;access:'free'|'optional-paid';learningGoals:string[];sourceRefs:string[];reviewStatus:'draft'|'reviewed';bodyRef?:string;practiceIds:string[]};
export type P4AssessmentDefinition={id:string;version:string;title:string;purpose:string;indications:string[];limits:string[];population:string;language:string;rightsRecordRef:string;sourceRef:string;introductionRef:string;instructionsRef:string;itemsRef:string;scoringRef:string;reviewStatus:'draft'|'reviewed'};
export type P4AssessmentRecord={id:string;caseId:string;assessmentId:string;version:string;introducedAt?:string;assignedReason:string;consent:'unknown'|'agreed'|'declined';responses:Record<string,string|number>;startedAt?:string;completedAt?:string;score?:{definitionVersion:string;values:Record<string,number>;computedAt:string};interpretationNote:string};
export type P4LearningRecord={id:string;lessonId:string;version:string;openedAt?:string;completedAt?:string;practiceResponses:Record<string,string>;feedbackReviewedIds:string[];reflection:string};
export type P4CapacityPlan={id:string;effectiveStoryDay:number;agreedCaseLimit?:number;visitSlots:{day:number;time:string;durationMinutes:number}[];recordAndSupervisionMinutes:number;workloadSelfReport?:string;reason:string};
export type P4CareerContract={id:string;effectiveStoryDay:number;kind:'revenue-share'|'room-rent'|'clinic';playerSharePercent?:number;centerSharePercent?:number;rentGameCredit?:number;sourceDecisionRef:string};
export type P4CourseOffer={id:string;version:string;title:string;provider:string;learningGoals:string[];realPrice?:{amount:number;currency:string};publicUrl?:string;status:'information-pending'|'reviewed';optional:true};
export type P4CourseOrder={id:string;courseId:string;version:string;status:'draft'|'pending'|'verified'|'cancelled'|'refunded';verifiedReceiptRef?:string;entitlementId?:string;discountRuleId?:string};
export type P4DiscountRule={id:string;percentage:5;eligibleCourseIds:string[];membershipIdRef?:string;validFrom?:string;validTo?:string;stacking:'pending'|'not-stackable';verification:'not-configured'|'verified'};
export type P4StoryGiftClaim={id:string;campaignId:string;status:'draft'|'submitted'|'verified'|'declined';evidenceRef?:string;rewardGameCredit?:number;ledgerEntryId?:string;consentRecordedAt?:string};
export type P4DeferredFoundationState={schemaVersion:1;enabled:false;education:{lessons:P4LessonDefinition[];assessments:P4AssessmentDefinition[];learningRecords:P4LearningRecord[];assessmentRecords:P4AssessmentRecord[]};workload:{plans:P4CapacityPlan[];contracts:P4CareerContract[]};commerce:{courses:P4CourseOffer[];orders:P4CourseOrder[];discountRules:P4DiscountRule[];storyClaims:P4StoryGiftClaim[]}};

export function p4CreateDeferredFoundation():P4DeferredFoundationState{return{schemaVersion:1,enabled:false,education:{lessons:[],assessments:[],learningRecords:[],assessmentRecords:[]},workload:{plans:[],contracts:[]},commerce:{courses:[],orders:[],discountRules:[],storyClaims:[]}};}
export function p4DeferredEnabled(_feature:unknown,_restoredFlag?:unknown):false{return false;}
export function p4DeferredNavigation():never[]{return[];}
export function p4RequestDeferredAction<T>(state:T,feature:unknown,_payload?:unknown):{ok:false;reason:'feature-deferred';state:T;feature?:P4DeferredFeatureId}{
 return{ok:false,reason:'feature-deferred',state,feature:typeof feature==='string'&&feature in p4DeferredFeatureRegistry?feature as P4DeferredFeatureId:undefined};
}
