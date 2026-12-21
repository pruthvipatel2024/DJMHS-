import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { Translations } from '../translations';
import { extraTranslations } from '../pageTranslations';
import { Language } from '../routes.config';
import {
  getQueuedInquiries,
  subscribeInquiryQueue,
  submitInquiryWithOfflineQueue,
} from '../utils/inquiryQueue';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: Language;
  t: Translations;
}

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

export const EnquiryModal: React.FC<EnquiryModalProps> = ({ isOpen, onClose, lang = 'en', t }) => {
  const extra = extraTranslations[lang].contactExtra;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    website: '', // Honeypot
  });

  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'QUEUED' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceNo, setReferenceNo] = useState<string | null>(null);
  const [queuedCount, setQueuedCount] = useState<number>(() => getQueuedInquiries().length);

  useEffect(() => {
    setQueuedCount(getQueuedInquiries().length);
    return subscribeInquiryQueue(() => {
      setQueuedCount(getQueuedInquiries().length);
    });
  }, []);

  if (!isOpen) return null;

  const validateForm = (): string | null => {
    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.replace(/\s+/g, '').trim();
    const cleanEmail = formData.email.trim();

    if (cleanName.length < 2) return extra.validation.nameRequired;
    if (!cleanPhone) return extra.validation.phoneRequired;
    if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) return extra.validation.phoneInvalid;
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return extra.validation.emailInvalid;
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot spam protection: silently pretend success and do nothing
    if (formData.website.trim()) {
      setStatus('SUCCESS');
      setReferenceNo(null);
      setErrorMessage('');
      setTimeout(() => {
        setStatus('IDLE');
        setFormData({ name: '', email: '', phone: '', message: '', website: '' });
        onClose();
      }, 2800);
      return;
    }

    const validationErr = validateForm();
    if (validationErr) {
      setStatus('ERROR');
      setErrorMessage(validationErr);
      return;
    }

    setStatus('LOADING');
    setErrorMessage('');
    setReferenceNo(null);

    const result = await submitInquiryWithOfflineQueue(API_BASE, {
      studentName: formData.name.trim(),
      parentName: formData.name.trim(),
      phone: formData.phone.replace(/\s+/g, '').trim(),
      email: formData.email.trim() || undefined,
      notes: formData.message.trim() || 'Website Modal Enquiry',
    });

    if (result.outcome === 'SUCCESS') {
      setStatus('SUCCESS');
      setReferenceNo(result.inquiryNo || null);
      setTimeout(() => {
        setStatus('IDLE');
        setReferenceNo(null);
        setFormData({ name: '', email: '', phone: '', message: '', website: '' });
        onClose();
      }, 2800);
      return;
    }

    if (result.outcome === 'VALIDATION_ERROR') {
      setStatus('ERROR');
      setErrorMessage(result.message || t.contact.form.errorMsg);
      return;
    }

    // Network error, timeout, or 5xx -> queued locally
    setStatus('QUEUED');
    setFormData({ name: '', email: '', phone: '', message: '', website: '' });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
    >
      <div
        className="relative max-w-lg w-full bg-[#FAF8F5] rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-2 mb-6">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#A47E1B]">
            {extra.modalTag}
          </span>
          <h3 id="enquiry-modal-title" className="font-display text-2xl sm:text-3xl font-normal text-slate-900">
            {t.contact.title}
          </h3>
          <p className="text-xs text-slate-600">{extra.modalSubtitle}</p>
        </div>

        {status === 'SUCCESS' ? (
          <div role="status" className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-sm text-emerald-900">{extra.successTitle}</h4>
            <p className="text-xs text-emerald-700">{t.contact.form.successMsg}</p>
            {referenceNo && (
              <p className="text-xs font-mono font-bold text-emerald-800 pt-1">
                {extra.referenceLabel} {referenceNo}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="modal-website-hp">Website</label>
              <input
                id="modal-website-hp"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                style={{ display: 'none' }}
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </div>

            {queuedCount > 0 && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {queuedCount} {queuedCount === 1 ? 'inquiry' : 'inquiries'} waiting to sync...
                </span>
              </div>
            )}

            {status === 'QUEUED' && (
              <div
                role="status"
                className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-start gap-2"
              >
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Our server is temporarily busy. Your inquiry has been saved in queue and will be sent automatically once we reconnect.
                </span>
              </div>
            )}

            {status === 'ERROR' && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage || t.contact.form.errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="modal-name" className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                {t.contact.form.nameLabel} *
              </label>
              <input
                id="modal-name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={t.contact.form.namePlaceholder}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="modal-phone" className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                  {t.contact.form.phoneLabel} *
                </label>
                <input
                  id="modal-phone"
                  name="phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder={t.contact.form.phonePlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="modal-email" className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                  {t.contact.form.emailLabel}
                </label>
                <input
                  id="modal-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={t.contact.form.emailPlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="modal-message" className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                {t.contact.form.messageLabel}
              </label>
              <textarea
                id="modal-message"
                name="message"
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder={t.contact.form.messagePlaceholder}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-[#0B192C] focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'LOADING'}
              className="w-full py-3.5 bg-[#0B192C] hover:bg-[#07101C] text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
            >
              <span>{status === 'LOADING' ? t.contact.form.sendingBtn : t.contact.form.submitBtn}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
