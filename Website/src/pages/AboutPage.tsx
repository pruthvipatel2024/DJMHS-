import React from 'react';
import { Language } from '../routes.config';
import { Translations } from '../translations';
import { SeoHead } from '../components/SeoHead';
import { PageHeader } from '../components/PageHeader';
import { Introduction } from '../components/Introduction';
import { AboutSection } from '../components/AboutSection';
import { SharedJourney } from '../components/SharedJourney';

interface AboutPageProps {
  lang: Language;
  t: Translations;
  onOpenEnquire: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ lang, t, onOpenEnquire }) => {
  return (
    <>
      <SeoHead lang={lang} page="about" />
      <PageHeader lang={lang} pageKey="about" />
      <Introduction t={t} />
      <AboutSection t={t} />
      <SharedJourney t={t} onOpenEnquire={onOpenEnquire} />
    </>
  );
};
