export default function Table({ columns, data }) {
  if (!data || !data.length) return <div style={{ textAlign:'center', padding:'40px', color:'var(--muted)' }}>No data found</div>
  return (
    <div style={{ overflowX:'auto', borderRadius:14, border:'1.5px solid var(--border)', boxShadow:'0 2px 8px rgba(0,91,161,0.04)' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
        <thead>
          <tr style={{ background:'#f8fafc', borderBottom:'1.5px solid var(--border)' }}>
            {columns.map(c => <th key={c.key} style={{ padding:'12px 16px', textAlign:'left', color:'var(--muted)', fontWeight:600, fontSize:'0.75rem', letterSpacing:'0.5px', whiteSpace:'nowrap' }}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom:'1px solid var(--border)', background: i%2===0 ? 'white' : '#fafbfd', transition:'background 0.1s' }}
              onMouseEnter={e=>e.currentTarget.style.background='#eef4fb'}
              onMouseLeave={e=>e.currentTarget.style.background=i%2===0?'white':'#fafbfd'}>
              {columns.map(c => <td key={c.key} style={{ padding:'11px 16px', color:'var(--text)', whiteSpace:'nowrap' }}>
                {c.render ? c.render(row[c.key], row) : row[c.key] ?? '—'}
              </td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
