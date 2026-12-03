const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/\.(?=\s*\d+(?:\s|$))/g, '').replace(/\s+/g, ' ').trim();

// Keep volume numbers and subtitles: only ignore the period before a volume number.
export function groupBooks(items) {
  const groups = new Map();
  for (const [index, book] of items.entries()) {
    const key = book.TITLE && book.AUTHOR && book.PUBLISHER
      ? JSON.stringify([normalize(book.TITLE), normalize(book.AUTHOR), normalize(book.PUBLISHER)])
      : `ungrouped-${index}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(book);
  }
  return Array.from(groups.values(), editions => {
    const sorted = [...editions].sort((a, b) => String(b.PUBLISH_DATE || '').localeCompare(String(a.PUBLISH_DATE || '')));
    return { ...sorted[0], editions: sorted };
  });
}
