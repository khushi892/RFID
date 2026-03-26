import { useEffect, useState } from 'react'
import Table from '../components/Table'
import StatCard from '../components/StatCard'
import { fetchDaily } from '../api'

const COLS = [
  { key:'EPC_ID',     label:'EPC ID' },
  { key:'EMP_ID',     label:'Emp ID' },
  { key:'Emp_Name',   label:'Name' },
  { key:'Mob_No',     label:'Mobile' },
  { key:'Vehicle_No', label:'Vehicle No.' },
  { key:'Entry_Time', label:'Entry Time' },
  { key:'Exit_Time',  label:'Exit Time' },
  { key:'Status', label:'Status', render: (v, row) => {
    const isInside = !row.Exit_Time || row.Exit_Time === '—'
    return (
      <span style={{
        background: isInside ? '#eff6ff' : '#f0fdf4',
        color:      isInside ? '#16a34a' : 'var(--red)',
        padding:'3px 10px', borderRadius:20,
        fontSize:'0.78rem', fontWeight:600
      }}>
        {isInside ? '🟢 Inside' : '🔴 Outside'}
      </span>
    )
  }},
]

export default function DailyReport() {
  const [data, setData]       = useState([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchDaily()
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = data.filter(r =>
    Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase()))
  )

  const inCount  = data.filter(r => r.Flag === 'IN').length
  const outCount = data.filter(r => r.Flag === 'OUT').length

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'1.5rem', fontWeight:700, marginBottom:4 }}>📅 Daily Report</h1>
        <p style={{ color:'var(--muted)', fontSize:'0.88rem' }}>
          Today's vehicle entry & exit — PASS entries only
        </p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard icon="🚗" label="Total Today"  value={data.length} color="var(--blue)" />
        <StatCard icon="🟢" label="IN"           value={inCount}     color="#1dd88a" />
        <StatCard icon="🔴" label="OUT"          value={outCount}    color="var(--red)" />
      </div>

      <div style={{ background:'white', borderRadius:16, padding:20, border:'1.5px solid var(--border)', boxShadow:'0 2px 8px rgba(0,91,161,0.04)' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search by name, vehicle, EPC, mobile..."
          style={{
            width:'100%', padding:'10px 14px', borderRadius:10,
            border:'1.5px solid var(--border)', fontSize:'0.88rem',
            marginBottom:16, fontFamily:"'DM Sans',sans-serif",
            outline:'none', color:'var(--text)'
          }}
        />
        {loading
          ? <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Loading...</div>
          : <Table columns={COLS} data={filtered} />
        }
      </div>
    </div>
  )
}