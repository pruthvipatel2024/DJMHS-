import React from 'react';
import { Language } from '../routes.config';
import { Translations } from '../translations';
import { SeoHead } from '../components/SeoHead';
import { PageHeader } from '../components/PageHeader';
import { ContactSection } from '../components/ContactSection';

interface ContactPageProps {
  lang: Language;
  t: Translations;
}

export const ContactPage: React.FC<ContactPageProps> = ({ lang, t }) => {
  return (
    <>
      <SeoHead lang={lang} page="contact" />
      <PageHeader lang={lang} pageKey="contact" />
      <ContactSection lang={lang} t={t} />
    </>
  );
};
