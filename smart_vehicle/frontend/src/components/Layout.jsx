import React, { useState } from 'react'
import { LayoutDashboard, CalendarDays, CalendarRange, User, Radio, Menu, X } from 'lucide-react'

const NAV = [
  { label: 'Home',            icon: LayoutDashboard, key: 'home' },
  { label: 'Daily Report',    icon: CalendarDays,    key: 'daily' },
  { label: 'Monthly Report',  icon: CalendarRange,   key: 'monthly' },
  { label: 'Employee Report', icon: User,            key: 'employee' },
  { label: 'Track Vehicle',   icon: Radio,           key: 'track' },
]

export default function Layout({ page, setPage, children }) {
  const [collapsed, setCollapsed] = useState(false)
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })
  const timeStr = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
      <aside style={{
        width: collapsed ? 64 : 240,
        background: 'white', borderRight: '1.5px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top:0, left:0, height:'100vh',
        transition: 'width 0.2s ease',
        boxShadow: '2px 0 16px rgba(0,91,161,0.06)', zIndex:100, overflow:'hidden',
      }}>
        <div style={{ padding: collapsed?'18px 12px':'18px 20px', borderBottom:'1.5px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          {!collapsed && <img src="/logo.svg" alt="Yash" style={{ height:36, width:'auto' }} />}
          <button onClick={() => setCollapsed(!collapsed)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)', padding:4, borderRadius:6, display:'flex', alignItems:'center' }}>
            {collapsed ? <Menu size={20}/> : <X size={18}/>}
          </button>
        </div>
        {!collapsed && <div style={{ padding:'12px 20px 6px', fontSize:'0.65rem', color:'var(--muted)', letterSpacing:'1.5px', fontWeight:600 }}>NAVIGATION</div>}
        <nav style={{ flex:1, padding:'8px 10px', display:'flex', flexDirection:'column', gap:2 }}>
          {NAV.map(({ label, icon: Icon, key }) => {
            const active = page === key
            return (
              <button key={key} onClick={() => setPage(key)} style={{
                display:'flex', alignItems:'center', gap:10,
                padding: collapsed ? '10px 12px' : '10px 14px',
                borderRadius:10, border:'none', cursor:'pointer',
                background: active ? '#eef4fb' : 'transparent',
                borderLeft: active ? '3px solid var(--blue)' : '3px solid transparent',
                color: active ? 'var(--blue)' : 'var(--text)',
                fontWeight: active ? 600 : 400, fontSize:'0.9rem',
                fontFamily:"'DM Sans',sans-serif",
                transition:'all 0.15s ease', whiteSpace:'nowrap', overflow:'hidden',
                width:'100%', textAlign:'left',
              }}>
                <Icon size={18} style={{ flexShrink:0 }} />
                {!collapsed && label}
              </button>
            )
          })}
        </nav>
        {!collapsed && (
          <div style={{ padding:'14px 20px', borderTop:'1.5px solid var(--border)', textAlign:'center' }}>
            <div style={{ color:'var(--gold)', fontSize:'0.72rem', fontWeight:600 }}>Yashtech</div>
            <div style={{ color:'#b0bacf', fontSize:'0.63rem', marginTop:2 }}>All Rights Reserved</div>
          </div>
        )}
      </aside>

      <div style={{ marginLeft: collapsed ? 64 : 240, flex:1, display:'flex', flexDirection:'column', transition:'margin-left 0.2s ease' }}>
        <header style={{
          background:'white', borderBottom:'1.5px solid var(--border)',
          padding:'12px 28px', display:'flex', alignItems:'center', justifyContent:'space-between',
          boxShadow:'0 2px 10px rgba(0,91,161,0.05)', position:'sticky', top:0, zIndex:50,
        }}>
          <div style={{ borderLeft:'2px solid var(--border)', paddingLeft:14 }}>
            <div style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text)' }}>Smart Vehicle Tracking</div>
            <div style={{ fontSize:'0.67rem', color:'var(--muted)', letterSpacing:'0.8px' }}>RFID-BASED PARKING MANAGEMENT SYSTEM</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:'0.82rem', fontWeight:600, color:'var(--text)' }}>{dateStr}</div>
              <div style={{ fontSize:'0.7rem', color:'var(--muted)' }}>{timeStr} IST</div>
            </div>
            <div style={{ background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:20, padding:'5px 12px', display:'flex', alignItems:'center', gap:6 }}>
              <div style={{ width:7, height:7, background:'#22c55e', borderRadius:'50%' }}/>
              <span style={{ fontSize:'0.73rem', fontWeight:600, color:'#16a34a' }}>LIVE</span>
            </div>
          </div>
        </header>
        <main style={{ padding:'28px 32px', flex:1 }}>{children}</main>

        {/* ── Footer ── */}
<footer style={{
  borderTop: '1.5px solid var(--border)',
  background: 'white',
  padding: '14px 32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
}}>
  <img src="/logo.svg" alt="Yash" style={{ height:20, width:'auto', opacity:0.7 }} />
  <span style={{ fontSize:'0.78rem', color:'var(--muted)' }}>
    © 2026 Yash Technologies. All Rights Reserved.
  </span>
</footer>
      </div>
    </div>
  )
}
