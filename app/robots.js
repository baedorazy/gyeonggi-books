export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: 'https://gyeonggi-books.vercel.app/sitemap.xml',
  };
}
