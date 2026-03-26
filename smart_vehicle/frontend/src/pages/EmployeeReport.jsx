import { useEffect, useState } from 'react'
import Table from '../components/Table'
import StatCard from '../components/StatCard'
import { fetchEmployee, fetchEmployees } from '../api'

const COLS = [
  { key:'Date',           label:'Date' },
  { key:'EPC_ID',         label:'EPC ID' },
  { key:'Vehicle_No',     label:'Vehicle No.' },
  { key:'Entry_Time',     label:'Entry Time' },
  { key:'Exit_Time',      label:'Exit Time' },
  { key:'Total_Duration', label:'Duration' },
]

export default function EmployeeReport() {
  const [employees, setEmployees] = useState([])
  const [empId, setEmpId]         = useState('')
  const [data, setData]           = useState([])
  const [loading, setLoading]     = useState(false)
  const [empInfo, setEmpInfo]     = useState(null)

  useEffect(() => {
    fetchEmployees().then(e => { setEmployees(e); if(e.length) setEmpId(e[0].EMP_ID) })
  }, [])

  useEffect(() => {
    if (!empId) return
    setLoading(true)
    fetchEmployee(empId).then(d => {
      setData(d)
      setLoading(false)
      const emp = employees.find(e => e.EMP_ID === empId)
      setEmpInfo(emp)
    }).catch(()=>setLoading(false))
  }, [empId, employees])

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'1.5rem', fontWeight:700, marginBottom:4 }}>👤 Employee Report</h1>
        <p style={{ color:'var(--muted)', fontSize:'0.88rem' }}>Individual employee vehicle history (last 30 days)</p>
      </div>

      {/* Employee selector */}
      <div style={{ background:'white', borderRadius:16, padding:20, border:'1.5px solid var(--border)', marginBottom:20, display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
        <label style={{ fontSize:'0.82rem', color:'var(--muted)', fontWeight:600 }}>SELECT EMPLOYEE</label>
        <select value={empId} onChange={e=>setEmpId(e.target.value)}
          style={{ padding:'10px 16px', borderRadius:10, border:'1.5px solid var(--border)', fontSize:'0.9rem', fontFamily:"'DM Sans',sans-serif", color:'var(--text)', background:'white', cursor:'pointer', minWidth:200 }}>
          {employees.map(e => <option key={e.EMP_ID} value={e.EMP_ID}>{e.EMP_ID} — {e.Emp_Name}</option>)}
        </select>
      </div>

      {/* Employee info card */}
      {empInfo && (
        <div style={{ background:'linear-gradient(135deg,#eef4fb,#f0f4f9)', borderRadius:16, padding:'20px 24px', border:'1.5px solid var(--border)', marginBottom:20, display:'flex', gap:24, flexWrap:'wrap' }}>
          <div style={{ textAlign:'center', background:'white', borderRadius:12, padding:'16px 24px', border:'1.5px solid var(--border)' }}>
            <div style={{ fontSize:'2rem' }}>👤</div>
            <div style={{ fontSize:'1rem', fontWeight:700, color:'var(--blue)', marginTop:4 }}>{empInfo.Emp_Name}</div>
            <div style={{ fontSize:'0.78rem', color:'var(--muted)' }}>{empInfo.EMP_ID}</div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8, justifyContent:'center' }}>
            <div><span style={{ color:'var(--muted)', fontSize:'0.8rem' }}>Mobile: </span><span style={{ fontWeight:600 }}>{empInfo.Mob_No}</span></div>
            <div><span style={{ color:'var(--muted)', fontSize:'0.8rem' }}>Vehicle: </span><span style={{ fontWeight:600 }}>{empInfo.Vehicle_No}</span></div>
            <div><span style={{ color:'var(--muted)', fontSize:'0.8rem' }}>EPC ID: </span><span style={{ fontWeight:600 }}>{empInfo.EPC_ID}</span></div>
          </div>
          <div style={{ display:'flex', gap:12, alignItems:'center', marginLeft:'auto' }}>
            <StatCard icon="📊" label="Days Present" value={data.length} color="var(--blue)" />
          </div>
        </div>
      )}

      <div style={{ background:'white', borderRadius:16, padding:20, border:'1.5px solid var(--border)' }}>
        {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Loading...</div>
                 : <Table columns={COLS} data={data} />}
      </div>
    </div>
  )
}
