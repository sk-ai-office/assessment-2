import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, ArrowUpRight, Search, Users, Building2, ClipboardCheck, Check, Compass, FileText} from 'lucide-react';
import './submission.css';
import WalkthroughVideo from './WalkthroughVideo';

const CHAPTERS = [
  {label:'The purpose', title:'Start with a real problem.', text:'I wanted to build something useful enough to move a real government service forward.', detail:'First, find evidence of friction. Then build one connected example that people can actually use.'},
  {label:'01 · Problem discovery', title:'Make the evidence usable.', text:'A workspace for government employees to investigate service problems and choose a practical next step.', detail:'Public reports point to questions worth investigating. They do not establish prevalence, verify every account or decide policy.', href:'/discovery', action:'Explore problem discovery'},
  {label:'The choice', title:'Childcare stood out.', text:'Childcare access had the most individual evidence records in my research. I had also heard the frustration firsthand from families and providers.', detail:'Nine records across nine counted public accounts—the largest single topic in this collected sample. Those signals made childcare feel especially pressing to me; they do not rank every provincial need.', href:'/discovery?focus=childcare', action:'See the childcare evidence'},
  {label:'02 · Connected solution', title:'Follow the provider’s journey.', text:'First, become approved to provide care. Then, run the service and connect with families.', detail:'Three separate apps—Provider, Ministry and Family—share the same backend. The provider’s two stages connect the story.', href:'/walkthrough', action:'Try the connected walkthrough'},
  {label:'Stage 1 · Before approval', title:'Apply. Correct. Get a decision.', text:'The provider prepares an application. Ministry asks for a specific correction. The provider corrects and resubmits.', detail:'Private drafts stay private. Submitted history stays intact. A Ministry reviewer records a separate decision.', href:'/walkthrough?step=1', action:'Explore review and corrections'},
  {label:'Stage 2 · Operational', title:'Open intake. Connect with families.', text:'After approval, the provider confirms readiness and opens intake. A family finds the provider, reviews what to share and applies.', detail:'The provider responds. The family sees that same saved response. Ministry remains connected through submitted operating work and concerns.', href:'/walkthrough?step=2', action:'Follow the operating journey'},
  {label:'The path to a pilot', title:'Make implementation concrete.', text:'Working journeys, inspectable code and clear boundaries give a service team something specific to evaluate.', detail:'A government pilot still needs a named service owner, approved hosting, real identity and access controls, privacy and security review, operational support and testing with users.'}
];

export default function SubmissionStory(){
 const [step,setStep]=useState(0); const [audience,setAudience]=useState('provider');
 const [pending,setPending]=useState(false); const [notice,setNotice]=useState('');
 const title=useRef(null), frame=useRef(null), navigation=useRef(null), appReady=useRef(false), appBusy=useRef(false);
 const chapter=CHAPTERS[step], liveApp=step>=2&&step<=5;
 const screen=audience==='family'?'find':audience==='ministry'?'inbox':step===5?'overview':'licensing';
 const appSrc=`/${audience}?screen=${screen}&embedded=1&scenario=application`;
 function applyNavigation(intent){
  setNotice('');
  if(intent.kind==='role')setAudience(intent.audience);
  else {setStep(intent.step);setAudience('provider');}
 }
 function navigate(intent){
  if(navigation.current)return;
  if(liveApp&&appBusy.current){setNotice('The app is saving. Please wait a moment.');return;}
  if(liveApp&&appReady.current&&frame.current?.contentWindow){
   const requestId=crypto.randomUUID(); navigation.current={requestId,intent};setPending(true);
   setNotice('Finish any unsaved changes in the app to continue.');
   frame.current.contentWindow.postMessage({type:'childcare-preview:prepare-navigation',requestId},window.location.origin);
  }else applyNavigation(intent);
 }
 function cancelNavigation(){
  if(navigation.current)frame.current?.contentWindow?.postMessage({type:'childcare-preview:cancel-navigation',requestId:navigation.current.requestId},window.location.origin);
  navigation.current=null;setPending(false);setNotice('Keep exploring the app.');
 }
 useEffect(()=>{appReady.current=false;appBusy.current=false;},[appSrc,liveApp]);
 useEffect(()=>{
  const receive=event=>{
   if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;
   const data=event.data;
   if(data?.type==='childcare-preview:state'){appReady.current=true;appBusy.current=data.busy===true;}
   if(data?.type==='childcare-preview:navigation-ready'&&navigation.current?.requestId===data.requestId&&typeof data.ready==='boolean'){
    const {intent}=navigation.current;navigation.current=null;setPending(false);
    if(data.ready)applyNavigation(intent);else setNotice('You are still in this app. Keep editing when ready.');
   }
  };
  window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);
 },[]);
 useEffect(()=>{document.title='From evidence to a working service · Zaid Soomro';},[]);
 useEffect(()=>{title.current?.focus({preventScroll:true});},[step]);
 return <div className="packet"><a className="skip-link" href="#story">Skip to the story</a>
  <header className="packet-header"><a href="/" className="packet-brand"><Compass aria-hidden="true"/><span>Zaid Soomro<small>AI SOLUTIONS ARCHITECT · ASSESSMENT 2</small></span></a><nav aria-label="Submission"><a href="#watch">Watch video</a><a href="/discovery">Problem discovery</a><a href="/walkthrough">Childcare walkthrough</a><a href="#packet-files">Submission files</a></nav></header>
  <main id="story">
   <div className="packet-kicker">FROM PUBLIC EVIDENCE TO A WORKING SERVICE</div>
   <section className={`packet-stage${step>=1&&step<=5?' packet-stage-live':''}`} aria-label="Submission story">
    <div className="packet-story"><p className="packet-chapter">{chapter.label} <span>{step+1} / {CHAPTERS.length}</span></p><h1 ref={title} tabIndex={-1}>{chapter.title}</h1><p className="packet-lead">{chapter.text}</p><details className="packet-context" key={step}><summary>Context & limits</summary><p className="packet-detail">{chapter.detail}</p></details>{chapter.href&&<a className="packet-link" href={chapter.href}>{chapter.action}<ArrowUpRight aria-hidden="true"/></a>}<div className="packet-controls"><button onClick={()=>navigate({kind:'step',step:step-1})} disabled={step===0||pending}><ArrowLeft aria-hidden="true"/>Back</button><button className="packet-primary" disabled={pending} onClick={()=>navigate({kind:'step',step:(step+1)%CHAPTERS.length})}>{step===CHAPTERS.length-1?'Start again':'Continue the story'}<ArrowRight aria-hidden="true"/></button></div><div className="packet-dots" aria-label="Story chapters">{CHAPTERS.map((c,i)=><button key={c.label} aria-label={c.label} aria-current={i===step?'step':undefined} disabled={pending} onClick={()=>navigate({kind:'step',step:i})}><span/></button>)}</div>{notice&&<p className="packet-navigation-note" role="status">{notice}{pending&&<button onClick={cancelNavigation}>Cancel</button>}</p>}</div>
    <div className="packet-visual">{step===0?<EvidenceVisual step={step}/>:step===1?<div className="story-live-browser"><div className="story-live-bar"><span><i/>Problem discovery</span><a href="/discovery" target="_blank" rel="noopener noreferrer">Open full screen<ArrowUpRight aria-hidden="true"/></a></div><iframe src="/problem-discovery/index.html?embedded=1" title="Live problem discovery — try the original search and filters"/><p className="story-live-caption">Try the filters. Open a concern to inspect its evidence.</p></div>:liveApp?<div className="story-live-browser"><div className="story-live-bar"><span><i/>Childcare Connect</span><a href={`/${audience}?screen=${screen}`} target="_blank" rel="noopener noreferrer">Open full screen<ArrowUpRight aria-hidden="true"/></a></div><div className="story-app-tabs" role="group" aria-label="Choose a childcare app">{[['provider','Provider',Building2],['ministry','Ministry',ClipboardCheck],['family','Family',Users]].map(([id,label,Icon])=><button key={id} aria-pressed={audience===id} disabled={pending} onClick={()=>{if(audience!==id)navigate({kind:'role',audience:id});}}><Icon aria-hidden="true"/>{label}</button>)}</div><iframe ref={frame} src={appSrc} title={`Live ${audience} childcare app`}/><p className="story-live-caption">Real app · Fictional records · Saved progress stays connected.</p></div>:<PilotVisual/>}</div>
   </section>
   <WalkthroughVideo/>
   <section className="packet-parts" aria-label="Two parts of the submission"><a href="/discovery"><span className="part-number">01</span><div><small>FOR GOVERNMENT EMPLOYEES</small><h2>Discover the problem</h2><p>Inspect evidence. Choose what to investigate.</p></div><ArrowUpRight aria-hidden="true"/></a><a href="/walkthrough"><span className="part-number">02</span><div><small>FOR FAMILIES, PROVIDERS & MINISTRY STAFF</small><h2>Try the childcare solution</h2><p>Follow a provider from application to operating care.</p></div><ArrowUpRight aria-hidden="true"/></a></section>
   <section id="packet-files" className="packet-files"><div><p className="packet-kicker">THE REVIEWER’S STARTING POINT</p><h2>Open the working experience.</h2><p>Start with the apps, then inspect the two-page build record and source. The local prototype needs no external account.</p></div><div className="packet-file-links"><a href="/family"><Users aria-hidden="true"/>Family app<ArrowUpRight aria-hidden="true"/></a><a href="/provider"><Building2 aria-hidden="true"/>Provider app<ArrowUpRight aria-hidden="true"/></a><a href="/ministry"><ClipboardCheck aria-hidden="true"/>Ministry app<ArrowUpRight aria-hidden="true"/></a><a href="/packet/Build-record.pdf" target="_blank" rel="noopener noreferrer"><FileText aria-hidden="true"/>Two-page build record<ArrowUpRight aria-hidden="true"/></a><a href="https://github.com/sk-ai-office/assessment-2" target="_blank" rel="noopener noreferrer"><FileText aria-hidden="true"/>Source code on GitHub<ArrowUpRight aria-hidden="true"/></a><a href="https://github.com/sk-ai-office/assessment-2/blob/main/docs/Setup.md" target="_blank" rel="noopener noreferrer"><FileText aria-hidden="true"/>Setup instructions<ArrowUpRight aria-hidden="true"/></a></div></section>
  </main><footer className="packet-footer"><span>Independent prototype · Public research and fictional records only</span><a href="https://assessment.zaidsoomro.me/" target="_blank" rel="noopener noreferrer">Original dated submission</a></footer>
 </div>;
}
function EvidenceVisual({step}){return <div className="story-evidence"><div className="story-stamp"><Search aria-hidden="true"/>A CONCRETE STARTING POINT</div><div className="story-evidence-card"><span>Listen</span><strong>Public service concerns</strong><p>28 researched topics · 80 evidence records</p><small>Research snapshot: November 25, 2026</small></div><div className="story-line"/><div className="story-evidence-card"><span>Investigate</span><strong>{step===2?'Childcare access & communication':'Evidence → limitation → next step'}</strong><p>{step===2?'A reason to test clearer handoffs.':'Government employees choose where to look closer.'}</p></div><div className="story-line"/><div className="story-evidence-card accent"><span>Build</span><strong>One complete example journey</strong><p>Provider → Ministry → Families</p></div><p className="story-quiet">A targeted review, not a representative survey. Software cannot create childcare spaces.</p></div>}
function PilotVisual(){return <div className="story-pilot"><div className="story-stamp">A PRACTICAL GOVERNMENT HANDOFF</div><section><h2>Working now</h2><p><Check aria-hidden="true"/>Three connected apps</p><p><Check aria-hidden="true"/>Consent, review and response journeys</p><p><Check aria-hidden="true"/>Source code and automated checks</p></section><section><h2>Before a real pilot</h2><p>Service ownership & user testing</p><p>Identity, privacy & security approval</p><p>Approved hosting, support & integration</p></section><p className="story-quiet">Intended outcomes: less repeat entry, clearer next steps and less rework. Benefits still need measurement.</p></div>}
