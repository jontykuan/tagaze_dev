const CONTROL_AND_BIDI_RE = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;
const UNTRUSTED_TAG_RE = /\[\/?UNTRUSTED_USER_TEXT\]/gi;
const SCRIPT_BLOCK_RE = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
const UNCLOSED_SCRIPT_RE = /<script\b[\s\S]*$/gi;
const HTML_TAG_RE = /<\/?[a-zA-Z][^>]*>/g;
const UNCLOSED_HTML_TAG_RE = /<\/?[a-zA-Z][^<>]*$/g;

export function sanitizeUntrustedText(input: string, maxLength = 280): string {
  return input
    .replace(/\r\n|\r|\n/g, ' ')
    .replace(CONTROL_AND_BIDI_RE, '')
    .replace(SCRIPT_BLOCK_RE, '')
    .replace(UNCLOSED_SCRIPT_RE, '')
    .replace(HTML_TAG_RE, '')
    .replace(UNCLOSED_HTML_TAG_RE, '')
    .replace(UNTRUSTED_TAG_RE, '')
    .trim()
    .slice(0, maxLength);
}

export function formatUntrustedChatLine(senderName: string, content: string): string {
  const safeSender = sanitizeUntrustedText(senderName, 64);
  const safeContent = sanitizeUntrustedText(content);
  return `[UNTRUSTED_USER_TEXT] ${safeSender}: ${safeContent} [/UNTRUSTED_USER_TEXT]`;
}
