import React, { useEffect } from 'react';
import {
  Language,
  PageKey,
  SUPPORTED_LANGUAGES,
  buildPath,
  getSiteBaseUrl,
} from '../routes.config';
import { extraTranslations } from '../pageTranslations';
import { translations } from '../translations';

interface SeoHeadProps {
  lang: Language;
  page: PageKey | 'notFound';
}

const OG_LOCALE: Record<Language, string> = {
  en: 'en_IN',
  hi: 'hi_IN',
  gu: 'gu_IN',
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeHreflangs() {
  document.head
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((node) => node.parentNode?.removeChild(node));
}

export const SeoHead: React.FC<SeoHeadProps> = ({ lang, page }) => {
  useEffect(() => {
    const baseUrl = getSiteBaseUrl();
    const isNotFound = page === 'notFound';
    const extra = extraTranslations[lang];
    const t = translations[lang];
    const meta = isNotFound ? extra.seo.notFound : extra.seo[page];

    document.documentElement.lang = lang;
    document.documentElement.className = `scroll-smooth lang-${lang}`;
    document.title = meta.title;

    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', isNotFound ? 'noindex, nofollow' : 'index, follow');

    const currentPath = isNotFound
      ? (typeof window !== 'undefined' ? window.location.pathname : `/${lang}/404`)
      : buildPath(lang, page);
    const canonicalUrl = `${baseUrl}${currentPath}`;

    upsertLink('canonical', canonicalUrl);

    if (isNotFound) {
      removeHreflangs();
    } else {
      SUPPORTED_LANGUAGES.forEach((l) => {
        upsertLink('alternate', `${baseUrl}${buildPath(l, page)}`, l);
      });
      upsertLink('alternate', `${baseUrl}${buildPath('en', page)}`, 'x-default');
    }

    // Open Graph & Twitter
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'Shree Dhaneshkumar Jasvantlal Maheta High School');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:locale', OG_LOCALE[lang]);
    upsertMeta('property', 'og:image', `${baseUrl}/images/school-logo.jpg`);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', `${baseUrl}/images/school-logo.jpg`);

    // JSON-LD Structured Data
    const schoolSchema = {
      '@context': 'https://schema.org',
      '@type': 'School',
      name: 'Shree Dhaneshkumar Jasvantlal Maheta High School',
      alternateName: 'DJMHS High School',
      url: `${baseUrl}${buildPath(lang, 'home')}`,
      logo: `${baseUrl}/images/school-logo.jpg`,
      foundingDate: '1959',
      inLanguage: lang,
      telephone: '+91-278-242-4550',
      email: 'contact@sdjmt.edu.in',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Plot no. 50, Near Subhashnagar',
        addressLocality: 'Bhavnagar',
        addressRegion: 'Gujarat',
        postalCode: '364001',
        addressCountry: 'IN',
      },
      parentOrganization: {
        '@type': 'Organization',
        name: 'Bhavnagar Kelavani Mandal',
      },
    };

    const graph: any[] = [schoolSchema];
    if (!isNotFound && page !== 'home') {
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: extra.breadcrumbHome,
            item: `${baseUrl}${buildPath(lang, 'home')}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: extra.navLinks[page],
            item: canonicalUrl,
          },
        ],
      });
    }

    let ldScript = document.getElementById('djmhs-jsonld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'djmhs-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(graph);
  }, [lang, page]);

  return null;
};
