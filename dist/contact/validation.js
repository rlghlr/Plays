'use strict';
function phoneDigits(value){return String(value).replace(/[^0-9]/g,'').slice(0,11);}
function formatPhone(value){const d=phoneDigits(value);return d.length<=3?d:d.length<=7?d.slice(0,3)+'-'+d.slice(3):d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7);}

function validateInquiry(input) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {errors:{form:'올바른 문의를 입력해 주세요.'}};
  const text = key => typeof input[key] === 'string' ? input[key].trim().normalize('NFC') : '';
  const company = text('company');
  if(company.length>100 || (company && (!/[\p{L}\p{N}]/u.test(company) || !/^[\p{L}\p{M}\p{N} &().,'’·_+\/-]+$/u.test(company)))) errors.company='회사명은 문자·숫자와 회사명에 쓰이는 기호로 100자 이내 입력해 주세요.';
  const name = text('name');
  // Unicode letters/marks support Korean and international names; no digits or markup.
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .’'·-]{0,49}$/u.test(name)) errors.name='이름은 문자·공백 등으로 1~50자 이내 입력해 주세요.';
  const phone=typeof input.phone==='string'?input.phone:'';
  if(!/^010[0-9]{8}$/.test(phone)) errors.phone='010으로 시작하는 숫자 11자리만 입력해 주세요.';
  const email=text('email');
  const [local,domain,...extra]=email.split('@');
  if(email.length>254 || !local || local.length>64 || !domain || extra.length || !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..') || !/^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(domain)) errors.email='올바른 이메일 주소를 입력해 주세요.';
  const message=text('message');
  if(message.length<10 || message.length>3000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(message)) errors.message='문의 내용은 10~3,000자로 입력해 주세요.';
  if(input.privacyConsent!==true) errors.privacyConsent='개인정보 수집·이용에 동의해 주세요.';
  if(input.thirdPartyConsent!==true) errors.thirdPartyConsent='개인정보 제3자 제공에 동의해 주세요.';
  if(company && input.companyConsent!==true) errors.companyConsent='회사명 수집·이용에 동의하거나 회사명 입력란을 비워 주세요.';
  for(const key of ['companyConsent','marketingConsent','marketingSmsConsent','marketingEmailConsent'])if(typeof input[key]!=='boolean') errors[key]='선택 동의 여부를 확인해 주세요.';
  if((input.marketingSmsConsent===true||input.marketingEmailConsent===true)&&input.marketingConsent!==true) errors.marketingConsent='광고 수신을 원하면 마케팅 목적 개인정보 이용에도 동의해 주세요. 원하지 않으면 수신 매체를 해제해 주세요.';
  if(text('website')) errors.form='접수할 수 없습니다. 이메일로 문의해 주세요.';
  return {errors,data:{company,name,phone,email:email.replace(/@.*/, '@'+(domain||'').toLowerCase()),message,privacyConsent:input.privacyConsent===true,thirdPartyConsent:input.thirdPartyConsent===true,companyConsent:Boolean(company)&&input.companyConsent===true,marketingConsent:input.marketingConsent===true,marketingSmsConsent:input.marketingSmsConsent===true,marketingEmailConsent:input.marketingEmailConsent===true}};
}
function policyReady(policy) {
  const t=policy.thirdParty;
  return policy.enabled===true && policy.retentionMonths===3 && t?.required===true &&
    typeof t.recipient==='string' && t.recipient.trim().length>0 &&
    typeof t.purpose==='string' && t.purpose.trim().length>0 &&
    Array.isArray(t.items) && t.items.length>0 && t.retentionMonths===3 &&
    typeof t.necessity==='string' && t.necessity.trim().length>0 &&
    typeof t.refusalConsequence==='string' && t.refusalConsequence.trim().length>0;
}
function expiresAfterThreeMonths(date) {
  const out=new Date(date.getTime()+9*3600000);const day=out.getUTCDate();out.setUTCDate(1);out.setUTCMonth(out.getUTCMonth()+3);
  const end=new Date(Date.UTC(out.getUTCFullYear(),out.getUTCMonth()+1,0)).getUTCDate();out.setUTCDate(Math.min(day,end));return new Date(out.getTime()-9*3600000);
}
if(typeof module!=='undefined') module.exports={validateInquiry,policyReady,expiresAfterThreeMonths,phoneDigits,formatPhone};
else globalThis.PlaysValidation={validateInquiry,phoneDigits,formatPhone};
