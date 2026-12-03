import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeResponse, parseQuery, searchBooks } from '../lib/library.mjs';
const row = { PK:'test-book', TITLE:'테스트 도서', AUTHOR:'저자', PUBLISHER:'출판사', ISBN:'123', EXTRA_SECRET:'omit' };
test('validates title and pagination before any upstream call', () => {
  assert.deepEqual(parseQuery(new URLSearchParams({q:' 책 ',page:'2'})), {q:'책',page:2});
  for (const params of [{q:''},{q:'a'.repeat(201)},{q:'책',page:'1.5'},{q:'책',page:'0'},{q:'책',page:'Infinity'}]) assert.throws(() => parseQuery(new URLSearchParams(params)), {status:400});
});
test('normalizes a flat data array, preserves only documented fields', () => {
  const result = normalizeResponse({resultCode:'0',totalCount:1,data:[row]});
  assert.equal(result.items[0].TITLE,'테스트 도서');
  assert.equal(result.items[0].EXTRA_SECRET,undefined);
});
test('supports nested envelope and singleton item without claiming live verification', () => {
  assert.equal(normalizeResponse({response:{header:{resultCode:0},body:{totalCount:'1',items:{item:row}}}}).items.length,1);
});
test('empty results are accepted; malformed success is rejected', () => {
  assert.deepEqual(normalizeResponse({resultCode:0,totalCount:0,data:[]}), {totalCount:0,items:[]});
  for (const payload of [{},{resultCode:0},{resultCode:0,totalCount:1,data:[]},{resultCode:0,totalCount:1,data:[{}]}]) assert.throws(() => normalizeResponse(payload),{status:502});
});
test('actual unauthenticated response shape maps to a safe error', () => {
  assert.throws(() => normalizeResponse({resultCode:'1',resultMsg:'INVALID_TOKEN',pageNo:null,numOfRows:null,totalCount:null,data:null}), /인증/);
});
test('missing key fails before fetch', async () => {
  await assert.rejects(searchBooks({q:'책',page:1},{key:'',fetcher:()=>assert.fail('must not fetch')}), {status:503});
});
test('requests only fixed official host, encodes title and key, redacts echoed key', async () => {
  const key = 'synthetic-test-credential+&';
  const result = await searchBooks({q:'꿈 & 인생',page:2},{key,fetcher:async (url,options) => {
    assert.equal(url.origin,'https://ebook.library.kr');
    assert.equal(url.searchParams.get('ServiceKey'),key);
    assert.equal(url.searchParams.get('searchKeyword'),'꿈 & 인생');
    assert.equal(url.searchParams.get('pageNo'),'2');
    assert.equal(options.redirect,'error');
    assert.equal(options.cache,'no-store');
    return Response.json({resultCode:0,totalCount:1,data:[{...row,TITLE:key}]});
  }});
  assert.ok(!JSON.stringify(result).includes(key));
});
test('HTTP, JSON, network and timeout failures do not echo credentials', async () => {
  const key = 'synthetic-secret';
  for (const fetcher of [async()=>new Response(key,{status:500}),async()=>new Response('<html>'+key),async()=>{throw new Error(key)},async()=>{throw new DOMException(key,'TimeoutError')},async()=>Response.json({resultCode:99,resultMsg:key})]) {
    await assert.rejects(searchBooks({q:'책',page:1},{key,fetcher}), err => !err.message.includes(key) && [502,504].includes(err.status));
  }
});
