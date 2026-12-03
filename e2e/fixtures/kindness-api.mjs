// Loopback-only synthetic API for the real portal browser tests. Never deploy this.
import { createServer } from 'node:http';
let team, pending, released, pitch, teamReads, staffTeams, announcements, judges, criteria, cards;
function reset() {
  team = null; pending = false; released = false; pitch = { published: false }; teamReads = 0; announcements = [];
  judges = []; cards = [];
  criteria = [['Innovation', 5], ['Usefulness', 10], ['Viability', 10], ['Technical', 10], ['Business', 10], ['Sustainability', 5]]
    .map(([label, points], i) => ({ id: i + 1, key: String(i + 1), label, help: `Assess ${label.toLowerCase()}.`, points, min: 0, max: 5 }));
  staffTeams = [
    { id: 21, team_name: 'Kind Coders', code: 'KQMWRT', created_at: '2026-12-04T09:00:00Z', member_count: 2, pending_requests: 0, pitch: null,
      members: [{ id: 1, full_name: 'Alice Fixture', email: 'alice@example.invalid', role: 'leader', location: 'sydney' }, { id: 2, full_name: 'Bob Fixture', email: 'bob@example.invalid', role: 'member', location: 'virtual' }] },
    { id: 22, team_name: 'Gentle Builders', code: 'PZXHNT', created_at: '2026-12-04T09:05:00Z', member_count: 0, pending_requests: 0, pitch: null, members: [] },
  ];
}
reset();
const people = { alice: { id: 1, email: 'alice@example.invalid', first_name: 'Alice', full_name: 'Alice Fixture' }, bob: { id: 2, email: 'bob@example.invalid', first_name: 'Bob', full_name: 'Bob Fixture' }, carol: { id: 3, email: 'carol@example.invalid', first_name: 'Carol', full_name: 'Carol Organiser', is_staff: true } };
const member = person => ({ ...person, role: person.id === 1 ? 'leader' : 'member' });
const credits = {
  title: 'Your builder credits', intro: 'Synthetic partner offers for local verification only.',
  before_arrival: ['Use a test email.', 'Have a sample provider key ready.'],
  offers: ['autohand', 'exa', 'prune'].map(id => ({ id, title: `${id} sample offer`, description: 'SYNTHETIC_RUNTIME_ONLY: no real redemption.', steps: [{ text: 'Open the sample offer.', links: [{ label: 'Sample claim link', url: 'https://example.invalid/claim' }], code: `SAMPLE-${id.toUpperCase()}` }, { text: 'Configure your test project.', links: [], example: 'print("safe fixture")' }], callouts: ['Sample terms remain unconfirmed.'], help: ['help@example.invalid'] })),
  footer: ['Sample prize wording. Ask a test organiser.'],
};
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:8017');
  const name = /access_token=(alice|bob|carol)/.exec(req.headers.cookie || '')?.[1];
  const user = people[name];
  let raw = ''; for await (const part of req) raw += part;
  const body = raw ? JSON.parse(raw) : {};
  const send = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' }); res.end(JSON.stringify(data)); };
  const judgeRooms = [{ id: 1, name: 'Sydney room', url: 'https://zoom.example.invalid/j/1', location: 'sydney' }, { id: 2, name: 'Virtual room', url: 'https://zoom.example.invalid/j/2', location: 'virtual' }];
  const maxTotal = () => criteria.reduce((sum, c) => sum + c.points, 0);
  const weighted = card => Math.round(criteria.reduce((sum, c) => sum + ((card.scores[c.key] ?? 0) * c.points) / 5, 0) * 100) / 100;
  const personOf = j => Object.values(people).find(p => p.id === j.user_id);
  const asJudge = (j, token) => ({ id: j.id, user_id: j.user_id, full_name: j.name || personOf(j).full_name, email: j.user_id ? personOf(j).email : null, room_ids: j.room_ids, has_link: Boolean(j.token), link_created_at: j.token ? '2026-12-05T01:00:00Z' : null, ...(token ? { link_token: token } : {}) });
  const sheet = j => ({ judge: { name: asJudge(j).full_name }, criteria, max_total: maxTotal(), published: false, minutes: 8,
    rooms: judgeRooms.filter(r => j.room_ids.includes(r.id)).map(r => ({ ...r, teams: r.id === 1 ? [{ id: 21, team_name: 'Kind Coders', pitch_at: '2026-12-05T04:00:00Z', order: 1, members: ['Alice Fixture', 'Bob Fixture'], score: (c => c ? { ...c, complete: true } : null)(cards.find(c => c.judge_id === j.id && c.team_id === 21)) }] : [] })) });
  const saveCard = (j, teamId) => {
    const card = { judge_id: j.id, team_id: teamId, scores: body.scores, recused: Boolean(body.recused), comment: body.comment, updated_at: new Date().toISOString() };
    cards = cards.filter(c => !(c.judge_id === card.judge_id && c.team_id === card.team_id)).concat(card);
    return send(200, card);
  };
  const newToken = j => { j.token = `fixturelink${j.id}x${Math.random().toString(36).slice(2, 12)}abcdefghij`; return j.token; };
  if (url.pathname === '/__fixtures/reset' && req.method === 'POST') { reset(); return send(200, {}); }
  if (url.pathname === '/__fixtures/release' && req.method === 'POST') { released = body.released; return send(200, {}); }
  if (url.pathname === '/__fixtures/pitch' && req.method === 'POST') { pitch = body; return send(200, {}); }
  if (url.pathname === '/__fixtures/team-reads') return send(200, { teamReads });
  if (url.pathname === '/health') return send(200, {});
  const linkPath = url.pathname.split('/app/')[1];
  if (linkPath === 'judge-link/' || /^judge-link\/scores\/\d+\/$/.test(linkPath || '')) {
    if (req.headers.cookie) return send(400, { error: 'Fixture: judge-link calls must not send cookies' });
    const linked = judges.find(j => j.token && j.token === req.headers['x-judge-link']);
    if (!linked) return send(403, { error: 'You are not a judge for this event.' });
    if (linkPath === 'judge-link/') return send(200, sheet(linked));
    return saveCard(linked, Number(/scores\/(\d+)/.exec(linkPath)[1]));
  }
  if (!user) return send(401, { error: 'Fixture sign-in required' });
  if (url.pathname.endsWith('/auth/me/')) return send(200, user);
  const path = url.pathname.split('/app/')[1];
  const inTeam = team?.members.some(m => m.id === user.id);
  if (path === 'team/') { teamReads++; return send(200, inTeam ? team : null); }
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
  if (user.is_staff && path === 'staff/teams/') return send(200, { teams: staffTeams, participants: { with_location: 2, by_location: { sydney: 1, melbourne: 0, virtual: 1 }, without_team: 0 } });
  if (user.is_staff && path === 'staff/pitches/') {
    const rooms = [{ id: 1, name: 'Sydney room', url: 'https://zoom.example.invalid/j/1', location: 'sydney' }, { id: 2, name: 'Virtual room', url: 'https://zoom.example.invalid/j/2', location: 'virtual' }];
    const slots = { 21: { room_id: 1, room_name: 'Sydney room', pitch_at: '2026-12-05T02:00:00Z', order: 1 }, 22: { room_id: 2, room_name: 'Virtual room', pitch_at: '2026-12-05T02:08:00Z', order: 1 } };
    const teams = staffTeams.filter(t => t.member_count).map(t => ({
      id: t.id, team_name: t.team_name, member_count: t.member_count, location: t.id === 21 ? 'sydney' : 'virtual',
      members: t.members.map(m => ({ id: m.id, full_name: m.full_name, leader: m.role === 'leader' })), pitch: slots[t.id] ?? null,
    }));
    return send(200, { published: false, minutes: 8, rooms, teams });
  }
  const addTo = /^staff\/teams\/(\d+)\/members\/$/.exec(path || '');
  if (user.is_staff && addTo && req.method === 'POST') {
    const target = staffTeams.find(t => t.id === Number(addTo[1]));
    const moved = []; let person;
    for (const t of staffTeams) {
      const found = t.members.find(m => m.email === body.email);
      if (found && t !== target) { person = found; t.members = t.members.filter(m => m !== found); t.member_count = t.members.length; moved.push(t.team_name); if (found.role === 'leader' && t.members[0]) t.members[0].role = 'leader'; }
    }
    if (!person) return send(404, { error: 'No account with that email. Ask them to sign in to the portal once first.' });
    target.members.push({ ...person, role: target.members.length ? 'member' : 'leader' }); target.member_count = target.members.length;
    return send(200, { added: true, moved_from: moved });
  }
  const me = judges.find(j => j.user_id === user.id);
  if (path === 'me/') return send(200, { location: 'sydney', is_judge: Boolean(me) });
  if (path === 'judge/') return me ? send(200, sheet(me)) : send(403, { error: 'You are not a judge for this event.' });
  const scoreFor = /^judge\/scores\/(\d+)\/$/.exec(path || '');
  if (scoreFor && req.method === 'PUT') return me ? saveCard(me, Number(scoreFor[1])) : send(403, { error: 'You are not a judge for this event.' });
  if (user.is_staff && path === 'staff/judges/' && req.method === 'POST') {
    if (body.name && !body.email) {
      const judge = { id: judges.length + 1, user_id: null, name: body.name, room_ids: [] }; judges.push(judge);
      return send(201, { judge: asJudge(judge, newToken(judge)), created: true });
    }
    const person = Object.values(people).find(p => p.email === body.email);
    if (!person) return send(404, { error: 'No account with that email.' });
    let judge = judges.find(j => j.user_id === person.id); const created = !judge;
    if (!judge) { judge = { id: judges.length + 1, user_id: person.id, name: '', room_ids: [] }; judges.push(judge); }
    return send(created ? 201 : 200, { judge: asJudge(judge), created });
  }
  if (user.is_staff && path === 'staff/judges/') return send(200, { judges: judges.map(j => asJudge(j)), rooms: judgeRooms.map(({ url, ...r }) => r) });
  const linkAt = /^staff\/judges\/(\d+)\/link\/$/.exec(path || '');
  if (user.is_staff && linkAt) {
    const judge = judges.find(j => j.id === Number(linkAt[1]));
    if (req.method === 'DELETE') { judge.token = null; return send(200, { judge: asJudge(judge) }); }
    return send(200, { judge: asJudge(judge, newToken(judge)) });
  }
  const judgeAt = /^staff\/judges\/(\d+)\/$/.exec(path || '');
  if (user.is_staff && judgeAt) {
    const judge = judges.find(j => j.id === Number(judgeAt[1]));
    if (req.method === 'DELETE') { judges = judges.filter(j => j !== judge); return send(200, { removed: true }); }
    judge.room_ids = body.room_ids; return send(200, { judge: asJudge(judge) });
  }
  if (user.is_staff && path === 'staff/judging/criteria/' && req.method === 'PUT') {
    let next = criteria.length;
    criteria = body.criteria.map(c => { const id = c.id ?? ++next; return { id, key: String(id), label: c.label, help: c.help, points: c.points, min: 0, max: 5 }; });
    return send(200, { criteria, max_total: maxTotal() });
  }
  if (user.is_staff && path === 'staff/scores/') {
    const teams = staffTeams.filter(t => t.member_count).map(t => {
      const mine = cards.filter(c => c.team_id === t.id && !c.recused);
      const averages = Object.fromEntries(criteria.map(c => [c.key, mine.length ? mine.reduce((s, m) => s + (m.scores[c.key] ?? 0), 0) / mine.length : null]));
      return { id: t.id, team_name: t.team_name, room_name: 'Sydney room', pitch_at: null, rank: mine.length ? 1 : null, judge_count: mine.length, complete_count: mine.length, recused_count: 0,
        average_total: mine.length ? mine.reduce((s, m) => s + weighted(m), 0) / mine.length : null, averages,
        scores: mine.map(m => ({ judge_id: m.judge_id, judge_name: asJudge(judges.find(j => j.id === m.judge_id)).full_name, still_judge: true, scores: m.scores, recused: false, total: weighted(m), complete: true, comment: m.comment, updated_at: m.updated_at })) };
    });
    return send(200, { criteria, max_total: maxTotal(), teams });
  }
  if (path === 'announcements/') return send(200, announcements);
  if (user.is_staff && path === 'staff/announcements/' && req.method === 'POST') {
    const row = { id: announcements.length + 1, title: body.title, body: body.body, datetime: '2026-12-05T00:30:00Z', author: { name: user.full_name } };
    announcements.unshift(row); return send(201, row);
  }
  if (path === 'team/pitch/') return inTeam ? send(200, pitch) : send(404, { error: 'Join a team first.' });
  if (path === 'resources/') return send(200, released ? [
    ...['HomeScore', 'MLAI Volunteering', 'Pausentry', 'Rural Healthcare', 'Stone &amp; Chalk'].flatMap((name, i) => [
      { id: 11 + i * 2, title: `${name}: brief`, summary: 'Synthetic released problem.', order: i, release_at: '2020-01-01T00:00:00Z', url: 'https://example.invalid/brief.pdf', body: '' },
      { id: 12 + i * 2, title: `${name}: video`, summary: '', order: i, release_at: null, url: 'https://www.youtube.com/watch?v=abcdefghijk', body: '' },
    ]),
    { id: 99, title: 'Unknown sealed: video', summary: '', release_at: '2099-01-01T00:00:00Z', url: 'https://youtu.be/SEALED12345x', body: '' },
    { id: 100, title: 'HomeScore: video', summary: '', release_at: null, url: 'javascript:PRIVATE_INVALID_URL', body: '' },
  ] : []);
  return send(404, { error: 'No fixture route' });
}).listen(8017, '127.0.0.1');
