import { useEffect, useState } from 'react'
import Table from '../components/Table'
import StatCard from '../components/StatCard'
import { fetchTrack } from '../api'

const COLS = [
  { key:'EPC_ID',    label:'EPC ID' },
  { key:'EMP_ID',    label:'Emp ID' },
  { key:'Emp_Name',  label:'Name' },
  { key:'Mob_No',    label:'Mobile' },
  { key:'Vehicle_No',label:'Vehicle No.' },
  { key:'Status', label:'Status', render: v => (
    <span style={{ background: v.includes('Inside')?'#f0fdf4':'#fef2f2', color: v.includes('Inside')?'#16a34a':'#dc2626', padding:'3px 10px', borderRadius:20, fontSize:'0.78rem', fontWeight:600 }}>{v}</span>
  )},
  { key:'Last_Seen', label:'Last Seen' },
  { key:'Gate',      label:'Gate' },
]

export default function TrackVehicle() {
  const [data, setData]     = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const load = () => {
    fetchTrack().then(d => { setData(d); setLoading(false) }).catch(()=>setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = data
    .filter(r => filter==='all' ? true : filter==='inside' ? r.Status.includes('Inside') : !r.Status.includes('Inside'))
    .filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase())))

  const inside  = data.filter(r => r.Status.includes('Inside')).length
  const outside = data.length - inside

  return (
    <div>
      <div style={{ marginBottom:24, display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700, marginBottom:4 }}>🛰️ Track Vehicle</h1>
          <p style={{ color:'var(--muted)', fontSize:'0.88rem' }}>Live vehicle status inside premises</p>
        </div>
        <button onClick={load} style={{ padding:'9px 18px', borderRadius:10, border:'1.5px solid var(--blue)', background:'white', color:'var(--blue)', fontWeight:600, fontSize:'0.88rem', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
          🔄 Refresh
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard icon="🟢" label="Inside Premises" value={inside}       color="#16a34a" />
        <StatCard icon="🔴" label="Outside"          value={outside}      color="var(--red)" />
        <StatCard icon="🚗" label="Total Tracked"    value={data.length}  color="var(--blue)" />
      </div>

      {/* Inside cards */}
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--muted)', letterSpacing:'0.5px', marginBottom:12 }}>🟢 CURRENTLY INSIDE</h2>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          {data.filter(r=>r.Status.includes('Inside')).map((r,i) => (
            <div key={i} style={{ background:'white', border:'1.5px solid #bbf7d0', borderRadius:14, padding:'14px 18px', minWidth:160, boxShadow:'0 2px 8px rgba(22,163,74,0.08)' }}>
              <div style={{ fontSize:'1.4rem', marginBottom:6 }}>🚗</div>
              <div style={{ fontWeight:700, fontSize:'0.9rem', color:'var(--text)' }}>{r.Vehicle_No}</div>
              <div style={{ fontSize:'0.78rem', color:'var(--muted)', marginTop:2 }}>{r.Emp_Name}</div>
              <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>📱 {r.Mob_No}</div>
              <div style={{ fontSize:'0.72rem', color:'#16a34a', marginTop:6, fontWeight:600 }}>Since {r.Last_Seen}</div>
            </div>
          ))}
          {inside === 0 && <div style={{ color:'var(--muted)', fontSize:'0.88rem', padding:'20px 0' }}>No vehicles inside currently</div>}
        </div>
      </div>

      {/* Full table */}
      <div style={{ background:'white', borderRadius:16, padding:20, border:'1.5px solid var(--border)' }}>
        <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="🔍  Search by name, vehicle, mobile..."
            style={{ flex:1, minWidth:200, padding:'9px 14px', borderRadius:10, border:'1.5px solid var(--border)', fontSize:'0.88rem', fontFamily:"'DM Sans',sans-serif", outline:'none', color:'var(--text)' }}
          />
          {['all','inside','outside'].map(f => (
            <button key={f} onClick={()=>setFilter(f)} style={{
              padding:'9px 16px', borderRadius:10, border:'1.5px solid var(--border)',
              background: filter===f ? 'var(--blue)' : 'white',
              color: filter===f ? 'white' : 'var(--text)',
              fontWeight:600, fontSize:'0.82rem', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", textTransform:'capitalize'
            }}>{f}</button>
          ))}
        </div>
        {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Loading...</div>
                 : <Table columns={COLS} data={filtered} />}
      </div>
    </div>
  )
}
