import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export default function Admin() {
  const [inv, setInv] = useState([]);

  useEffect(()=>{
    const fetchAll = async ()=>{
      const { data } = await supabase.from('invitations').select('*');
      setInv(data || []);
    };
    fetchAll();
    const sub = supabase.channel('public:invitations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invitations' }, () => fetchAll())
      .subscribe();
    return ()=> { supabase.removeChannel(sub); };
  },[]);

  const confirmed = inv.filter((i:any)=>i.confirmed).length;
  const hadir = inv.filter((i:any)=>i.checked_in).length;

  return (
    <div style={{padding:20}}>
      <h2>Dashboard</h2>
      <div>Total: {inv.length} | Konfirmasi: {confirmed} | Hadir: {hadir}</div>
      <div style={{marginTop:12}}>
        {inv.map((i:any)=> <div key={i.id}>{i.id} | {i.name} | {i.email} | {i.seat_id} | Hadir: {String(i.checked_in)}</div>)}
      </div>
    </div>
  );
}
