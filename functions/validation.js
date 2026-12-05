'use strict';
function validateInquiry(input) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {errors:{form:'올바른 문의를 입력해 주세요.'}};
  const text = key => typeof input[key] === 'string' ? input[key].trim().normalize('NFC') : '';
  const company = text('company');
  if(company.length>100 || /[<>\u0000-\u001F\u007F]/.test(company)) errors.company='회사명은 특수 제어문자 없이 100자 이내로 입력해 주세요.';
  const name = text('name');
  // Unicode letters/marks support Korean and international names; no digits or markup.
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .’'·-]{0,49}$/u.test(name)) errors.name='이름은 문자·공백 등으로 1~50자 이내 입력해 주세요.';
  const rawPhone=text('phone');
  let phone=rawPhone.replace(/[\s()-]/g,'');
  if(phone.startsWith('+82')) phone='0'+phone.slice(3);
  if(!/^010\d{8}$/.test(phone) || !/^[+\d\s()-]+$/.test(rawPhone)) errors.phone='010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요.';
  const email=text('email');
  const [local,domain,...extra]=email.split('@');
  if(email.length>254 || !local || local.length>64 || !domain || extra.length || !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..') || !/^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(domain)) errors.email='올바른 이메일 주소를 입력해 주세요.';
  const message=text('message');
  if(message.length<10 || message.length>3000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(message)) errors.message='문의 내용은 10~3,000자로 입력해 주세요.';
  if(input.privacyConsent!==true) errors.privacyConsent='개인정보 수집·이용에 동의해 주세요.';
  if(input.thirdPartyConsent!==true) errors.thirdPartyConsent='개인정보 제3자 제공에 동의해 주세요.';
  if(typeof input.marketingConsent!=='boolean') errors.marketingConsent='마케팅 수신 동의 여부를 확인해 주세요.';
  if(text('website')) errors.form='접수할 수 없습니다. 이메일로 문의해 주세요.';
  return {errors,data:{company,name,phone,email:email.replace(/@.*/, '@'+(domain||'').toLowerCase()),message,privacyConsent:input.privacyConsent===true,thirdPartyConsent:input.thirdPartyConsent===true,marketingConsent:input.marketingConsent===true}};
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
if(typeof module!=='undefined') module.exports={validateInquiry,policyReady,expiresAfterThreeMonths};
else globalThis.PlaysValidation={validateInquiry};
