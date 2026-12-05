import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';
import { Language } from '../routes.config';

interface ContactSectionProps {
  lang?: Language;
  t: Translations;
}

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

export const ContactSection: React.FC<ContactSectionProps> = ({ lang = 'en', t }) => {
  const extra = extraTranslations[lang].contactExtra;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    website: '', // Honeypot spam trap
  });

  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceNo, setReferenceNo] = useState<string | null>(null);

  const validateForm = (): string | null => {
    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.replace(/\s+/g, '').trim();
    const cleanEmail = formData.email.trim();

    if (cleanName.length < 2) {
      return extra.validation.nameRequired;
    }
    if (!cleanPhone) {
      return extra.validation.phoneRequired;
    }
    if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
      return extra.validation.phoneInvalid;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return extra.validation.emailInvalid;
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateForm();
    if (validationErr) {
      setStatus('ERROR');
      setErrorMessage(validationErr);
      return;
    }

    setStatus('LOADING');
    setErrorMessage('');
    setReferenceNo(null);

    try {
      const res = await fetch(`${API_BASE}/crm/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: formData.name.trim(),
          parentName: formData.name.trim(),
          phone: formData.phone.replace(/\s+/g, '').trim(),
          email: formData.email.trim() || undefined,
          notes: formData.message.trim() || 'Website Public Admission Enquiry',
          website: formData.website,
        }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok || !payload?.success) {
        setStatus('ERROR');
        setErrorMessage(payload?.message || t.contact.form.errorMsg);
        return;
      }

      setStatus('SUCCESS');
      setReferenceNo(payload?.data?.inquiryNo || null);
      setFormData({ name: '', email: '', phone: '', message: '', website: '' });
    } catch {
      setStatus('ERROR');
      setErrorMessage(extra.validation.networkError);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-28 bg-[#0B192C] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Official Contact Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-widest text-[#D4C3A3]">
                {t.contact.tag}
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-normal text-white leading-[1.15] tracking-tight">
                {t.contact.title}
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed pt-2">
                {t.contact.desc}
              </p>
            </div>

            <div className="space-y-6 pt-4 border-t border-white/15">
              {/* Address */}
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D4C3A3] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    {t.contact.addressLabel}
                  </span>
                  <p className="text-sm font-semibold text-slate-200">{t.contact.addressVal}</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#D4C3A3] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    {t.contact.phoneLabel}
                  </span>
                  <p className="text-sm font-semibold text-slate-200">{t.contact.phoneVal}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#D4C3A3] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    {t.contact.emailLabel}
                  </span>
                  <p className="text-sm font-semibold text-slate-200">{t.contact.emailVal}</p>
                </div>
              </div>

              {/* Office Hours */}
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#D4C3A3] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    {extra.officeHoursLabel}
                  </span>
                  <p className="text-sm font-semibold text-slate-200">{extra.officeHoursVal}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Admission & General Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="p-8 sm:p-10 rounded-3xl bg-white/5 border border-white/15 backdrop-blur-md shadow-2xl">
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Honeypot Spam Protection */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website-hp">Website</label>
                  <input
                    id="contact-website-hp"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  />
                </div>

                {status === 'SUCCESS' && (
                  <div
                    role="status"
                    className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p>{t.contact.form.successMsg}</p>
                      {referenceNo && (
                        <p className="font-mono text-[11px] text-emerald-300">
                          {extra.referenceLabel} {referenceNo}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {status === 'ERROR' && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold flex items-center gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    <span>{errorMessage || t.contact.form.errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block"
                    >
                      {t.contact.form.nameLabel} *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={t.contact.form.namePlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4C3A3] focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-email"
                      className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block"
                    >
                      {t.contact.form.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder={t.contact.form.emailPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4C3A3] focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label
                    htmlFor="contact-phone"
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block"
                  >
                    {t.contact.form.phoneLabel} *
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={t.contact.form.phonePlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4C3A3] focus:border-transparent transition-all"
                  />
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block"
                  >
                    {t.contact.form.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={t.contact.form.messagePlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4C3A3] focus:border-transparent transition-all resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    disabled={status === 'LOADING'}
                    className="w-full sm:w-auto px-8 py-4 bg-[#D4C3A3] hover:bg-[#C5A880] text-[#0B192C] font-black text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {status === 'LOADING' ? t.contact.form.sendingBtn : t.contact.form.submitBtn}
                    </span>
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
