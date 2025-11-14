import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../../lib/supabaseServer';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'token required' });

  const { data: inv, error } = await supabaseAdmin
    .from('invitations')
    .select('*')
    .eq('token', token)
    .limit(1)
    .single();

  if (error || !inv) return res.status(404).json({ error: 'Token not found' });

  if (inv.checked_in) return res.status(200).json({ success: true, already: true, id: inv.id, name: inv.name, seat: inv.seat_id });

  const { error: updErr } = await supabaseAdmin
    .from('invitations')
    .update({ checked_in: true, checked_in_at: new Date().toISOString() })
    .eq('token', token);

  if (updErr) return res.status(500).json({ error: updErr.message });

  return res.status(200).json({ success: true, id: inv.id, name: inv.name, seat: inv.seat_id });
}
