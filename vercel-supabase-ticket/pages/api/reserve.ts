import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../../lib/supabaseServer';
import QRCode from 'qrcode';
import sgMail from '@sendgrid/mail';
import { v4 as uuidv4 } from 'uuid';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { id, name, email, phone, seat } = req.body;
  if (!id || !name || !email || !seat) return res.status(400).json({ error: 'missing fields' });

  const { data: updateData, error: updErr } = await supabaseAdmin
    .from('seats')
    .update({ status: 'taken' })
    .eq('seat_id', seat)
    .eq('status', 'free');

  if (updErr) return res.status(500).json({ error: updErr.message });
  if (!updateData || updateData.length === 0) return res.status(409).json({ error: 'Seat already taken' });

  const token = `${id}-${uuidv4().split('-')[0]}`;
  const now = new Date().toISOString();

  const { error: insertErr } = await supabaseAdmin
    .from('invitations')
    .insert([{ id, name, email, phone, seat_id: seat, token, confirmed: true, reserved_at: now }]);

  if (insertErr) {
    await supabaseAdmin.from('seats').update({ status: 'free' }).eq('seat_id', seat);
    return res.status(500).json({ error: insertErr.message });
  }

  try {
    const qrDataUrl = await QRCode.toDataURL(token, { width: 300 });
    await sgMail.send({
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL!,
      subject: `Tiket - Kursi ${seat}`,
      html: `<p>Halo <b>${name}</b>,</p>
             <p>Tiket Anda: <b>${id}</b> | Kursi: <b>${seat}</b></p>
             <p>Silakan tunjukkan QR berikut saat check-in:</p>
             <img src="${qrDataUrl}" alt="QR">`,
    });
  } catch (e) {
    return res.status(200).json({ success: true, warning: 'Reserved but email failed' });
  }

  return res.status(200).json({ success: true, token });
}
