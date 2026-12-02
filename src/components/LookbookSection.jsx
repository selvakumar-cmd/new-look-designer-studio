import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Expand, X, MessageCircle, ArrowRight, Images } from 'lucide-react';
import { LOOKBOOK_CATEGORIES, buildWhatsAppLink } from '../data/studioData';
import { useStudio } from '../context/StudioContext';

export default function LookbookSection() {
  const { lookbook, archivePhotos } = useStudio();
  const [activeTab, setActiveTab] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    if (!selectedItem) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedItem]);

  const items =
    activeTab === 'All'
      ? lookbook
      : lookbook.filter((item) => item.category === activeTab);

  return (
    <section id="lookbook" className="py-22 sm:py-28 bg-[#0A0A0D] border-y border-[#C89B3C]/25 text-[#F3EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <p className="font-crest text-[11px] uppercase tracking-[0.26em] text-[#F1D58A] font-semibold">
              Curated Lookbook
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#FFFDF9]">
              Signature Silhouettes &amp; Handcraft
            </h2>
            <p className="text-base text-[#C9C1B2]">
              Explore bridal couture, intricate Aari sleeves, sovereign menswear, and signature studio tailoring.
            </p>
          </div>

          <Link
            to="/gallery"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] px-6 py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-bold shadow-lg self-start md:self-auto transition-all"
          >
            <Images className="w-4 h-4" />
            <span>Explore All {archivePhotos.length} Studio Photos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5 mb-12">
          {LOOKBOOK_CATEGORIES.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] shadow-md font-bold'
                    : 'bg-[#16161B] text-[#DED6C6] hover:text-[#F1D58A] border border-[#C89B3C]/30'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {items.map((item, idx) => (
            <article
              key={item.id}
              className={`group couture-frame rounded-2xl overflow-hidden bg-[#141418] border border-[#C89B3C]/30 hover:border-[#F1D58A] transition-all flex flex-col ${
                idx === 0 && activeTab === 'All' ? 'lg:col-span-2' : ''
              }`}
            >
              <div
                onClick={() => setSelectedItem(item)}
                className={`relative overflow-hidden cursor-pointer ${
                  idx === 0 && activeTab === 'All' ? 'aspect-[16/10]' : 'aspect-[4/4.3]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/95 via-[#070709]/20 to-transparent" />

                <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#09090C]/90 text-[#F1D58A] font-crest text-[9.5px] uppercase tracking-[0.18em] font-bold border border-[#C89B3C]/60 shadow-sm">
                  {item.tag}
                </span>

                <button
                  type="button"
                  aria-label={`Zoom ${item.title}`}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#09090C]/85 border border-[#C89B3C]/50 text-[#F1D58A] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <Expand className="w-4 h-4" />
                </button>

                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <p className="font-crest text-[10px] uppercase tracking-[0.2em] text-[#F1D58A] font-medium">
                    {item.category}
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold leading-snug mt-1">
                    {item.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <p className="text-sm text-[#C9C1B2]/90 leading-relaxed">{item.description}</p>
                <a
                  href={buildWhatsAppLink(
                    `Hello New Look Designer Studio, I loved "${item.title}" in your lookbook and would like to discuss a custom piece.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#F1D58A] hover:text-white transition-colors self-start"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Request Similar Craft</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-[#111115] text-[#F3EBD9] rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-[#C89B3C]/70 grid md:grid-cols-12 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-7 bg-black relative">
              <img
                src={selectedItem.image}
                alt={selectedItem.title}
                className="w-full h-full max-h-[45vh] md:max-h-[75vh] object-cover"
              />
            </div>
            <div className="md:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="font-crest text-[10.5px] uppercase tracking-[0.2em] text-[#F1D58A] font-bold">
                    {selectedItem.tag}
                  </span>
                  <button
                    type="button"
                    aria-label="Close lookbook preview"
                    onClick={() => setSelectedItem(null)}
                    className="w-9 h-9 rounded-full border border-[#C89B3C]/45 flex items-center justify-center text-[#F1D58A] hover:bg-[#D4AF37] hover:text-[#070709] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-editorial text-3xl font-semibold text-[#FFFDF9] mb-3">
                  {selectedItem.title}
                </h3>
                <p className="text-sm sm:text-base text-[#C9C1B2] leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#C89B3C]/25">
                <a
                  href={buildWhatsAppLink(
                    `Hello New Look Designer Studio, I'd like to customize a piece inspired by "${selectedItem.title}".`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] hover:brightness-105 text-[#070709] py-3.5 rounded-full text-xs uppercase tracking-[0.16em] font-bold transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire About This Look</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
