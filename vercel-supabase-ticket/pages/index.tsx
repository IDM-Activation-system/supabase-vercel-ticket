import { useEffect, useState } from 'react';

export default function Home() {
  const [seats, setSeats] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [form, setForm] = useState({ id:'', name:'', email:'', phone:''});
  const [msg, setMsg] = useState('');

  useEffect(()=> {
    fetch('/api/seats').then(r=>r.json()).then(j=>setSeats(j || []));
  },[]);

  const submit = async () => {
    if(!form.name || !form.email || !chosen){
      alert('Lengkapi nama, email dan pilih kursi');
      return;
    }
    const id = 'INV-' + Math.floor(Math.random()*90000 + 10000);
    const body = { id, name: form.name, email: form.email, phone: form.phone, seat: chosen };
    const res = await fetch('/api/reserve', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
    const j = await res.json();
    if(j.success) setMsg('Berhasil! cek email untuk QR');
    else setMsg('Gagal: ' + (j.error || j.warning));
  };

  return (
    <div style={{padding:20}}>
      <h2>Pilih Kursi</h2>
      <input placeholder="Nama" onChange={e=>setForm({...form,name:e.target.value})} /><br/>
      <input placeholder="Email" onChange={e=>setForm({...form,email:e.target.value})} /><br/>
      <input placeholder="No HP" onChange={e=>setForm({...form,phone:e.target.value})} /><br/>
      <div style={{marginTop:12}}>
        {seats.map((s:any)=>(
          <button key={s.seat_id} disabled={s.status!=='free'}
            onClick={()=>setChosen(s.seat_id)}
            style={{margin:4, background: chosen===s.seat_id ? '#1976d2' : (s.status==='free' ? '#e8ffe5' : '#ffd6d6')}}>
            {s.seat_id}
          </button>
        ))}
      </div>
      <div style={{marginTop:12}}>
        <button onClick={submit}>Konfirmasi & Kirim Tiket</button>
      </div>
      <div>{msg}</div>
    </div>
  );
}
