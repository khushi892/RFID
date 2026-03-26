import { useEffect, useState } from 'react'
import Table from '../components/Table'
import StatCard from '../components/StatCard'
import { fetchMonthly } from '../api'

const COLS = [
  { key:'Date',           label:'Date' },
  { key:'EPC_ID',         label:'EPC ID' },
  { key:'EMP_ID',         label:'Emp ID' },
  { key:'Emp_Name',       label:'Name' },
  { key:'Mob_No',         label:'Mobile' },
  { key:'Vehicle_No',     label:'Vehicle No.' },
  { key:'Entry_Time',     label:'Entry' },
  { key:'Exit_Time',      label:'Exit' },
  { key:'Total_Duration', label:'Duration' },
]

export default function MonthlyReport() {
  const now = new Date()
  const [year, setYear]   = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth()+1)
  const [data, setData]   = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchMonthly(year, month).then(d => { setData(d); setLoading(false) }).catch(()=>setLoading(false))
  }, [year, month])

  const filtered = data.filter(r =>
    Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase()))
  )

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'1.5rem', fontWeight:700, marginBottom:4 }}>📆 Monthly Report</h1>
        <p style={{ color:'var(--muted)', fontSize:'0.88rem' }}>Monthly vehicle attendance overview</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:24 }}>
        <StatCard icon="📊" label="Total Records" value={data.length}  color="var(--blue)" />
        <StatCard icon="👥" label="Unique Employees" value={new Set(data.map(r=>r.EMP_ID)).size} color="var(--gold)" />
      </div>

      <div style={{ background:'white', borderRadius:16, padding:20, border:'1.5px solid var(--border)' }}>
        <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
          <select value={month} onChange={e=>setMonth(Number(e.target.value))}
            style={{ padding:'9px 14px', borderRadius:10, border:'1.5px solid var(--border)', fontSize:'0.88rem', fontFamily:"'DM Sans',sans-serif", color:'var(--text)', background:'white', cursor:'pointer' }}>
            {months.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
          <select value={year} onChange={e=>setYear(Number(e.target.value))}
            style={{ padding:'9px 14px', borderRadius:10, border:'1.5px solid var(--border)', fontSize:'0.88rem', fontFamily:"'DM Sans',sans-serif", color:'var(--text)', background:'white', cursor:'pointer' }}>
            {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="🔍  Search..."
            style={{ flex:1, minWidth:200, padding:'9px 14px', borderRadius:10, border:'1.5px solid var(--border)', fontSize:'0.88rem', fontFamily:"'DM Sans',sans-serif", outline:'none', color:'var(--text)' }}
          />
        </div>
        {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Loading...</div>
                 : <Table columns={COLS} data={filtered} />}
      </div>
    </div>
  )
}
