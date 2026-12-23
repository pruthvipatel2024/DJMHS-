import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  QrCode,
  KeyRound,
  Copy,
  Check,
  Printer,
  Download,
  AlertCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import logo from '../../assets/logo.png';

const ParentSetupAuthenticatorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const token = searchParams.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [manualKey, setManualKey] = useState<string>('');
  const [accountLabel, setAccountLabel] = useState<string>('');
  const [pendingToken, setPendingToken] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);

  const [code, setCode] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  useEffect(() => {
    if (!token) {
      setInitError('Missing setup token. Please open the complete setup link provided by the school office.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    const initSetup = async () => {
      setLoading(true);
      setInitError(null);
      try {
        const res = await api.post('/auth/parent-totp/setup/init', { token });
        if (cancelled) return;
        setQrDataUrl(res.data?.data?.qrDataUrl || '');
        setManualKey(res.data?.data?.manualKey || '');
        setAccountLabel(res.data?.data?.accountLabel || '');
        setPendingToken(res.data?.data?.pendingToken || '');
      } catch (err: any) {
        if (cancelled) return;
        setInitError(
          err.response?.data?.message ||
            'This setup link is invalid or has expired. Please request a new link from the school office.'
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    initSetup();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleCopyManualKey = async () => {
    if (!manualKey) return;
    try {
      await navigator.clipboard.writeText(manualKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(clean)) {
      setConfirmError('Please enter the 6-digit code shown in your Authenticator app.');
      return;
    }

    setConfirming(true);
    setConfirmError(null);
    try {
      const res = await api.post('/auth/parent-totp/setup/confirm', {
        token,
        code: clean,
        pendingToken,
      });
      setRecoveryCodes(res.data?.data?.recoveryCodes || []);
    } catch (err: any) {
      setConfirmError(
        err.response?.data?.message || 'Verification failed. Please check the 6-digit code and try again.'
      );
    } finally {
      setConfirming(false);
    }
  };

  const handleDownloadCodes = () => {
    if (!recoveryCodes) return;
    const text = [
      'DJMHS Parent Portal — Authenticator Recovery Codes',
      `Account: ${accountLabel}`,
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'Each code can be used ONCE if you lose access to your Authenticator app:',
      ...recoveryCodes.map((c, i) => `${i + 1}. ${c}`),
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DJMHS-Parent-Recovery-Codes.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(29,78,216,0.35),rgba(255,255,255,0))] flex items-center justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden p-6 sm:p-10 relative">
        <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <img src={logo} alt="DJMHS Crest" className="w-11 h-11 rounded-full border border-slate-200 object-cover" />
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900">
                {t('parent_setup_title', 'Parent Authenticator Setup')}
              </h1>
              <p className="text-xs text-slate-500">
                {t('parent_setup_subtitle', 'Passwordless 2FA via Google / Microsoft Authenticator or Authy')}
              </p>
            </div>
          </div>
          <LanguageSwitcher />
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            <p className="text-xs font-semibold">Initializing secure Authenticator setup...</p>
          </div>
        ) : initError ? (
          <div className="p-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-black">Setup Link Unavailable</h2>
                <p className="text-xs mt-1">{initError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login?mode=parent')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
            >
              {t('parent_setup_go_login', 'Go to Parent Login')}
            </button>
          </div>
        ) : recoveryCodes ? (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-black">
                  {t('parent_setup_recovery_title', 'Authenticator Enabled — Save Your Recovery Codes')}
                </h2>
                <p className="text-xs mt-1">
                  {t(
                    'parent_setup_recovery_warning',
                    'Store these 8 single-use backup codes safely. They are shown only once and let you sign in if you change or lose your phone.'
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {recoveryCodes.map((rc) => (
                <div
                  key={rc}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center font-mono text-sm font-black text-slate-900 tracking-wider"
                >
                  {rc}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> {t('parent_setup_print_btn', 'Print')}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCodes}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> {t('parent_setup_download_btn', 'Download .txt')}
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('/login?mode=parent')}
                className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <span>{t('parent_setup_go_login', 'Go to Parent Login')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <div className="sm:col-span-5 flex flex-col items-center">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="Parent Authenticator QR Code"
                    className="w-48 h-48 rounded-xl bg-white p-2 border border-slate-200 shadow-xs"
                  />
                )}
              </div>
              <div className="sm:col-span-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wider">
                  <QrCode className="w-4 h-4 text-primary-600" />
                  <span>{t('parent_setup_scan_qr', '1. Scan QR Code with Authenticator App')}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Open <strong>Google Authenticator</strong>, <strong>Microsoft Authenticator</strong>, or{' '}
                  <strong>Authy</strong> and scan the QR code for{' '}
                  <span className="font-mono font-bold text-slate-800">{accountLabel}</span>.
                </p>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">
                    {t('parent_setup_manual_key', 'Or enter setup key manually')}
                  </span>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-xs font-bold text-slate-800 break-all">
                      {manualKey}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyManualKey}
                      className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleConfirm} className="space-y-4">
              {confirmError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{confirmError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {t('parent_setup_enter_code', '2. Enter 6-Digit Code to Verify & Activate')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-base text-slate-900 font-mono font-bold tracking-[0.25em] focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={confirming}
                className="w-full py-3.5 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-400 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {confirming ? 'Verifying...' : t('parent_setup_confirm_btn', 'Verify & Enable Authenticator')}
                <ShieldCheck className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentSetupAuthenticatorPage;
