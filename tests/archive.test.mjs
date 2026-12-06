import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { archiveCounts, elapsedDays, nationMatches, recordGroups } from '../src/archive-model.js';

const read = async file => JSON.parse(await readFile(new URL('../data/' + file + '.json', import.meta.url), 'utf8'));
const data = Object.fromEntries(await Promise.all(recordGroups.map(async group => [group, await read(group === 'map' ? 'maps' : group)])));
const sources = await read('sources');
const records = Object.values(data).flat();

test('archive records have unique IDs, valid dates, and resolvable public references', async () => {
  const ids = new Set(records.map(record => record.id));
  const nationIds = new Set(data.nations.map(nation => nation.id));
  assert.equal(ids.size, records.length);
  for (const record of records) {
    for (const key of ['createdDate', 'updatedDate', 'recordedDate', ...(record.eventDate ? ['eventDate'] : [])]) {
      assert.match(record[key], /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(record[key]).toISOString().slice(0, 10), record[key]);
    }
    assert.ok(record.createdDate <= record.updatedDate);
    assert.ok(record.sources.length > 0);
    for (const source of record.sources) assert.ok(sources[source]?.cs && sources[source]?.en, source);
    for (const id of record.related) assert.ok(ids.has(id), id);
    for (const id of record.shownClaims ?? []) {
      assert.ok(nationIds.has(id) && record.related.includes(id), id);
    }
    for (const [id, label] of Object.entries(record.claimLabels ?? {})) {
      assert.ok(record.shownClaims.includes(id) && label.cs && label.en, id);
    }
    for (const id of [record.from, record.to, ...(record.participants ?? [])].filter(Boolean)) assert.ok(nationIds.has(id), id);
    for (const asset of [record.image, record.flag].filter(Boolean)) {
      assert.match(asset, /^(maps|flags)\/[\w.-]+\.(webp|png|jpg|jpeg|avif)$/i);
      assert.ok((await readFile(new URL('../public/' + asset, import.meta.url))).length > 0);
    }
    for (const field of ['title', 'description', 'claim'].filter(field => record[field])) {
      assert.ok(record[field].cs && record[field].en, record.id + ' ' + field);
    }
  }
});

test('counts and filters follow the records and distinguish a dispute from a formal war', () => {
  const counts = archiveCounts(data);
  assert.equal(counts.officialCount, data.nations.filter(n => n.state === 'official' && nationMatches(n, 'active')).length);
  assert.equal(counts.provisionalCount, data.nations.filter(n => nationMatches(n, 'provisional')).length);
  assert.equal(counts.warsCount, data.conflicts.filter(row => row.kind === 'war').length);
  assert.equal(counts.mapsCount, data.map.filter(row => row.image).length);
  assert.equal(nationMatches({ state: 'declared', status: 'dissolved' }, 'active'), false);
  assert.equal(nationMatches({ disputed: true }, 'disputed'), true);
});

test('a signed treaty links its counterpart, the closed dispute and the historical entry', () => {
  const treaty = data.diplomacy.find(record => record.id === 'DIP-002');
  const conflict = data.conflicts.find(record => record.id === 'DIS-002');
  const event = data.timeline.find(record => record.id === 'EVT-014');
  assert.equal(treaty.status, 'signedInEffect');
  assert.equal(conflict.status, 'ended');
  assert.equal(conflict.end, treaty.eventDate);
  assert.equal(event.eventDate, treaty.eventDate);
  assert.equal(treaty.otherParty, conflict.otherParty);
  assert.ok(conflict.participants.includes(treaty.from));
  assert.ok(conflict.peaceAgreements.includes(treaty.id));
  assert.ok(event.related.includes(treaty.id) && event.related.includes(conflict.id));
  assert.ok(treaty.related.includes(event.id) && treaty.related.includes(conflict.id));
  for (const term of [treaty.terms.ceasefire, ...treaty.terms.compensation, treaty.terms.exchange]) {
    assert.ok(term.en && term.cs);
  }
});

test('historical days follow Prague calendar boundaries', () => {
  const launch = '2026-11-29T00:00:00+01:00';
  assert.equal(elapsedDays('2026-11-29T22:59:59Z', launch, 'Europe/Prague'), 0);
  assert.equal(elapsedDays('2026-11-29T23:00:00Z', launch, 'Europe/Prague'), 1);
  assert.equal(elapsedDays('2026-12-03T08:00:00Z', launch, 'Europe/Prague'), 4);
});
