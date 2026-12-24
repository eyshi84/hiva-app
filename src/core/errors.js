/**
 * Shared error helpers for Hiva tools.
 * Never pass raw provider responses, credentials, or request headers to the UI.
 */

export function normalizeError(error, fallback = "عملیات انجام نشد. دوباره تلاش کنید.") {
  const message =
    error && typeof error.message === "string" ? error.message.trim() : "";

  if (!message) return { message: fallback, code: "UNKNOWN_ERROR" };

  if (/failed to fetch|network|load failed/i.test(message)) {
    return {
      message: "ارتباط با اینترنت برقرار نشد. اتصال را بررسی کنید.",
      code: "NETWORK_ERROR",
    };
  }

  if (/quota|rate.?limit|429/i.test(message)) {
    return {
      message: "تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.",
      code: "RATE_LIMIT",
    };
  }

  if (/401|unauthorized|invalid.*key|api.?key/i.test(message)) {
    return {
      message: "دسترسی سرویس هوش مصنوعی تأیید نشد. تنظیمات اتصال را بررسی کنید.",
      code: "AI_AUTH_ERROR",
    };
  }

  return { message: fallback, code: "OPERATION_ERROR" };
}

export function isAbortError(error) {
  return Boolean(error && (error.name === "AbortError" || error.code === 20));
}
