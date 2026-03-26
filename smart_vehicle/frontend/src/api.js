const BASE = '/api'
export const fetchSummary   = () => fetch(`${BASE}/summary`).then(r=>r.json())
export const fetchDaily     = () => fetch(`${BASE}/daily`).then(r=>r.json())
export const fetchMonthly   = (y,m) => fetch(`${BASE}/monthly?year=${y}&month=${m}`).then(r=>r.json())
export const fetchEmployee  = (id) => fetch(`${BASE}/employee/${id}`).then(r=>r.json())
export const fetchEmployees = () => fetch(`${BASE}/employees`).then(r=>r.json())
export const fetchTrack     = () => fetch(`${BASE}/track`).then(r=>r.json())
