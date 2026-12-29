import nodemailer from 'nodemailer';
import { sendMetaCapiEvent } from './capi.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { orderId, name, phone, address, note, zone, items, subtotal, discount, shipping, total, botCheck, eventId, fbp, fbc, eventSourceUrl } = req.body || {};

    if (botCheck && String(botCheck).trim() !== '') {
      return res.status(200).json({ success: true, message: 'Order received.' });
    }

    if (!name || !phone || !address || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Missing required order fields.' });
    }

    const senderEmail = process.env.SMTP_USER || process.env.GMAIL_USER || 'mkamalhosssain@gmail.com';
    const rawPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS || '';
    const senderPass = rawPass.replace(/\s+/g, '');
    const recipientEmail = process.env.ADMIN_EMAIL || process.env.WAITLIST_RECIPIENT || 'shwapno.fiy@gmail.com';
    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' });

    const itemRows = items
      .map(
        (i) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #2b2419;color:#f6f1e7;">${i.name}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #2b2419;color:#edd08b;text-align:center;">${i.qty}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #2b2419;color:#f6f1e7;text-align:right;">৳${Number(i.price * i.qty).toLocaleString('en-IN')}</td>
        </tr>`
      )
      .join('');

    const htmlEmail = `
      <div style="font-family:'Segoe UI',Helvetica,Arial,sans-serif;max-width:620px;margin:0 auto;background:#0b0908;color:#f6f1e7;border-radius:12px;overflow:hidden;border:1px solid #3d311d;">
        <div style="background:#14110f;padding:24px;text-align:center;border-bottom:2px solid #d8b467;">
          <h1 style="margin:0;font-size:20px;letter-spacing:3px;color:#edd08b;text-transform:uppercase;">Jams Tech Zone</h1>
          <p style="margin:6px 0 0;font-size:12px;color:#c2b8a8;">NEW COD ORDER • ${orderId || ''}</p>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;"><strong>Customer:</strong> ${name}</p>
          <p style="margin:0 0 12px;"><strong>Phone:</strong> <a href="tel:${phone}" style="color:#edd08b;">${phone}</a></p>
          <p style="margin:0 0 12px;"><strong>Zone:</strong> ${zone}</p>
          <p style="margin:0 0 12px;"><strong>Address:</strong> ${address}</p>
          ${note ? `<p style="margin:0 0 16px;"><strong>Note:</strong> ${note}</p>` : ''}
          <table style="width:100%;border-collapse:collapse;background:#14110f;border:1px solid #2b2419;border-radius:8px;margin-top:12px;">
            <thead>
              <tr style="border-bottom:1px solid #3d311d;color:#c2b8a8;font-size:12px;">
                <th style="padding:10px 12px;text-align:left;">Item</th>
                <th style="padding:10px 12px;text-align:center;">Qty</th>
                <th style="padding:10px 12px;text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
          <div style="margin-top:16px;padding:14px;background:#14110f;border:1px solid #2b2419;border-radius:8px;">
            <p style="margin:0 0 6px;">Subtotal: <strong>৳${Number(subtotal).toLocaleString('en-IN')}</strong></p>
            ${discount > 0 ? `<p style="margin:0 0 6px;color:#4ade80;">Combo Discount (10%): <strong>−৳${Number(discount).toLocaleString('en-IN')}</strong></p>` : ''}
            <p style="margin:0 0 6px;">Delivery: <strong>${shipping === 0 ? 'Free Delivery' : '৳' + Number(shipping).toLocaleString('en-IN')}</strong></p>
            <p style="margin:8px 0 0;font-size:17px;color:#edd08b;">Total Payable (COD): <strong>৳${Number(total).toLocaleString('en-IN')}</strong></p>
          </div>
          <p style="margin:14px 0 0;font-size:12px;color:#9c9282;">Placed at ${timestamp} (Asia/Dhaka)</p>
        </div>
      </div>
    `;

    try {
      await sendMetaCapiEvent(req, {
        eventName: 'Purchase',
        eventId: eventId || orderId,
        eventSourceUrl,
        value: total,
        currency: 'BDT',
        contentIds: items.map((i) => i.id || i.name),
        numItems: items.reduce((s, i) => s + Number(i.qty || 1), 0),
        userData: { name, phone },
        fbp,
        fbc
      });
    } catch (capiErr) {
      console.warn('[Jams Tech Zone Order CAPI Warning]', capiErr);
    }

    if (senderPass) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: senderEmail, pass: senderPass }
      });

      await transporter.sendMail({
        from: `"Jams Tech Zone" <${senderEmail}>`,
        to: recipientEmail,
        subject: `✨ [Jams Tech Zone Order ${orderId}] ${name} — ৳${Number(total).toLocaleString('en-IN')}`,
        html: htmlEmail
      });

      return res.status(200).json({ success: true, message: 'Order confirmed and emailed.' });
    }

    console.warn('[Jams Tech Zone Order] SMTP password not set; recorded order:', orderId);
    return res.status(200).json({ success: true, devMode: true, message: 'Order recorded.' });
  } catch (error) {
    console.error('[Jams Tech Zone Order Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to submit order.' });
  }
}
