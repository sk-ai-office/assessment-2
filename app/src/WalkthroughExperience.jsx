import {useCallback, useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Building2, CheckCircle2, ClipboardCheck, Compass, FileCheck2, FileText, LayoutDashboard, MessageSquare, Search, Send, ShieldCheck, Users} from 'lucide-react';
import {api} from './api';
import {Button, Modal} from './ui';
import {TOUR_STEPS as APP_STEPS, QUICK_STEPS as APP_QUICK_STEPS} from './PreviewGuide';
import DesignStory from './DesignStory';
import FamilyJourney from './FamilyJourney';
import './walkthrough.css';

const FAMILY_HEADERS = {'X-Demo-Account': 'family-morgan'};
// Follow the provider from preparation into operations; the app picker remains family-first.
const STORY_ORDER = [2, 3, 4, 0, 1, 5, 6, 7, 8, 9];
const TOUR_STEPS = STORY_ORDER.map(index => APP_STEPS[index]);
const QUICK_STEPS = STORY_ORDER.map(index => APP_QUICK_STEPS[index]);
const APPS = [
  {id: 'family', label: 'Family', screen: 'find', icon: Users, idea: 'Find care. Apply. Stay informed.', detail: 'Search providers, choose what to share and follow your applications.'},
  {id: 'provider', label: 'Provider', screen: 'overview', icon: Building2, idea: 'Prepare. Operate. Keep care moving.', detail: 'Follow licensing, manage applications and find funding and reporting resources.'},
  {id: 'ministry', label: 'Ministry', screen: 'inbox', icon: ClipboardCheck, idea: 'Review. Respond. Make the next step clear.', detail: 'Review provider submissions and family concerns in the right queues.'}
];
const APP_FLOW_ICONS = [
  [Users, Search, CheckCircle2], [Users, Send, FileCheck2], [FileText, ClipboardCheck, CheckCircle2],
  [FileText, MessageSquare, ShieldCheck], [CheckCircle2, Building2, LayoutDashboard], [Send, MessageSquare, Users],
  [FileText, ClipboardCheck, MessageSquare], [FileText, Send, CheckCircle2], [MessageSquare, FileCheck2, ClipboardCheck],
  [Users, LayoutDashboard, MessageSquare]
];
const APP_TRY_STEPS = [
  'Open Meadow & Pine. Check its hours, sources and application route.',
  'Review the fictional profile. Then open Find care, choose Meadow & Pine and review an application before sending it.',
  'Inspect the provider application and its history. To prepare a new one, use “Start a fresh licensing journey” in the controls below.',
  'Open the provider application. Read the submitted answers and review history before recording a decision.',
  'Complete operational setup if prompted. Open the provider listing to choose whether to accept applications; activation alone does not open intake.',
  'Open a family application and send a response. Open the Family app separately to see that update.',
  'Check the official funding routes. Save or submit the representative request to try the review flow.',
  'Check the official attendance and incident resources. The editable operating summary is a separate, representative workflow.',
  'Choose a provider and a topic. Review the generated summary, then choose whether to share it. Use fictional information.',
  'Open a submitted item and respond. Check the sender’s app to see the next step. Your saved records carry across the apps.'
];
const FLOW_ICONS = STORY_ORDER.map(index => APP_FLOW_ICONS[index]);
const TRY_STEPS = STORY_ORDER.map(index => APP_TRY_STEPS[index]);

const appUrl = (audience, screen, embedded = false) => `/${audience}?screen=${encodeURIComponent(screen)}${embedded ? '&embedded=1' : ''}`;

export default function WalkthroughExperience() {
  const [index, setIndex] = useState(() => {
    const requested = Number(new URLSearchParams(window.location.search).get('step'));
    return Number.isInteger(requested) && requested >= 0 && requested < TOUR_STEPS.length ? requested : 0;
  }), [mode, setMode] = useState('guided');
  const [overview, setOverview] = useState(null), [sessionReady, setSessionReady] = useState(false), [booting, setBooting] = useState(true), [bootAttempt, setBootAttempt] = useState(0);
  const [error, setError] = useState(''), [notice, setNotice] = useState('');
  const [frameRevision, setFrameRevision] = useState(0), [frameReady, setFrameReady] = useState(false), [frameLocked, setFrameLocked] = useState(false), [childBusy, setChildBusy] = useState(false);
  const [pending, setPending] = useState(false), [showStory, setShowStory] = useState(false), [showFamilyJourney, setShowFamilyJourney] = useState(false);
  const [reset, setReset] = useState(null), [resetBusy, setResetBusy] = useState(false), [resetError, setResetError] = useState('');
  const frame = useRef(null), pendingNavigation = useRef(null), resetLock = useRef(false), heading = useRef(null);
  const scene = TOUR_STEPS[index], quick = QUICK_STEPS[index], sceneRef = useRef(scene);
  sceneRef.current = scene;
  const controlsDisabled = booting || resetBusy || pending || childBusy;

  useEffect(() => {
    const controller = new AbortController();
    let live = true;
    setBooting(true); setError('');
    (async () => {
      try {
        let value;
        try { value = await api('/workspace', {headers: FAMILY_HEADERS, signal: controller.signal}); }
        catch (failure) {
          if (failure.status !== 401) throw failure;
          value = await api('/demo/start', {method: 'POST', body: {acknowledged: true, scenario: 'application'}, headers: FAMILY_HEADERS, signal: controller.signal});
        }
        if (live) {setOverview(value.overview); setSessionReady(true);}
      } catch (failure) {if (live) {setError(failure.message); setSessionReady(false);}}
      finally {if (live) setBooting(false);}
    })();
    return () => {live = false; controller.abort();};
  }, [bootAttempt]);

  useEffect(() => {document.title = 'Guided walkthrough · Childcare Connect';}, []);
  useEffect(() => {heading.current?.focus({preventScroll: true});}, [index, mode]);

  const applyNavigation = useCallback(intent => {
    if (frame.current) frame.current.inert = true;
    setNotice(''); setError(''); setFrameReady(false); setFrameLocked(true); setChildBusy(false);
    if (intent.kind === 'explore') setMode('explore');
    else {setMode('guided'); setIndex(intent.index);}
  }, []);

  const executeReset = useCallback(async scenario => {
    if (resetLock.current) return;
    resetLock.current = true;
    if (frame.current) frame.current.inert = true;
    setFrameLocked(true); setResetBusy(true); setResetError(''); setNotice('');
    try {
      const value = await api('/demo/reset', {method: 'POST', body: {confirm: true, scenario}, headers: FAMILY_HEADERS});
      setOverview(value.overview); setSessionReady(true); setFrameReady(false); setFrameRevision(current => current + 1); setChildBusy(false);
      setIndex(scenario === 'application' ? 0 : 3); setMode('guided'); setError('');
      setNotice(scenario === 'application' ? 'A fresh licensing journey is ready.' : 'The connected example is ready, starting with the Family app.');
    } catch (failure) {
      setResetError(failure.message); setReset(scenario); setFrameLocked(false);
      if (frame.current) frame.current.inert = false;
    } finally {resetLock.current = false; setResetBusy(false);}
  }, []);

  useEffect(() => {
    const receive = event => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow || !event.data || typeof event.data !== 'object') return;
      const data = event.data;
      if (data.type === 'childcare-preview:state' && data.audience === sceneRef.current.group) {
        setFrameReady(true);
        setChildBusy(data.busy === true);
        if (data.overview && typeof data.overview === 'object') setOverview(data.overview);
      }
      if (data.type === 'childcare-preview:navigation-ready' && pendingNavigation.current?.requestId === data.requestId && typeof data.ready === 'boolean') {
        const intent = pendingNavigation.current.intent;
        pendingNavigation.current = null; setPending(false);
        if (data.ready) {
          if (intent.kind === 'reset') executeReset(intent.scenario);
          else applyNavigation(intent);
        } else setNotice(intent.kind === 'reset' ? 'Restart cancelled. Your records are unchanged.' : 'You’re still on this step. Finish or keep editing in the live app.');
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [applyNavigation, executeReset]);

  function navigate(intent) {
    if (controlsDisabled || pendingNavigation.current || resetLock.current) return;
    if (intent.kind === 'step' && (!Number.isInteger(intent.index) || !TOUR_STEPS[intent.index])) return;
    if (intent.kind === 'step' && mode === 'guided' && intent.index === index) return;
    if (mode !== 'guided' || !frame.current?.contentWindow) {
      if (intent.kind === 'reset') executeReset(intent.scenario);
      else applyNavigation(intent);
      return;
    }
    const requestId = crypto.randomUUID();
    pendingNavigation.current = {requestId, intent}; setPending(true); setNotice('');
    frame.current.contentWindow.postMessage({type: 'childcare-preview:prepare-navigation', requestId}, window.location.origin);
  }

  function restart() {
    if (!reset || controlsDisabled || resetLock.current || pendingNavigation.current) return;
    const scenario = reset; setReset(null);
    navigate({kind: 'reset', scenario});
  }

  function cancelNavigation() {
    const request = pendingNavigation.current;
    if (!request) return;
    frame.current?.contentWindow.postMessage({type: 'childcare-preview:cancel-navigation', requestId: request.requestId}, window.location.origin);
    pendingNavigation.current = null; setPending(false); setNotice('Navigation cancelled. Keep exploring this app.');
  }

  const liveNote = STORY_ORDER[index] >= 4 && STORY_ORDER[index] <= 7 ? overview?.operational ? 'Operations are unlocked.' : overview?.providerReady ? 'Operational setup comes next.' : 'Approval and setup are still required.' : null;

  return <div className="walkthrough-shell">
    <a className="skip-link" href="#walkthrough-main">Skip to walkthrough</a>
    <header className="walkthrough-header"><button className="walkthrough-identity" onClick={() => navigate({kind: 'step', index: 0})} disabled={controlsDisabled}><span><Compass aria-hidden="true"/></span><div>Childcare Connect<small>Guided walkthrough</small></div></button><nav aria-label="Presentation controls"><button onClick={() => setShowStory(true)}><BookOpen aria-hidden="true"/>Explain the design</button><button className="walkthrough-explore-link" disabled={controlsDisabled} onClick={() => navigate(mode === 'guided' ? {kind: 'explore'} : {kind: 'step', index})}>{mode === 'guided' ? 'Explore the apps' : 'Return to walkthrough'}<ArrowUpRight aria-hidden="true"/></button></nav></header>
    <main id="walkthrough-main" className="walkthrough-main">
      <div className="walkthrough-context"><span>PART 02 · THE CONNECTED CHILDCARE EXAMPLE</span><p><a href="/">Back to the submission story</a> · Fictional records. You choose every action.</p></div>
      {error && <div className="walkthrough-alert" role="alert"><p>{error}</p><button disabled={booting} onClick={() => setBootAttempt(current => current + 1)}>Try again<ArrowRight aria-hidden="true"/></button></div>}
      {mode === 'guided' ? <section className="walkthrough-stage" aria-label="Guided walkthrough and live application">
        <aside className="walkthrough-scene"><div className="walkthrough-scene-number"><span>{String(index + 1).padStart(2, '0')} / {String(TOUR_STEPS.length).padStart(2, '0')}</span><span>{scene.audience} perspective</span></div><h1 ref={heading} tabIndex={-1}>{scene.title}</h1><p className="walkthrough-phase">{index < 2 ? 'STAGE 1 · BEFORE APPROVAL' : 'STAGE 2 · OPERATIONAL'}</p><p className="walkthrough-idea">{quick.summary}</p>
          <ol className="walkthrough-flow" aria-label="How this step connects">{quick.flow.map((label, position) => {const Icon = FLOW_ICONS[index][position]; return <li key={label}><span><Icon aria-hidden="true"/></span><strong>{label}</strong>{position < quick.flow.length - 1 && <ArrowRight className="walkthrough-flow-arrow" aria-hidden="true"/>}</li>;})}</ol>
          <details className="walkthrough-try" key={index}><summary>Try it in the app<ArrowRight aria-hidden="true"/></summary><p>{TRY_STEPS[index]}</p><p className="walkthrough-why"><strong>Why it matters</strong>{scene.why}</p>{liveNote && <p className="walkthrough-live-note"><CheckCircle2 aria-hidden="true"/>{liveNote}</p>}</details>
          <div className="walkthrough-navigation"><button disabled={controlsDisabled || index === 0} onClick={() => navigate({kind: 'step', index: index - 1})} aria-label="Previous walkthrough step"><ArrowLeft aria-hidden="true"/>Back</button><button className="walkthrough-next" disabled={controlsDisabled} onClick={() => navigate(index === TOUR_STEPS.length - 1 ? {kind: 'explore'} : {kind: 'step', index: index + 1})}>{index === TOUR_STEPS.length - 1 ? 'Explore the apps' : 'Next'}<ArrowRight aria-hidden="true"/></button></div>
          <label className="walkthrough-jump"><span>Jump to a step</span><select value={index} disabled={controlsDisabled} onChange={event => navigate({kind: 'step', index: Number(event.target.value)})}>{TOUR_STEPS.map((step, position) => <option key={position} value={position}>{position + 1}. {step.audience} · {step.title}</option>)}</select></label>
          {pending && <div className="walkthrough-navigation-note" role="status"><p>Check the live app to continue. Any unsaved changes need your choice there.</p><button onClick={cancelNavigation}>Cancel navigation</button></div>}{notice && <p className="walkthrough-navigation-note" role="status">{notice}</p>}
        </aside>
        <div className="walkthrough-browser"><div className="walkthrough-browser-bar"><div className="walkthrough-browser-dots" aria-hidden="true"><i/><i/><i/></div><span className="walkthrough-live-label"><span className={frameReady ? 'ready' : ''}/>{`Live ${scene.audience} app`}</span><a href={appUrl(scene.group, scene.tab)} target="_blank" rel="noopener noreferrer">Open app<ArrowUpRight aria-hidden="true"/></a></div><div className="walkthrough-browser-content">
          {sessionReady ? <iframe key={`${frameRevision}:${scene.group}:${scene.tab}`} ref={frame} src={appUrl(scene.group, scene.tab, true)} title={`Live ${scene.audience} app — ${scene.title}`} inert={frameLocked || resetBusy} onLoad={() => {if (!resetLock.current) {setFrameLocked(false); if (frame.current) frame.current.inert = false;}}}/> : <div className="walkthrough-frame-placeholder" role="status"><Compass aria-hidden="true"/><strong>{booting ? `Opening the ${scene.audience} app…` : 'The live app is waiting to reconnect.'}</strong><p>{booting ? 'Preparing your connected example.' : 'Use Try again above to reopen the example.'}</p></div>}
          {sessionReady && (frameLocked || resetBusy) && <div className="walkthrough-frame-shield" role="status"><Compass aria-hidden="true"/>{resetBusy ? 'Restarting your example…' : 'Opening the next app…'}</div>}
        </div><div className="walkthrough-browser-caption"><span>{childBusy ? 'The live app is saving your changes…' : frameReady ? 'This is the actual app. Click inside to use it.' : sessionReady ? 'Opening the live app…' : 'Your app appears here.'}</span><span>Next explains. It never submits.</span></div></div>
      </section> : <section className="walkthrough-exploration"><div className="walkthrough-exploration-intro"><span className="walkthrough-section-label">FREE EXPLORATION</span><h1 ref={heading} tabIndex={-1}>Three apps.<br/>One connected journey.</h1><p>Open any perspective in its own window. Saved changes carry across.</p></div><div className="walkthrough-app-cards">{APPS.map(app => {const Icon = app.icon; return <a href={appUrl(app.id, app.screen)} key={app.id} target="_blank" rel="noopener noreferrer"><div className="walkthrough-app-card-top"><span><Icon aria-hidden="true"/></span><ArrowUpRight aria-hidden="true"/></div><small>{app.label.toUpperCase()} APP</small><h2>{app.idea}</h2><p>{app.detail}</p><strong>Open {app.label} app<ArrowRight aria-hidden="true"/></strong></a>;})}</div><div className="walkthrough-exploration-actions"><button className="walkthrough-next" disabled={controlsDisabled} onClick={() => navigate({kind: 'step', index})}><Compass aria-hidden="true"/>Return to the walkthrough</button><button onClick={() => setShowStory(true)}>Explain the design<ArrowRight aria-hidden="true"/></button></div></section>}
      <section className="walkthrough-bottom"><div className="walkthrough-evidence"><span>GO DEEPER, WHEN YOU WANT TO</span><a href="/provider?screen=resources" target="_blank" rel="noopener noreferrer">Official forms, funding & requirements<ArrowUpRight aria-hidden="true"/></a><button onClick={() => setShowFamilyJourney(true)}>How families get care<ArrowUpRight aria-hidden="true"/></button></div><details className="walkthrough-tools"><summary>Preview controls</summary><p>Restart only your fictional records. This is separate from the live apps.</p><button disabled={controlsDisabled || !sessionReady} onClick={() => {setResetError(''); setReset('connected');}}>Restart connected example<ArrowRight aria-hidden="true"/></button><button disabled={controlsDisabled || !sessionReady} onClick={() => {setResetError(''); setReset('application');}}>Start a fresh licensing journey<ArrowRight aria-hidden="true"/></button></details></section>
    </main>
    <footer className="walkthrough-footer"><span>Independent service concept by Zaid Soomro</span><a href="https://assessment.zaidsoomro.me/" target="_blank" rel="noopener noreferrer">Original submission<ArrowUpRight aria-hidden="true"/></a></footer>
    {showStory && <DesignStory onClose={() => setShowStory(false)} onStart={() => {setShowStory(false); navigate({kind: 'step', index: 0});}}/>}
    {showFamilyJourney && <FamilyJourney onClose={() => setShowFamilyJourney(false)} onConcerns={() => {setShowFamilyJourney(false); navigate({kind: 'step', index: 8});}}/>}
    {reset && <Modal title={reset === 'application' ? 'Start a fresh licensing journey?' : 'Restart the connected example?'} onClose={() => {if (!resetBusy) setReset(null);}} footer={<><Button disabled={resetBusy} onClick={() => setReset(null)}>Keep my records</Button><Button primary disabled={resetBusy} onClick={restart}>{resetBusy ? 'Restarting…' : 'Replace my sample records'}</Button></>}><p>This replaces your fictional records, including unsaved changes in the live app.</p><p>{reset === 'application' ? 'You’ll start with a provider preparing a new application. Approval and operational setup will still be required.' : 'You’ll return to Family search with Meadow & Pine ready to receive applications.'}</p>{resetError && <p className="walkthrough-reset-error" role="alert">{resetError}</p>}</Modal>}
  </div>;
}
