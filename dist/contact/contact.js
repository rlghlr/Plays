import './validation.js?v=5';
const dialog=document.querySelector('#inquiry-dialog');
let opener=null,oldOverflow='';
function openInquiry(trigger){if(dialog.open)return;opener=trigger||document.activeElement;oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();dialog.querySelector('.modal-close').focus();}
function closeInquiry(){dialog.close();document.body.style.overflow=oldOverflow;}
dialog.addEventListener('cancel',event=>{event.preventDefault();closeInquiry();});
dialog.querySelector('.modal-close').addEventListener('click',closeInquiry);
dialog.addEventListener('close',()=>{if(dialog.open)return;document.body.style.overflow=oldOverflow;if(opener instanceof HTMLElement)opener.focus();if(new URL(location.href).searchParams.has('inquiry')){const url=new URL(location.href);url.searchParams.delete('inquiry');history.replaceState(null,'',url);}});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeInquiry();});
document.querySelectorAll('a[href="/contact/"]').forEach(link=>{link.setAttribute('aria-haspopup','dialog');link.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();openInquiry(link);});});
if(new URL(location.href).searchParams.get('inquiry')==='1')openInquiry();
const form=document.querySelector('#inquiry-form');
const button=document.querySelector('#submit-button');
const status=document.querySelector('#form-status');
let ready=false,version='',requestId=crypto.randomUUID();
const fields=['company','name','phone','email','message'];
function payload(){const data=Object.fromEntries(new FormData(form));data.phone=PlaysValidation.phoneDigits(data.phone||'');for(const k of ['privacyConsent','companyConsent','thirdPartyConsent','marketingConsent','marketingSmsConsent','marketingEmailConsent'])data[k]=form.elements[k].checked;return data;}
function errorsFor(errors){for(const name of fields){const message=errors[name]||'';document.getElementById(name+'-error').textContent=message;form.elements[name].setAttribute('aria-invalid',String(Boolean(message)));}document.querySelector('#consent-error').textContent=errors.privacyConsent||errors.companyConsent||errors.thirdPartyConsent||errors.marketingConsent||errors.marketingSmsConsent||errors.marketingEmailConsent||'';status.textContent=errors.form||'';}
function validateField(name){const errors=PlaysValidation.validateInquiry(payload()).errors;document.getElementById(name+'-error').textContent=errors[name]||'';form.elements[name].setAttribute('aria-invalid',String(Boolean(errors[name])));}
function formatPhoneInput(input){
 const count=input.value.slice(0,input.selectionStart).replace(/[^0-9]/g,'').length;
 input.value=PlaysValidation.formatPhone(input.value);
 let position=0,digits=0;
 while(position<input.value.length && digits<Math.min(count,11)){if(/[0-9]/.test(input.value[position]))digits++;position++;}
 input.setSelectionRange(position,position);
}
for(const name of fields){
 const input=form.elements[name];
 input.addEventListener('input',event=>{if(event.isComposing)return;if(name==='phone')formatPhoneInput(input);validateField(name);});
 input.addEventListener('compositionend',()=>{if(name==='phone')formatPhoneInput(input);validateField(name);});
 input.addEventListener('blur',()=>validateField(name));
}
form.elements.phone.addEventListener('beforeinput',event=>{
 const input=event.currentTarget,start=input.selectionStart,end=input.selectionEnd;
 if(start!==end)return;
 if(event.inputType==='deleteContentBackward' && input.value[start-1]==='-'){
  event.preventDefault();input.setRangeText('',Math.max(0,start-2),start,'start');formatPhoneInput(input);validateField('phone');
 }else if(event.inputType==='deleteContentForward' && input.value[start]==='-'){
  event.preventDefault();input.setRangeText('',start,Math.min(input.value.length,start+2),'start');formatPhoneInput(input);validateField('phone');
 }
});
form.elements.phone.addEventListener('paste',event=>{
 event.preventDefault();const input=event.currentTarget;
 const pasted=event.clipboardData.getData('text').replace(/[^0-9]/g,'');
 input.setRangeText(pasted,input.selectionStart,input.selectionEnd,'end');formatPhoneInput(input);validateField('phone');
});
function syncCompanyConsent(){const empty=!form.elements.company.value.trim();document.querySelector('#company-consent-row').hidden=empty;if(empty)form.elements.companyConsent.checked=false;}
form.elements.company.addEventListener('input',syncCompanyConsent);
syncCompanyConsent();
for(const key of ['privacyConsent','companyConsent','thirdPartyConsent','marketingConsent','marketingSmsConsent','marketingEmailConsent'])form.elements[key].addEventListener('change',()=>{const {errors}=PlaysValidation.validateInquiry(payload());document.querySelector('#consent-error').textContent=errors.companyConsent||errors.marketingConsent||errors.marketingSmsConsent||errors.marketingEmailConsent||'';});
form.elements.message.addEventListener('input',()=>{document.querySelector('#counter').textContent=`${form.elements.message.value.length.toLocaleString()} / 3,000`;});
async function init(){try{const draft=await fetch('/contact/policy.json',{cache:'no-store'});if(!draft.ok||!(await draft.json()).enabled)return;const r=await fetch('/api/inquiries',{cache:'no-store'});if(!r.ok)return;const p=await r.json();if(!p.enabled)return;version=p.version;const box=document.querySelector('#third-party-details');box.replaceChildren();for(const text of [`제공받는 자: ${p.thirdParty.recipient}`,`제공 목적: ${p.thirdParty.purpose}`,`제공 항목: ${p.thirdParty.items.join(', ')}`,'보유기간: 접수일로부터 최대 3개월. 목적 달성 또는 동의 철회로 불필요해지면 먼저 파기합니다.',`동의 거부 권리 및 불이익: ${p.thirdParty.refusalConsequence}`]){const line=document.createElement('p');line.textContent=text;box.append(line);}form.elements.thirdPartyConsent.disabled=false;ready=true;button.disabled=false;button.firstElementChild.textContent='문의 보내기';document.querySelector('#availability').hidden=true;}catch{/* Remain closed until the verified policy is available. */}}
form.addEventListener('submit',async event=>{event.preventDefault();if(!ready)return;const input=payload();const {errors}=PlaysValidation.validateInquiry(input);errorsFor(errors);if(Object.keys(errors).length){const first=fields.find(k=>errors[k]);if(first)form.elements[first].focus();else {const key=['privacyConsent','companyConsent','thirdPartyConsent','marketingConsent','marketingSmsConsent','marketingEmailConsent'].find(k=>errors[k]);if(key)form.elements[key].focus();}return;}button.disabled=true;button.firstElementChild.textContent='접수 중…';status.textContent='';try{const response=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...input,requestId,consentVersion:version}),signal:AbortSignal.timeout(20000)});const result=await response.json();if(!response.ok){if(result.errors)errorsFor(result.errors);throw new Error(result.message||'접수하지 못했습니다. 잠시 후 다시 시도해 주세요.');}form.reset();form.hidden=true;const success=document.querySelector('#success');success.hidden=false;success.focus();requestId=crypto.randomUUID();}catch(error){status.textContent=error.name==='TimeoutError'?'응답이 지연되고 있습니다. 다시 누르면 동일한 접수 건으로 확인합니다.':error.message;button.disabled=false;button.firstElementChild.textContent='문의 보내기';}});
init();
