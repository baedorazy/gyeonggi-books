'use client';
import { useState } from 'react';

export default function BookCover({ book, compact = false }) {
  const [failed, setFailed] = useState(false);
  let source = '';
  try {
    const url = new URL(book.COVER_URL);
    if (url.protocol === 'https:' && !url.username && !url.password) source = url.href;
  } catch { /* Missing or invalid cover: show a title placeholder. */ }
  return <div className={compact ? 'cover-frame cover-compact' : 'cover-frame'}>
    {source && !failed ? <img className="book-cover" src={source} alt={`${book.TITLE} 표지`} width={100} height={145} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      : <div className="spine" aria-label={`${book.TITLE} 표지 이미지 없음`}><span>{book.L_CATEGORY_NAME || '전자책'}</span><strong>{book.TITLE}</strong></div>}
  </div>;
}
