export async function triggerAutoWhatsApp({
  to,
  customerName,
  serviceName,
  message,
  templateName,
}) {
  try {
    const res = await fetch('/api/send-whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to,
        customerName,
        serviceName,
        message,
        templateName,
      }),
    });
    if (!res.ok) return { ok: false, configured: false };
    return await res.json();
  } catch {
    return { ok: false, configured: false };
  }
}
