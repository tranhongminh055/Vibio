import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  ROUTE_SEO,
  SITEMAP_PATHS,
  PRERENDER_PATHS
} from './src/data/seoConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildJsonLd(routePath, seo, canonicalUrl) {
  const graphs = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: 'vi-VN',
      description: ROUTE_SEO['/'].description,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/world?q={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    }
  ];

  if (routePath !== '/') {
    graphs.push({
      '@type': seo.schemaType || 'CollectionPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: seo.title,
      description: seo.description,
      inLanguage: 'vi-VN',
      isPartOf: { '@id': `${SITE_URL}/#website` }
    });

    graphs.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'VIBIO',
          item: `${SITE_URL}/`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: seo.h1,
          item: canonicalUrl
        }
      ]
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graphs
  });
}

function buildStaticRootMarkup(routePath, seo) {
  const navLinks = SITEMAP_PATHS.map((p) => {
    const item = ROUTE_SEO[p];
    const label = p === '/' ? 'Giới thiệu VIBIO' : item.h1;
    return `<li><a href="${p}" style="color:#e5e7eb;text-decoration:none">${escapeHtml(label)}</a></li>`;
  }).join('');

  const highlightItems = (seo.highlights || [])
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join('');

  return `<main style="min-height:100vh;background:#050507;color:#f3f4f6;font-family:system-ui,-apple-system,sans-serif;padding:48px 32px;max-width:1120px;margin:0 auto">
    <header style="margin-bottom:32px">
      <a href="/" style="color:#e50914;font-weight:800;font-size:24px;text-decoration:none;letter-spacing:0.08em">VIBIO</a>
      <nav aria-label="Danh mục VIBIO" style="margin-top:16px">
        <ul style="display:flex;flex-wrap:wrap;gap:14px;list-style:none;padding:0;margin:0;font-size:14px">${navLinks}</ul>
      </nav>
    </header>
    <article>
      <h1 style="font-size:32px;line-height:1.25;margin:0 0 16px">${escapeHtml(seo.h1)}</h1>
      <p style="font-size:16px;line-height:1.6;color:#d1d5db;max-width:760px">${escapeHtml(seo.summary)}</p>
      ${highlightItems ? `<ul style="margin:20px 0;padding-left:20px;line-height:1.8;color:#cbd5e1">${highlightItems}</ul>` : ''}
      <p style="margin-top:24px"><a href="${routePath === '/' ? '/home' : '/world'}" style="display:inline-block;background:#e50914;color:#ffffff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">Khám phá kho phim VIBIO</a></p>
    </article>
  </main>`;
}

function renderRouteHtml(baseHtml, routePath) {
  const seo = ROUTE_SEO[routePath] || ROUTE_SEO['/'];
  const canonicalPath = seo.canonicalPath || routePath;
  const canonicalUrl = `${SITE_URL}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const robots = seo.robots || 'index, follow';

  const headInject = [
    `  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `  <script type="application/ld+json">${buildJsonLd(routePath, seo, canonicalUrl)}</script>`
  ].join('\n');

  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(DEFAULT_OG_IMAGE)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace('</head>', `${headInject}\n</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${buildStaticRootMarkup(routePath, seo)}</div>`);

  return html;
}

function vibioSeoPrerenderPlugin() {
  return {
    name: 'vibio-seo-prerender',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf8');

      // Neutral SPA fallback (without hardcoded "/" canonical) for dynamic routes like /watch/:id
      fs.writeFileSync(path.join(distDir, 'spa-fallback.html'), baseHtml, 'utf8');

      const routesToGenerate = [...PRERENDER_PATHS, '/support-admin'];
      for (const routePath of routesToGenerate) {
        const rendered = renderRouteHtml(baseHtml, routePath);
        if (routePath === '/') {
          fs.writeFileSync(indexPath, rendered, 'utf8');
        } else {
          const slug = routePath.replace(/^\/+/, '');
          const outFile = path.join(distDir, `${slug}.html`);
          fs.mkdirSync(path.dirname(outFile), { recursive: true });
          fs.writeFileSync(outFile, rendered, 'utf8');
        }
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), vibioSeoPrerenderPlugin()],
  build: {
    sourcemap: false,
    minify: 'esbuild',
  },
  esbuild: {
    drop: ['console', 'debugger'],
  },
  server: {
    port: 5174,
  },
});
