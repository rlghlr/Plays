const {onRequest}=require('firebase-functions/v2/https');
const {onSchedule}=require('firebase-functions/v2/scheduler');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,Timestamp}=require('firebase-admin/firestore');
const {createHash}=require('node:crypto');
const {validateInquiry,policyReady,expiresAfterThreeMonths}=require('./validation');
const policy=require('./contact-policy.json');
initializeApp();const db=getFirestore();
const origins=new Set(['https://playsplace.kr','https://www.playsplace.kr','https://plays-d9e4f.web.app','https://plays-d9e4f.firebaseapp.com']);
exports.submitInquiry=onRequest({region:'asia-northeast3',maxInstances:2,timeoutSeconds:30,memory:'256MiB',invoker:'public'},async(req,res)=>{
 res.set('Cache-Control','no-store');res.set('X-Content-Type-Options','nosniff');
 const origin=req.get('origin');
 if(origin&&!origins.has(origin))return res.status(403).json({message:'허용되지 않은 요청입니다.'});
 if(req.method==='GET')return res.json({...policy,enabled:policyReady(policy)});
 if(req.method!=='POST'){res.set('Allow','GET, POST');return res.status(405).json({message:'허용되지 않은 요청입니다.'});}
 if(!policyReady(policy))return res.status(503).json({message:'문의 접수를 준비 중입니다. 이메일로 문의해 주세요.'});
 if(!req.is('application/json')||Buffer.byteLength(JSON.stringify(req.body||{}))>20000)return res.status(400).json({message:'입력 내용을 확인해 주세요.'});
 const {data,errors}=validateInquiry(req.body);
 if(Object.keys(errors).length)return res.status(400).json({message:'입력 내용을 확인해 주세요.',errors});
 if(req.body.consentVersion!==policy.version)return res.status(409).json({message:'동의 내용이 변경되었습니다. 새로고침 후 다시 확인해 주세요.'});
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(req.body.requestId||''))return res.status(400).json({message:'새로고침 후 다시 시도해 주세요.'});
 const now=new Date(),expires=expiresAfterThreeMonths(now);
 const hour=Math.floor(now.getTime()/3600000);
 // Short-lived pseudonymous abuse counter. Never log body, email, phone or raw IP.
 const fingerprint=createHash('sha256').update(`${hour}:${req.ip||'unknown'}`).digest('hex');
 const limiter=db.collection('inquiryRateLimits').doc(fingerprint);
 const ref=db.collection('inquiries').doc(req.body.requestId);
 try{
  await db.runTransaction(async tx=>{
   const [existing,rate]=await Promise.all([tx.get(ref),tx.get(limiter)]);
   if(existing.exists)return;
   if((rate.data()?.count||0)>=5)throw new Error('RATE_LIMIT');
   tx.create(ref,{...data,status:'new',createdAt:Timestamp.fromDate(now),expiresAt:Timestamp.fromDate(expires),consentedAt:Timestamp.fromDate(now),consentVersion:policy.version,consentSnapshot:policy,source:'website-contact'});
   tx.set(limiter,{count:(rate.data()?.count||0)+1,expiresAt:Timestamp.fromMillis((hour+2)*3600000)});
  });
  return res.status(201).json({ok:true});
 }catch(error){if(error.message==='RATE_LIMIT')return res.status(429).json({message:'잠시 후 다시 접수해 주세요. 급한 문의는 이메일로 보내주세요.'});console.error('Inquiry storage failure',{code:error.code||'unknown'});return res.status(500).json({message:'접수하지 못했습니다. 잠시 후 다시 시도해 주세요.'});}
});
exports.purgeExpiredInquiries=onSchedule({schedule:'every 15 minutes',timeZone:'Asia/Seoul',region:'asia-northeast3',maxInstances:1,timeoutSeconds:120,memory:'256MiB'},async()=>{
 for(const collection of ['inquiries','inquiryRateLimits']){
  for(let page=0;page<20;page++){
   const snap=await db.collection(collection).where('expiresAt','<=',Timestamp.now()).limit(400).get();
   if(snap.empty)break;
   const batch=db.batch();for(const doc of snap.docs)batch.delete(doc.ref);await batch.commit();
  }
 }
});
