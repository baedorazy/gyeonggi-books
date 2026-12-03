import Script from 'next/script';
import './globals.css';
const siteUrl = 'https://gyeonggi-books.vercel.app';
const title = '책 쉼표 | 경기도서관 전자책 검색 · 판본 비교';
const description = '경기도서관 소장형 전자책을 제목으로 간편하게 검색하세요. 저자·출판사·출판일·ISBN을 확인하고, 같은 책의 판본을 최신순으로 비교한 뒤 도서관의 대출·예약 상세 페이지로 이동할 수 있는 개인 제작 검색 도구입니다.';
export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: '책 쉼표',
  verification: { google: 'DrJ4NNaQ8LWz9pjfAy_BO58aSSuAeqPzyDb2027i4Hc' },
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: siteUrl, siteName: '책 쉼표', locale: 'ko_KR', type: 'website' },
  twitter: { card: 'summary', title, description },
};
const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '책 쉼표',
  alternateName: '책쉼표',
  url: siteUrl,
  description,
  inLanguage: 'ko-KR',
};
export default function Layout({ children }) {
  const measurementId = process.env.GA_MEASUREMENT_ID;
  const analyticsEnabled = process.env.NODE_ENV === 'production' && /^G-[A-Z0-9]+$/.test(measurementId || '');
  return <html lang="ko"><body>{children}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, '\\u003c') }} />
    {analyticsEnabled && <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${measurementId}', { allow_google_signals: false, allow_ad_personalization_signals: false });
      `}</Script>
    </>}
  </body></html>;
}
