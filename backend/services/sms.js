const SMS_TIMEOUT_MS = 12_000;

const getSmsConfig = () => {
  const apiUrl = process.env.SMS_API_URL;
  const username = process.env.SMS_USERNAME;
  const password = process.env.SMS_PASSWORD || process.env.SMS_API_KEY;
  const senderId = process.env.SMS_SENDER_ID;
  const templateId = process.env.SMS_TEMPLATE_ID;

  if (!apiUrl || !username || !password || !senderId || !templateId) {
    throw new Error('SMS gateway is not configured.');
  }

  let endpoint;
  try {
    endpoint = new URL(apiUrl);
  } catch {
    throw new Error('SMS gateway URL is invalid.');
  }
  if (!['http:', 'https:'].includes(endpoint.protocol)) {
    throw new Error('SMS gateway URL must use HTTP or HTTPS.');
  }
  // HTTP or HTTPS are accepted for SMS providers
  if (!['http:', 'https:'].includes(endpoint.protocol)) {
    throw new Error('SMS gateway URL must use HTTP or HTTPS.');
  }

  return { endpoint, username, password, senderId, templateId };
};

const providerAccepted = (body) => {
  const trimmed = body.trim();
  if (!trimmed) return false;

  try {
    const parsed = JSON.parse(trimmed);
    const status = String(parsed.status ?? parsed.statusCode ?? parsed.code ?? '').toLowerCase();
    return ['000', '0', '1', 'success', 'accepted'].includes(status);
  } catch {
    // Some gateway accounts return the documented plain-text response instead
    // of JSON; do not log that body because provider responses may contain PII.
    return /^\s*(?:000\s*:?|success\b|accepted\b)/i.test(trimmed);
  }
};

const sendPhoneOtp = async ({ phone, otp }) => {
  const { endpoint, username, password, senderId, templateId } = getSmsConfig();
  const appHash = process.env.SMS_APP_HASH || 'dAnkfiWRje';
  const rawTemplate = process.env.SMS_MESSAGE_TEMPLATE ||
    '<#> Dear User, BookMy Villa registration verification code is {#num#}. Valid for 5 minutes. Do not share. {#alp#}';
  const message = rawTemplate
    .replace(/\{#num#\}/g, String(otp))
    .replace(/\{#alp#\}/g, appHash);
  const form = new URLSearchParams({
    mobile: username,
    pass: password,
    senderid: senderId,
    to: `91${phone}`,
    msg: message,
    templateid: templateId,
    restype: 'json'
  });
  const peId = process.env.SMS_PE_ID || process.env.SMS_PEID;
  if (peId) form.set('peid', peId);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SMS_TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: controller.signal
    });
    const responseBody = await response.text();
    if (!response.ok || !providerAccepted(responseBody)) {
      throw new Error('SMS gateway did not accept the OTP message.');
    }
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('SMS gateway request timed out.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

// Fail during boot when production cannot deliver securely, rather than
// leaving sign-in to fail only after a guest requests an OTP.
if (process.env.NODE_ENV === 'production') getSmsConfig();

module.exports = { sendPhoneOtp };
