/** Owner-authorized, additive geography release. Default: authenticated read-only plan. */
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { questionContentKey, uniqueQuestionContent } from '../src/app/core/firebase/question-content.mjs';

const require = createRequire(import.meta.url);
const project = 'local-history-geography';
const database = `https://${project}-default-rtdb.asia-southeast1.firebasedatabase.app`;
const folder = 'tmp/geography-production-20261130';
const fields = ['id', 'type', 'prompt', 'options', 'answers', 'explanation', 'subject', 'grade', 'chapter', 'topic', 'source', 'context'];

export function canonical(value) {
  if (Array.isArray(value)) return value.length ? value.map(canonical) : null;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value)
    .filter(([, item]) => item !== undefined && item !== null && !(Array.isArray(item) && !item.length))
    .sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonical(item)]));
  return value;
}
const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const clean = question => ({ ...Object.fromEntries(fields.filter(key => question[key] !== undefined)
  .map(key => [key, question[key]])), options: question.options ?? [], difficulty: question.difficulty ?? 1 });

export function planGeographyRelease(collection, catalog, bank, uid, stamp) {
  assert.match(uid, /^[a-zA-Z0-9_-]{1,80}$/);
  assert.equal(collection.questions.length, 420);
  assert.equal(collection.sets.length, 64);
  const byId = new Map(collection.questions.map(question => [question.id, clean(question)]));
  assert.equal(byId.size, 420, 'Duplicate source question IDs');
  for (const question of byId.values()) {
    assert.match(question.id, /^geo10-[a-zA-Z0-9_-]+$/);
    assert.ok(['single', 'essay'].includes(question.type));
    assert.ok(question.prompt && question.prompt.length <= 4000);
    assert.equal(question.answers.length, 1);
    assert.ok(question.answers[0].trim());
    assert.ok(question.answers[0].length <= (question.type === 'essay' ? 6000 : 300));
    if (question.type === 'essay') assert.equal(question.options.length, 0);
    else {
      assert.ok(question.options.length >= 2 && question.options.length <= 10);
      assert.equal(new Set(question.options).size, question.options.length);
      assert.ok(question.options.every(option => option.length <= 300));
      assert.ok(question.options.includes(question.answers[0]));
    }
  }
  assert.equal(new Set(collection.sets.map(set => set.id)).size, 64);
  const changes = {};
  for (const [id, question] of byId) {
    if (bank[id]) assert.ok(same(clean(bank[id]), question), `Existing bank question differs: ${id}`);
    else changes[`questionBank/questions/${id}`] = { ...question, mode: 'questions', createdAt: stamp, createdBy: uid };
  }
  const occupied = new Set(Object.keys(catalog));
  const sets = [];
  for (const source of collection.sets) {
    assert.ok(source.title.trim() && source.title.length <= 120);
    assert.ok(source.questionIds.length >= 1 && source.questionIds.length <= 100);
    assert.equal(new Set(source.questionIds).size, source.questionIds.length);
    const questions = source.questionIds.map(id => { assert.ok(byId.has(id), `Missing question ${id}`); return byId.get(id); });
    assert.equal(new Set(questions.map(questionContentKey)).size, questions.length,
      `Duplicate question content: ${source.id}`);
    const candidates = Object.entries(catalog).filter(([, set]) => set.mode === 'questions' && set.title === source.title);
    assert.ok(candidates.every(([id, set]) => set.id === id && set.published === true &&
      same(uniqueQuestionContent(set.questions.map(clean)), questions)), `Published title has different content or is not published: ${source.id}`);
    assert.ok(candidates.length <= 1, `Duplicate published set: ${source.id}`);
    const existing = candidates[0]?.[0];
    const id = existing ?? Array.from({ length: 100 }, (_, index) => `questions-${index}`).find(id => !occupied.has(id));
    assert.ok(id, 'The 100-slot question catalog has insufficient free space');
    occupied.add(id);
    if (!existing) changes[`questionSets/${id}`] = { id, title: source.title, mode: 'questions',
      questions, createdAt: stamp, createdBy: uid, published: true };
    sets.push({ sourceId: source.id, id, title: source.title, questions: questions.length, existing: !!existing });
  }
  assert.ok(Buffer.byteLength(JSON.stringify(changes)) < 8 * 1024 * 1024, 'Release exceeds its 8 MiB bound');
  return { changes, sets };
}

async function credentials() {
  const auth = require('firebase-tools/lib/auth.js');
  const scopes = require('firebase-tools/lib/scopes.js');
  const account = auth.getGlobalDefaultAccount();
  assert.equal(account?.user?.email, 'nhannguyenn510@gmail.com', 'Sign in as the authorized Firebase owner');
  const result = await auth.getAccessToken(account.tokens.refresh_token,
    [scopes.EMAIL, scopes.OPENID, scopes.CLOUD_PROJECTS_READONLY, scopes.FIREBASE_PLATFORM, scopes.CLOUD_PLATFORM]);
  assert.ok(result.access_token, 'Firebase login needs refreshing');
  return result.access_token;
}

async function request(token, path, { method = 'GET', body, teacher, query = {} } = {}) {
  const url = new URL(`${database}/${path}.json`);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  // Downscope the owner's server credential to an existing allowlisted teacher.
  // Rules enforce immutable records, schema checks and createdBy for every write.
  if (teacher) url.searchParams.set('auth_variable_override', JSON.stringify({ uid: teacher, token: {} }));
  const response = await fetch(url, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Firebase ${method} ${path || 'root'}: HTTP ${response.status}`);
  return response.json();
}

async function sourceState(token) {
  const [catalog, bank] = await Promise.all([
    request(token, 'questionSets', { query: { orderBy: JSON.stringify('$key'), limitToFirst: '201' } }),
    request(token, 'questionBank/questions', { query: { orderBy: JSON.stringify('$key'),
      startAt: JSON.stringify('geo10-'), endAt: JSON.stringify('geo10-\uf8ff'), limitToFirst: '421' } }),
  ]);
  assert.ok(Object.keys(catalog ?? {}).length <= 200, 'Catalog exceeds the two 100-slot namespaces');
  assert.ok(Object.keys(bank ?? {}).length <= 420, 'Unexpected extra geography bank records; inspect before publishing');
  return { catalog: catalog ?? {}, bank: bank ?? {} };
}

async function main() {
  const args = process.argv.slice(2);
  assert.ok(args.every(arg => arg === '--apply'), 'Usage: node scripts/publish-geography-question-sets.mjs [--apply]');
  const collection = JSON.parse(await readFile('public/supplied-question-sets/geography10.json', 'utf8'));
  const token = await credentials();
  const teachers = await request(token, 'teachers');
  const allowed = Object.entries(teachers ?? {}).filter(([, value]) => value === true).map(([uid]) => uid);
  assert.equal(allowed.length, 1, 'Expected exactly one existing teacher; do not provision accounts in a content release');
  const uid = allowed[0];
  assert.equal(await request(token, `teachers/${uid}`, { teacher: uid }), true, 'Existing teacher downscope failed');
  const before = await sourceState(token);
  const plan = planGeographyRelease(collection, before.catalog, before.bank, uid, Date.now());
  await mkdir(folder, { recursive: true });
  await writeFile(`${folder}/plan.json`, JSON.stringify(plan, null, 2) + '\n');
  const summary = { project, apply: args.includes('--apply'), sets: plan.sets.length,
    newSets: plan.sets.filter(set => !set.existing).length,
    newBankQuestions: Object.keys(plan.changes).filter(key => key.startsWith('questionBank/')).length,
    totalWriteBytes: Buffer.byteLength(JSON.stringify(plan.changes)), preservedSets: Object.keys(before.catalog).length };
  console.log(JSON.stringify(summary));
  if (!args.includes('--apply')) return;
  // One atomic, rules-checked update. A competing publisher occupying any slot
  // causes the whole update to fail; rerun the read-only plan before retrying.
  if (Object.keys(plan.changes).length) await request(token, '', { method: 'PATCH', body: plan.changes, teacher: uid });
  const after = await sourceState(token);
  const verified = planGeographyRelease(collection, after.catalog, after.bank, uid, Date.now());
  assert.equal(Object.keys(verified.changes).length, 0, 'Readback did not confirm the complete release');
  for (const [id, set] of Object.entries(before.catalog)) assert.ok(same(after.catalog[id], set), `Previous set changed: ${id}`);
  const receipt = { ...summary, verifiedAt: new Date().toISOString(), sourceSha256: collection.provenance.sourceSha256,
    packageSha256: createHash('sha256').update(await readFile('public/supplied-question-sets/geography10.json')).digest('hex'),
    bankQuestions: collection.questions.length, sets: verified.sets, existingSetsUnchanged: true };
  await writeFile(`${folder}/publication-receipt.json`, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify({ verified: true, sets: verified.sets.length, bankQuestions: collection.questions.length,
    existingSetsUnchanged: true, receipt: `${folder}/publication-receipt.json` }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => {
  // Authentication response bodies and credentials never enter logs or receipts.
  console.error(`Geography publication stopped: ${error.message}`);
  process.exitCode = 1;
});
