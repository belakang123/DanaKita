import { useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'

// ── Modul Keuangan ──────────────────────────────────────────────
import FinanceDashboard  from './modules/finance/pages/Dashboard'
import FinanceTransaksi  from './modules/finance/pages/Transaksi'
import FinanceKategori   from './modules/finance/pages/Kategori'
import FinanceDonatur    from './modules/finance/pages/Donatur'
import FinanceLaporan    from './modules/finance/pages/Laporan'
import FinanceTentang    from './modules/finance/pages/Tentang'
import GrafikArusKas     from './modules/finance/pages/GrafikArusKas'
import WelcomePage       from './modules/finance/pages/Welcome'

// ── Layout wrapper ───────────────────────────────────────────────
import AppLayout from './components/AppLayout'

export default function App() {
  const [onboarded, setOnboarded] = useState(() => {
    return localStorage.getItem('danakita_onboarded') === 'true'
  })

  const handleCompleteOnboarding = () => {
    localStorage.setItem('danakita_onboarded', 'true')
    setOnboarded(true)
  }

  if (!onboarded) {
    return <WelcomePage onComplete={handleCompleteOnboarding} />
  }

  return (
    /**
     * HashRouter WAJIB digunakan agar routing kompatibel dengan
     * file:///android_asset/www/index.html#/...
     * BrowserRouter TIDAK akan bekerja di file:// protocol.
     */
    <HashRouter>
      <Routes>
        {/* Root → redirect ke dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* ── Semua halaman dalam satu layout ─────────────── */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard"  element={<FinanceDashboard />} />
          <Route path="/transaksi"  element={<FinanceTransaksi />} />
          <Route path="/kategori"   element={<FinanceKategori />} />
          <Route path="/donatur"    element={<FinanceDonatur />} />
          <Route path="/laporan"    element={<FinanceLaporan />} />
        </Route>

        {/* ── Halaman fullscreen tanpa layout ────── */}
        <Route path="/grafik"  element={<GrafikArusKas />} />
        <Route path="/tentang" element={<FinanceTentang />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </HashRouter>
  )
}
