// Verified against the official search results and book detail page.
export function libraryLink(book) {
  const match = /^EB-([A-Za-z0-9_-]+)$/.exec(book.PK || '');
  if (match) {
    return `https://ebook.library.kr/detail?${new URLSearchParams({ id: match[1], contentType: 'EB' })}`;
  }
  return `https://ebook.library.kr/search?${new URLSearchParams({ keyword: book.TITLE || '', searchType: 'all', listType: 'list' })}`;
}
