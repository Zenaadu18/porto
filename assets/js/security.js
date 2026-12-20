/**
 * Security Utilities — OWASP Frontend Hardening
 * - Strict URL protocol allowlisting (prevents javascript: / data: XSS)
 * - Safe DOM node creation (textContent-only, zero untrusted innerHTML)
 * - Input sanitization & CRLF stripping (prevents mailto: header injection)
 * - Lightweight client-side submission rate limiting
 */

const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates and normalizes an external or mailto URL against an explicit allowlist.
 * Returns "#" if the URL is invalid or uses a disallowed scheme.
 */
export function safeUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return "#";
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return "#";
    }
    return parsed.href;
  } catch {
    return "#";
  }
}

/**
 * Strips control characters, trims whitespace, and enforces a maximum length.
 */
export function sanitizeText(value, maxLength = 500) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates an email address format safely.
 */
export function isValidEmail(email) {
  return typeof email === "string" && email.length <= 120 && EMAIL_REGEX.test(email.trim());
}

/**
 * Safe DOM element builder using textContent and explicit attribute checks.
 */
export function createEl(tag, options = {}, children = []) {
  const node = document.createElement(tag);

  if (options.className) {
    node.className = options.className;
  }
  if (options.text !== undefined) {
    node.textContent = String(options.text);
  }
  if (options.attrs) {
    for (const [key, val] of Object.entries(options.attrs)) {
      if (val === undefined || val === null) continue;
      // Block inline event handler attributes defensively
      if (key.toLowerCase().startsWith("on")) continue;
      if (key === "href" || key === "src") {
        node.setAttribute(key, key === "href" ? safeUrl(val) : String(val));
      } else {
        node.setAttribute(key, String(val));
      }
    }
  }

  for (const child of children) {
    if (child instanceof Node) {
      node.appendChild(child);
    } else if (typeof child === "string") {
      node.appendChild(document.createTextNode(child));
    }
  }
  return node;
}

/**
 * Simple client-side rate limiter to prevent accidental double-submit or spam bursts.
 */
export function createRateLimiter(cooldownMs = 15000) {
  let lastTrigger = 0;
  return {
    canProceed() {
      const now = Date.now();
      if (now - lastTrigger < cooldownMs) {
        return { allowed: false, remainingSec: Math.ceil((cooldownMs - (now - lastTrigger)) / 1000) };
      }
      lastTrigger = now;
      return { allowed: true, remainingSec: 0 };
    },
  };
}

