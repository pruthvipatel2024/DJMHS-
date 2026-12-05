import React from 'react';
import { Language } from '../routes.config';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';
import { SeoHead } from '../components/SeoHead';
import { PageHeader } from '../components/PageHeader';
import { CampusLife } from '../components/CampusLife';
import { ActivitiesSection } from '../components/ActivitiesSection';

interface FacilitiesPageProps {
  lang: Language;
  t: Translations;
}

export const FacilitiesPage: React.FC<FacilitiesPageProps> = ({ lang, t }) => {
  const extra = extraTranslations[lang].facilitiesExtra;

  return (
    <>
      <SeoHead lang={lang} page="facilities" />
      <PageHeader lang={lang} pageKey="facilities" />

      {/* Dedicated Facilities Showcase */}
      <section className="py-20 lg:py-24 bg-white border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-slate-200">
            <div className="lg:col-span-6 space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
                {extra.tag}
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-normal text-slate-900 leading-[1.15] tracking-tight">
                {extra.title}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {extra.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {extra.items.map((item) => (
              <div
                key={item.num}
                className="group rounded-3xl overflow-hidden bg-[#FAF8F5] border border-slate-200 shadow-sm flex flex-col"
              >
                <div className="relative h-64 overflow-hidden bg-slate-900">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#0B192C] font-mono text-[10px] font-black uppercase tracking-wider">
                      {item.badge}
                    </span>
                  </div>
                </div>
                <div className="p-7 space-y-2 flex-grow">
                  <span className="text-xs font-mono font-bold text-slate-400">{item.num}</span>
                  <h3 className="font-display text-2xl font-normal text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CampusLife t={t} />
      <ActivitiesSection lang={lang} t={t} />
    </>
  );
};
