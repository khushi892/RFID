export default function StatCard({ icon, label, value, color='var(--blue)' }) {
  return (
    <div style={{ background:'white', borderRadius:16, padding:'20px 24px', border:'1.5px solid var(--border)', boxShadow:'0 2px 12px rgba(0,91,161,0.06)', display:'flex', alignItems:'center', gap:16 }}>
      <div style={{ width:48, height:48, borderRadius:12, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', flexShrink:0 }}>{icon}</div>
      <div>
        <div style={{ fontSize:'1.6rem', fontWeight:700, color }}>{value}</div>
        <div style={{ fontSize:'0.8rem', color:'var(--muted)', marginTop:2 }}>{label}</div>
      </div>
    </div>
  )
}
