import React, { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';
import { Language } from '../routes.config';

interface GallerySectionProps {
  lang?: Language;
  t: Translations;
}

interface GalleryItem {
  id: number;
  src: string;
  category: 'CAMPUS' | 'ACADEMICS' | 'SPORTS' | 'CULTURAL';
  title: string;
  subtitle: string;
  alt: string;
}

const BASE_GALLERY_MEDIA: { id: number; src: string; category: GalleryItem['category'] }[] = [
  { id: 1, src: '/images/Campus-3.jpg', category: 'CAMPUS' },
  { id: 2, src: '/images/DJMS-Class_room.jpeg', category: 'ACADEMICS' },
  { id: 3, src: '/images/DJMS-Function-2.jpeg', category: 'CULTURAL' },
  { id: 4, src: '/images/IMG_20260207_092320421_HDR_AE (1).jpg.jpeg', category: 'SPORTS' },
  { id: 5, src: '/images/DJMS-Parents-2.jpeg', category: 'ACADEMICS' },
  { id: 6, src: '/images/DJMS-Yoga_day.jpeg', category: 'SPORTS' },
  { id: 7, src: '/images/playarea.jpg', category: 'CAMPUS' },
  { id: 8, src: '/images/DJMS-Lion_day-2.jpeg', category: 'CULTURAL' },
  { id: 9, src: '/images/campus-1.jpg', category: 'CAMPUS' },
];

export const GallerySection: React.FC<GallerySectionProps> = ({ lang = 'en', t }) => {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const extra = extraTranslations[lang].galleryExtra;

  const galleryItems: GalleryItem[] = BASE_GALLERY_MEDIA.map((media) => {
    const localized = extra.items.find((i) => i.id === media.id);
    return {
      ...media,
      title: localized?.title || 'DJMHS Campus',
      subtitle: localized?.subtitle || '',
      alt: localized?.alt || 'DJMHS High School',
    };
  });

  const filteredItems =
    activeFilter === 'ALL'
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeFilter);

  return (
    <section id="gallery" className="py-20 lg:py-28 bg-[#FAF8F5] border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-slate-200">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-[#A47E1B]">
              {t.gallery.tag}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-normal text-slate-900 leading-[1.15] tracking-tight">
              {t.gallery.title}
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-200/70 p-1.5 rounded-xl text-xs font-bold">
            {t.gallery.filters.map((f) => (
              <button
                type="button"
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                  activeFilter === f.id
                    ? 'bg-[#0B192C] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {filteredItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setSelectedImage(item)}
              className="group relative h-80 w-full text-left rounded-2xl overflow-hidden shadow-md bg-slate-900 cursor-pointer border border-slate-200/80"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-6">
                <div className="flex justify-end">
                  <span className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </div>
                <div className="space-y-1 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4C3A3] font-bold">
                    {item.category}
                  </span>
                  <h3 className="font-display text-xl text-white font-normal">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300 line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
        >
          <div
            className="relative max-w-5xl w-full bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label={extra.closeLabel}
              className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-h-[75vh] bg-black flex items-center justify-center overflow-hidden">
              <img
                src={selectedImage.src}
                alt={selectedImage.alt}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>

            <div className="p-6 bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4C3A3] font-bold">
                  {selectedImage.category}
                </span>
                <h3 className="font-display text-2xl font-normal mt-0.5">
                  {selectedImage.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedImage.subtitle}
                </p>
              </div>

              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                {extra.archiveLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
