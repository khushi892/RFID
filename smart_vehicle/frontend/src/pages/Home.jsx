import { useEffect, useState } from 'react'
import StatCard from '../components/StatCard'
import { fetchSummary } from '../api'

export default function Home({ setPage }) {
  const [stats, setStats] = useState(null)
  useEffect(() => { fetchSummary().then(setStats).catch(()=>setStats({ total_vehicles:10, inside_now:4, exited_today:6, total_employees:10 })) }, [])

  const cards = [
    { key:'daily',    icon:'📅', label:'Daily Report',    desc:'View today\'s vehicle entry & exit',    color:'var(--blue)' },
    { key:'monthly',  icon:'📆', label:'Monthly Report',  desc:'Monthly attendance overview',           color:'var(--gold)' },
    { key:'employee', icon:'👤', label:'Employee Report', desc:'Track individual employee vehicle data', color:'#7c3aed' },
    { key:'track',    icon:'🛰️', label:'Track Vehicle',   desc:'Live vehicle status inside premises',   color:'var(--red)' },
  ]

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:'1.6rem', fontWeight:700, color:'var(--text)', marginBottom:4 }}>Dashboard</h1>
        <p style={{ color:'var(--muted)', fontSize:'0.9rem' }}>Welcome to Smart Vehicle Tracking System</p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:32 }}>
        <StatCard icon="🚗" label="Total Tracked Today" value={stats?.total_vehicles ?? '—'} color="var(--blue)" />
        <StatCard icon="🟢" label="Currently Inside"    value={stats?.inside_now ?? '—'}      color="#16a34a" />
        <StatCard icon="🔴" label="Exited Today"        value={stats?.exited_today ?? '—'}    color="var(--red)" />
        <StatCard icon="👥" label="Total Employees"     value={stats?.total_employees ?? '—'} color="var(--gold)" />
      </div>

      {/* Nav Cards */}
      <h2 style={{ fontSize:'1rem', fontWeight:600, color:'var(--muted)', letterSpacing:'0.5px', marginBottom:16 }}>QUICK ACCESS</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16 }}>
        {cards.map(c => (
          <div key={c.key} onClick={() => setPage(c.key)} style={{
            background:'white', borderRadius:16, padding:'24px',
            border:'1.5px solid var(--border)', cursor:'pointer',
            boxShadow:'0 2px 12px rgba(0,91,161,0.05)',
            transition:'all 0.18s ease',
          }}
          onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 8px 24px ${c.color}22` }}
          onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,91,161,0.05)' }}>
            <div style={{ fontSize:'2rem', marginBottom:12 }}>{c.icon}</div>
            <div style={{ fontSize:'1rem', fontWeight:700, color:c.color, marginBottom:6 }}>{c.label}</div>
            <div style={{ fontSize:'0.82rem', color:'var(--muted)' }}>{c.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
