export class SearchError extends Error {
  constructor(message, status = 502) { super(message); this.status = status; }
}
export function parseQuery(params) {
  const q = (params.get('q') ?? '').trim();
  const raw = params.get('page') ?? '1';
  if (!q || q.length > 200) throw new SearchError('책 제목을 1~200자로 입력해 주세요.', 400);
  if (!/^[1-9]\d{0,4}$/.test(raw)) throw new SearchError('페이지 번호가 올바르지 않습니다.', 400);
  return { q, page: Number(raw) };
}
const fields = ['PK','TITLE','AUTHOR','PUBLISHER','PUBLISH_DATE','ISBN','OWNER_NAME','COVER_URL','L_CATEGORY_NAME','M_CATEGORY_NAME'];
// The public specification defines fields, but not the enclosing JSON structure.
// Accept these common envelopes explicitly; reject unknown payloads rather than inventing results.
export function normalizeResponse(payload) {
  const root = payload?.response ?? payload;
  const header = root?.header ?? root;
  if (header?.resultCode === undefined) throw new SearchError('도서관 응답 형식을 확인할 수 없습니다.');
  const code = String(header.resultCode);
  if (code !== '0') throw new SearchError(code === '1' ? '도서관 API 인증에 실패했습니다. 서버의 키를 확인해 주세요.' : code === '2' ? '도서관에서 검색 요청을 처리하지 못했습니다.' : '도서관 검색 서비스에 오류가 발생했습니다.');
  const body = root.body ?? (root.data && !Array.isArray(root.data) ? root.data : root);
  const total = Number(body.totalCount);
  if (!Number.isSafeInteger(total) || total < 0) throw new SearchError('검색 결과 수를 확인할 수 없습니다.');
  let rows = body.items?.item ?? body.items ?? body.item ?? (Array.isArray(body.data) ? body.data : undefined);
  if (rows == null && total === 0) rows = [];
  if (rows && !Array.isArray(rows) && typeof rows === 'object' && 'TITLE' in rows) rows = [rows];
  if (!Array.isArray(rows) || (total > 0 && rows.length === 0)) throw new SearchError('도서 목록의 응답 형식을 확인할 수 없습니다.');
  const items = rows.map(row => {
    if (!row || typeof row.TITLE !== 'string') throw new SearchError('도서 정보의 응답 형식을 확인할 수 없습니다.');
    return Object.fromEntries(fields.map(key => [key, typeof row[key] === 'string' || typeof row[key] === 'number' ? String(row[key]) : '']));
  });
  return { totalCount: total, items };
}
export async function searchBooks({ q, page }, { key, fetcher = fetch }) {
  if (!key?.trim()) throw new SearchError('검색 설정이 필요합니다. 서버 환경변수 LIBRARY_API_KEY를 설정해 주세요.', 503);
  const url = new URL('https://ebook.library.kr/api/open-search/ebook');
  url.search = new URLSearchParams({ ServiceKey: key.trim(), searchType: 'title', searchKeyword: q, pageNo: String(page), numOfRows: '10', ebookType: 'ebook' }).toString();
  try {
    const response = await fetcher(url, { headers: { Accept: 'application/json' }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new SearchError('도서관 검색 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
    const result = normalizeResponse(await response.json());
    // Never forward an upstream echo of the credential, including inside documented fields.
    for (const row of result.items) for (const field of fields) row[field] = row[field].split(key.trim()).join('[보호된 정보]');
    return { ...result, page, pageSize: 10 };
  } catch (error) {
    if (error instanceof SearchError) throw error;
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') throw new SearchError('검색 시간이 초과되었습니다. 다시 시도해 주세요.', 504);
    throw new SearchError('도서관 응답을 읽을 수 없습니다. 연결 상태 또는 API 응답 형식을 확인해 주세요.');
  }
}
