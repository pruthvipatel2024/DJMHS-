import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Language, buildPath } from '../routes.config';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';
import { SeoHead } from '../components/SeoHead';
import { PageHeader } from '../components/PageHeader';
import { AcademicsSection } from '../components/AcademicsSection';

interface AcademicsPageProps {
  lang: Language;
  t: Translations;
}

export const AcademicsPage: React.FC<AcademicsPageProps> = ({ lang, t }) => {
  const extra = extraTranslations[lang].academicsExtra;

  return (
    <>
      <SeoHead lang={lang} page="academics" />
      <PageHeader lang={lang} pageKey="academics" />
      <AcademicsSection lang={lang} t={t} />

      {/* GSEB Streams & Standards Overview */}
      <section className="py-20 lg:py-24 bg-[#FAF8F5] border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
              {extra.streamsTag}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-normal text-slate-900 leading-[1.15] tracking-tight">
              {extra.streamsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {extra.streams.map((stream) => (
              <div
                key={stream.code}
                className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded bg-[#0B192C] text-[#D4C3A3] text-[10px] font-mono font-bold uppercase tracking-widest">
                    {stream.code}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-normal text-slate-900">
                    {stream.name}
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A47E1B]">
                    {stream.grades}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">{stream.desc}</p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <Link
                    to={buildPath(lang, 'contact')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B192C] hover:text-[#A47E1B] transition-colors group"
                  >
                    <span>{t.nav.enquireNow}</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
