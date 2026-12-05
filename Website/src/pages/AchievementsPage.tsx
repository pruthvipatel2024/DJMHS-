import React from 'react';
import { Language } from '../routes.config';
import { Translations } from '../translations';
import { SeoHead } from '../components/SeoHead';
import { PageHeader } from '../components/PageHeader';
import { AchievementsSection } from '../components/AchievementsSection';
import { NewsSection } from '../components/NewsSection';

interface AchievementsPageProps {
  lang: Language;
  t: Translations;
}

export const AchievementsPage: React.FC<AchievementsPageProps> = ({ lang, t }) => {
  return (
    <>
      <SeoHead lang={lang} page="achievements" />
      <PageHeader lang={lang} pageKey="achievements" />
      <AchievementsSection t={t} />
      <NewsSection lang={lang} t={t} />
    </>
  );
};
