// Mission Control: email signing links to the people who must sign.
// Staff only. No npm deps.
// Requires env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, EMAIL_FROM.
// Optional env: TENANT_ORG_NAME, PUBLIC_BASE_URL (defaults to the host that called).
// Body: { ids: [signature_request uuid, ...], note?: string }
// Sends one email per request through Resend's batch endpoint, then records
// emailed_at / email_count / last_email_error on each signature request.
const ANON = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const ORG = process.env.TENANT_ORG_NAME || 'Our organization';

async function requireStaff(req, SB, KEY) {
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token || !ANON) return null;
  try {
    const u = await fetch(SB + '/auth/v1/user', { headers: { apikey: ANON, Authorization: 'Bearer ' + token } });
    if (!u.ok) return null;
    const user = await u.json();
    if (!user || !user.id) return null;
    const s = await fetch(SB + '/rest/v1/staff?id=eq.' + user.id + '&active=eq.true&select=*',
      { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
    if (!s.ok) return null;
    const rows = await s.json();
    return rows && rows[0] ? rows[0] : null;
  } catch (e) { return null; }
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstName = n => String(n || '').trim().split(/\s+/)[0] || 'there';

function emailFor(r, url, sender, note) {
  const who = sender.name || ORG;
  const subject = 'Please review and sign: ' + String(r.title || 'document').replace(/\s+—\s+.*$/, '');
  const noteHtml = note ? `<p style="margin:0 0 16px;padding:12px 14px;background:#F5F3F0;border-left:3px solid #D9A514">${esc(note).replace(/\n/g, '<br>')}</p>` : '';
  const html = `<!doctype html><html><body style="margin:0;background:#F5F3F0;font-family:Arial,Helvetica,sans-serif;color:#111827">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3F0;padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden">
<tr><td style="background:#1E3A8A;color:#ffffff;padding:18px 24px;font-size:18px;font-weight:bold">${esc(ORG)}</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.6">
<p style="margin:0 0 14px">Dear ${esc(firstName(r.signer_name))},</p>
<p style="margin:0 0 16px">${esc(who)} has sent you a document to review and sign: <b>${esc(r.title)}</b>.</p>
${noteHtml}
<p style="margin:24px 0;text-align:center"><a href="${url}" style="background:#D9A514;color:#13255E;text-decoration:none;font-weight:bold;padding:12px 26px;border-radius:6px;display:inline-block">Review and sign</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#555">This link is private to you. It opens the document, and you sign on the same page. You will receive a PDF copy once it is signed.</p>
<p style="margin:0;font-size:13px;color:#555">If the button does not work, copy this address into your browser:<br><a href="${url}" style="color:#1E3A8A;word-break:break-all">${url}</a></p>
</td></tr>
<tr><td style="padding:14px 24px;background:#F5F3F0;font-size:12px;color:#777">Questions? Reply to this email and it will reach ${esc(who)}.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Dear ${firstName(r.signer_name)},\n\n${who} has sent you a document to review and sign: ${r.title}.\n${note ? '\n' + note + '\n' : ''}\nReview and sign here: ${url}\n\nThis link is private to you. Questions? Reply to this email.\n\n${ORG}`;
  return { subject, html, text };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const RESEND = process.env.RESEND_API_KEY, FROM = process.env.EMAIL_FROM;
  if (!SB || !KEY) { res.status(503).json({ error: 'Not configured' }); return; }
  if (!RESEND || !FROM) { res.status(503).json({ error: 'Email is not set up yet. Add RESEND_API_KEY and EMAIL_FROM in Vercel.', setup: true }); return; }

  const staff = await requireStaff(req, SB, KEY);
  if (!staff) { res.status(401).json({ error: 'Staff sign-in required' }); return; }
  if (['observer','auditor','viewer'].includes(staff.access_role)) { res.status(403).json({ error: 'Read-only access cannot send email' }); return; }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const ids = (Array.isArray(b.ids) ? b.ids : []).filter(x => /^[0-9a-f-]{36}$/i.test(String(x))).slice(0, 100);
  const note = String(b.note || '').trim().slice(0, 1500);
  if (!ids.length) { res.status(400).json({ error: 'Nothing to send' }); return; }

  const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  const q = await fetch(SB + '/rest/v1/signature_requests?id=in.(' + ids.join(',') + ')&select=id,title,signer_name,signer_email,token,status,email_count', { headers: H });
  if (!q.ok) { res.status(500).json({ error: 'Could not read the documents' }); return; }
  const rows = await q.json();

  const base = (process.env.PUBLIC_BASE_URL || ('https://' + (req.headers['x-forwarded-host'] || req.headers.host))).replace(/\/$/, '');
  const results = [];
  const sendable = [];
  for (const r of rows) {
    if (!r.signer_email || !/@.+\./.test(r.signer_email)) { results.push({ id: r.id, ok: false, error: 'No email address' }); continue; }
    if (r.status === 'signed' || r.status === 'cancelled' || r.status === 'voided') { results.push({ id: r.id, ok: false, error: 'Already ' + r.status }); continue; }
    sendable.push(r);
  }

  if (sendable.length) {
    const sender = { name: staff.name || staff.full_name || '', email: staff.email || '' };
    const payload = sendable.map(r => {
      const m = emailFor(r, base + '/sign?t=' + r.token, sender, note);
      const e = { from: FROM, to: [r.signer_email], subject: m.subject, html: m.html, text: m.text };
      if (sender.email) e.reply_to = sender.email;
      return e;
    });
    let sent = [], err = null;
    try {
      const s = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST', headers: { Authorization: 'Bearer ' + RESEND, 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const d = await s.json().catch(() => ({}));
      if (s.ok && d && Array.isArray(d.data)) sent = d.data; else err = (d && (d.message || d.error)) || ('Email service error ' + s.status);
    } catch (e) { err = 'Could not reach the email service'; }

    const now = new Date().toISOString();
    for (let i = 0; i < sendable.length; i++) {
      const r = sendable[i];
      const ok = !err && sent[i] && sent[i].id;
      const patch = ok ? { emailed_at: now, email_count: (r.email_count || 0) + 1, last_email_error: null, sent_at: now }
                       : { last_email_error: String(err || 'Not accepted').slice(0, 300) };
      await fetch(SB + '/rest/v1/signature_requests?id=eq.' + r.id, { method: 'PATCH', headers: H, body: JSON.stringify(patch) }).catch(() => {});
      results.push(ok ? { id: r.id, ok: true, to: r.signer_email } : { id: r.id, ok: false, error: String(err || 'Not accepted') });
    }
  }

  const sentCount = results.filter(x => x.ok).length;
  res.status(200).json({ sent: sentCount, failed: results.length - sentCount, results });
};
