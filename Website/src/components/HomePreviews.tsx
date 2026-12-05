import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Award, Trophy, GraduationCap, Users, MapPin, Phone, Mail, Send } from 'lucide-react';
import { Language, buildPath } from '../routes.config';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';

interface PreviewProps {
  lang: Language;
  t: Translations;
}

/**
 * 1. Short School Introduction & Selected Highlights (Links to /<lang>/about)
 */
export const HomeIntroPreview: React.FC<PreviewProps> = ({ lang, t }) => {
  const hp = extraTranslations[lang].homePreviews;
  const selectedValues = t.intro.values.slice(0, 4);

  return (
    <section className="py-16 lg:py-24 bg-[#FAF8F5] border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200/80 bg-slate-100">
              <img
                src="/images/DJMS-Student.jpeg"
                alt="Students at Shree Dhaneshkumar Jasvantlal Maheta High School"
                loading="lazy"
                decoding="async"
                className="w-full h-[320px] sm:h-[380px] object-cover object-center"
              />
              <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded text-[10px] font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>DJMHS BHAVNAGAR</span>
                <span className="text-[#0B192C]">EST. 1959</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
              {t.intro.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-slate-900 leading-[1.15] tracking-tight">
              {t.intro.title}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {t.intro.desc}
            </p>
            <div className="pt-2">
              <Link
                to={buildPath(lang, 'about')}
                className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-950 border-b-2 border-slate-950 pb-1 hover:text-[#A47E1B] hover:border-[#A47E1B] transition-colors group"
              >
                <span>{hp.readMoreAbout}</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Selected School Highlights */}
        <div className="pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#A47E1B]">
              {hp.highlightsTag}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-normal text-slate-900 leading-snug">
              {hp.highlightsTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {hp.highlightsDesc}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {selectedValues.map((v) => (
              <div key={v.num} className="border-t-2 border-[#D4C3A3] pt-3 bg-white p-4 rounded-xl border border-slate-200/80">
                <span className="text-xs font-mono font-bold text-slate-400">{v.num}</span>
                <div className="font-display text-lg font-normal text-slate-900 mt-1">{v.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 2. Small Academics Preview (Links to /<lang>/academics)
 */
export const HomeAcademicsPreview: React.FC<PreviewProps> = ({ lang, t }) => {
  const extra = extraTranslations[lang];
  const hp = extra.homePreviews;

  return (
    <section className="py-16 lg:py-22 bg-[#0B192C] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/15 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4C3A3]">
              {t.academics.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-white leading-[1.15]">
              {t.academics.title}
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              {extra.academicsExtra.subtitle}
            </p>
          </div>

          <Link
            to={buildPath(lang, 'academics')}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#D4C3A3] hover:bg-[#C5A880] text-[#0B192C] font-bold text-xs uppercase tracking-wider rounded transition-colors shrink-0 group self-start md:self-auto"
          >
            <span>{hp.exploreAcademics}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {extra.academicsExtra.streams.map((stream) => (
            <div
              key={stream.code}
              className="p-6 sm:p-8 rounded-2xl border border-white/15 bg-white/5 space-y-3"
            >
              <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-[#D4C3A3]">
                {stream.code}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-normal text-white">
                {stream.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{stream.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * 3. Small Facilities Preview (Links to /<lang>/facilities)
 */
export const HomeFacilitiesPreview: React.FC<PreviewProps> = ({ lang, t }) => {
  const extra = extraTranslations[lang];
  const hp = extra.homePreviews;
  const previewFacilities = extra.facilitiesExtra.items.slice(0, 3);

  return (
    <section className="py-16 lg:py-22 bg-white border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
              {t.campus.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-slate-900 leading-[1.15]">
              {t.campus.title}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">{hp.facilitiesPreviewDesc}</p>
          </div>

          <Link
            to={buildPath(lang, 'facilities')}
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-950 border-b-2 border-slate-950 pb-1 hover:text-[#A47E1B] hover:border-[#A47E1B] transition-colors shrink-0 group self-start md:self-auto"
          >
            <span>{hp.exploreFacilities}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {previewFacilities.map((fac) => (
            <Link
              key={fac.num}
              to={buildPath(lang, 'facilities')}
              className="group rounded-2xl overflow-hidden border border-slate-200 bg-[#FAF8F5] shadow-sm flex flex-col"
            >
              <div className="h-48 overflow-hidden bg-slate-900 relative">
                <img
                  src={fac.image}
                  alt={fac.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#A47E1B]">
                  {fac.badge}
                </span>
                <h3 className="font-display text-xl font-normal text-slate-900 group-hover:text-[#A47E1B] transition-colors">
                  {fac.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * 4. Selected Gallery Preview (3 images, Links to /<lang>/gallery)
 */
export const HomeGalleryPreview: React.FC<PreviewProps> = ({ lang, t }) => {
  const extra = extraTranslations[lang];
  const hp = extra.homePreviews;
  const selectedMedia = [
    { id: 1, src: '/images/Campus-3.jpg' },
    { id: 2, src: '/images/DJMS-Class_room.jpeg' },
    { id: 3, src: '/images/DJMS-Function-2.jpeg' },
  ];

  return (
    <section className="py-16 lg:py-22 bg-[#FAF8F5] border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
              {t.gallery.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-slate-900 leading-[1.15]">
              {t.gallery.title}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">{hp.galleryPreviewDesc}</p>
          </div>

          <Link
            to={buildPath(lang, 'gallery')}
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-950 border-b-2 border-slate-950 pb-1 hover:text-[#A47E1B] hover:border-[#A47E1B] transition-colors shrink-0 group self-start md:self-auto"
          >
            <span>{hp.viewFullGallery}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {selectedMedia.map((m) => {
            const item = extra.galleryExtra.items.find((i) => i.id === m.id);
            return (
              <Link
                key={m.id}
                to={buildPath(lang, 'gallery')}
                className="group relative h-64 rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-slate-900"
              >
                <img
                  src={m.src}
                  alt={item?.alt || 'DJMHS Gallery'}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-5">
                  <span className="font-display text-lg text-white font-normal">
                    {item?.title}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * 5. Selected Achievements Preview (Links to /<lang>/achievements)
 */
export const HomeAchievementsPreview: React.FC<PreviewProps> = ({ lang, t }) => {
  const hp = extraTranslations[lang].homePreviews;
  const icons = [Award, Trophy, GraduationCap, Users];

  return (
    <section className="py-16 lg:py-22 bg-white border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
              {t.achievements.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-slate-900 leading-[1.15]">
              {t.achievements.title}
            </h2>
          </div>

          <Link
            to={buildPath(lang, 'achievements')}
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-950 border-b-2 border-slate-950 pb-1 hover:text-[#A47E1B] hover:border-[#A47E1B] transition-colors shrink-0 group self-start md:self-auto"
          >
            <span>{hp.viewAchievements}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="bg-[#FAF8F5] rounded-3xl p-8 sm:p-10 border border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {t.achievements.stats.map((st, i) => {
            const IconComponent = icons[i] || Award;
            return (
              <div key={i} className="space-y-2 border-l-2 border-[#D4C3A3] pl-4">
                <IconComponent className="w-5 h-5 text-[#A47E1B]" />
                <div className="font-display text-3xl sm:text-4xl font-normal text-slate-900">
                  {st.value}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-600">{st.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * 6. Short Inquiry / Contact Section (Links to /<lang>/contact + Quick Modal trigger)
 */
interface HomeContactPreviewProps extends PreviewProps {
  onOpenEnquire: () => void;
}

export const HomeContactPreview: React.FC<HomeContactPreviewProps> = ({
  lang,
  t,
  onOpenEnquire,
}) => {
  const hp = extraTranslations[lang].homePreviews;

  return (
    <section className="py-16 lg:py-20 bg-[#0B192C] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white/5 border border-white/15 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4C3A3]">
              {t.contact.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-white leading-[1.15]">
              {hp.contactPreviewTitle}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              {hp.contactPreviewDesc}
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D4C3A3]" /> {t.contact.addressVal}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#D4C3A3]" /> {t.contact.phoneVal}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#D4C3A3]" /> {t.contact.emailVal}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={onOpenEnquire}
              className="px-6 py-3.5 bg-[#D4C3A3] hover:bg-[#C5A880] text-[#0B192C] font-black text-xs uppercase tracking-wider rounded-xl inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{hp.enquireModalBtn}</span>
              <Send className="w-4 h-4" />
            </button>
            <Link
              to={buildPath(lang, 'contact')}
              className="px-6 py-3.5 bg-transparent hover:bg-white/10 text-white border border-white/30 font-bold text-xs uppercase tracking-wider rounded-xl inline-flex items-center gap-2 transition-colors"
            >
              <span>{hp.openContactPage}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
