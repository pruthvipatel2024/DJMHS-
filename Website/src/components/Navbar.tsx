import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X, Globe } from 'lucide-react';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';
import { Language, PageKey, buildPath } from '../routes.config';

interface NavbarProps {
  lang: Language;
  currentPage: PageKey | 'notFound';
  t: Translations;
  onOpenEnquire: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, currentPage, t, onOpenEnquire }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const extra = extraTranslations[lang];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems: { key: PageKey; label: string }[] = [
    { key: 'about', label: extra.navLinks.about },
    { key: 'academics', label: extra.navLinks.academics },
    { key: 'facilities', label: extra.navLinks.facilities },
    { key: 'gallery', label: extra.navLinks.gallery },
    { key: 'achievements', label: extra.navLinks.achievements },
    { key: 'contact', label: extra.navLinks.contact },
  ];

  const targetPageForLangSwitch: PageKey = currentPage === 'notFound' ? 'home' : currentPage;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm py-3 border-b border-slate-200/80'
            : 'bg-white py-4 border-b border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* School Logo & Brand Title */}
          <Link to={buildPath(lang, 'home')} className="flex items-center gap-3 group shrink-0">
            <img
              src="/images/school-logo.jpg"
              alt="DJMHS School Logo"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover bg-white ring-1 ring-[#A47E1B]/40 shadow-sm contrast-110 saturate-110 group-hover:ring-[#0B192C] transition-all"
            />
            <div className="flex flex-col">
              <span className="font-display font-bold text-slate-900 text-sm sm:text-base tracking-tight leading-snug">
                {t.nav.brandName}
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-widest text-slate-500 mt-0.5 leading-snug">
                {t.nav.brandSub}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden xl:flex items-center space-x-5 text-[11px] font-bold tracking-wider text-slate-600">
            {navItems.map((item) => {
              const isActive = currentPage === item.key;
              return (
                <Link
                  key={item.key}
                  to={buildPath(lang, item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 uppercase transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#0B192C] border-[#A47E1B]'
                      : 'border-transparent hover:text-slate-950 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls: Language Selector + Enquire CTA */}
          <div className="hidden sm:flex items-center space-x-3 shrink-0">
            {/* Language Switcher Pill (Preserves Current Page) */}
            <div className="flex items-center bg-slate-100 p-1 rounded-md text-[11px] font-bold border border-slate-200" role="group" aria-label="Language switcher">
              <Link
                to={buildPath('en', targetPageForLangSwitch)}
                hrefLang="en"
                className={`px-2.5 py-1 rounded transition-colors ${
                  lang === 'en'
                    ? 'bg-white text-slate-950 shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                EN
              </Link>
              <Link
                to={buildPath('gu', targetPageForLangSwitch)}
                hrefLang="gu"
                className={`px-2.5 py-1 rounded font-gujarati transition-colors ${
                  lang === 'gu'
                    ? 'bg-white text-slate-950 shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                ગુજરાતી
              </Link>
              <Link
                to={buildPath('hi', targetPageForLangSwitch)}
                hrefLang="hi"
                className={`px-2.5 py-1 rounded font-hindi transition-colors ${
                  lang === 'hi'
                    ? 'bg-white text-slate-950 shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                हिन्दी
              </Link>
            </div>

            {/* Enquire Now CTA Button */}
            <button
              type="button"
              onClick={onOpenEnquire}
              className="px-4 py-2.5 bg-[#0B192C] hover:bg-[#07101C] text-white text-xs font-bold tracking-wider uppercase rounded flex items-center gap-1.5 transition-all shadow-xs group cursor-pointer"
            >
              <span>{t.nav.enquireNow}</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>

          {/* Mobile/Tablet Hamburger Toggle */}
          <div className="flex xl:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-md text-slate-700 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-xs bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <Link to={buildPath(lang, 'home')} className="flex items-center gap-2.5">
                  <img
                    src="/images/school-logo.jpg"
                    alt="DJMHS School Logo"
                    className="w-9 h-9 rounded-full object-cover bg-white ring-1 ring-[#A47E1B]/40 contrast-110 saturate-110"
                  />
                  <span className="font-display font-bold text-slate-900 text-xs">
                    {t.nav.brandName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language Switcher in Mobile Drawer */}
              <div className="mt-5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Select Language
                </div>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-bold text-center">
                  <Link
                    to={buildPath('en', targetPageForLangSwitch)}
                    className={`py-1.5 rounded ${lang === 'en' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'}`}
                  >
                    English
                  </Link>
                  <Link
                    to={buildPath('gu', targetPageForLangSwitch)}
                    className={`py-1.5 rounded font-gujarati ${lang === 'gu' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'}`}
                  >
                    ગુજરાતી
                  </Link>
                  <Link
                    to={buildPath('hi', targetPageForLangSwitch)}
                    className={`py-1.5 rounded font-hindi ${lang === 'hi' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'}`}
                  >
                    हिन्दी
                  </Link>
                </div>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Mobile Navigation" className="mt-6 flex flex-col space-y-3">
                <Link
                  to={buildPath(lang, 'home')}
                  className={`text-sm font-bold py-1.5 border-b border-slate-100 ${
                    currentPage === 'home' ? 'text-[#A47E1B]' : 'text-slate-800 hover:text-[#0B192C]'
                  }`}
                >
                  {extra.navLinks.home}
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.key}
                    to={buildPath(lang, item.key)}
                    className={`text-sm font-bold py-1.5 border-b border-slate-100 ${
                      currentPage === item.key ? 'text-[#A47E1B]' : 'text-slate-800 hover:text-[#0B192C]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Bottom Enquire Button */}
            <div className="pt-6 border-t border-slate-200 mt-6">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEnquire();
                }}
                className="w-full py-3 bg-[#0B192C] text-white text-xs font-bold tracking-wider uppercase rounded flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <span>{t.nav.enquireNow}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
