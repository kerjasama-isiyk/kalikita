import mapping from './content-compatibility.json';
const compatible=new Set(mapping.compatibleIds);
export const compatibleQuestion=(id:string)=>compatible.has(id);
export function compatibleEvidence(e:{contentVersion:string;policyVersion:string;questionId:string},version:string,policy:string){return e.policyVersion===policy&&(e.contentVersion===version||(version===mapping.to&&e.contentVersion===mapping.from&&compatibleQuestion(e.questionId)));}
export const rewardVersion=(x:{contentVersion:string;policyVersion:string})=>x.policyVersion==='1.1.2'&&['1.1.2','1.1.4'].includes(x.contentVersion);
export function compatibleDiagnostic(s:{contentVersion:string;policyVersion:string;status:string;queue:string[]},version:string,policy:string){return s.policyVersion===policy&&(s.contentVersion===version||(version===mapping.to&&s.contentVersion===mapping.from&&['completed','active','paused'].includes(s.status)&&s.queue.every(compatibleQuestion)));}
