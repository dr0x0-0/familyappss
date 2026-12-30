export function formatCloudError(error: unknown, isAr: boolean): string {
  const err = error as { code?: string; message?: string } | null;
  let rawCode = String(err?.code || '').trim().toLowerCase();
  let rawMessage = String(err?.message || (typeof error === 'string' ? error : '')).trim();

  if (rawMessage.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: string;
        code?: string;
      };
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.code === 'string' && !rawCode) {
          rawCode = parsed.code.trim().toLowerCase();
        }
        if (typeof parsed.error === 'string' && parsed.error.trim()) {
          rawMessage = parsed.error.trim();
        }
      }
    } catch {
      // Fallback safely if JSON is malformed
      rawMessage = '';
    }
  }

  const lowerMsg = rawMessage.toLowerCase();
  const combined = `${rawCode} ${lowerMsg}`;

  if (
    combined.includes('permission-denied') ||
    combined.includes('insufficient permissions') ||
    combined.includes('missing or insufficient')
  ) {
    return isAr
      ? 'تم رفض الصلاحية — تحقق من تسجيل الدخول بحساب المالك وقواعد قاعدة البيانات.'
      : 'Permission denied — verify you are signed in with the owner account and rules are deployed.';
  }

  if (
    combined.includes('unauthenticated') ||
    combined.includes('auth/user-token-expired') ||
    combined.includes('auth/invalid-user-token') ||
    combined.includes('auth/requires-recent-login')
  ) {
    return isAr
      ? 'انتهت جلسة تسجيل الدخول أو تحتاج لتأكيد الهوية — أعد تسجيل الدخول ثم حاول مجدداً.'
      : 'Authentication session expired or missing — please sign in again and retry.';
  }

  if (
    combined.includes('unavailable') ||
    combined.includes('offline') ||
    combined.includes('network-request-failed') ||
    combined.includes('failed to fetch') ||
    combined.includes('networkerror') ||
    combined.includes('network error')
  ) {
    return isAr
      ? 'لا يوجد اتصال مستقر بالخادم حالياً — تحقق من الشبكة ثم أعد المحاولة.'
      : 'Service unavailable — check your network connection and retry.';
  }

  if (
    combined.includes('failed-precondition') ||
    combined.includes('requires an index') ||
    /\bindex\b/.test(combined)
  ) {
    return isAr
      ? 'يتطلب هذا الاستعلام فهرساً غير متوفر حالياً في قاعدة البيانات.'
      : 'This query requires a missing database index.';
  }

  if (combined.includes('invalid-argument') || combined.includes('invalid payload')) {
    return isAr
      ? 'القيم المدخلة غير مطابقة لشروط التحقق أو تتجاوز الحد المسموح.'
      : 'Submitted data does not meet validation constraints or length limits.';
  }

  if (combined.includes('not-found') || combined.includes('no document to update')) {
    return isAr
      ? 'السجل المطلوب غير موجود أو تم حذفه مسبقاً.'
      : 'Requested record was not found or has already been removed.';
  }

  if (combined.includes('already-exists')) {
    return isAr
      ? 'يوجد سجل بنفس المعرف أو الرابط المختصر بالفعل.'
      : 'A record with this identifier or slug already exists.';
  }

  if (combined.includes('resource-exhausted') || combined.includes('quota')) {
    return isAr
      ? 'تم بلوغ الحد المؤقت للطلبات — انتظر قليلاً ثم أعد المحاولة.'
      : 'Temporary rate or quota limit reached — please wait briefly and retry.';
  }

  if (combined.includes('deadline-exceeded') || combined.includes('timeout')) {
    return isAr
      ? 'انتهت مهلة الاتصال بالخادم — يرجى إعادة المحاولة.'
      : 'Request timed out — please retry.';
  }

  if (combined.includes('aborted') || combined.includes('cancelled')) {
    return isAr
      ? 'تم إلغاء العملية أو تعارضت مع تحديث متزامن — أعد المحاولة.'
      : 'Operation was aborted or conflicted with another update — please retry.';
  }

  if (rawCode) {
    return isAr ? `خطأ في قاعدة البيانات (${rawCode}).` : `Database error (${rawCode}).`;
  }

  if (rawMessage && !rawMessage.startsWith('{') && !rawMessage.startsWith('[')) {
    return rawMessage.slice(0, 180);
  }

  return isAr ? 'تعذر إتمام العملية الآن.' : 'Operation failed.';
}
