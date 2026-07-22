import { useState } from 'react'
import { createPortal } from 'react-dom'
import { PlusCircle, Users, Phone, Trash2, Star, PackageOpen, Search, X, MoreVertical, Edit3 } from 'lucide-react'
import useLocalStorage from '../../../hooks/useLocalStorage'
import { generateId, formatRupiah } from '../../../utils/currency'
import Modal from '../../../components/Modal'
import { useTranslation } from '../../../context/LanguageContext'

function formatRibuan(val) {
  const digits = String(val).replace(/\D/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('id-ID')
}

function parseRibuan(formatted) {
  return Number(String(formatted).replace(/\./g, '').replace(/,/g, '')) || 0
}

const EMPTY_FORM = { nama: '', phone: '', email: '', total: '', tetap: false }

export default function FinanceDonatur() {
  const [donatur, setDonatur] = useLocalStorage('finance_donatur', [])
  const [form, setForm]       = useState(EMPTY_FORM)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch]   = useState('')
  const [filter, setFilter]   = useState('semua')
  const [modal, setModal]     = useState(null)
  const [actionMode, setActionMode] = useState('none')
  const [showMenu, setShowMenu]     = useState(false)
  const [editingId, setEditingId]   = useState(null)
  const { t } = useTranslation()

  const handleStartEdit = (d) => {
    setForm({
      nama: d.nama,
      phone: d.phone || '',
      email: d.email || '',
      total: formatRibuan(d.total || ''),
      tetap: !!d.tetap,
    })
    setEditingId(d.id)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.nama || !form.nama.trim()) return

    const totalNum = parseRibuan(form.total)

    if (editingId) {
      setDonatur(prev => prev.map(d => d.id === editingId ? {
        ...d,
        nama: form.nama.trim(),
        phone: (form.phone || '').trim(),
        email: (form.email || '').trim(),
        total: totalNum,
        tetap: !!form.tetap,
      } : d))
      setEditingId(null)
      setActionMode('none')
    } else {
      setDonatur(prev => [{
        id: generateId(),
        nama: form.nama.trim(),
        phone: (form.phone || '').trim(),
        email: (form.email || '').trim(),
        total: totalNum,
        tetap: !!form.tetap,
      }, ...prev])
    }

    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const handleDelete = (d) => {
    setModal({
      type: 'danger',
      title: t.donatur.hapusTitle,
      message: t.donatur.hapusMsg.replace('{nama}', d.nama),
      onConfirm: () => setDonatur(prev => prev.filter(item => item.id !== d.id)),
    })
  }

  const toggleTetap = (id) => {
    setDonatur(prev => prev.map(d => d.id === id ? { ...d, tetap: !d.tetap } : d))
  }

  const filtered = donatur
    .filter(d => filter === 'semua' || (filter === 'tetap' ? d.tetap : !d.tetap))
    .filter(d => {
      if (!search) return true
      const s = search.toLowerCase()
      const namaMatch  = d.nama ? String(d.nama).toLowerCase().includes(s) : false
      const phoneMatch = d.phone ? String(d.phone).includes(s) : false
      return namaMatch || phoneMatch
    })
    .sort((a, b) => (b.tetap ? 1 : 0) - (a.tetap ? 1 : 0))

  const totalDonasi  = donatur.reduce((s, d) => s + (Number(d.total) || 0), 0)
  const donaturTetap = donatur.filter(d => d.tetap).length

  return (
    <div className="px-4 pt-5 space-y-4 select-none">

      <Modal
        isOpen={!!modal}
        type={modal?.type}
        title={modal?.title}
        message={modal?.message}
        confirmLabel={t.donatur.yaHapus}
        onConfirm={modal?.onConfirm}
        onClose={() => setModal(null)}
      />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-800">{t.donatur.title}</h2>
          <p className="text-xs text-gray-400">
            {t.donatur.total.replace('{n}', donatur.length).replace('{t}', donaturTetap)}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-emerald">
          <PlusCircle className="w-4 h-4" />
          {showForm ? t.donatur.tutup : t.donatur.tambah}
        </button>
      </div>

      {donatur.length > 0 && (
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white rounded-[2rem] p-6 shadow-xl shadow-emerald-700/10 border border-emerald-500/20 select-none">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-10 pointer-events-none">
            <Users className="w-32 h-32 text-white" />
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200/90 mb-1.5">{t.donatur.totalDonasi}</p>
            <h3 className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{formatRupiah(totalDonasi)}</h3>
          </div>

          <div className="w-full h-px bg-white/10 my-4" />

          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-3 border border-white/5 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-white">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[9px] text-emerald-200/90 font-bold uppercase tracking-wider leading-none mb-1">{t.donatur.totalDonatur}</p>
                <p className="text-base font-extrabold text-white leading-none">{donatur.length}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-3 border border-white/5 backdrop-blur-sm">
              <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center flex-shrink-0 text-amber-300 animate-pulse">
                <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
              </div>
              <div>
                <p className="text-[9px] text-amber-200/90 font-bold uppercase tracking-wider leading-none mb-1">{t.donatur.donaturTetap}</p>
                <p className="text-base font-extrabold text-white leading-none">{donaturTetap}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form tambah - Slide-up Bottom Sheet Drawer */}
      {showForm && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 backdrop-blur-sm select-none animate-fade-in transform-gpu"
          onClick={handleCloseForm}
        >
          <div 
            className="relative w-full max-w-md bg-white rounded-t-[2.5rem] p-6 shadow-2xl animate-slide-up overflow-y-auto max-h-[85%] border-t border-gray-100 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-5 flex-shrink-0" />
            
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <p className="text-xs font-black text-gray-800 uppercase tracking-widest">
                {editingId ? t.donatur.formTitleEdit : t.donatur.formTitleNew}
              </p>
              <button 
                onClick={handleCloseForm}
                className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pb-6">
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.donatur.labelNama}</label>
                <input className="input-field rounded-2xl bg-gray-50/50 select-text" placeholder={t.donatur.namaPlaceholder}
                  value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.donatur.labelPhone}</label>
                  <input className="input-field rounded-2xl bg-gray-50/50 select-text" placeholder={t.donatur.phonePlaceholder} type="tel"
                    value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.donatur.labelTotal}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-black pointer-events-none">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="input-field pl-10 rounded-2xl bg-gray-50/50 font-black text-gray-800 text-sm select-text"
                      placeholder="0"
                      value={form.total}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, '')
                        setForm(f => ({ ...f, total: raw ? formatRibuan(raw) : '' }))
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.donatur.labelEmail}</label>
                <input className="input-field rounded-2xl bg-gray-50/50 select-text" placeholder={t.donatur.emailPlaceholder} type="email"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>

              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100 cursor-pointer select-none active:scale-98 transition-transform">
                <input type="checkbox" className="w-4.5 h-4.5 accent-emerald-500 rounded-lg cursor-pointer"
                  checked={form.tetap} onChange={e => setForm(f => ({ ...f, tetap: e.target.checked }))} />
                <div>
                  <p className="text-xs font-bold text-gray-700 leading-none">{t.donatur.tetapLabel}</p>
                  <p className="text-[9px] text-gray-400 mt-1 leading-none">{t.donatur.tetapSub}</p>
                </div>
              </label>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-[10px] tracking-widest uppercase p-4 rounded-2xl active:scale-95 transition-all duration-300 shadow-lg shadow-emerald-500/20">
                  {editingId ? t.donatur.simpanEdit : t.donatur.simpanBaru}
                </button>
                <button type="button" onClick={handleCloseForm}
                  className="flex-1 btn-outline py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                  {t.donatur.batal}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {donatur.length === 0 && !showForm ? (
        <div className="card flex flex-col items-center py-10 gap-3 text-center">
          <Users className="w-12 h-12 text-gray-300" />
          <div>
            <p className="text-sm font-semibold text-gray-500">{t.donatur.belumAda}</p>
            <p className="text-xs text-gray-400 mt-1">{t.donatur.belumAdaSub}</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-emerald">
            <PlusCircle className="w-4 h-4" /> {t.donatur.tambah}
          </button>
        </div>
      ) : donatur.length > 0 && (
        <>
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input className="input-field pl-9 select-text" placeholder={t.donatur.cari}
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>

              <div className="relative">
                <button 
                  onClick={() => setShowMenu(!showMenu)} 
                  className={`p-3 rounded-2xl border transition-all duration-300 active:scale-95 flex items-center justify-center h-full
                    ${actionMode !== 'none' 
                      ? 'bg-emerald-600/10 border-emerald-200 text-emerald-600' 
                      : 'bg-white border-gray-150 hover:border-gray-250 text-gray-500 shadow-sm'}`}
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
                
                {/* Dropdown Menu */}
                {showMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-3xl border border-gray-100 shadow-2xl p-2.5 z-50 flex flex-col gap-1 animate-fade-in transform-gpu">
                    <p className="text-[8px] font-black text-gray-455 uppercase tracking-widest px-3 py-1.5 leading-none">{t.donatur.kelolaDonatur}</p>
                    
                    {actionMode !== 'none' ? (
                      <button 
                        onClick={() => { setActionMode('none'); setShowMenu(false) }}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                      >
                        <X className="w-4 h-4 text-gray-450" />
                        {t.donatur.selesaiKelola}
                      </button>
                    ) : (
                      <>
                        <button 
                          onClick={() => { setActionMode('edit'); setShowMenu(false) }}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                        >
                          <Edit3 className="w-4 h-4 text-emerald-600" />
                          {t.donatur.ubahDonatur}
                        </button>
                        <button 
                          onClick={() => { setActionMode('delete'); setShowMenu(false) }}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 active:bg-red-100 flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                          {t.donatur.hapusDonatur}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Active Action Mode Banner */}
            {actionMode !== 'none' && (
              <div className="bg-emerald-600/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center justify-between text-emerald-800 animate-slide-up transform-gpu">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <p className="text-[10px] font-black uppercase tracking-wider">
                    {actionMode === 'edit' ? t.donatur.modeUbah : t.donatur.modeHapus}
                  </p>
                </div>
                <button 
                  onClick={() => setActionMode('none')}
                  className="text-[9px] font-black uppercase tracking-widest bg-emerald-600/20 text-emerald-700 px-3 py-1.5 rounded-xl hover:bg-emerald-600/30 transition-all active:scale-95"
                >
                  {t.donatur.selesai}
                </button>
              </div>
            )}

            <div className="flex gap-2">
              {[
                { key: 'semua', label: t.donatur.filterSemua },
                { key: 'tetap', label: t.donatur.filterTetap },
                { key: 'biasa', label: t.donatur.filterBiasa }
              ].map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all
                    ${filter === f.key ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'bg-gray-100 text-gray-500'}`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card text-center py-6">
              <p className="text-sm text-gray-400">{t.donatur.tidakAdaHasil}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(d => (
                <div key={d.id} className="card p-4 hover:shadow-card-hover border border-gray-100 hover:border-gray-200/50 bg-white flex items-center gap-3.5 transition-all duration-200 group">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center flex-shrink-0 border border-emerald-200/30 ring-4 ring-emerald-50/50">
                    <span className="text-sm font-black text-emerald-700">{(d.nama || '?').charAt(0).toUpperCase()}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-black text-gray-800 truncate leading-tight group-hover:text-emerald-700 transition-colors">{d.nama}</p>
                      {d.tetap && (
                        <div className="p-0.5 rounded-full bg-amber-50 border border-amber-100 flex-shrink-0 animate-pulse">
                          <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                        </div>
                      )}
                    </div>
                    {d.phone && (
                      <p className="text-[10px] text-gray-400 font-semibold flex items-center gap-1 mt-1">
                        <Phone className="w-2.5 h-2.5 text-emerald-600/70" /> {d.phone}
                      </p>
                    )}
                    {d.total > 0 && (
                      <p className="text-[11px] font-black text-emerald-600 mt-1.5 bg-emerald-500/5 inline-block px-2 py-0.5 rounded-md border border-emerald-500/10">
                        {formatRupiah(d.total, true)}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end justify-center self-stretch py-0.5 flex-shrink-0">
                    {actionMode === 'none' && (
                      <button onClick={() => toggleTetap(d.id)}
                        className={`text-[8px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full transition-all duration-300 border
                          ${d.tetap 
                            ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-white border-amber-300 shadow-sm shadow-amber-400/20' 
                            : 'bg-gray-50 text-gray-400 border-gray-150'}`}>
                        {d.tetap ? t.donatur.tetapBadge : t.donatur.biasaBadge}
                      </button>
                    )}

                    {actionMode === 'edit' && (
                      <button 
                        onClick={() => handleStartEdit(d)} 
                        className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-100/50 transition-all duration-200 active:scale-90 flex items-center justify-center animate-fade-in"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {actionMode === 'delete' && (
                      <button 
                        onClick={() => handleDelete(d)} 
                        className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-100/50 transition-all duration-200 active:scale-90 flex items-center justify-center animate-fade-in"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
