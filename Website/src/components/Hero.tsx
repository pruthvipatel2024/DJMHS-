import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { Translations } from '../translations';
import { Language, buildPath } from '../routes.config';

interface HeroProps {
  lang: Language;
  t: Translations;
  onOpenEnquire: () => void;
}

export const Hero: React.FC<HeroProps> = ({ lang, t }) => {
  return (
    <section className="relative min-h-[560px] sm:min-h-[620px] lg:min-h-screen flex items-end lg:items-center pt-28 pb-10 sm:pt-36 sm:pb-14 lg:pt-24 lg:pb-16 overflow-hidden bg-[#0B192C]">
      {/* Layer 1: Hero Background Image */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Desktop soft ambient backdrop to seamlessly fill widescreen edges */}
        <img
          src="/images/Principal.jpg"
          alt=""
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 w-full h-full object-cover blur-2xl opacity-25"
        />

        {/* Mobile/Tablet: Full-bleed cover positioned to keep subject clearly visible */}
        {/* Desktop (lg+): Preserved crisp uncropped right-aligned presentation */}
        <img
          src="/images/Principal.jpg"
          alt="Shree Dhaneshkumar Jasvantlal Maheta High School"
          className="relative w-full h-full object-cover object-[center_22%] lg:object-contain lg:object-right opacity-95 lg:drop-shadow-xl"
        />

        {/* Layer 2: Directional Gradient Overlays */}
        {/* Desktop left-to-right gradient (preserved) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B192C] via-[#0B192C]/85 via-40% to-transparent pointer-events-none hidden lg:block" />

        {/* Mobile/Tablet bottom-to-top gradient: keeps upper photo clear & visible while ensuring crisp contrast behind text */}
        <div
          className="absolute inset-0 pointer-events-none lg:hidden"
          style={{
            background:
              'linear-gradient(to top, rgba(11, 25, 44, 0.96) 0%, rgba(11, 25, 44, 0.84) 38%, rgba(11, 25, 44, 0.42) 65%, rgba(11, 25, 44, 0.18) 100%)',
          }}
        />
        <div className="hidden lg:block absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B192C] to-transparent pointer-events-none" />
      </div>

      {/* Layer 3: Hero Foreground Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-28 sm:mt-32 lg:mt-0">
        <div className="max-w-xl lg:max-w-xl space-y-3.5 sm:space-y-5 lg:space-y-8">
          {/* Eyebrow Tag */}
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs lg:text-sm font-bold uppercase tracking-widest text-[#D4C3A3] drop-shadow-sm">
            <span>{t.hero.tag}</span>
          </div>

          {/* Main Editorial Headline */}
          <h1 className="font-display text-[clamp(1.85rem,7.2vw,2.75rem)] sm:text-5xl md:text-6xl lg:text-7xl font-normal text-white leading-[1.16] lg:leading-[1.1] tracking-tight drop-shadow-md">
            {t.hero.title}
          </h1>

          {/* Subtitle Body Text */}
          <p className="text-sm sm:text-lg lg:text-xl text-slate-100 font-normal leading-relaxed max-w-lg lg:max-w-2xl drop-shadow-sm">
            {t.hero.subtitle}
          </p>

          {/* Dual Call-to-Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
            <Link
              to={buildPath(lang, 'about')}
              className="min-h-[46px] px-5 sm:px-6 py-3 sm:py-3.5 bg-[#D4C3A3] hover:bg-[#C5A880] text-[#0B192C] font-bold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-all shadow-md group cursor-pointer whitespace-nowrap"
            >
              <span>{t.hero.discoverBtn}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              to={buildPath(lang, 'contact')}
              className="min-h-[46px] px-5 sm:px-6 py-3 sm:py-3.5 bg-[#0B192C]/45 sm:bg-transparent hover:bg-white/10 text-white border border-white/45 font-bold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-all group cursor-pointer whitespace-nowrap"
            >
              <span>{t.hero.getInTouchBtn}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Indicator (Desktop / Large Tablet) */}
      <div className="absolute bottom-6 left-4 sm:left-8 z-10 hidden lg:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-300">
        <span>{t.hero.scrollExplore}</span>
        <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
      </div>
    </section>
  );
};
