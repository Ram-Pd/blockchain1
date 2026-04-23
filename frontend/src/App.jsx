import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Mint from './pages/Mint'
import Marketplace from './pages/Marketplace'
import MyCredits from './pages/MyCredits'
import Audit from './pages/Audit'

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <NavBar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mint" element={<Mint />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/my-credits" element={<MyCredits />} />
          <Route path="/audit" element={<Audit />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
