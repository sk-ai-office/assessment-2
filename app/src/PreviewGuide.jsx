import {useEffect, useRef} from 'react';
import {ArrowLeft, ArrowRight, CheckCircle2, Compass, X} from 'lucide-react';
import './guide.css';

export const TOUR_STEPS = [
  {group: 'family', tab: 'find', audience: 'Family', title: 'Find reliable information, quickly.',
    description: 'Start with care needs, compare providers and check the source of each listing. Availability that has not been confirmed stays visibly unknown.',
    why: 'Put the information needed for the next decision together. A clear unknown is more useful than a confident guess.',
    try: 'Open a listing to inspect its hours, application route and sources. Meadow & Pine is the connected sample provider.'},
  {group: 'family', tab: 'profile', audience: 'Family', title: 'Enter details once. Choose what to share.',
    description: 'A reusable family profile reduces repeated entry. Before an application is sent, the family reviews the selected child’s details and gives consent.',
    why: 'Reuse should save time without giving every provider access to a family’s information.',
    try: 'Use the fictional profile below, then review a sample application. You decide when to send it.', action: 'apply', actionLabel: 'Review a sample application'},
  {group: 'provider', tab: 'licensing', audience: 'Provider', title: 'Start with one provider application.',
    description: 'The provider gets a saved application, a clear next step and corrections tied to specific answers. Submitted versions remain in the history.',
    why: 'Make preparation and follow-up easier to track, while retaining a record of what was submitted.',
    try: 'Inspect the application and its history. To try a new draft from the beginning, choose a fresh licensing journey in About this preview.'},
  {group: 'ministry', tab: 'reviews', audience: 'Ministry', title: 'Keep review clear and decisions human.',
    description: 'The reviewer works from the provider’s submission, asks for specific corrections and records a separate decision. Approval alone does not mean operations are ready.',
    why: 'A shared case reduces handoff ambiguity. Explicit human decisions keep accountability visible.',
    try: 'Open the provider application to see the same answers, submissions and decision history.'},
  {group: 'provider', tab: 'overview', audience: 'Provider', title: 'Unlock operations when the provider is ready.',
    description: 'The proposed sequence is application → Ministry approval → operational setup → management dashboard. After approval, the provider explicitly confirms readiness to operate.',
    why: 'Show tasks when they become relevant. Keep licensing progress separate from running a child care service.',
    try: 'Complete operational setup if it is pending. Then open Listing and choose Accepting applications to open intake. Activation alone does not open the waitlist.'},
  {group: 'provider', tab: 'applications', audience: 'Provider', title: 'Respond to the family’s actual application.',
    description: 'The provider sees the profile the family chose to share. A reply or status change appears in the family’s application history.',
    why: 'One shared record makes it easier to know what happened, who needs to act and whether information is current.',
    try: 'Open an application and send a response. Use the Family view during free exploration to see the update.'},
  {group: 'provider', tab: 'grants', audience: 'Provider', title: 'Bring funding work into the same workspace.',
    description: 'An operational provider can prepare a sample funding request, save it and submit it for review. Status and reviewer feedback stay with the request.',
    why: 'Reuse the provider context and make follow-up easier to find. This dashboard access rule is a design proposal, not a rule about real grant eligibility.',
    try: 'Complete the fictional request and submit it. No grant, eligibility assessment or payment is created.'},
  {group: 'provider', tab: 'reporting', audience: 'Provider', title: 'Make recurring reporting a visible task.',
    description: 'The provider prepares a sample aggregate report and reviews the figures before submitting. The report has its own saved draft, status and feedback.',
    why: 'A consistent place for reporting can reduce repeated searching and make outstanding work visible.',
    try: 'Save or submit the sample report. These fields illustrate the workflow; they are not an official reporting requirement.'},
  {group: 'family', tab: 'concerns', audience: 'Family', title: 'Raise a concern with less writing.',
    description: 'Select the provider and a few short answers. Review the summary before sharing it with the Ministry view. Extra writing and contact details are optional.',
    why: 'Make it easier to describe a concern without a long form. The summary contains only selected answers and the family’s own words.',
    try: 'Create a fictional report with no free-text explanation. Real concerns and emergencies use the clearly linked official routes.'},
  {group: 'ministry', tab: 'inbox', audience: 'Ministry', title: 'Every submission reaches the right queue.',
    description: 'Provider applications, operating submissions, funding requests and family concerns reach the Ministry workspace. Reviewers respond, and the sender sees the next step.',
    why: 'Get accurate information to the person who needs it, quickly. Introduce AI for explanation, drafting or summarising only where it helps, with human review.',
    try: 'Review a submitted item, then explore any perspective freely. The records you changed remain available.'}
];

export const QUICK_STEPS = [
  {summary: 'See the source. See what is known. Find a suitable option.', flow: ['Family needs', 'Source + freshness', 'Suitable care']},
  {summary: 'Reuse a profile. Review exactly what this provider receives.', flow: ['Family chooses', 'Provider receives', 'Family tracks']},
  {summary: 'One application, clear corrections, a preserved history.', flow: ['Provider prepares', 'Ministry reviews', 'Decision recorded']},
  {summary: 'Reviewers see the submission and make the decision.', flow: ['Submission', 'Corrections', 'Human decision']},
  {summary: 'Approval + operational setup unlock the management dashboard.', flow: ['Approved', 'Operational', 'Dashboard unlocked']},
  {summary: 'The provider’s reply appears in the family’s application.', flow: ['Family sends', 'Provider replies', 'Family sees update']},
  {summary: 'Find the right funding route. Track a sample submission.', flow: ['Provider draft', 'Ministry review', 'Provider feedback']},
  {summary: 'Find real requirements. Try a clearly marked sample submission.', flow: ['Keep records', 'Submit as required', 'Track response']},
  {summary: 'Choose short answers. Check the summary. Share with Ministry.', flow: ['Choose answers', 'Review summary', 'Ministry receives']},
  {summary: 'One place for provider and family information, with clear next actions.', flow: ['Providers + families', 'Ministry queues', 'Shared response']}
];

function progressNote(index, overview) {
  if (index === 1 || index === 5) return overview?.applicationCount > 0 ? `${overview.applicationCount} family application${overview.applicationCount === 1 ? '' : 's'} shared with Meadow & Pine.` : 'No family application has been sent yet. You can create one in step 2.';
  if (index >= 4 && index <= 7) return overview?.operational ? 'Operational dashboard unlocked.' : overview?.providerReady ? 'Approval recorded. Operational setup is the next step.' : 'Operations remain locked until approval and operational setup.';
  return null;
}

export default function PreviewGuide({index, busy, overview, onStep, onExit, onTry, onWhy}) {
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus({preventScroll: true}); }, [index]);
  const step = TOUR_STEPS[index];
  const quick = QUICK_STEPS[index];
  const note = progressNote(index, overview);
  return <section className="preview-guide" aria-label="Guided walkthrough">
    <div className="preview-guide-inner">
      <div className="guide-heading-row"><span className="guide-kicker"><Compass aria-hidden="true"/>Walkthrough · {index + 1} of {TOUR_STEPS.length} · {step.audience}</span><button className="guide-exit" onClick={onExit} disabled={busy}><X aria-hidden="true"/>Explore freely</button></div>
      <div className="guide-content guide-visual"><div><h2 ref={heading} tabIndex={-1}>{step.title}</h2><p>{quick.summary}</p>{step.action && <button className="guide-action" disabled={busy || !overview?.intakeReady} onClick={() => onTry(step.action)}>{overview?.applicationCount ? 'Open my application' : step.actionLabel}<ArrowRight aria-hidden="true"/></button>}</div><ol className="guide-flow" aria-label="How this step connects">{quick.flow.map((label, position) => <li key={label}><span>{position + 1}</span><strong>{label}</strong>{position < quick.flow.length - 1 && <ArrowRight aria-hidden="true"/>}</li>)}</ol></div>
      <details className="guide-more" key={index}><summary>Why this choice · what to try</summary><div><p>{step.description}</p><p><strong>Why:</strong> {step.why}</p><p><strong>Try:</strong> {step.try}</p>{note && <p className="guide-live-note"><CheckCircle2 aria-hidden="true"/>{note}</p>}</div></details>
      <div className="guide-navigation"><button disabled={busy || index === 0} onClick={() => onStep(index - 1)}><ArrowLeft aria-hidden="true"/>Back</button><label className="guide-step-select"><span className="sr-only">Walkthrough step</span><select value={index} disabled={busy} onChange={event => onStep(Number(event.target.value))}>{TOUR_STEPS.map((item, position) => <option key={position} value={position}>{position + 1}. {item.audience} · {item.title}</option>)}</select></label><button className="guide-next" disabled={busy} onClick={() => index === TOUR_STEPS.length - 1 ? onExit() : onStep(index + 1)}>{index === TOUR_STEPS.length - 1 ? 'Explore freely' : 'Next'}<ArrowRight aria-hidden="true"/></button><button className="guide-why-link" onClick={onWhy}>Why this proposal?</button></div>
    </div>
  </section>;
}
