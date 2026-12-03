import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { canonical, planGeographyRelease } from './publish-geography-question-sets.mjs';

const collection = JSON.parse(await readFile(new URL('../public/supplied-question-sets/geography10.json', import.meta.url), 'utf8'));
const teacher = 'test-existing-teacher';
const stamp = Date.now();
const oldSet = { id: 'questions-0', title: 'Existing student test', mode: 'questions', published: true,
  createdAt: 1, createdBy: 'previous-teacher', questions: [{ id: 'old', type: 'single', prompt: 'Old?', options: ['A', 'B'], answers: ['A'], explanation: '' }] };
const plan = (catalog = { 'questions-0': oldSet }, bank = {}) => planGeographyRelease(collection, catalog, bank, teacher, stamp);

test('plans all actual source sets and unique bank questions without changing existing records', () => {
  const catalog = { 'questions-0': structuredClone(oldSet), 'game-0': { id: 'game-0', mode: 'game', title: 'Existing game' } };
  const before = structuredClone(catalog);
  const release = plan(catalog);
  assert.equal(release.sets.length, 64);
  assert.equal(new Set(release.sets.map(set => set.id)).size, 64);
  assert.equal(Object.keys(release.changes).filter(path => path.startsWith('questionBank/')).length, 420);
  assert.equal(Object.keys(release.changes).filter(path => path.startsWith('questionSets/')).length, 64);
  assert.ok(!('questionSets/questions-0' in release.changes));
  assert.ok(!('questionSets/game-0' in release.changes));
  assert.deepEqual(catalog, before);
});

test('retry after Firebase-normalized readback makes no changes or duplicate sets', () => {
  const release = plan();
  const catalog = { 'questions-0': oldSet };
  const bank = {};
  for (const [path, value] of Object.entries(release.changes)) {
    const saved = canonical(value);
    if (path.startsWith('questionSets/')) catalog[path.split('/')[1]] = saved;
    else bank[path.split('/')[2]] = saved;
  }
  const retry = plan(catalog, bank);
  assert.deepEqual(retry.changes, {});
  assert.ok(retry.sets.every(set => set.existing));
  assert.deepEqual(catalog['questions-0'], oldSet);
});

test('refuses different content under an existing reusable bank ID', () => {
  const question = collection.questions[0];
  assert.throws(() => plan(undefined, { [question.id]: { ...question, prompt: 'Different content' } }), /bank question differs/);
});

test('refuses conflicting, duplicate or unpublished existing set titles', () => {
  const release = plan();
  const [path, set] = Object.entries(release.changes).find(([path]) => path.startsWith('questionSets/'));
  const id = path.split('/')[1];
  assert.throws(() => plan({ [id]: { ...set, questions: [oldSet.questions[0]] } }), /different content/);
  assert.throws(() => plan({ [id]: { ...set, published: false } }), /not published/);
  assert.throws(() => plan({ [id]: set, 'questions-99': { ...set, id: 'questions-99' } }), /Duplicate published set/);
});

test('refuses a full catalog and missing or duplicate source question references', () => {
  const catalog = Object.fromEntries(Array.from({ length: 100 }, (_, index) => [`questions-${index}`, { ...oldSet, id: `questions-${index}` }]));
  assert.throws(() => plan(catalog), /insufficient free space/);
  for (const ids of [['missing'], [collection.questions[0].id, collection.questions[0].id]]) {
    const invalid = structuredClone(collection); invalid.sets[0].questionIds = ids;
    assert.throws(() => planGeographyRelease(invalid, {}, {}, teacher, stamp));
  }
});

test('every packaged set has distinct question content, independent of source IDs', () => {
  const byId = new Map(collection.questions.map(q => [q.id, q]));
  const normalize = text => text.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim();
  for (const set of collection.sets) {
    const keys = set.questionIds.map(id => {
      const q = byId.get(id);
      return JSON.stringify([normalize(q.prompt).replace(/[.!?]+$/u, ''), normalize(q.context ?? '')]);
    });
    assert.equal(new Set(keys).size, keys.length, set.id);
  }
});

test('publisher refuses different source IDs containing the same question', () => {
  const invalid = structuredClone(collection);
  const set = invalid.sets[0];
  const first = invalid.questions.find(q => q.id === set.questionIds[0]);
  const other = invalid.questions.find(q => q.id === set.questionIds[1]);
  Object.assign(other, { prompt: first.prompt, context: first.context });
  assert.throws(() => planGeographyRelease(invalid, {}, {}, teacher, stamp), /Duplicate question content/);
});

test('recognizes an original published set with source duplicates without rewriting it', () => {
  const release = plan();
  const [path, saved] = Object.entries(release.changes).find(([path]) => path.startsWith('questionSets/'));
  const id = path.split('/')[1];
  const source = collection.sets.find(set => set.title === saved.title);
  const lesson = collection.provenance.lessons.find(lesson => lesson.topic === source.topic);
  const byId = new Map(collection.questions.map(q => [q.id, q]));
  const legacy = { ...saved, questions: lesson.questionIds.map(id => byId.get(id)) };
  assert.equal(legacy.questions.length, 14);
  const before = structuredClone(legacy);
  const retry = plan({ [id]: legacy });
  assert.equal(retry.sets.find(set => set.id === id).existing, true);
  assert.ok(!(path in retry.changes));
  assert.deepEqual(legacy, before);
});
