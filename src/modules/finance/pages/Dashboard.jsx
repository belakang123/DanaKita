import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight,
  PlusCircle, ChevronRight, PackageOpen, Tag, Users, FileText, BarChart2
} from 'lucide-react'
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import useLocalStorage from '../../../hooks/useLocalStorage'
import { formatRupiah, formatDate } from '../../../utils/currency'
import DashboardTour from '../../../components/DashboardTour'
import { useTranslation } from '../../../context/LanguageContext'

// ── Helper badge warna budget ────────────────────────────────────
function getBudgetStatus(terpakai, limit, t) {
  const pct = limit > 0 ? (terpakai / limit) * 100 : 0
  if (pct >= 90) return { bar: 'bg-red-500',    label: t.dashboard.statusKritis,  cls: 'text-red-500', bg: 'bg-red-50' }
  if (pct >= 70) return { bar: 'bg-amber-500',  label: t.dashboard.statusWaspada, cls: 'text-amber-500', bg: 'bg-amber-50' }
  return            { bar: 'bg-emerald-500', label: t.dashboard.statusAman,    cls: 'text-emerald-600', bg: 'bg-emerald-50' }
}

function RupiahTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white/95 backdrop-blur-md border border-gray-100 rounded-xl shadow-lg px-2.5 py-1.5 text-[10px]">
      <p className="font-extrabold text-gray-700">{formatRupiah(payload[0].value, true)}</p>
    </div>
  )
}

// ── Empty state component ────────────────────────────────────────
function EmptyCard({ message, linkTo, linkLabel }) {
  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 flex flex-col items-center py-8 gap-3 text-center shadow-sm">
      <PackageOpen className="w-10 h-10 text-gray-300 animate-pulse" />
      <p className="text-xs text-gray-400 font-medium">{message}</p>
      {linkTo && (
        <Link to={linkTo} className="btn-emerald text-[10px] py-2 px-4 rounded-xl">
          <PlusCircle className="w-3.5 h-3.5" /> {linkLabel}
        </Link>
      )}
    </div>
  )
}

export default function FinanceDashboard() {
  const navigate = useNavigate()
  const [transaksi] = useLocalStorage('finance_transaksi', [])
  const [kategori]  = useLocalStorage('finance_kategori',  [])
  const { t } = useTranslation()
  
  const [showTour, setShowTour] = useState(() => {
    return localStorage.getItem('danakita_dashboard_tour_completed') !== 'true'
  })

  const handleCloseTour = () => {
    localStorage.setItem('danakita_dashboard_tour_completed', 'true')
    setShowTour(false)
  }

  const { totalMasuk, totalKeluar, saldo, tren, kategoriWithActual } = useMemo(() => {
    const totalMasuk  = transaksi.filter(t => t.type === 'masuk').reduce((s, t) => s + t.jumlah, 0)
    const totalKeluar = transaksi.filter(t => t.type === 'keluar').reduce((s, t) => s + t.jumlah, 0)
    const saldo       = totalMasuk - totalKeluar

    // Hitung terpakai per kategori dari data transaksi
    const kategoriWithActual = kategori.map(k => {
      const terpakai = transaksi
        .filter(t => t.type === 'keluar' && t.kategori === k.nama)
        .reduce((s, t) => s + t.jumlah, 0)
      return { ...k, terpakai }
    })

    // Kelompokkan transaksi per bulan (5 bulan terakhir)
    const now = new Date()
    const tren = Array.from({ length: 5 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (4 - i), 1)
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const bln = d.toLocaleDateString('id-ID', { month: 'short' })
      const masuk  = transaksi.filter(t => t.type === 'masuk'  && t.tanggal?.startsWith(monthKey)).reduce((s, t) => s + t.jumlah, 0)
      const keluar = transaksi.filter(t => t.type === 'keluar' && t.tanggal?.startsWith(monthKey)).reduce((s, t) => s + t.jumlah, 0)
      return { bln, masuk, keluar }
    })

    return { totalMasuk, totalKeluar, saldo, tren, kategoriWithActual }
  }, [transaksi, kategori])

  const recent = [...transaksi].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 4)
  const hasData = transaksi.length > 0

  const ucapan = useMemo(() => {
    const jam = new Date().getHours()
    if (jam < 11) return t.dashboard.greetMorning
    if (jam < 15) return t.dashboard.greetAfternoon
    if (jam < 19) return t.dashboard.greetEvening
    return t.dashboard.greetNight
  }, [t])

  return (
    <div className={`px-4 pt-4 space-y-5 animate-slide-up select-none transition-all duration-500 ${showTour ? 'pb-[75vh]' : 'pb-8'}`}>

      {/* ── NATIVE GREETING & BALANCE HERO ───────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-gray-800 tracking-tight leading-none">{ucapan}, {t.dashboard.role}</h2>
            <p className="text-[10px] text-gray-400 font-semibold mt-1.5">{t.dashboard.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button 
              onClick={() => setShowTour(true)}
              className="text-[8px] font-black bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 px-2.5 py-1 rounded-full uppercase tracking-widest leading-none active:scale-95 transition-all flex items-center gap-0.5"
            >
              ❓ {t.dashboard.guide}
            </button>
            <span className="text-[8px] font-black bg-gray-100 border border-gray-200/60 text-gray-400 px-2 py-0.5 rounded-full uppercase tracking-wider leading-none">v1.1</span>
          </div>
        </div>

        {/* Saldo Utama (Premium iOS-style card sheet) */}
        <div data-tour="hero-saldo" className="scroll-mt-24 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-800 text-white p-6 shadow-[0_15px_30px_-5px_rgba(16,185,129,0.25)] border border-white/10 group">
          {/* Subtle light overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
          
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <p className="text-[9px] font-bold tracking-widest text-emerald-100/80 uppercase">{t.dashboard.totalKas}</p>
              <p className="text-3xl font-black tracking-tight mt-1">{formatRupiah(saldo)}</p>
            </div>
            <div className="p-3 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 shadow-inner">
              <Wallet className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-4 mt-4 border-t border-white/10 text-[9px] text-emerald-100/90 font-bold uppercase tracking-wider">
            <span>{t.dashboard.orgName}</span>
            <span className="bg-white/10 px-2 py-0.5 rounded-full text-[8px] tracking-normal font-semibold">
              {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* ── MOBILE CIRCULAR ACTION GRID ─────────────────────── */}
      <div data-tour="action-grid" className="scroll-mt-24 grid grid-cols-4 gap-2 bg-white rounded-3xl p-4 border border-gray-100/80 shadow-sm">
        {[
          { icon: PlusCircle,  label: t.dashboard.actionCatat,    color: 'bg-emerald-500/10 text-emerald-600', path: '/transaksi' },
          { icon: Tag,         label: t.dashboard.actionAnggaran,  color: 'bg-amber-500/10 text-amber-600',     path: '/kategori' },
          { icon: Users,       label: t.dashboard.actionDonatur,   color: 'bg-rose-500/10 text-rose-600',       path: '/donatur' },
          { icon: FileText,    label: t.dashboard.actionLaporan,   color: 'bg-teal-500/10 text-teal-600',       path: '/laporan' }
        ].map((item, idx) => (
          <button
            key={idx}
            onClick={() => navigate(item.path)}
            className="flex flex-col items-center gap-1.5 active:scale-95 transition-all animate-fade-in"
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center ${item.color} shadow-sm border border-white/20`}>
              <item.icon className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-wider leading-none">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* ── TREN ARUS KAS GRAPH ────────────────────────────── */}
      <div data-tour="tren-grafik" className="scroll-mt-24 bg-white rounded-3xl p-5 border border-gray-100/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-gray-800 tracking-tight">{t.dashboard.trenTitle}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">{t.dashboard.trenSub}</p>
          </div>
          <Link to="/grafik" className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-0.5">
            {t.dashboard.trenFull} <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!hasData ? (
          <div className="flex flex-col items-center py-6 gap-2 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
            <p className="text-[10px] text-gray-400 font-semibold">{t.dashboard.noData}</p>
          </div>
        ) : (
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={tren} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradMasuk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="gradKeluar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="bln" tick={{ fontSize: 9, fill: '#9ca3af', fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#9ca3af', fontWeight: 'bold' }} axisLine={false} tickLine={false}
                  tickFormatter={v => v > 0 ? `${(v / 1000000).toFixed(0)}Jt` : '0'} />
                <Tooltip content={<RupiahTooltip />} />
                <Area type="monotone" dataKey="masuk"  stroke="#10b981" strokeWidth={2.5} fill="url(#gradMasuk)"  dot={false} />
                <Area type="monotone" dataKey="keluar" stroke="#ef4444" strokeWidth={2.5} fill="url(#gradKeluar)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* ── MOBILE HORIZONTAL BUDGET CAROUSEL ────────────────── */}
      <div data-tour="anggaran-divisi" className="scroll-mt-24 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-gray-800 tracking-tight">{t.dashboard.anggaranTitle}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">{t.dashboard.anggaranSub}</p>
          </div>
          <Link to="/kategori" className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-0.5">
            {t.dashboard.anggaranKelola} <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {kategori.length === 0 ? (
          <div className="text-center py-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <p className="text-[10px] text-gray-400 font-bold mb-2">{t.dashboard.noDivisi}</p>
            <Link to="/kategori" className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest">{t.dashboard.tambahDivisi}</Link>
          </div>
        ) : (
          /* Horizontal Swiper Scroll */
          <div className="flex gap-3.5 overflow-x-auto snap-x scrollbar-none pb-2 -mx-4 px-4">
            {kategoriWithActual.map(k => {
              const status = getBudgetStatus(k.terpakai, k.limit, t)
              const pct    = k.limit > 0 ? Math.min((k.terpakai / k.limit) * 100, 100) : 0
              return (
                <div key={k.id} className="snap-start flex-shrink-0 w-52 bg-white p-4 rounded-3xl border border-gray-100/80 shadow-sm flex flex-col justify-between group active:scale-98 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full" style={{ background: k.warna + '15', color: k.warna }}>
                      {k.nama}
                    </span>
                    <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${status.bg} ${status.cls}`}>
                      {status.label}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mt-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-xs font-black text-gray-800 leading-none">{formatRupiah(k.terpakai, true)}</p>
                      <p className="text-[8px] font-bold text-gray-400">/ {formatRupiah(k.limit, true)}</p>
                    </div>

                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden p-[1px]">
                      <div className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${pct}%`, background: k.warna }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── NATIVE FEED: TRANSAKSI TERBARU ──────────────────── */}
      <div data-tour="aktivitas-terkini" className="scroll-mt-24 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black text-gray-800 tracking-tight">{t.dashboard.aktifitasTitle}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
              {t.dashboard.aktifitasTotal.replace('{n}', transaksi.length)}
            </p>
          </div>
          <Link to="/transaksi" className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-0.5">
            {t.dashboard.aktifitasSemua} <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyCard message={t.dashboard.noAktifitas} linkTo="/transaksi" linkLabel={t.dashboard.catatSekarang} />
        ) : (
          /* Native scrolling feed without bulky card wrappers */
          <div className="bg-white rounded-[2rem] p-2.5 border border-gray-100/80 shadow-sm divide-y divide-gray-50">
            {recent.map(tx => (
              <div key={tx.id} className="flex items-center gap-3 p-3 transition-colors active:bg-gray-50 duration-200">
                <div className={`p-2.5 rounded-2xl flex-shrink-0 border
                  ${tx.type === 'masuk' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/10' : 'bg-red-500/10 text-red-500 border-red-500/10'}`}>
                  {tx.type === 'masuk'
                    ? <ArrowUpRight className="w-4 h-4" />
                    : <ArrowDownRight className="w-4 h-4" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-black text-gray-800 truncate leading-snug">{tx.catatan}</p>
                    <span className="bg-gray-100 text-gray-400 text-[7px] font-extrabold px-1 rounded uppercase tracking-wider">{tx.kategori}</span>
                  </div>
                  <p className="text-[9px] text-gray-400 font-semibold mt-0.5">{formatDate(tx.tanggal)}</p>
                </div>
                <p className={`text-xs font-black flex-shrink-0 tracking-tight
                  ${tx.type === 'masuk' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {tx.type === 'masuk' ? '+' : '-'}{formatRupiah(tx.jumlah, true)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── CORE FOOTER EXPORT ACTION ───────────────────────── */}
      <div className="pt-2">
        <button
          onClick={() => navigate('/laporan')}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-[10px] tracking-widest uppercase p-4 rounded-3xl active:scale-95 transition-all duration-300 shadow-lg shadow-emerald-500/15 border border-emerald-500/30 flex items-center justify-center gap-2"
        >
          <FileText className="w-4 h-4" /> {t.dashboard.bukaLaporan}
        </button>
      </div>

      {/* ── TUTORIAL DASHBOARD TOUR OVERLAY ──────────────────── */}
      <DashboardTour isOpen={showTour} onClose={handleCloseTour} />

    </div>
  )
}
