import { Outlet, NavLink, Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  LayoutDashboard, ArrowLeftRight, Tag, Users, Info, Landmark,
} from 'lucide-react'
import { useTranslation } from '../context/LanguageContext'

// Judul per halaman diambil dari key header
const PAGE_TITLE_KEYS = {
  '/dashboard': { titleKey: 'DanaKita',        subKey: 'keuangan' },
  '/transaksi': { titleKey: null,               subKey: 'transaksi' },
  '/kategori':  { titleKey: null,               subKey: 'anggaran'  },
  '/donatur':   { titleKey: null,               subKey: 'donatur'   },
  '/laporan':   { titleKey: null,               subKey: 'laporan'   },
}

export default function AppLayout() {
  const location  = useLocation()
  const mainRef   = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const { t } = useTranslation()

  const NAV_ITEMS = [
    { to: '/dashboard', label: t.nav.dashboard,  Icon: LayoutDashboard },
    { to: '/transaksi', label: t.nav.transaksi,  Icon: ArrowLeftRight },
    { to: '/kategori',  label: t.nav.anggaran,   Icon: Tag },
    { to: '/donatur',   label: t.nav.donatur,    Icon: Users },
  ]

  // Judul dinamis berdasarkan lokasi
  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/dashboard') return { title: 'DanaKita', sub: t.header.keuangan }
    if (path === '/transaksi') return { title: t.nav.transaksi, sub: t.header.transaksi }
    if (path === '/kategori')  return { title: t.nav.anggaran,  sub: t.header.anggaran  }
    if (path === '/donatur')   return { title: t.nav.donatur,   sub: t.header.donatur   }
    if (path === '/laporan')   return { title: t.nav.laporan ?? 'Laporan', sub: t.header.laporan }
    return { title: 'DanaKita', sub: t.header.keuangan }
  }

  const { title, sub } = getPageTitle()

  // Deteksi scroll di dalam kontainer konten, bukan di window
  const handleScroll = (e) => {
    setScrolled(e.target.scrollTop > 10)
  }

  // Reset scroll kontainer tiap kali berganti halaman
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0
    }
    setScrolled(false)
  }, [location.pathname])

  return (
    <div className="fixed inset-0 flex flex-col bg-gray-50 overflow-hidden select-none">

      {/* ── NATIVE TOP HEADER ──────────────────────────────── */}
      <header
        className={`transition-all duration-300 flex-shrink-0 z-30
          ${scrolled
            ? 'bg-emerald-700 shadow-md border-b border-emerald-800/10'
            : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 shadow-sm'
          }`}
      >
        {/* Safe padding untuk status bar Android */}
        <div className="px-5 pt-8 pb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/15 backdrop-blur-md rounded-2xl border border-white/10 shadow-inner">
              <Landmark className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <p className="text-[9px] font-bold tracking-widest text-emerald-100 uppercase leading-none mb-1 opacity-80">
                {t.nav.appSubtitle}
              </p>
              <h1 className="text-base font-black text-white leading-tight tracking-tight">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/tentang"
              className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white border border-white/5 shadow-sm"
              title="Tentang Aplikasi & Bantuan"
            >
              <Info className="w-4.5 h-4.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ── NATIVE-SCROLLING MAIN CONTENT ──────────────────── */}
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="flex-1 w-full overflow-y-auto overscroll-contain bg-gray-50"
      >
        {/* Beri bottom padding yang tebal agar konten paling bawah tidak tertutup nav bar */}
        <div className="pb-36">
          <Outlet />
        </div>
      </main>

      {/* ── FLOATING NATIVE BOTTOM NAVIGATION ────────────────── */}
      <nav className="absolute bottom-0 left-0 right-0 z-40 px-3 pb-3.5 pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto flex items-center justify-around bg-white/95 backdrop-blur-2xl rounded-[2rem]
                        shadow-[0_12px_30px_-5px_rgba(0,0,0,0.12),0_0_1px_rgba(0,0,0,0.05)] border border-white/80 p-2">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="flex-1 flex flex-col items-center justify-center py-1 relative group"
            >
              {({ isActive }) => (
                <>
                  <div className={`transition-all duration-300 flex items-center justify-center mb-0.5
                    ${isActive 
                      ? 'text-emerald-600 scale-110' 
                      : 'text-gray-400 group-hover:text-gray-600'}`}>
                    <Icon className="w-5 h-5 transition-transform duration-300" />
                  </div>
                  <span className={`text-[8.5px] font-black tracking-widest transition-all duration-300 uppercase leading-none
                    ${isActive ? 'text-emerald-600 scale-105' : 'text-gray-400 group-hover:text-gray-600'}`}>
                    {label}
                  </span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shadow-[0_0_8px_#10b981]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

    </div>
  )
}
