import { useEffect } from 'react';

export default function Checkin() {
  useEffect(()=> {
    const s = document.createElement('script');
    s.src = "https://unpkg.com/html5-qrcode";
    document.body.appendChild(s);
    s.onload = () => {
      // @ts-ignore
      const scanner = new (window as any).Html5QrcodeScanner("reader", { fps:10, qrbox:250 });
      scanner.render(async (decoded:any)=>{
        const resp = await fetch('/api/checkin', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: decoded })});
        const j = await resp.json();
        if(j.success) alert(`Check-in OK: ${j.name} | ${j.seat}`);
        else alert('Gagal: ' + (j.error || 'unknown'));
      });
    };
  },[]);

  return <div><h2>Scanner Check-in</h2><div id="reader" style={{width:300}}></div></div>;
}
