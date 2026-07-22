import { useState } from 'react'
import { createPortal } from 'react-dom'
import { PlusCircle, AlertCircle, CheckCircle, Clock, Pencil, Trash2, PackageOpen, X, MoreVertical } from 'lucide-react'
import useLocalStorage from '../../../hooks/useLocalStorage'
import { formatRupiah, generateId } from '../../../utils/currency'
import Modal from '../../../components/Modal'
import { useTranslation } from '../../../context/LanguageContext'

const WARNA_OPTIONS = [
  { hex: '#10b981', name: 'Hijau' },
  { hex: '#6366f1', name: 'Ungu' },
  { hex: '#f59e0b', name: 'Kuning' },
  { hex: '#3b82f6', name: 'Biru' },
  { hex: '#ef4444', name: 'Merah' },
  { hex: '#8b5cf6', name: 'Violet' },
  { hex: '#14b8a6', name: 'Teal' },
  { hex: '#f97316', name: 'Oranye' },
]

const EMPTY_FORM = { nama: '', limit: '', limitRaw: '', warna: '#10b981' }

function formatRibuan(val) {
  const digits = String(val).replace(/\D/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('id-ID')
}

function parseRibuan(formatted) {
  return Number(String(formatted).replace(/\./g, '').replace(/,/g, '')) || ''
}

export default function FinanceKategori() {
  const [kategori, setKategori]  = useLocalStorage('finance_kategori', [])
  const [transaksi]              = useLocalStorage('finance_transaksi', [])
  const [form, setForm]          = useState(EMPTY_FORM)
  const [editId, setEditId]      = useState(null)
  const [showForm, setShowForm]  = useState(false)
  const [modal, setModal]        = useState(null)
  const [actionMode, setActionMode] = useState('none')
  const [showMenu, setShowMenu]     = useState(false)
  const { t } = useTranslation()

  const getStatus = (terpakai, limit) => {
    const p = limit > 0 ? (terpakai / limit) * 100 : 0
    if (p >= 90) return { label: t.kategori.statusKritis,  cls: 'text-red-500',    bar: 'bg-red-400',    Icon: AlertCircle }
    if (p >= 70) return { label: t.kategori.statusWaspada, cls: 'text-amber-500',  bar: 'bg-amber-400',  Icon: Clock }
    return            { label: t.kategori.statusAman,    cls: 'text-emerald-600', bar: 'bg-emerald-400', Icon: CheckCircle }
  }

  const kategoriWithActual = kategori.map(k => {
    const terpakai = transaksi
      .filter(t => t.type === 'keluar' && t.kategori === k.nama)
      .reduce((s, t) => s + t.jumlah, 0)
    return { ...k, terpakai }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const limitNum = parseRibuan(form.limit)
    if (!form.nama.trim() || !limitNum) return
    if (!editId && kategori.find(k => k.nama.toLowerCase() === form.nama.trim().toLowerCase())) {
      setModal({ type: 'alert', title: t.kategori.sudahAda, message: `Divisi "${form.nama.trim()}" sudah terdaftar. Gunakan nama yang berbeda.` })
      return
    }
    if (editId) {
      setKategori(prev => prev.map(k =>
        k.id === editId ? { ...k, nama: form.nama.trim(), limit: limitNum, warna: form.warna } : k
      ))
      setEditId(null)
      setActionMode('none')
    } else {
      setKategori(prev => [...prev, { id: generateId(), nama: form.nama.trim(), limit: limitNum, warna: form.warna }])
    }
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const handleEdit = (k) => {
    setForm({ nama: k.nama, limit: formatRibuan(k.limit), limitRaw: k.limit, warna: k.warna })
    setEditId(k.id)
    setShowForm(true)
  }

  const handleDelete = (k) => {
    setModal({
      type: 'danger',
      title: t.kategori.hapusTitle,
      message: t.kategori.hapusMsg.replace('{nama}', k.nama),
      onConfirm: () => setKategori(prev => prev.filter(item => item.id !== k.id)),
    })
  }

  const handleCancel = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(false) }

  const totalBudget   = kategori.reduce((s, k) => s + k.limit, 0)
  const totalTerpakai = kategoriWithActual.reduce((s, k) => s + k.terpakai, 0)

  return (
    <div className="px-4 pt-5 space-y-4 select-none">

      <Modal
        isOpen={!!modal}
        type={modal?.type}
        title={modal?.title}
        message={modal?.message}
        confirmLabel={t.kategori.yaHapus}
        onConfirm={modal?.onConfirm}
        onClose={() => setModal(null)}
      />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-800">{t.kategori.title}</h2>
          {kategori.length > 0 && (
            <p className="text-xs text-gray-400">
              {formatRupiah(totalTerpakai, true)} / {formatRupiah(totalBudget, true)} {t.kategori.terpakai}
            </p>
          )}
        </div>
        
        <div className="flex gap-2">
          <button onClick={() => { if (showForm && !editId) handleCancel(); else { handleCancel(); setShowForm(true) } }}
            className="btn-emerald">
            <PlusCircle className="w-4 h-4" />
            {showForm && !editId ? t.kategori.tutup : t.kategori.tambah}
          </button>

          {kategori.length > 0 && !showForm && (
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
                  <p className="text-[8px] font-black text-gray-455 uppercase tracking-widest px-3 py-1.5 leading-none">{t.kategori.kelolaDivisi}</p>
                  
                  {actionMode !== 'none' ? (
                    <button 
                      onClick={() => { setActionMode('none'); setShowMenu(false) }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                    >
                      <X className="w-4 h-4 text-gray-450" />
                      {t.kategori.selesaiKelola}
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={() => { setActionMode('edit'); setShowMenu(false) }}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                      >
                        <Pencil className="w-4 h-4 text-emerald-600" />
                        {t.kategori.ubahDivisi}
                      </button>
                      <button 
                        onClick={() => { setActionMode('delete'); setShowMenu(false) }}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 active:bg-red-100 flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                        {t.kategori.hapusDivisi}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Active Action Mode Banner */}
      {actionMode !== 'none' && !showForm && (
        <div className="bg-emerald-600/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center justify-between text-emerald-800 animate-slide-up transform-gpu">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <p className="text-[10px] font-black uppercase tracking-wider">
              {actionMode === 'edit' ? t.kategori.modeUbah : t.kategori.modeHapus}
            </p>
          </div>
          <button 
            onClick={() => setActionMode('none')}
            className="text-[9px] font-black uppercase tracking-widest bg-emerald-600/20 text-emerald-700 px-3 py-1.5 rounded-xl hover:bg-emerald-600/30 transition-all active:scale-95"
          >
            {t.kategori.selesai}
          </button>
        </div>
      )}

      {/* Form tambah - Slide-up Bottom Sheet Drawer */}
      {showForm && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 backdrop-blur-sm select-none animate-fade-in transform-gpu"
          onClick={handleCancel}
        >
          <div 
            className="relative w-full max-w-md bg-white rounded-t-[2.5rem] p-6 shadow-2xl animate-slide-up overflow-y-auto max-h-[85%] border-t border-gray-100 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-5 flex-shrink-0" />
            
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <p className="text-xs font-black text-gray-800 uppercase tracking-widest">
                {editId ? t.kategori.formTitleEdit : t.kategori.formTitleNew}
              </p>
              <button 
                onClick={handleCancel}
                className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pb-6">
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.kategori.labelNama}</label>
                <input className="input-field rounded-2xl bg-gray-50/50 select-text" placeholder={t.kategori.namaPlaceholder}
                  value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} required />
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.kategori.labelLimit}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-black pointer-events-none">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="input-field pl-10 rounded-2xl bg-gray-50/50 font-black text-gray-800 text-sm select-text"
                    placeholder="0"
                    value={form.limit}
                    onChange={e => {
                      const raw = e.target.value.replace(/\D/g, '')
                      setForm(f => ({ ...f, limit: raw ? formatRibuan(raw) : '' }))
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.kategori.labelWarna}</label>
                <div className="flex gap-3.5 flex-wrap p-2 bg-gray-50 rounded-2xl border border-gray-100">
                  {WARNA_OPTIONS.map(w => (
                    <button key={w.hex} type="button" onClick={() => setForm(f => ({ ...f, warna: w.hex }))} title={w.name}
                      className={`w-6 h-6 rounded-full border-2 transition-all duration-350
                        ${form.warna === w.hex ? 'border-gray-850 scale-120 ring-4 ring-white shadow-md' : 'border-white shadow-sm hover:scale-105'}`}
                      style={{ background: w.hex }} />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-[10px] tracking-widest uppercase p-4 rounded-2xl active:scale-95 transition-all duration-300 shadow-lg shadow-emerald-500/20">
                  {editId ? t.kategori.simpanEdit : t.kategori.simpanBaru}
                </button>
                <button type="button" onClick={handleCancel} className="flex-1 btn-outline py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                  {t.kategori.batal}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {kategori.length === 0 && !showForm ? (
        <div className="card flex flex-col items-center py-10 gap-3 text-center">
          <PackageOpen className="w-12 h-12 text-gray-300" />
          <div>
            <p className="text-sm font-semibold text-gray-500">{t.kategori.belumAda}</p>
            <p className="text-xs text-gray-400 mt-1">{t.kategori.belumAdaSub}</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-emerald">
            <PlusCircle className="w-4 h-4" /> {t.kategori.tambahDivisi}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {kategoriWithActual.map(k => {
            const pct    = k.limit > 0 ? Math.min((k.terpakai / k.limit) * 100, 100) : 0
            const status = getStatus(k.terpakai, k.limit)
            return (
              <div key={k.id} className="card p-5 hover:shadow-card-hover border border-gray-100 hover:border-gray-200/50 bg-white transition-all duration-200 group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded-full ring-4 ring-white flex-shrink-0 shadow-sm" 
                      style={{ background: k.warna, boxShadow: `0 0 10px ${k.warna}90` }}></span>
                    <div>
                      <p className="text-xs font-black text-gray-800 leading-none">{k.nama}</p>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-1" style={{ color: k.warna }}>{t.kategori.divisiAnggaran}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {actionMode === 'none' && (
                      <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider
                        ${status.label === t.kategori.statusAman ? 'bg-emerald-50 text-emerald-700' : status.label === t.kategori.statusWaspada ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                        <status.Icon className="w-2.5 h-2.5" />
                        <span>{status.label}</span>
                      </div>
                    )}
                    
                    {actionMode === 'edit' && (
                      <button 
                        onClick={() => handleEdit(k)} 
                        className="p-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-100/50 transition-all duration-200 active:scale-90 flex items-center justify-center animate-fade-in"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {actionMode === 'delete' && (
                      <button 
                        onClick={() => handleDelete(k)} 
                        className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-100/50 transition-all duration-200 active:scale-90 flex items-center justify-center animate-fade-in"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Advanced visual progress bar */}
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden p-[2px] border border-gray-200/20 mb-3">
                  <div className={`h-full rounded-full transition-all duration-700 ease-out ${status.bar} shadow-[0_1px_2px_rgba(0,0,0,0.05)]`}
                    style={{ width: `${pct}%` }} />
                </div>
                
                {/* Visual stats table */}
                <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-400 font-semibold pt-1 border-t border-gray-50">
                  <div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{t.kategori.terpakai2}</p>
                    <p className="text-xs font-bold text-gray-700 mt-0.5">{formatRupiah(k.terpakai, true)}</p>
                  </div>
                  <div className="border-l border-gray-100 pl-2">
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{t.kategori.batasLimit}</p>
                    <p className="text-xs font-bold text-gray-700 mt-0.5">{formatRupiah(k.limit, true)}</p>
                  </div>
                  <div className="border-l border-gray-100 pl-2 text-right">
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{t.kategori.persentase}</p>
                    <p className="text-xs font-black mt-0.5" style={{ color: k.warna }}>{Math.round(pct)}%</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
