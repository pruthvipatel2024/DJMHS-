import React from 'react';
import { Language } from '../routes.config';
import { Translations } from '../translations';
import { SeoHead } from '../components/SeoHead';
import { Hero } from '../components/Hero';
import {
  HomeIntroPreview,
  HomeAcademicsPreview,
  HomeFacilitiesPreview,
  HomeGalleryPreview,
  HomeAchievementsPreview,
  HomeContactPreview,
} from '../components/HomePreviews';

interface PageProps {
  lang: Language;
  t: Translations;
  onOpenEnquire: () => void;
}

export const HomePage: React.FC<PageProps> = ({ lang, t, onOpenEnquire }) => {
  return (
    <>
      <SeoHead lang={lang} page="home" />
      <Hero lang={lang} t={t} onOpenEnquire={onOpenEnquire} />
      <HomeIntroPreview lang={lang} t={t} />
      <HomeAcademicsPreview lang={lang} t={t} />
      <HomeFacilitiesPreview lang={lang} t={t} />
      <HomeGalleryPreview lang={lang} t={t} />
      <HomeAchievementsPreview lang={lang} t={t} />
      <HomeContactPreview lang={lang} t={t} onOpenEnquire={onOpenEnquire} />
    </>
  );
};
