import React from 'react';
import { Language } from '../routes.config';
import { Translations } from '../translations';
import { SeoHead } from '../components/SeoHead';
import { PageHeader } from '../components/PageHeader';
import { GallerySection } from '../components/GallerySection';

interface GalleryPageProps {
  lang: Language;
  t: Translations;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ lang, t }) => {
  return (
    <>
      <SeoHead lang={lang} page="gallery" />
      <PageHeader lang={lang} pageKey="gallery" />
      <GallerySection lang={lang} t={t} />
    </>
  );
};
