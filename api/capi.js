import crypto from 'crypto';

function sha256(val) {
  if (!val) return undefined;
  return crypto.createHash('sha256').update(String(val).trim().toLowerCase()).digest('hex');
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return undefined;
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return '88' + digits;
  return '880' + digits;
}

export async function sendMetaCapiEvent(req, payload) {
  const pixelId = process.env.META_PIXEL_ID || '1584431733518966';
  const token = process.env.META_CAPI_TOKEN || '';
  if (!token || !pixelId) return { skipped: true, reason: 'META_CAPI_TOKEN not configured' };

  const {
    eventName = 'PageView',
    eventId,
    eventSourceUrl,
    value,
    currency = 'BDT',
    contentIds,
    numItems,
    userData = {},
    fbp,
    fbc
  } = payload || {};

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : String(forwarded || req.socket?.remoteAddress || '').split(',')[0].trim();

  const hashedUser = {
    client_ip_address: clientIp || undefined,
    client_user_agent: req.headers['user-agent'] || undefined,
    country: [sha256('bd')],
  };

  if (fbp) hashedUser.fbp = fbp;
  if (fbc) hashedUser.fbc = fbc;

  const normPhone = normalizePhone(userData.phone);
  if (normPhone) hashedUser.ph = [sha256(normPhone)];
  if (userData.name) {
    const first = String(userData.name).trim().split(/\s+/)[0];
    if (first) hashedUser.fn = [sha256(first)];
  }

  const eventObj = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: 'website',
    event_source_url: eventSourceUrl || undefined,
    event_id: eventId || undefined,
    user_data: hashedUser,
  };

  if (value !== undefined || (Array.isArray(contentIds) && contentIds.length)) {
    eventObj.custom_data = {
      currency,
      ...(value !== undefined ? { value: Number(value) } : {}),
      ...(Array.isArray(contentIds) && contentIds.length ? { content_ids: contentIds, content_type: 'product' } : {}),
      ...(numItems !== undefined ? { num_items: Number(numItems) } : {}),
    };
  }

  const url = `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: [eventObj] }),
  });

  return resp.json();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Method not allowed' });

  try {
    const result = await sendMetaCapiEvent(req, req.body || {});
    return res.status(200).json({ success: true, result });
  } catch (err) {
    console.error('[Jams Tech Zone CAPI Error]', err);
    return res.status(500).json({ success: false, message: 'CAPI event failed' });
  }
}
