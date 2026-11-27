import providers from './providers.json' with {type: 'json'};
import {createFamilyState, createFamilyStore, DEMO_ACCOUNTS, fail} from './family.js';
import {createLicensingState, getLicensing, updateLicensing, LICENSING_STATUS_LABELS} from './licensing.js';
import {createOperationsState, getOperations, isOperational, updateOperations} from './operations.js';
import {listConcerns} from './concerns.js';

const ROLES = [
  {id: 'applicant-meadow', name: 'Alex · provider applicant', role: 'applicant'},
  {id: 'reviewer-jordan', name: 'Jordan · ministry reviewer', role: 'reviewer'},
  ...DEMO_ACCOUNTS
];

export const WORKSPACE_SCENARIOS = Object.freeze(['application', 'connected']);

export function createWorkspace({scenario = 'application'} = {}) {
  if (!WORKSPACE_SCENARIOS.includes(scenario)) fail(400, 'Choose a supported fictional scenario.');
  const state = {schemaVersion: 1, scenario, family: createFamilyState(providers), licensing: createLicensingState(), operations: createOperationsState(), concerns: [], commands: []};
  if (scenario === 'connected') {
    const applicant = resolveAccount(state, 'applicant-meadow');
    const reviewer = resolveAccount(state, 'reviewer-jordan');
    const act = (user, action, values = {}) => updateLicensing(state.licensing, user, {
      action, version: state.licensing.version, ...values
    });
    // Prepare this fixture through the same domain transitions as the full
    // application scenario, preserving its submission, review and decision trail.
    act(applicant, 'save', {fields: {premisesReady: true, safetyPlanReady: true, referencesReady: true}});
    act(applicant, 'submit');
    act(reviewer, 'review', {note: 'The fictional application is prepared for the connected family, provider and ministry preview.'});
    const {provider} = act(reviewer, 'approve', {reason: 'A fictional approval lets this preview begin with a provider ready to receive family applications.'});
    state.family.providers.push(provider);
    createFamilyStore(state.family).updateAvailability(resolveAccount(state, 'provider-meadow'), {availability: 'accepting'});
    updateOperations(state, resolveAccount(state, 'provider-meadow'), {action: 'activate', version: state.operations.version, confirm: true});
  }
  return state;
}

export function accounts(state) {
  return ROLES.map(account => ({
    ...account,
    available: account.role !== 'provider' || state.family.providers.some(p => p.id === account.providerId)
  }));
}

export function resolveAccount(state, id = 'family-morgan') {
  const account = accounts(state).find(item => item.id === id);
  if (!account) fail(403, 'Choose one of the fictional demo roles.');
  if (!account.available) fail(403, 'Complete the demo approval before opening this provider workspace.');
  return account;
}

export function overview(state, user) {
  const meadow = createFamilyStore(state.family).getProviders().find(p => p.id === 'demo-meadow');
  const visibleFields = user?.id === state.licensing.applicantId && user.role === 'applicant'
    ? state.licensing.fields
    : user?.id === 'reviewer-jordan' && user.role === 'reviewer' ? state.licensing.revisions.at(-1)?.snapshot : null;
  const applications = state.family.applications.filter(item => item.providerId === 'demo-meadow');
  const active = applications.filter(item => item.status !== 'withdrawn');
  return {
    licensingStatus: state.licensing.status,
    licensingStatusLabel: LICENSING_STATUS_LABELS[state.licensing.status],
    revisionCount: state.licensing.revisions.length,
    providerReady: Boolean(meadow),
    operational: isOperational(state),
    intakeReady: meadow?.availability === 'accepting',
    applicationCount: active.length,
    responseCount: active.filter(item => item.status !== 'submitted').length,
    providerName: meadow?.name || visibleFields?.facilityName || 'Provider application',
    openingDate: meadow?.openingDate || visibleFields?.openingDate || null
  };
}

export function workspaceView(state, user) {
  const family = createFamilyStore(state.family);
  const isFamily = user.role === 'family';
  const isCareRole = isFamily || user.role === 'provider';
  return {
    user,
    scenario: state.scenario || 'application',
    accounts: accounts(state),
    overview: overview(state, user),
    providers: family.getProviders(),
    profile: isFamily ? family.getProfile(user) : null,
    saved: isFamily ? family.saved(user) : [],
    applications: isCareRole ? family.list(user) : [],
    licensing: ['applicant', 'reviewer'].includes(user.role) ? getLicensing(state.licensing, user) : null,
    operations: ['provider-meadow', 'reviewer-jordan'].includes(user.id) ? getOperations(state, user) : null,
    concerns: isFamily || user.id === 'reviewer-jordan' ? listConcerns(state, user) : null
  };
}
