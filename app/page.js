'use client';
import { useEffect, useRef, useState } from 'react';
import { groupBooks } from '../lib/group-books.mjs';
import { libraryLink } from '../lib/library-link.mjs';
import BookCover from './book-cover';
const DEFAULT_QUERY = '놓치고 싶지 않은 나의 꿈 나의 인생 1';
export default function Home() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [searched, setSearched] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function search(q, page = 1) {
    controller.current?.abort();
    const current = new AbortController(); controller.current = current;
    setLoading(true); setError(''); setResult(null); setSearched(q.trim());
    try {
      const res = await fetch(`/api/books?${new URLSearchParams({ q: q.trim(), page: String(page) })}`, { signal: current.signal });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '검색 요청에 실패했습니다.');
      if (controller.current === current) setResult(data);
    } catch (err) {
      if (err.name !== 'AbortError' && controller.current === current) setError(err.message || '연결 상태를 확인해 주세요.');
    } finally { if (controller.current === current) setLoading(false); }
  }
  const books = result ? groupBooks(result.items) : [];
  return <main>
    <header><a className="brand" href="/">책<span>쉼표</span><i>,</i></a><a className="external" href="https://ebook.library.kr/" target="_blank" rel="noreferrer">경기도서관 방문</a></header>
    <section className="hero"><div className="eyebrow">나를 위한 작은 독서 시간</div><h1>읽고 싶은 그 책,<br/><span>여기서 찾아볼까요?</span></h1><p>경기도서관 소장형 전자책을 제목으로 검색해 보세요.</p>
      <form onSubmit={e => { e.preventDefault(); search(query); }}><label htmlFor="query">책 제목</label><div className="searchbox"><input id="query" type="search" value={query} onChange={e => setQuery(e.target.value)} required maxLength={200} placeholder="읽고 싶은 책 제목을 입력하세요"/><button disabled={loading || !query.trim()} type="submit">{loading ? '검색 중…' : '책 찾기'}</button></div></form>
      <div className="note">도서 정보 제공 · 경기도서관 <span>소장형 전자책</span></div>
    </section>
    <section className="results" aria-busy={loading} aria-label="검색 결과">
      {loading && <div className="state" role="status"><div className="spinner"/><h2>책장을 살펴보고 있어요</h2><p>도서관에서 검색 결과를 가져오는 중입니다.</p></div>}
      {error && <div className="state error" role="alert"><h2>검색을 완료하지 못했어요</h2><p>{error}</p><button onClick={() => search(searched)}>다시 시도</button></div>}
      {!loading && !error && !result && <div className="state initial"><div className="book-icon">책</div><h2>다음 한 권을 만나는 곳</h2><p>기본으로 입력된 제목을 검색하거나<br/>새로운 책 제목을 입력해 보세요.</p></div>}
      {result && <><div className="result-heading"><h2>검색 결과 <span>{books.length}권{result.totalCount > result.pageSize ? ' (현재 페이지)' : ''}</span></h2><p>“{searched}”</p></div>
      {result.totalCount === 0 ? <div className="state"><h2>검색 결과가 없어요</h2><p>제목의 일부만 입력하거나 띄어쓰기를 바꿔 보세요.</p><button onClick={() => { setQuery('놓치고 싶지 않은 나의 꿈 나의 인생'); search('놓치고 싶지 않은 나의 꿈 나의 인생'); }}>권수 없이 다시 검색</button></div> : <div className="grid">{books.map((book, index) => <article className="card" key={`${book.PK}-${index}`}><BookCover key={book.COVER_URL || book.PK} book={book} /><div className="details"><span className="tag">소장형 · 경기도서관</span><h3>{book.TITLE}</h3>{book.editions.length > 1 && <p className="edition-label">최신 판본 · {book.editions.length}개 판본</p>}<dl>{[['저자',book.AUTHOR],['출판사',book.PUBLISHER],['출판일',book.PUBLISH_DATE],['ISBN',book.ISBN],['납품사',book.OWNER_NAME],['분류',[book.L_CATEGORY_NAME,book.M_CATEGORY_NAME].filter(Boolean).join(' / ')]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value || '제공되지 않음'}</dd></div>)}</dl>{book.editions.length > 1 && <details className="editions"><summary>이전 판본 {book.editions.length - 1}개 보기</summary>{book.editions.slice(1).map((edition, editionIndex) => <div className="edition" key={`${edition.PK}-${editionIndex}`}><BookCover key={edition.COVER_URL || edition.PK} book={edition} compact /><div className="edition-info"><strong>{edition.TITLE}</strong><p>출판일 {edition.PUBLISH_DATE?.slice(0, 10) || '제공되지 않음'} · ISBN {edition.ISBN || '제공되지 않음'}</p><p>납품사 {edition.OWNER_NAME || '제공되지 않음'}</p><a href={libraryLink(edition)} target="_blank" rel="noreferrer">이 판본 대출 확인</a></div></div>)}</details>}<a className="book-link" href={libraryLink(book)} target="_blank" rel="noreferrer">도서관에서 대출 확인</a><small>선택한 판본의 대출·예약 정보는 도서관에서 확인하세요.</small></div></article>)}</div>}
      {result.totalCount > 10 && <nav className="pagination" aria-label="검색 결과 페이지"><button disabled={result.page <= 1} onClick={() => search(searched, result.page - 1)}>이전</button><span>{result.page} / {Math.ceil(result.totalCount / result.pageSize)}</span><button disabled={result.page * result.pageSize >= result.totalCount || result.page >= 99999} onClick={() => search(searched, result.page + 1)}>다음</button></nav>}</>}
    </section>
    <footer><strong>책과 가까워지는 작은 시작.</strong><p>이 서비스는 개인용 검색 도구입니다. 대출·예약·열람은 경기도서관에서 진행합니다.<br/>API는 대출 가능 여부, 소장 권수, 개별 대출 링크를 제공하지 않습니다.</p><a href="https://ebook.library.kr/info/open-search" target="_blank" rel="noreferrer">데이터 출처 및 API 안내</a></footer>
  </main>;
}
