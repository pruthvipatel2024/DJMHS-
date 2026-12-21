import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { translations } from './translations';
import {
  Language,
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  getPageKeyFromPath,
} from './routes.config';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { EnquiryModal } from './components/EnquiryModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { GalleryPage } from './pages/GalleryPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import {
  flushInquiryQueue,
  getQueuedInquiries,
  subscribeInquiryQueue,
} from './utils/inquiryQueue';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const InquiryBackgroundSync: React.FC = () => {
  const [hasQueued, setHasQueued] = useState<boolean>(() => getQueuedInquiries().length > 0);

  useEffect(() => {
    flushInquiryQueue(API_BASE);

    const handleOnline = () => {
      flushInquiryQueue(API_BASE);
    };

    window.addEventListener('online', handleOnline);
    const unsubscribe = subscribeInquiryQueue(() => {
      setHasQueued(getQueuedInquiries().length > 0);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!hasQueued) return;
    const intervalId = setInterval(() => {
      if (getQueuedInquiries().length > 0) {
        flushInquiryQueue(API_BASE);
      }
    }, 30000);
    return () => clearInterval(intervalId);
  }, [hasQueued]);

  return null;
};

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const LanguageShell: React.FC = () => {
  const { lang: rawLang } = useParams<{ lang: string }>();
  const location = useLocation();
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  const lang: Language = isSupportedLanguage(rawLang) ? rawLang : DEFAULT_LANGUAGE;
  const isValidLang = isSupportedLanguage(rawLang);
  const t = translations[lang];
  const currentPage = getPageKeyFromPath(location.pathname) || 'notFound';

  if (!isValidLang) {
    return (
      <div className={`min-h-screen flex flex-col font-sans bg-[#FAF8F5] text-slate-900 lang-${DEFAULT_LANGUAGE}`}>
        <Navbar
          lang={DEFAULT_LANGUAGE}
          currentPage="notFound"
          t={translations[DEFAULT_LANGUAGE]}
          onOpenEnquire={() => setEnquiryModalOpen(true)}
        />
        <main className="flex-grow">
          <NotFoundPage lang={DEFAULT_LANGUAGE} />
        </main>
        <Footer lang={DEFAULT_LANGUAGE} t={translations[DEFAULT_LANGUAGE]} />
        <EnquiryModal
          isOpen={enquiryModalOpen}
          onClose={() => setEnquiryModalOpen(false)}
          lang={DEFAULT_LANGUAGE}
          t={translations[DEFAULT_LANGUAGE]}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans bg-[#FAF8F5] text-slate-900 lang-${lang}`}>
      <Navbar
        lang={lang}
        currentPage={currentPage}
        t={t}
        onOpenEnquire={() => setEnquiryModalOpen(true)}
      />

      <main className="flex-grow">
        <Routes>
          <Route index element={<HomePage lang={lang} t={t} onOpenEnquire={() => setEnquiryModalOpen(true)} />} />
          <Route path="about" element={<AboutPage lang={lang} t={t} onOpenEnquire={() => setEnquiryModalOpen(true)} />} />
          <Route path="academics" element={<AcademicsPage lang={lang} t={t} />} />
          <Route path="facilities" element={<FacilitiesPage lang={lang} t={t} />} />
          <Route path="gallery" element={<GalleryPage lang={lang} t={t} />} />
          <Route path="achievements" element={<AchievementsPage lang={lang} t={t} />} />
          <Route path="contact" element={<ContactPage lang={lang} t={t} />} />
          <Route path="*" element={<NotFoundPage lang={lang} />} />
        </Routes>
      </main>

      <Footer lang={lang} t={t} />

      <EnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        lang={lang}
        t={t}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <>
      <ScrollToTop />
      <InquiryBackgroundSync />
      <Routes>
        <Route path="/" element={<Navigate to="/en/" replace />} />
        <Route path="/:lang/*" element={<LanguageShell />} />
      </Routes>
    </>
  );
};

export default App;
