import authored from './phaseFourAuthored/P4-STORY-MAH-CONF-01.json';
import type {P4Answer,P4Frame,P4Privacy,P4Choice} from './phaseFourTypes';

export const p4PrivacyScript=authored;
export function p4PrivacyDerived(answers:P4Answer[]){
 const facts=Object.assign({},...answers.map(a=>a.effects??{}));
 return {disclosed:facts.privacyDirectDisclosure===true,implicitDisclosure:facts.privacyImplicitDisclosure===true,responseHandled:facts.privacyResponseHandled===true,patientInformed:facts.patientInformed===true};
}
export function p4PrivacyFrames(privacy:Pick<P4Privacy,'answers'>):P4Frame[]{
 const frames:P4Frame[]=[];
 let breach=false;
 for(const turn of authored.turns){
  if(breach)break;
  const choices:P4Choice[]=turn.choices.map(c=>{
   const actual=c.effects.includes('stop_further_disclosure_now');
   const direct=actual&&(turn.id.endsWith('D01')||turn.id.endsWith('D04'));
   return {id:c.id,text:c.text,reply:c.reply,quality:c.quality as P4Choice['quality'],reason:c.supervisorReason,alternative:c.supervisorAlternative,branchId:'privacy-authored',effects:actual?{[direct?'privacyDirectDisclosure':'privacyImplicitDisclosure']:true}:{}};
  });
  const frame:P4Frame={id:turn.id,turnId:turn.id,kind:'decision',phase:turn.phase,therapistText:'',cue:turn.cue,choices,branchId:'privacy-authored'};
  frames.push(frame);
  const answer=privacy.answers.find(a=>a.frameId===turn.id);
  if(!answer)return frames;
  const chosen=choices.find(c=>c.id===answer.choiceId);
  breach=chosen?.effects?.privacyDirectDisclosure===true||chosen?.effects?.privacyImplicitDisclosure===true;
 }
 if(breach){
  frames.push({id:'P4-CONF-STOP',turnId:'P4-CONF-STOP',kind:'exchange',phase:'incident-response',branchId:'breach-response',therapistText:authored.incidentResponse.immediateTherapistText,cue:'همکار پذیرش برای پایان گفت‌وگو همراهی می‌کند. درخواست‌کننده اطلاعات بیشتری دریافت نمی‌کند.',choices:[]});
  if(!privacy.answers.some(a=>a.frameId==='P4-CONF-STOP'))return frames;
  frames.push({id:'P4-CONF-LEAD',turnId:'P4-CONF-LEAD',kind:'exchange',phase:'incident-response',branchId:'breach-response',therapistText:'متن دقیق پاسخ و دامنه اطلاعات گفته‌شده را همین حالا به مسئول مرکز گزارش می‌دهم.',cue:`دکتر شعبانی: «${authored.incidentResponse.leadText}»`,choices:[],effects:{privacyResponseHandled:true}});
 }
 return frames;
}
export function p4PrivacyNotification(privacy:P4Privacy):string {
 const variants=authored.incidentResponse.patientNotificationVariants;
 const first=privacy.answers.find(a=>a.effects?.privacyDirectDisclosure||a.effects?.privacyImplicitDisclosure);
 if(!first)return variants.preserved_confidentiality;
 if(privacy.implicitDisclosure)return `${variants.implied_clinical_confirmation}\nجمله دقیق گفته‌شده: «${first.therapistText}»`;
 const content=first.choiceId?.endsWith('D01-C')||first.turnId.endsWith('D04');
 return `${content?variants.content_breach:variants.status_only_breach}\nجمله دقیق گفته‌شده: «${first.therapistText}»`;
}
