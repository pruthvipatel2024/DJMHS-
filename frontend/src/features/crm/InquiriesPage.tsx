import React, { useState, useEffect, useMemo } from 'react';
import { UserPlus, CheckCircle2, ArrowRight, Phone, Mail, Calendar, MessageSquare, AlertCircle, Clock, XCircle } from 'lucide-react';
import DataTable, { Column } from '../../components/DataTable/DataTable';
import { isAbortError } from '../../services/api';
import LoadingSkeleton from '../../components/States/LoadingSkeleton';
import Modal from '../../components/Modal/Modal';
import StudentFormModal from '../students/StudentFormModal';
import { useTranslation } from 'react-i18next';
import CrmService from '../../services/crm.service';
import { formatDate } from '../../utils/date.utils';

const InquiriesPage: React.FC = () => {
  const { t } = useTranslation();
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [admittingInquiry, setAdmittingInquiry] = useState<any | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    email: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchLeads = async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const data = await CrmService.getInquiries(undefined, signal);
      if (signal?.aborted) return;
      setInquiries(data);
    } catch (e) {
      if (isAbortError(e) || signal?.aborted) return;
      setInquiries([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchLeads(controller.signal);
    return () => controller.abort();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const handleOpenAdmitForm = (item: any) => {
    setAdmittingInquiry(item);
  };

  const admissionPrefill = useMemo(() => {
    if (!admittingInquiry) return null;
    const studentParts = String(admittingInquiry.studentName || admittingInquiry.applicantName || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const parentParts = String(admittingInquiry.parentName || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const cleanPhone = String(admittingInquiry.phone || '')
      .replace(/\D/g, '')
      .slice(-10);

    return {
      firstName: studentParts[0] || '',
      lastName: studentParts.length > 1 ? studentParts.slice(1).join(' ') : '',
      emergencyContact: cleanPhone,
      parent: {
        firstName: parentParts[0] || '',
        lastName: parentParts.length > 1 ? parentParts.slice(1).join(' ') : '',
        phone: cleanPhone,
        email: admittingInquiry.email || '',
        relationship: 'Father',
      },
    };
  }, [admittingInquiry]);

  const handleStudentAdmitted = async (createdStudent: any) => {
    if (!admittingInquiry) return;
    const targetInquiry = admittingInquiry;
    setAdmittingInquiry(null);
    try {
      await CrmService.convertInquiry(targetInquiry.id, {
        convertedStudentId: createdStudent?.id,
      });
      showToast(
        `${targetInquiry.studentName || 'Student'} admitted to the General Register and inquiry ${targetInquiry.inquiryNo || ''} marked as Converted.`
      );
    } catch (e: any) {
      showToast(
        e.response?.data?.message ||
          'Student was created, but failed to update inquiry status automatically.'
      );
    }
    fetchLeads();
  };

  const handleStatusChange = async (item: any, nextStatus: 'WAITING' | 'DECLINED') => {
    setUpdatingId(item.id);
    try {
      await CrmService.updateInquiryStatus(item.id, nextStatus);
      showToast(
        `Inquiry ${item.inquiryNo || item.studentName} marked as ${nextStatus === 'WAITING' ? 'Waiting' : 'Declined'}.`
      );
      fetchLeads();
    } catch (e: any) {
      showToast(e.response?.data?.message || 'Failed to update inquiry status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateManualInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentName.trim() || !formData.phone.trim()) {
      setFormError('Student/visitor name and 10-digit phone number are required.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await CrmService.createInquiry({
        studentName: formData.studentName.trim(),
        parentName: (formData.parentName || formData.studentName).trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        notes: formData.notes.trim() || 'Walk-in / Phone Office Inquiry',
      });
      setShowModal(false);
      setFormData({ studentName: '', parentName: '', phone: '', email: '', notes: '' });
      setToastMsg('New admission inquiry logged successfully.');
      fetchLeads();
      setTimeout(() => setToastMsg(null), 5000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to log admission inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      const blob = await CrmService.exportExcel();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `DJMHS_Admission_Leads_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setToastMsg('Failed to export admission leads Excel workbook.');
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const columns: Column<any>[] = [
    {
      header: t('prospective_pupil_name'),
      accessor: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-extrabold text-slate-900 text-sm">{row.studentName}</span>
            {row.inquiryNo && (
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono font-bold text-[10px] border border-slate-200">
                {row.inquiryNo}
              </span>
            )}
          </div>
          {row.createdAt && (
            <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {formatDate(row.createdAt)}
            </div>
          )}
        </div>
      ),
      sortable: true,
      sortKey: 'studentName',
    },
    {
      header: t('guardian_mobile'),
      accessor: (row) => (
        <div className="space-y-0.5">
          <div className="font-extrabold text-slate-800 text-xs">{row.parentName}</div>
          <div className="font-mono text-[11px] text-slate-500 flex items-center gap-1">
            <Phone className="w-3 h-3 text-primary-600" /> {row.phone}
          </div>
          {row.email && (
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Mail className="w-3 h-3 text-slate-400" /> {row.email}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Inquiry Message / Notes',
      accessor: (row) => (
        <div className="text-xs font-medium text-slate-600 max-w-xs line-clamp-2 flex items-start gap-1.5" title={row.notes || ''}>
          <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>{row.notes || 'Website Public Admission Enquiry'}</span>
        </div>
      ),
    },
    {
      header: t('pipeline_status'),
      accessor: (row) => {
        if (row.status === 'CONVERTED' || row.status === 'ADMITTED') {
          return <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[11px]">CONVERTED / ADMITTED</span>;
        }
        if (row.status === 'CONTACTED' || row.status === 'WAITING' || row.status === 'VISITED') {
          return <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-extrabold text-[11px]">WAITING</span>;
        }
        if (row.status === 'LOST' || row.status === 'DECLINED' || row.status === 'REJECTED') {
          return <span className="px-2.5 py-1 rounded bg-rose-100 text-rose-800 font-extrabold text-[11px]">DECLINED</span>;
        }
        return <span className="px-2.5 py-1 rounded bg-sky-100 text-sky-900 font-extrabold text-[11px]">{row.status || 'NEW'}</span>;
      },
      sortable: true,
      sortKey: 'status',
    },
    {
      header: t('conversion_action'),
      accessor: (row) => {
        if (row.status === 'CONVERTED' || row.status === 'ADMITTED') {
          return <span className="text-emerald-700 font-bold text-xs italic">Admitted to General Register</span>;
        }
        const isWaiting = row.status === 'CONTACTED' || row.status === 'WAITING' || row.status === 'VISITED';
        const isDeclined = row.status === 'LOST' || row.status === 'DECLINED' || row.status === 'REJECTED';
        const isBusy = updatingId === row.id;

        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOpenAdmitForm(row)}
              className="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-extrabold text-xs shadow-sm shadow-primary-600/20 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
              title="Open Student Admission Form pre-filled with this inquiry"
            >
              <span>Admit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={isBusy || isWaiting}
              onClick={() => handleStatusChange(row, 'WAITING')}
              className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1 cursor-pointer border ${
                isWaiting
                  ? 'bg-amber-100 text-amber-800 border-amber-300 cursor-default'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200 disabled:opacity-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Waiting</span>
            </button>
            <button
              type="button"
              disabled={isBusy || isDeclined}
              onClick={() => handleStatusChange(row, 'DECLINED')}
              className={`px-2.5 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1 cursor-pointer border ${
                isDeclined
                  ? 'bg-rose-100 text-rose-800 border-rose-300 cursor-default'
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 disabled:opacity-50'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Declined</span>
            </button>
          </div>
        );
      },
    },
  ];

  if (loading) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" /> {toastMsg}
        </div>
      )}

      {/* Control Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase bg-primary-50 text-primary-700 px-2.5 py-0.5 rounded border border-primary-200">
            <UserPlus className="w-3.5 h-3.5 inline mr-1" /> {t('prospective_pipeline_tag')}
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-1">{t('inquiry_crm_title')}</h2>
          <p className="text-xs text-slate-500">{t('inquiry_crm_subtitle')}</p>
        </div>

        <button
          onClick={() => {
            setFormError(null);
            setShowModal(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 transition flex items-center gap-2 self-end md:self-auto cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> {t('log_new_inquiry')}
        </button>
      </div>

      <DataTable
        title={t('prospective_lead_title')}
        subtitle={t('prospective_lead_subtitle')}
        data={inquiries}
        columns={columns}
        onExportExcel={handleExportExcel}
        searchPlaceholder={t('search_inquiry_placeholder')}
      />

      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Log New Admission Inquiry"
          subtitle="Record a walk-in or telephone admission enquiry directly into the CRM pipeline"
          maxWidth="lg"
        >
          <form onSubmit={handleCreateManualInquiry} className="space-y-4">
            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Student Name *</label>
                <input
                  type="text"
                  required
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder="Prospective student name"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Parent / Guardian Name</label>
                <input
                  type="text"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  placeholder="Guardian full name"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="parent@example.com"
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Inquiry Notes</label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Standard interested in, previous school, or questions..."
                className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-extrabold disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Save Inquiry'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {admittingInquiry && (
        <StudentFormModal
          isOpen={Boolean(admittingInquiry)}
          onClose={() => setAdmittingInquiry(null)}
          onSuccess={handleStudentAdmitted}
          prefillData={admissionPrefill}
        />
      )}
    </div>
  );
};

export default InquiriesPage;
