import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progress, setWatched, statistics, upcoming, withEpisodes, withStatus, type TrackedShow } from './progress.ts';

const show: TrackedShow = {
  id: 1, name: 'X', image: null, year: '', url: '', status: 'chcem',
  favourite: false, rating: 0, note: '', watched: [],
  episodes: [
    { id: 1, season: 1, number: 1, name: 'a', airdate: '2020-01-01' },
    { id: 2, season: 1, number: 2, name: 'b', airdate: '2020-01-08' },
    { id: 3, season: 1, number: 3, name: 'c', airdate: '2099-01-01' },
  ],
};
const day = '2026-01-01';

test('unaired episodes do not count', () => {
  assert.equal(progress(show, day).total, 2);
});

test('status and next episode follow watched episodes', () => {
  const one = setWatched(show, [1], true, day);
  assert.equal(one.status, 'pozeram');
  assert.equal(progress(one, day).next?.id, 2);
  const all = setWatched(one, [2], true, day);
  assert.equal(all.status, 'dopozerane');
  assert.equal(progress(all, day).next, undefined);
  assert.equal(setWatched(all, [1, 2], false, day).status, 'chcem');
});

test('a new episode reopens a finished show', () => {
  const all = setWatched(show, [1, 2], true, day);
  const fresh = [...show.episodes, { id: 4, season: 1, number: 4, name: 'd', airdate: '2025-12-01' }];
  assert.equal(withEpisodes(all, fresh, day).status, 'pozeram');
  assert.equal(withEpisodes(all, show.episodes, day).status, 'dopozerane');
});

test('S3: choosing dopozerane marks only aired episodes', () => {
  assert.deepEqual(withStatus(show, 'dopozerane', day).watched, [1, 2]);
  assert.deepEqual(withStatus(show, 'pozeram', day).watched, []);
});

test('N2: the nearest unwatched episode from today on, with the right wording', () => {
  assert.match(upcoming(show, '2098-12-31')!.text, /01\.01\.2099 \(zajtra\)$/);
  assert.match(upcoming(show, '2099-01-01')!.text, /\(dnes\)$/);
  assert.match(upcoming(show, '2098-12-29')!.text, /\(o 3 dni\)$/);
  assert.match(upcoming(show, '2098-12-27')!.text, /\(o 5 dní\)$/);
  assert.equal(upcoming({ ...show, watched: [3] }, '2098-12-31'), undefined);
});

test('T1, T2: time and average rating', () => {
  const timed = { ...show, rating: 5, watched: [1, 2], episodes: show.episodes.map((e) => ({ ...e, runtime: e.id === 2 ? null : 50 })) };
  const result = statistics([timed, { ...show, id: 2, rating: 4 }, { ...show, id: 3 }]);
  assert.equal(result.time, '0 h 50 min');
  assert.equal(result.rating, '4,5');
  assert.equal(statistics([]).rating, '–');
});
