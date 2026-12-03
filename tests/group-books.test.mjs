import test from 'node:test';
import assert from 'node:assert/strict';
import { groupBooks } from '../lib/group-books.mjs';
const base = { AUTHOR: '나폴레온 힐', PUBLISHER: '국일미디어' };
test('group volume punctuation variants, newest first, keep different volumes', () => {
  const rows = [
    {...base, TITLE:'나의 인생 1', PUBLISH_DATE:'2006-06-27', ISBN:'old'},
    {...base, TITLE:'나의 인생. 1', PUBLISH_DATE:'2008-03-03', ISBN:'new'},
    {...base, TITLE:'나의 인생 2', PUBLISH_DATE:'2008-03-03', ISBN:'volume2'},
  ];
  const grouped = groupBooks(rows);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].ISBN, 'new');
  assert.deepEqual(grouped[0].editions.map(x=>x.ISBN), ['new','old']);
  assert.equal(rows[0].ISBN, 'old');
});
test('different authors, publishers, subtitles, and missing metadata remain separate', () => {
  const row = {...base, TITLE:'책 1'};
  assert.equal(groupBooks([row, {...row, AUTHOR:'다른 저자'}, {...row, PUBLISHER:'다른 출판사'}, {...row, TITLE:'책 1 해설'}, {TITLE:'책 1'}, {TITLE:'책 1'}]).length,6);
});
test('known publication dates precede missing dates', () => {
  const groups = groupBooks([{...base,TITLE:'책',PUBLISH_DATE:''},{...base,TITLE:'책',PUBLISH_DATE:'2020-01-01'}]);
  assert.equal(groups[0].PUBLISH_DATE,'2020-01-01');
  assert.deepEqual(groupBooks([]),[]);
});
