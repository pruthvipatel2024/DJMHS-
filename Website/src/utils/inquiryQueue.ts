export interface InquiryPayload {
  studentName: string;
  parentName: string;
  phone: string;
  email?: string;
  notes?: string;
}

export interface QueuedInquiryItem {
  clientId: string;
  payload: InquiryPayload;
  queuedAt: string;
}

export const INQUIRY_QUEUE_KEY = 'djmhs_pending_inquiries';
export const INQUIRY_QUEUE_EVENT = 'djmhs_inquiry_queue_updated';
const MAX_QUEUE_SIZE = 20;
const SUBMIT_TIMEOUT_MS = 25000;
const FLUSH_DELAY_MS = 1000;

let isFlushing = false;

const generateClientId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

const sanitizePayload = (raw: Partial<InquiryPayload>): InquiryPayload => {
  const clean: InquiryPayload = {
    studentName: String(raw.studentName || '').trim(),
    parentName: String(raw.parentName || '').trim(),
    phone: String(raw.phone || '').trim(),
  };

  if (raw.email && String(raw.email).trim()) {
    clean.email = String(raw.email).trim();
  }
  if (raw.notes && String(raw.notes).trim()) {
    clean.notes = String(raw.notes).trim();
  }

  return clean;
};

const notifyQueueChange = (): void => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(INQUIRY_QUEUE_EVENT));
  }
};

const saveQueue = (items: QueuedInquiryItem[]): void => {
  try {
    localStorage.setItem(INQUIRY_QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  notifyQueueChange();
};

const resolveInquiryEndpoint = (apiUrl: string): string => {
  const base = apiUrl.replace(/\/+$/, '');
  return base.endsWith('/api') ? `${base}/crm/inquiries` : `${base}/api/crm/inquiries`;
};

export const getQueuedInquiries = (): QueuedInquiryItem[] => {
  try {
    const raw = localStorage.getItem(INQUIRY_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const enqueueInquiry = (payload: InquiryPayload): QueuedInquiryItem | null => {
  const current = getQueuedInquiries();
  if (current.length >= MAX_QUEUE_SIZE) {
    return null;
  }

  const item: QueuedInquiryItem = {
    clientId: generateClientId(),
    payload: sanitizePayload(payload),
    queuedAt: new Date().toISOString(),
  };

  saveQueue([...current, item]);
  return item;
};

export const removeQueuedInquiry = (clientId: string): void => {
  const current = getQueuedInquiries();
  const next = current.filter((item) => item.clientId !== clientId);
  if (next.length !== current.length) {
    saveQueue(next);
  }
};

export const subscribeInquiryQueue = (callback: () => void): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(INQUIRY_QUEUE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(INQUIRY_QUEUE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
};

export const flushInquiryQueue = async (apiUrl: string): Promise<void> => {
  if (isFlushing) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  const initialQueue = getQueuedInquiries();
  if (initialQueue.length === 0) return;

  isFlushing = true;
  const endpoint = resolveInquiryEndpoint(apiUrl);

  try {
    for (let i = 0; i < initialQueue.length; i++) {
      const item = initialQueue[i];

      if (i > 0) {
        await new Promise((resolve) => setTimeout(resolve, FLUSH_DELAY_MS));
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sanitizePayload(item.payload)),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (res.status === 200 || res.status === 201) {
          removeQueuedInquiry(item.clientId);
          continue;
        }

        if (res.status >= 400 && res.status < 500) {
          // Drop invalid 4xx payload so bad data never loops forever
          removeQueuedInquiry(item.clientId);
          continue;
        }

        // 5xx: stop current flush loop and retry on next cycle
        break;
      } catch {
        clearTimeout(timeoutId);
        // Network error or timeout: stop current flush loop and retry on next cycle
        break;
      }
    }
  } finally {
    isFlushing = false;
  }
};

export type SubmitInquiryResult =
  | { outcome: 'SUCCESS'; inquiryNo?: string | null }
  | { outcome: 'VALIDATION_ERROR'; message: string }
  | { outcome: 'QUEUED'; queued: boolean };

export const submitInquiryWithOfflineQueue = async (
  apiUrl: string,
  payload: InquiryPayload
): Promise<SubmitInquiryResult> => {
  const cleanPayload = sanitizePayload(payload);
  const endpoint = resolveInquiryEndpoint(apiUrl);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanPayload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json().catch(() => null);

    if (res.status === 200 || res.status === 201) {
      return {
        outcome: 'SUCCESS',
        inquiryNo: data?.data?.inquiryNo || null,
      };
    }

    if (res.status >= 400 && res.status < 500) {
      return {
        outcome: 'VALIDATION_ERROR',
        message: data?.message || 'Please check your inquiry details and try again.',
      };
    }

    // 5xx server error -> queue locally
    const queuedItem = enqueueInquiry(cleanPayload);
    return { outcome: 'QUEUED', queued: Boolean(queuedItem) };
  } catch {
    clearTimeout(timeoutId);
    // Network error or timeout -> queue locally
    const queuedItem = enqueueInquiry(cleanPayload);
    return { outcome: 'QUEUED', queued: Boolean(queuedItem) };
  }
};
