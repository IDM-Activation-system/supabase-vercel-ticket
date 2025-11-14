import { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '../../lib/supabaseServer';

export default async function handler(req:NextApiRequest, res:NextApiResponse){
  const { data, error } = await supabaseAdmin
    .from('seats')
    .select('*')
    .order('row_label', {ascending:true})
    .order('col_num', {ascending:true});
  if(error) return res.status(500).json({error:error.message});
  res.json(data);
}
