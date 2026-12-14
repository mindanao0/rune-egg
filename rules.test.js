import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parse, apply, fresh, restore, xp, level, need, form} from './rules.js';

test('reads numbers from the link', () => {
  assert.deepEqual(parse('#min=12.0&steps=2,550'), {min: 12, steps: 2550});
  for (const bad of ['', '#min=8', '#min=abc&steps=5', '#min=-1&steps=5']) assert.equal(parse(bad), null, bad);
  assert.deepEqual(parse('#min=&steps=2550'), {min: 0, steps: 2550});
});
test('totals become XP without double counting', () => {
  const s = apply(fresh(), {min: 12, steps: 2550});
  assert.equal(xp(s), 120 + 51);
  assert.deepEqual(apply(s, {min: 12, steps: 2550}), s);
  assert.deepEqual(apply(s, null), s);
});
test('lower totals never lower XP, new activity still counts', () => {
  const s = apply(fresh(), {min: 12, steps: 2550});
  assert.equal(xp(apply(s, {min: 0, steps: 0})), 171);
  const low = apply(s, {min: 1, steps: 100});
  assert.equal(xp(low), 171);
  assert.equal(xp(apply(low, {min: 2, steps: 100})), 181);
});
test('one total dropping to zero is treated as a glitch', () => {
  const s = apply(fresh(), {min: 100, steps: 5000});
  assert.deepEqual(apply(s, {min: 0, steps: 5000}), s);
});
test('levels and forms', () => {
  assert.equal(level(299), 0); assert.equal(level(300), 1); assert.equal(level(540), 5);
  assert.equal(level(need(50)), 50); assert.equal(level(1e9), 50); assert.equal(need(5), 540);
  assert.equal(form(0, null), 'egg'); assert.equal(form(4, null), 'pyx'); assert.equal(form(15, null), 'kael');
  assert.equal(form(15, 'vesk'), 'vesk'); assert.equal(form(30, 'brakk'), 'gorvan'); assert.equal(form(50, 'kairo'), 'voltrax');
});
test('a broken save starts fresh', () => {
  for (const bad of [null, '', '{', '5', 'null']) assert.deepEqual(restore(bad), fresh(), String(bad));
  assert.deepEqual(restore('{"min":"x","path":"nope","name":"A"}'), {...fresh(), name: 'A'});
});
