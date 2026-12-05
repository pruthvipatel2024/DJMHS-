import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Language, PageKey, buildPath } from '../routes.config';
import { extraTranslations } from '../pageTranslations';

interface PageHeaderProps {
  lang: Language;
  pageKey: Exclude<PageKey, 'home'>;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ lang, pageKey }) => {
  const extra = extraTranslations[lang];
  const header = extra.pageHeaders[pageKey];

  return (
    <section className="bg-[#0B192C] text-white pt-32 pb-16 sm:pt-36 sm:pb-20 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-bold text-slate-400">
          <Link to={buildPath(lang, 'home')} className="hover:text-white transition-colors">
            {extra.breadcrumbHome}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[#D4C3A3]">{extra.navLinks[pageKey]}</span>
        </nav>

        <div className="space-y-3 max-w-3xl">
          <div className="text-xs font-bold uppercase tracking-widest text-[#D4C3A3]">
            {header.kicker}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-normal text-white leading-[1.18] tracking-tight">
            {header.title}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed pt-1">
            {header.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
};
