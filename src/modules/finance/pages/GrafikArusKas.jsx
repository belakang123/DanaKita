import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { ArrowLeft, TrendingUp, TrendingDown, BarChart2 } from 'lucide-react'
import useLocalStorage from '../../../hooks/useLocalStorage'
import { formatRupiah } from '../../../utils/currency'
import { useTranslation } from '../../../context/LanguageContext'

// ── Lock orientasi ke landscape ──────────────────────────────────
function useLandscapeLock() {
  useEffect(() => {
    if (window.Android && typeof window.Android.setLandscape === 'function') {
      window.Android.setLandscape()
    } else {
      try {
        if (screen?.orientation?.lock) screen.orientation.lock('landscape').catch(() => {})
      } catch (_) {}
    }

    return () => {
      if (window.Android && typeof window.Android.setPortrait === 'function') {
        window.Android.setPortrait()
      } else {
        try {
          if (screen?.orientation?.unlock) screen.orientation.unlock()
        } catch (_) {}
      }
    }
  }, [])
}

// ── Custom Tooltip ────────────────────────────────────────────────
function RupiahTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white/95 backdrop-blur border border-gray-100 rounded-xl shadow-lg px-3 py-2 text-xs">
      <p className="font-bold text-gray-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">
          {p.name}: {formatRupiah(p.value, true)}
        </p>
      ))}
    </div>
  )
}

// ── Stat card kecil ───────────────────────────────────────────────
function StatChip({ label, value, color, Icon }) {
  return (
    <div className="flex items-center gap-2 bg-white/80 backdrop-blur rounded-xl px-3 py-2 shadow-sm">
      <div className="p-1.5 rounded-lg" style={{ background: color + '20' }}>
        <Icon className="w-3.5 h-3.5" style={{ color }} />
      </div>
      <div>
        <p className="text-[9px] text-gray-400 leading-none mb-0.5">{label}</p>
        <p className="text-xs font-bold text-gray-800">{value}</p>
      </div>
    </div>
  )
}

function formatAxisTick(v) {
  if (v === 0) return '0'
  if (v >= 1000000) return `${(v / 1000000).toFixed(1).replace('.0', '')}Jt`
  if (v >= 1000) return `${(v / 1000).toFixed(0)}Rb`
  return v
}

export default function GrafikArusKas() {
  useLandscapeLock()
  const navigate = useNavigate()
  const [transaksi] = useLocalStorage('finance_transaksi', [])
  const [chartType, setChartType] = useState('area') // 'area' | 'bar'
  const [range, setRange]         = useState('12m') // '1m' | '6m' | '12m'
  const { t } = useTranslation()

  const { tren, totalMasuk, totalKeluar, saldo } = useMemo(() => {
    const now = new Date()
    
    if (range === '1m') {
      const year = now.getFullYear()
      const month = now.getMonth()
      const daysInMonth = new Date(year, month + 1, 0).getDate()
      
      const tren = Array.from({ length: daysInMonth }, (_, i) => {
        const dayNum = i + 1
        const dayKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
        const bln = `${dayNum}`
        const masuk  = transaksi.filter(t => t.type === 'masuk'  && t.tanggal === dayKey).reduce((s, t) => s + t.jumlah, 0)
        const keluar = transaksi.filter(t => t.type === 'keluar' && t.tanggal === dayKey).reduce((s, t) => s + t.jumlah, 0)
        const net    = masuk - keluar
        return { bln, masuk, keluar, net }
      })
      
      const totalMasuk = tren.reduce((s, t) => s + t.masuk, 0)
      const totalKeluar = tren.reduce((s, t) => s + t.keluar, 0)
      const saldo = totalMasuk - totalKeluar
      
      return { tren, totalMasuk, totalKeluar, saldo }
    } else {
      const monthsCount = range === '6m' ? 6 : 12
      const tren = Array.from({ length: monthsCount }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1 - i), 1)
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        const bln = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
        const masuk  = transaksi.filter(t => t.type === 'masuk'  && t.tanggal?.startsWith(monthKey)).reduce((s, t) => s + t.jumlah, 0)
        const keluar = transaksi.filter(t => t.type === 'keluar' && t.tanggal?.startsWith(monthKey)).reduce((s, t) => s + t.jumlah, 0)
        const net    = masuk - keluar
        return { bln, masuk, keluar, net }
      })
      
      const totalMasuk = tren.reduce((s, t) => s + t.masuk, 0)
      const totalKeluar = tren.reduce((s, t) => s + t.keluar, 0)
      const saldo = totalMasuk - totalKeluar
      
      return { tren, totalMasuk, totalKeluar, saldo }
    }
  }, [transaksi, range])

  const rangeLabel = useMemo(() => {
    if (range === '1m') return `Harian (${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`
    if (range === '6m') return '6 bulan terakhir'
    return '12 bulan terakhir'
  }, [range])

  const hasData = transaksi.length > 0

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)' }}
    >
      {/* ── TOP BAR ───────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-2.5 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-white" />
          </button>
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">{t.grafik.title}</h1>
            <p className="text-[10px] text-white/60">{rangeLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle Periode */}
          <div className="flex gap-1 bg-white/10 rounded-xl p-1 border border-white/5">
            {[
              { key: '1m',  label: '1 Bulan' },
              { key: '6m',  label: '6 Bulan' },
              { key: '12m', label: '1 Tahun' },
            ].map(r => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all
                  ${range === r.key ? 'bg-white text-emerald-800 shadow-sm' : 'text-white/70 hover:text-white'}`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Toggle jenis chart */}
          <div className="flex gap-1 bg-white/10 rounded-xl p-1 border border-white/5">
            {[
              { key: 'area', label: 'Area' },
              { key: 'bar',  label: 'Batang' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setChartType(t.key)}
                className={`px-3 py-1 rounded-lg text-[9px] font-bold transition-all
                  ${chartType === t.key ? 'bg-white text-emerald-700 shadow-sm' : 'text-white/70 hover:text-white'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── STAT CHIPS ────────────────────────────────────────── */}
      <div className="flex gap-2 px-4 pb-2 flex-shrink-0 flex-wrap">
        <StatChip label={t.laporan?.totalPemasukan ?? 'Total Pemasukan'} value={formatRupiah(totalMasuk, true)} color="#10b981" Icon={TrendingUp} />
        <StatChip label={t.laporan?.totalPengeluaran ?? 'Total Pengeluaran'} value={formatRupiah(totalKeluar, true)} color="#f87171" Icon={TrendingDown} />
        <StatChip
          label={t.laporan?.saldoAkhir ?? 'Saldo Bersih'}
          value={formatRupiah(saldo, true)}
          color={saldo >= 0 ? '#10b981' : '#f87171'}
          Icon={BarChart2}
        />
      </div>

      {/* ── CHART AREA ────────────────────────────────────────── */}
      <div className="flex-1 px-4 pb-3 min-h-0">
        {!hasData ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <BarChart2 className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <p className="text-white/50 text-sm">{t.dashboard.noData}</p>
              <button
                onClick={() => navigate('/transaksi')}
                className="mt-3 px-4 py-2 bg-emerald-400/30 hover:bg-emerald-400/50 text-white text-xs font-semibold rounded-xl transition-all"
              >
                {t.dashboard.catatSekarang} →
              </button>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={tren} margin={{ top: 10, right: 10, left: 5, bottom: 0 }}>
                <defs>
                  <linearGradient id="gmLandscape" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.03} />
                  </linearGradient>
                  <linearGradient id="gkLandscape" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f87171" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="bln"
                  tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.55)' }}
                  axisLine={false} tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.55)' }}
                  axisLine={false} tickLine={false}
                  tickFormatter={formatAxisTick}
                />
                <Tooltip content={<RupiahTooltip />} />
                <Legend
                  formatter={(v) => (
                    <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 10 }}>
                      {v === 'masuk' ? `▲ ${t.grafik.masuk}` : `▼ ${t.grafik.keluar}`}
                    </span>
                  )}
                />
                <Area type="monotone" dataKey="masuk"  name="masuk"  stroke="#10b981" strokeWidth={2.5} fill="url(#gmLandscape)" dot={{ r: 3, fill: '#10b981', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="keluar" name="keluar" stroke="#f87171" strokeWidth={2.5} fill="url(#gkLandscape)" dot={{ r: 3, fill: '#f87171', strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </AreaChart>
            ) : (
              <BarChart data={tren} margin={{ top: 10, right: 10, left: 5, bottom: 0 }} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="bln"
                  tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.55)' }}
                  axisLine={false} tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.55)' }}
                  axisLine={false} tickLine={false}
                  tickFormatter={formatAxisTick}
                />
                <Tooltip content={<RupiahTooltip />} />
                <Legend
                  formatter={(v) => (
                    <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 10 }}>
                      {v === 'masuk' ? `▲ ${t.grafik.masuk}` : `▼ ${t.grafik.keluar}`}
                    </span>
                  )}
                />
                <Bar dataKey="masuk"  name="masuk"  fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="keluar" name="keluar" fill="#f87171" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
