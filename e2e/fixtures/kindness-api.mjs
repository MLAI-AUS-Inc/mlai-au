// Loopback-only synthetic API for the real portal browser tests. Never deploy this.
import { createServer } from 'node:http';
let team, pending, submissions, released;
function reset() { team = null; pending = false; submissions = []; released = false; }
reset();
const people = { alice: { id: 1, email: 'alice@example.invalid', first_name: 'Alice', full_name: 'Alice Fixture' }, bob: { id: 2, email: 'bob@example.invalid', first_name: 'Bob', full_name: 'Bob Fixture' } };
const member = person => ({ ...person, role: person.id === 1 ? 'leader' : 'member' });
const credits = {
  title: 'Your builder credits', intro: 'Synthetic partner offers for local verification only.',
  before_arrival: ['Use a test email.', 'Have a sample provider key ready.'],
  offers: ['autohand', 'exa', 'prune'].map(id => ({ id, title: `${id} sample offer`, description: 'SYNTHETIC_RUNTIME_ONLY: no real redemption.', steps: [{ text: 'Open the sample offer.', links: [{ label: 'Sample claim link', url: 'https://example.invalid/claim' }], code: `SAMPLE-${id.toUpperCase()}` }, { text: 'Configure your test project.', links: [], example: 'print("safe fixture")' }], callouts: ['Sample terms remain unconfirmed.'], help: ['help@example.invalid'] })),
  footer: ['Sample prize wording. Ask a test organiser.'],
};
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:8017');
  const name = /access_token=(alice|bob)/.exec(req.headers.cookie || '')?.[1];
  const user = people[name];
  let raw = ''; for await (const part of req) raw += part;
  const body = raw ? JSON.parse(raw) : {};
  const send = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' }); res.end(JSON.stringify(data)); };
  if (url.pathname === '/__fixtures/reset' && req.method === 'POST') { reset(); return send(200, {}); }
  if (url.pathname === '/__fixtures/release' && req.method === 'POST') { released = body.released; return send(200, {}); }
  if (url.pathname === '/health') return send(200, {});
  if (!user) return send(401, { error: 'Fixture sign-in required' });
  if (url.pathname.endsWith('/auth/me/')) return send(200, user);
  const path = url.pathname.split('/app/')[1];
  const inTeam = team?.members.some(m => m.id === user.id);
  if (path === 'team/') return send(200, inTeam ? team : null);
  if (path === 'credits/') return send(inTeam ? 200 : 403, inTeam ? credits : { error: 'Team required' });
  if (path === 'teams/' && req.method === 'POST') {
    team = { id: 4, team_id: 4, code: 'TEAM4', team_name: body.team_name, member_count: 1, leader_id: user.id, members: [member(user)] };
    return send(201, team);
  }
  if (path === 'teams/join/' && req.method === 'POST') {
    if (body.code !== 'TEAM4' || !team) return send(404, { error: 'Team not found.' });
    pending = true; return send(201, {});
  }
  if (path === 'team/requests/') {
    const entry = { id: 1, team_id: 4, team_name: team?.team_name, user: people.bob, created_at: '2026-12-02T10:00:00Z' };
    return send(200, { incoming: pending && user.id === 1 ? [entry] : [], outgoing: pending && user.id === 2 ? [entry] : [] });
  }
  if (path === 'team/requests/1/accept/' && user.id === 1) { team.members.push(member(people.bob)); team.member_count = 2; pending = false; return send(200, {}); }
  if (path === 'team/leave/') { team.members = team.members.filter(m => m.id !== user.id); team.member_count = team.members.length; return send(200, {}); }
  if (path === 'submissions/') {
    if (req.method === 'POST') {
      if (!inTeam) return send(403, { error: 'Team required' });
      submissions.unshift({ id: submissions.length + 1, ...body, submitted_at: '2026-12-02T11:00:00Z', submitted_by: user });
      return send(201, submissions[0]);
    }
    return send(200, inTeam ? submissions : []);
  }
  if (path === 'resources/') return send(200, released ? [
    { id: 11, title: 'Sample challenge', summary: 'Synthetic released problem.', order: 1, release_at: '2020-01-01T00:00:00Z', url: 'https://example.invalid/brief.pdf', body: '[Video](https://www.youtube.com/watch?v=abcdefghijk)' },
    { id: 12, title: 'Rural Healthcare', summary: 'Synthetic rural fixture.', order: 2, release_at: null, url: 'https://example.invalid/rural.pdf', body: '' },
  ] : []);
  return send(404, { error: 'No fixture route' });
}).listen(8017, '127.0.0.1');
