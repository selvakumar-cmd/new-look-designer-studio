// Vercel Serverless Function: /api/send-whatsapp
// Automatically sends a WhatsApp message from 9791135987 via Meta WhatsApp Cloud API
// Required Vercel Environment Variables:
//   WHATSAPP_TOKEN = Permanent / System User Meta Cloud API Bearer Token
//   WHATSAPP_PHONE_NUMBER_ID = Meta Phone Number ID for 9791135987

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    return res.status(200).json({
      ok: false,
      configured: false,
      message: 'Meta WhatsApp Cloud API env vars not configured yet.',
    });
  }

  try {
    const { to, message, templateName, customerName, serviceName } = req.body || {};
    const cleanDigits = String(to || '').replace(/\D/g, '');
    const normalizedPhone =
      cleanDigits.length === 10
        ? `91${cleanDigits}`
        : cleanDigits.length === 11 && cleanDigits.startsWith('0')
        ? `91${cleanDigits.slice(1)}`
        : cleanDigits;

    if (!normalizedPhone) {
      return res.status(400).json({ ok: false, error: 'Valid recipient phone is required.' });
    }

    const payload = templateName
      ? {
          messaging_product: 'whatsapp',
          to: normalizedPhone,
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: customerName || 'Valued Client' },
                  { type: 'text', text: serviceName || 'Bespoke Tailoring' },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: 'whatsapp',
          to: normalizedPhone,
          type: 'text',
          text: {
            body:
              message ||
              `Hello ${customerName || 'Valued Client'}, thank you for contacting New Look Designer Studio! We received your request for ${serviceName || 'custom tailoring'}.`,
          },
        };

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await metaRes.json();
    if (!metaRes.ok) {
      return res.status(metaRes.status).json({ ok: false, configured: true, error: data });
    }

    return res.status(200).json({ ok: true, configured: true, data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Server error' });
  }
}
