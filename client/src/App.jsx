import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Results from './pages/Results.jsx'
import Admin from './pages/Admin.jsx'

// Which page shows for which web address.
// /admin has no link on the public pages: you type the address yourself.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/results" element={<Results />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  )
}
