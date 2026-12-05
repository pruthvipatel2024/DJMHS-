import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { Language, buildPath } from '../routes.config';
import { extraTranslations } from '../pageTranslations';
import { SeoHead } from '../components/SeoHead';

interface NotFoundPageProps {
  lang: Language;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ lang }) => {
  const nf = extraTranslations[lang].notFound;

  return (
    <>
      <SeoHead lang={lang} page="notFound" />
      <section className="min-h-[75vh] flex items-center justify-center bg-[#FAF8F5] pt-32 pb-20 px-4">
        <div className="max-w-xl w-full text-center space-y-6 bg-white p-10 sm:p-14 rounded-3xl border border-slate-200 shadow-lg">
          <div className="font-display text-6xl sm:text-7xl font-normal text-[#0B192C]">
            {nf.code}
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
            {nf.tag}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-slate-900 leading-tight">
            {nf.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {nf.desc}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to={buildPath(lang, 'home')}
              className="px-6 py-3 bg-[#0B192C] hover:bg-[#07101C] text-white text-xs font-bold uppercase tracking-wider rounded inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{nf.homeBtn}</span>
            </Link>
            <Link
              to={buildPath(lang, 'contact')}
              className="px-6 py-3 bg-[#FAF8F5] hover:bg-slate-100 text-[#0B192C] border border-slate-300 text-xs font-bold uppercase tracking-wider rounded inline-flex items-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{nf.contactBtn}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
