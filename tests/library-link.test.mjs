import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryLink } from '../lib/library-link.mjs';
test('links to the exact edition using the observed official ID convention', () => {
  assert.equal(libraryLink({PK:'EB-4808974255121'}), 'https://ebook.library.kr/detail?id=4808974255121&contentType=EB');
  assert.notEqual(libraryLink({PK:'EB-4808974255121'}),libraryLink({PK:'EB-4808974253912'}));
});
test('unknown IDs fall back to safely encoded title search on the official host', () => {
  for (const PK of ['', 'javascript:alert(1)', 'EB-123&ServiceKey=bad']) {
    const url = new URL(libraryLink({PK,TITLE:'꿈 & 인생 #1'}));
    assert.equal(url.origin, 'https://ebook.library.kr');
    assert.equal(url.pathname, '/search');
    assert.equal(url.searchParams.get('keyword'), '꿈 & 인생 #1');
    assert.equal(url.searchParams.has('ServiceKey'),false);
  }
});
