/** Package the owner-supplied collection for explicit teacher preview. Local files only. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { questionContentKey } from '../src/app/core/firebase/question-content.mjs';

const read = async name => JSON.parse(await readFile(`content/geography10/${name}.json`, 'utf8'));
const questions = await read('questions');
const sets = await read('sets');
const provenance = await read('provenance');
assert.equal(questions.length, 420);
assert.equal(new Set(questions.map(question => question.id)).size, 420);
assert.equal(questions.filter(question => question.type === 'single').length, 320);
assert.equal(questions.filter(question => question.type === 'essay').length, 100);
assert.equal(sets.length, 64);
const byId = new Map(questions.map(question => [question.id, question]));
for (const set of sets) {
  assert.ok(set.questionIds.length && set.questionIds.length <= 100, set.id);
  assert.equal(set.questionIds.length, new Set(set.questionIds).size, set.id);
  assert.ok(set.questionIds.every(id => byId.has(id)), set.id);
  assert.equal(new Set(set.questionIds.map(id => questionContentKey(byId.get(id)))).size,
    set.questionIds.length, `Duplicate question content: ${set.id}`);
}
await mkdir('public/supplied-question-sets', { recursive: true });
const file = 'public/supplied-question-sets/geography10.json';
await writeFile(file, JSON.stringify({ questions, sets, provenance }) + '\n');
console.log(JSON.stringify({ file, questions: questions.length, sets: sets.length, bytes: (await readFile(file)).length,
  productionWrites: false }));
