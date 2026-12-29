import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { name, phone, address, note, zone, items = [], subtotal = 0, discount = 0, shipping = 0, total = 0, botCheck } = body;

    if (botCheck && String(botCheck).trim() !== '') {
      return res.status(200).json({ success: true });
    }

    const cleanPhone = String(phone || '').trim();
    const digits = cleanPhone.replace(/\D/g, '');
    if (digits.length < 11) {
      return res.status(400).json({ success: false, message: 'Valid phone required.' });
    }

    const waDigits = digits.startsWith('880') ? digits : digits.startsWith('0') ? '88' + digits : '880' + digits;
    const senderEmail = process.env.SMTP_USER || process.env.GMAIL_USER || 'mkamalhosssain@gmail.com';
    const rawPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS || '';
    const senderPass = rawPass.replace(/\s+/g, '');
    const recipientEmail = process.env.ADMIN_EMAIL || process.env.WAITLIST_RECIPIENT || 'shwapno.fiy@gmail.com';
    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' });

    const itemRows = (Array.isArray(items) ? items : [])
      .map(
        (i) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #2b2419;color:#f6f1e7;">${i.name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2b2419;color:#edd08b;text-align:center;">${i.qty}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #2b2419;color:#f6f1e7;text-align:right;">৳${Number(i.price * i.qty).toLocaleString('en-IN')}</td>
        </tr>`
      )
      .join('');

    const htmlEmail = `
      <div style="font-family:'Segoe UI',Helvetica,Arial,sans-serif;max-width:620px;margin:0 auto;background:#0b0908;color:#f6f1e7;border-radius:12px;overflow:hidden;border:1px solid #5c3a14;">
        <div style="background:#1c130d;padding:22px 24px;text-align:center;border-bottom:2px solid #f59e0b;">
          <h1 style="margin:0;font-size:19px;letter-spacing:2px;color:#fbbf24;text-transform:uppercase;">Jams Tech Zone</h1>
          <p style="margin:6px 0 0;font-size:12px;color:#fde68a;">INCOMPLETE ORDER LEAD (ABANDONED CHECKOUT)</p>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;"><strong>Phone:</strong> <a href="tel:${cleanPhone}" style="color:#fbbf24;font-size:16px;font-weight:700;">${cleanPhone}</a></p>
          <p style="margin:0 0 10px;"><strong>Name:</strong> ${name || 'Not entered yet'}</p>
          <p style="margin:0 0 10px;"><strong>Zone:</strong> ${zone || 'Not selected'}</p>
          <p style="margin:0 0 12px;"><strong>Address:</strong> ${address || 'Not entered yet'}</p>
          ${note ? `<p style="margin:0 0 12px;"><strong>Note:</strong> ${note}</p>` : ''}
          ${
            itemRows
              ? `<table style="width:100%;border-collapse:collapse;background:#14110f;border:1px solid #2b2419;border-radius:8px;margin-top:12px;">
                  <thead>
                    <tr style="border-bottom:1px solid #3d311d;color:#c2b8a8;font-size:12px;">
                      <th style="padding:8px 12px;text-align:left;">Selected Set</th>
                      <th style="padding:8px 12px;text-align:center;">Qty</th>
                      <th style="padding:8px 12px;text-align:right;">Amount</th>
                    </tr>
                  </thead>
                  <tbody>${itemRows}</tbody>
                </table>`
              : ''
          }
          <div style="margin-top:14px;padding:12px 14px;background:#14110f;border:1px solid #2b2419;border-radius:8px;">
            <p style="margin:0 0 4px;">Subtotal: <strong>৳${Number(subtotal).toLocaleString('en-IN')}</strong></p>
            ${discount > 0 ? `<p style="margin:0 0 4px;color:#4ade80;">Combo Discount: <strong>−৳${Number(discount).toLocaleString('en-IN')}</strong></p>` : ''}
            <p style="margin:0 0 4px;">Delivery: <strong>${shipping === 0 ? 'Free Delivery' : '৳' + Number(shipping).toLocaleString('en-IN')}</strong></p>
            <p style="margin:6px 0 0;font-size:16px;color:#fbbf24;">Estimated Total: <strong>৳${Number(total).toLocaleString('en-IN')}</strong></p>
          </div>
          <div style="margin-top:18px;">
            <a href="https://wa.me/${waDigits}" style="display:inline-block;background:#15803d;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:700;">Follow Up on WhatsApp</a>
          </div>
          <p style="margin:14px 0 0;font-size:12px;color:#9c9282;">Captured at ${timestamp} (Asia/Dhaka)</p>
        </div>
      </div>
    `;

    if (senderPass) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: senderEmail, pass: senderPass }
      });

      await transporter.sendMail({
        from: `"Jams Tech Zone" <${senderEmail}>`,
        to: recipientEmail,
        subject: `⚠️ [Jams Tech Zone Incomplete Order] ${cleanPhone} — ৳${Number(total).toLocaleString('en-IN')}`,
        html: htmlEmail
      });

      return res.status(200).json({ success: true, message: 'Incomplete lead emailed.' });
    }

    console.warn('[Jams Tech Zone Incomplete Order] SMTP password not set; captured phone:', cleanPhone);
    return res.status(200).json({ success: true, devMode: true });
  } catch (error) {
    console.error('[Jams Tech Zone Incomplete Order Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to record incomplete order.' });
  }
}
