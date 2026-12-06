import { Head, Html, Main, NextScript } from 'next/document'

const tagManager = `
  if (location.origin === 'https://www.gimancio.com' && location.pathname === '/') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    window.addEventListener('load', () => {
      const loadTagManager = () => {
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K8Z7H3KC';
        document.head.appendChild(script);
      };
      if (window.requestIdleCallback) {
        window.requestIdleCallback(loadTagManager, { timeout: 2000 });
      } else {
        window.setTimeout(loadTagManager, 0);
      }
    }, { once: true });
  }
`

export default function Document() {
  return <Html lang="es-AR">
    <Head>
      <link rel="icon" type="image/png" sizes="48x48" href="/favicon.png" />
      <script dangerouslySetInnerHTML={{ __html: tagManager }} />
    </Head>
    <body>
      <Main />
      <NextScript />
    </body>
  </Html>
}
