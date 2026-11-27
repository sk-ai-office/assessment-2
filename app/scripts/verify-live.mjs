import { randomUUID } from 'node:crypto';

// Creates two isolated fictional workspaces. Never calls the AI endpoint or
// external providers, and never prints cookies, profile values or response bodies.
let stage = 'deployment address';
let assertions = 0;

function check(condition, message) {
  assertions += 1;
  if (!condition) throw new Error(message);
}

function deploymentOrigin(argument) {
  let url;
  try { url = new URL(argument); } catch { throw new Error('Supply one HTTPS deployment origin.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Use an HTTPS origin without credentials, paths or query parameters.');
  }
  return url.origin;
}

async function main() {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/verify-live.mjs https://your-deployment.example');
  const origin = deploymentOrigin(process.argv[2]);

  async function request(path, {
    method = 'GET', cookie, account = 'family-morgan', body, expected = 200, requestId = randomUUID(),
  } = {}) {
    const headers = { 'X-Demo-Account': account };
    if (cookie) headers.Cookie = cookie;
    if (method !== 'GET') Object.assign(headers, {
      'Content-Type': 'application/json', 'X-Childcare-Client': 'connected-demo',
      'X-Request-Id': requestId, Origin: origin,
    });
    let response;
    try {
      response = await fetch(origin + path, {
        method, headers, redirect: 'manual', signal: AbortSignal.timeout(30_000),
        body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
      });
    } catch {
      throw new Error('The deployment request failed or timed out.');
    }
    check(response.status === expected, `Expected HTTP ${expected}; received ${response.status}.`);
    let data;
    try { data = await response.json(); } catch { throw new Error('The deployment did not return JSON.'); }
    return { data, headers: response.headers };
  }

  async function start() {
    const response = await request('/api/demo/start', {
      method: 'POST', body: { acknowledged: true }, expected: 201,
    });
    const setCookie = response.headers.get('set-cookie') || '';
    check(/^__Host-childcare_demo=[a-f0-9]{64};/.test(setCookie), 'A host-bound demo cookie was not issued.');
    check(/; HttpOnly(?:;|$)/i.test(setCookie) && /; Secure(?:;|$)/i.test(setCookie)
      && /; SameSite=Strict(?:;|$)/i.test(setCookie) && !/; Domain=/i.test(setCookie), 'Demo cookie protections are incomplete.');
    return { cookie: setCookie.split(';')[0], workspace: response.data };
  }

  stage = 'health and isolated sessions';
  check((await request('/api/health')).data.ok === true, 'The data service is not healthy.');
  check((await request('/api/guidance')).data.aiAvailable === false, 'Public guidance must not enable anonymous AI requests.');
  const first = await start();
  const second = await start();
  check(first.cookie !== second.cookie, 'The two visitors received the same session.');
  await request('/api/workspace', { cookie: first.cookie, account: 'provider-meadow', expected: 403 });
  const profile = structuredClone(first.workspace.profile);
  profile.name = 'Fictional verification guardian';
  profile.children[0].notes = 'Fictional optional note for verification only.';
  profile.children.push({ ...profile.children[0], id: 'verification-sibling', name: 'Fictional sibling' });
  let currentProfile = (await request('/api/profile', {
    cookie: first.cookie, method: 'PUT', body: { profile, version: profile.version },
  })).data;
  await request('/api/profile', {
    cookie: first.cookie, method: 'PUT', body: { profile, version: profile.version }, expected: 409,
  });
  await request('/api/saved', {
    cookie: first.cookie, method: 'PUT', body: { providerId: 'demo-sprouts', saved: true },
  });
  check((await request('/api/profile', { cookie: second.cookie })).data.name === second.workspace.profile.name,
    'A profile change crossed visitor workspaces.');
  check((await request('/api/saved', { cookie: second.cookie })).data.length === 0,
    'Saved providers crossed visitor workspaces.');
  console.log('PASS: separate sessions, private edits and stale-version checks.');

  stage = 'licensing corrections and separate approval';
  let licensing = (await request('/api/licensing', { cookie: first.cookie, account: 'applicant-meadow' })).data;
  async function licensingAction(account, action, extra = {}) {
    licensing = (await request('/api/licensing', {
      cookie: first.cookie, account, method: 'POST', body: { action, version: licensing.version, ...extra },
    })).data;
    return licensing;
  }
  await licensingAction('applicant-meadow', 'save', {
    fields: { premisesReady: true, safetyPlanReady: true, referencesReady: true },
  });
  await licensingAction('applicant-meadow', 'submit');
  check(licensing.status === 'submitted', 'The licensing application was not submitted.');
  const submittedSnapshot = JSON.stringify(licensing.revisions[0].snapshot);
  await licensingAction('reviewer-jordan', 'request_corrections', {
    corrections: [{ field: 'programDescription', note: 'Describe the fictional outdoor supervision plan.' }],
  });
  await request('/api/licensing', {
    cookie: first.cookie, account: 'applicant-meadow', method: 'POST',
    body: { action: 'submit', version: licensing.version }, expected: 400,
  });
  await licensingAction('applicant-meadow', 'save', {
    fields: { programDescription: 'A fictional adult supervises outdoor play and counts children during every transition.' },
  });
  await licensingAction('applicant-meadow', 'submit');
  check(licensing.status === 'resubmitted' && licensing.revisions.length === 2, 'The correction did not create a second submission.');
  check(JSON.stringify(licensing.revisions[0].snapshot) === submittedSnapshot, 'The original submission snapshot changed.');
  await licensingAction('reviewer-jordan', 'review', { note: 'Reviewed the fictional response for this verification.' });
  check(licensing.status === 'reviewed', 'The review step was not recorded.');
  check(!(await request('/api/providers', { cookie: first.cookie })).data.some(provider => provider.id === 'demo-meadow'),
    'Review alone created the provider before a separate decision.');
  await licensingAction('reviewer-jordan', 'approve', { reason: 'Approved only for this fictional verification scenario.' });
  check(licensing.status === 'approved', 'The separate demo approval was not recorded.');
  check((await request('/api/providers', { cookie: first.cookie })).data.some(provider => provider.id === 'demo-meadow'),
    'The approved provider did not appear in family search.');
  check(!(await request('/api/providers', { cookie: second.cookie })).data.some(provider => provider.id === 'demo-meadow'),
    'Provider approval crossed visitor workspaces.');
  console.log('PASS: correction history, review and connected demo approval.');

  stage = 'provider intake, family consent and retry safety';
  const applicationBody = {
    providerId: 'demo-meadow', childId: currentProfile.children[0].id,
    profileVersion: currentProfile.version, consent: true,
  };
  await request('/api/applications', { cookie: first.cookie, method: 'POST', body: applicationBody, expected: 400 });
  const providerWorkspace = (await request('/api/demo/session', {
    cookie: first.cookie, method: 'POST', body: { accountId: 'provider-meadow' },
  })).data;
  check(providerWorkspace.user.id === 'provider-meadow', 'The approved provider workspace is unavailable.');
  const opened = (await request('/api/provider/availability', {
    cookie: first.cookie, account: 'provider-meadow', method: 'PUT', body: { availability: 'accepting' },
  })).data;
  check(opened.availability === 'accepting', 'Provider intake did not open.');
  await request('/api/applications', {
    cookie: first.cookie, method: 'POST', body: { ...applicationBody, consent: false }, expected: 400,
  });
  check((await request('/api/applications', { cookie: first.cookie })).data.length === 0,
    'A rejected application was saved.');
  const applicationRequestId = randomUUID();
  const created = (await request('/api/applications', {
    cookie: first.cookie, method: 'POST', requestId: applicationRequestId, body: applicationBody, expected: 201,
  })).data;
  const repeated = (await request('/api/applications', {
    cookie: first.cookie, method: 'POST', requestId: applicationRequestId, body: applicationBody, expected: 201,
  })).data;
  check(repeated.id === created.id, 'Retrying created another application.');
  await request('/api/applications', {
    cookie: first.cookie, method: 'POST', requestId: applicationRequestId,
    body: { ...applicationBody, shareNotes: true }, expected: 409,
  });
  check((await request('/api/applications', { cookie: first.cookie })).data.length === 1,
    'The application was duplicated.');
  const applicationPath = `/api/applications/${created.id}`;
  await request(applicationPath, { cookie: second.cookie, expected: 404 });
  await request(applicationPath, { cookie: second.cookie, account: 'provider-sprouts', expected: 404 });
  await request(applicationPath, { cookie: first.cookie, account: 'provider-willow', expected: 404 });
  const receivedProfile = (await request(applicationPath, { cookie: first.cookie, account: 'provider-meadow' })).data.profile;
  check(receivedProfile.child.id === currentProfile.children[0].id && receivedProfile.child.notes === '',
    'The provider received the wrong child or unconsented notes.');
  check(!JSON.stringify(receivedProfile).includes('verification-sibling'), 'Another child was included in the shared profile.');
  console.log('PASS: confirmed intake, selected-child consent, isolation and idempotency.');

  stage = 'provider response, reviewed updates and withdrawal';
  const providerRequestId = randomUUID();
  await request(applicationPath, {
    cookie: first.cookie, account: 'provider-meadow', method: 'PATCH', requestId: providerRequestId,
    body: { status: 'received' },
  });
  await request(applicationPath, {
    cookie: first.cookie, account: 'provider-meadow', method: 'PATCH',
    body: { status: 'waitlisted', message: 'Fictional waitlist acknowledgement for verification.' },
  });
  check((await request(applicationPath, { cookie: first.cookie })).data.status === 'waitlisted',
    'The family did not receive the provider response.');
  currentProfile = (await request('/api/profile', { cookie: first.cookie })).data;
  const originalStartTime = currentProfile.children[0].startTime;
  currentProfile.children[0].startTime = '09:00';
  currentProfile = (await request('/api/profile', {
    cookie: first.cookie, method: 'PUT', body: { profile: currentProfile, version: currentProfile.version },
  })).data;
  check((await request(applicationPath, { cookie: first.cookie, account: 'provider-meadow' })).data.profile.child.startTime === originalStartTime,
    'An unshared profile edit reached the provider.');
  await request(`${applicationPath}/share`, {
    cookie: first.cookie, method: 'POST', body: { consent: true, profileVersion: currentProfile.version },
  });
  check((await request(applicationPath, { cookie: first.cookie, account: 'provider-meadow' })).data.profile.child.startTime === '09:00',
    'The reviewed profile update did not reach the provider.');
  const withdrawn = (await request(applicationPath, {
    cookie: first.cookie, method: 'PATCH', body: { action: 'withdraw' },
  })).data;
  check(withdrawn.status === 'withdrawn', 'The family withdrawal was not recorded.');
  const eventCount = withdrawn.events.length;
  const revoked = (await request(applicationPath, { cookie: first.cookie, account: 'provider-meadow' })).data;
  check(revoked.profile === null && revoked.events.length === 0, 'Provider access remained after withdrawal.');
  const replay = (await request(applicationPath, {
    cookie: first.cookie, account: 'provider-meadow', method: 'PATCH', requestId: providerRequestId,
    body: { status: 'received' },
  })).data;
  check(replay.status === 'withdrawn' && replay.profile === null && replay.events.length === 0,
    'A retried provider action restored withdrawn profile access.');
  check((await request(applicationPath, { cookie: first.cookie })).data.events.length === eventCount,
    'A retried provider action changed application history.');
  check((await request('/api/overview', { cookie: second.cookie })).data.licensingStatus === 'draft',
    'The second visitor was changed by the journey.');
  console.log('PASS: provider response, explicit profile updates and revoked access.');
  console.log(`Live verification passed: ${assertions} assertions. No AI requests were made.`);
}

try {
  await main();
} catch (error) {
  console.error(`Live verification failed at ${stage}: ${error.message}`);
  process.exitCode = 1;
}
