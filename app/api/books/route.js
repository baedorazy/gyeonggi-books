import 'server-only';
import { parseQuery, searchBooks, SearchError } from '../../../lib/library.mjs';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(request) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  try {
    const query = parseQuery(new URL(request.url).searchParams);
    return Response.json(await searchBooks(query, { key: process.env.LIBRARY_API_KEY }), { headers });
  } catch (error) {
    // Do not log the upstream URL, exceptions, or response body: they can contain ServiceKey.
    return Response.json({ error: error instanceof SearchError ? error.message : '검색 중 오류가 발생했습니다.' }, { status: error instanceof SearchError ? error.status : 500, headers });
  }
}
