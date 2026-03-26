import { useState } from 'react'
import Layout from './components/Layout'
import Home from './pages/Home'
import DailyReport from './pages/DailyReport'
import MonthlyReport from './pages/MonthlyReport'
import EmployeeReport from './pages/EmployeeReport'
import TrackVehicle from './pages/TrackVehicle'

export default function App() {
  const [page, setPage] = useState('home')

  const pages = {
    home:     <Home setPage={setPage} />,
    daily:    <DailyReport />,
    monthly:  <MonthlyReport />,
    employee: <EmployeeReport />,
    track:    <TrackVehicle />,
  }

  return (
    <Layout page={page} setPage={setPage}>
      {pages[page]}
    </Layout>
  )
}
