import { useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { PlusCircle, Image, X, ArrowUpRight, ArrowDownRight, Trash2, PackageOpen, Search, MoreVertical, Edit3 } from 'lucide-react'
import useLocalStorage from '../../../hooks/useLocalStorage'
import { formatRupiah, formatDate, generateId } from '../../../utils/currency'
import Modal from '../../../components/Modal'
import { useTranslation } from '../../../context/LanguageContext'

const KATEGORI_LIST = ['Donasi', 'Hibah', 'Zakat', 'Operasional', 'Program', 'SDM', 'Aset', 'Lainnya']

function formatRibuan(val) {
  const digits = String(val).replace(/\D/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('id-ID')
}

function parseRibuan(formatted) {
  return Number(String(formatted).replace(/\./g, '').replace(/,/g, '')) || 0
}

const EMPTY_FORM = {
  type: 'masuk',
  kategori: 'Donasi',
  jumlah: '',
  tanggal: new Date().toISOString().slice(0, 10),
  catatan: '',
  bukti: null,
}

export default function FinanceTransaksi() {
  const [transaksi, setTransaksi] = useLocalStorage('finance_transaksi', [])
  const [kategoriList]            = useLocalStorage('finance_kategori', [])
  const [form, setForm]           = useState(EMPTY_FORM)
  const [preview, setPreview]     = useState(null)
  const [showForm, setShowForm]   = useState(false)
  const [search, setSearch]       = useState('')
  const [modal, setModal]         = useState(null)
  const [actionMode, setActionMode] = useState('none')
  const [showMenu, setShowMenu]     = useState(false)
  const [editingId, setEditingId]   = useState(null)
  const fileRef = useRef()
  const { t } = useTranslation()

  const handleStartEdit = (tx) => {
    setForm({
      type: tx.type,
      kategori: tx.kategori,
      jumlah: formatRibuan(tx.jumlah),
      tanggal: tx.tanggal,
      catatan: tx.catatan,
      bukti: tx.bukti,
    })
    setEditingId(tx.id)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const kategoriOptions = kategoriList.length > 0
    ? [...new Set([...kategoriList.map(k => k.nama), ...KATEGORI_LIST])]
    : KATEGORI_LIST

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setModal({ type: 'alert', title: t.transaksi.fileTerlalu, message: t.transaksi.fileTerlaluMsg })
      return
    }
    const reader = new FileReader()
    reader.onload = ev => setForm(f => ({ ...f, bukti: ev.target.result }))
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const jumlahNum = parseRibuan(form.jumlah)
    if (!jumlahNum || !form.catatan) return

    if (editingId) {
      setTransaksi(prev => prev.map(tx => tx.id === editingId ? { ...tx, ...form, jumlah: jumlahNum } : tx))
      setEditingId(null)
      setActionMode('none')
    } else {
      const newT = { ...form, id: generateId(), jumlah: jumlahNum }
      setTransaksi(prev => [newT, ...prev])
    }

    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const handleDelete = (id) => {
    setModal({
      type: 'danger',
      title: t.transaksi.hapusTitle,
      message: t.transaksi.hapusMsg,
      onConfirm: () => setTransaksi(prev => prev.filter(tx => tx.id !== id)),
    })
  }

  const sorted = [...transaksi]
    .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
    .filter(tx => {
      if (!search) return true
      const q = search.toLowerCase()
      const matchesCatatan  = tx.catatan?.toLowerCase().includes(q)
      const matchesKategori = tx.kategori?.toLowerCase().includes(q)
      const matchesType     = tx.type === 'masuk'
        ? 'pemasukan'.includes(q) || 'masuk'.includes(q)
        : 'pengeluaran'.includes(q) || 'keluar'.includes(q)
      const matchesJumlah  = String(tx.jumlah).includes(q) || formatRupiah(tx.jumlah, true).toLowerCase().includes(q)
      const matchesTanggal = tx.tanggal?.toLowerCase().includes(q) || formatDate(tx.tanggal).toLowerCase().includes(q)
      
      return matchesCatatan || matchesKategori || matchesType || matchesJumlah || matchesTanggal
    })

  const totalMasuk  = transaksi.filter(tx => tx.type === 'masuk').reduce((s, tx) => s + tx.jumlah, 0)
  const totalKeluar = transaksi.filter(tx => tx.type === 'keluar').reduce((s, tx) => s + tx.jumlah, 0)

  return (
    <div className="px-4 pt-5 space-y-4 select-none">

      {/* Modal */}
      <Modal
        isOpen={!!modal}
        type={modal?.type}
        title={modal?.title}
        message={modal?.message}
        confirmLabel={t.transaksi.yaHapus}
        onConfirm={modal?.onConfirm}
        onClose={() => setModal(null)}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-gray-800 tracking-tight">{t.transaksi.title}</h2>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
            {t.transaksi.totalCatatan.replace('{n}', transaksi.length)}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-emerald py-2.5 px-4 text-xs rounded-2xl uppercase tracking-wider font-bold">
          <PlusCircle className="w-4 h-4" />
          {showForm ? t.transaksi.tutup : t.transaksi.catat}
        </button>
      </div>

      {/* Ringkasan mini */}
      {transaksi.length > 0 && (
        <div className="grid grid-cols-2 gap-3.5">
          {/* Card Pemasukan */}
          <div className="relative overflow-hidden bg-gradient-to-tr from-emerald-500/[0.04] via-teal-500/[0.01] to-white rounded-3xl p-4 border border-emerald-500/10 shadow-lg shadow-emerald-500/[0.01] flex flex-col justify-between transition-all duration-300 hover:shadow-emerald-500/[0.04] hover:border-emerald-500/20 group select-none active:scale-[0.99]">
            <div className="flex items-center justify-between mb-3.5">
              <span className="text-[9px] font-black text-emerald-700 bg-emerald-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {t.transaksi.pemasukan}
              </span>
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/20 text-white transition-transform duration-300 group-hover:scale-110">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">{t.transaksi.totalTerkumpul}</p>
              <p className="text-sm font-extrabold text-emerald-800 tracking-tight leading-tight truncate">{formatRupiah(totalMasuk, true)}</p>
            </div>
          </div>
          
          {/* Card Pengeluaran */}
          <div className="relative overflow-hidden bg-gradient-to-tr from-red-500/[0.04] via-rose-500/[0.01] to-white rounded-3xl p-4 border border-red-500/10 shadow-lg shadow-red-500/[0.01] flex flex-col justify-between transition-all duration-300 hover:shadow-rose-500/[0.04] hover:border-red-500/20 group select-none active:scale-[0.99]">
            <div className="flex items-center justify-between mb-3.5">
              <span className="text-[9px] font-black text-red-700 bg-red-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {t.transaksi.pengeluaran}
              </span>
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-md shadow-red-500/20 text-white transition-transform duration-300 group-hover:scale-110">
                <ArrowDownRight className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">{t.transaksi.totalTerpakai}</p>
              <p className="text-sm font-extrabold text-red-800 tracking-tight leading-tight truncate">{formatRupiah(totalKeluar, true)}</p>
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
          {/* Drawer sheet */}
          <div 
            className="relative w-full max-w-md bg-white rounded-t-[2.5rem] p-6 shadow-2xl animate-slide-up overflow-y-auto max-h-[85%] border-t border-gray-100 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Grab handle indicator */}
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-5 flex-shrink-0" />
            
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <p className="text-xs font-black text-gray-800 uppercase tracking-widest">
                {editingId ? t.transaksi.formTitleEdit : t.transaksi.formTitleNew}
              </p>
              <button 
                onClick={handleCloseForm}
                className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pb-6">
              <div className="flex gap-2">
                {[
                  { value: 'masuk',  label: t.transaksi.typeMasuk,   active: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20' },
                  { value: 'keluar', label: t.transaksi.typeKeluar,  active: 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md shadow-red-500/20' },
                ].map(tx => (
                  <button key={tx.value} type="button"
                    onClick={() => setForm(f => ({ ...f, type: tx.value }))}
                    className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider border transition-all duration-300
                      ${form.type === tx.value ? tx.active + ' border-transparent' : 'bg-gray-50 text-gray-400 border-gray-200/50'}`}>
                    {tx.label}
                  </button>
                ))}
              </div>
              
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.transaksi.labelKategori}</label>
                <select className="input-field rounded-2xl bg-gray-50/50" value={form.kategori}
                  onChange={e => setForm(f => ({ ...f, kategori: e.target.value }))}>
                  {kategoriOptions.map(k => <option key={k}>{k}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.transaksi.labelJumlah}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-black pointer-events-none">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="input-field pl-10 rounded-2xl bg-gray-50/50 font-black text-gray-800 text-sm select-text"
                    placeholder="0"
                    value={form.jumlah}
                    onChange={e => {
                      const raw = e.target.value.replace(/\D/g, '')
                      setForm(f => ({ ...f, jumlah: raw ? formatRibuan(raw) : '' }))
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.transaksi.labelTanggal}</label>
                <input type="date" className="input-field rounded-2xl bg-gray-50/50 select-text"
                  value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))} />
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.transaksi.labelCatatan}</label>
                <input type="text" className="input-field rounded-2xl bg-gray-50/50 select-text" placeholder={t.transaksi.catatanPlaceholder}
                  value={form.catatan} onChange={e => setForm(f => ({ ...f, catatan: e.target.value }))} required />
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">{t.transaksi.labelBukti}</label>
                {form.bukti ? (
                  <div className="relative">
                    <img src={form.bukti} alt="bukti" className="w-full max-h-40 object-contain rounded-2xl border border-gray-100" />
                    <button type="button" onClick={() => setForm(f => ({ ...f, bukti: null }))}
                      className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md">
                      <X className="w-3.5 h-3.5 text-gray-500" />
                    </button>
                  </div>
                ) : (
                  <div onClick={() => fileRef.current.click()}
                    className="border-2 border-dashed border-gray-250 bg-gray-50/30 rounded-2xl p-4
                               flex flex-col items-center gap-2 cursor-pointer hover:border-emerald-300 transition-colors">
                    <Image className="w-5 h-5 text-gray-400" />
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{t.transaksi.uploadBukti}</p>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </div>

              <button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-[10px] tracking-widest uppercase p-4 rounded-2xl active:scale-95 transition-all duration-300 shadow-lg shadow-emerald-500/20 mt-2">
                {editingId ? t.transaksi.simpanEdit : t.transaksi.simpanBaru}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Search & Manage Actions */}
      {transaksi.length > 0 && !showForm && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className="input-field pl-9 select-text" placeholder={t.transaksi.cari}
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
                  <p className="text-[8px] font-black text-gray-450 uppercase tracking-widest px-3 py-1.5 leading-none">{t.transaksi.kelolaKas}</p>
                  
                  {actionMode !== 'none' ? (
                    <button 
                      onClick={() => { setActionMode('none'); setShowMenu(false) }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                    >
                      <X className="w-4 h-4 text-gray-450" />
                      {t.transaksi.selesaiKelola}
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={() => { setActionMode('edit'); setShowMenu(false) }}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                      >
                        <Edit3 className="w-4 h-4 text-emerald-600" />
                        {t.transaksi.ubahTransaksi}
                      </button>
                      <button 
                        onClick={() => { setActionMode('delete'); setShowMenu(false) }}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 active:bg-red-100 flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                        {t.transaksi.hapusTransaksi}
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
                  {actionMode === 'edit' ? t.transaksi.modeUbah : t.transaksi.modeHapus}
                </p>
              </div>
              <button 
                onClick={() => setActionMode('none')}
                className="text-[9px] font-black uppercase tracking-widest bg-emerald-600/20 text-emerald-700 px-3 py-1.5 rounded-xl hover:bg-emerald-600/30 transition-all active:scale-95"
              >
                {t.transaksi.selesai}
              </button>
            </div>
          )}
        </div>
      )}

      {/* List */}
      {transaksi.length === 0 ? (
        <div className="card flex flex-col items-center py-10 gap-3 text-center">
          <PackageOpen className="w-12 h-12 text-gray-300" />
          <div>
            <p className="text-sm font-semibold text-gray-500">{t.transaksi.belumAda}</p>
            <p className="text-xs text-gray-400 mt-1">{t.transaksi.belumAdaSub}</p>
          </div>
        </div>
      ) : sorted.length === 0 ? (
        <div className="card text-center py-6">
          <p className="text-sm text-gray-400">{t.transaksi.tidakAdaHasil} "<span className="font-semibold">{search}</span>"</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(tx => (
            <div key={tx.id} className="card p-4 hover:shadow-card-hover hover:border-gray-200/50 bg-white border border-gray-100 flex items-center gap-3 transition-all duration-200 group">
              <div className={`p-3 rounded-2xl flex-shrink-0 transition-transform duration-300 group-hover:scale-105
                ${tx.type === 'masuk' 
                  ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/10' 
                  : 'bg-red-500/10 text-red-500 border border-red-500/10'}`}>
                {tx.type === 'masuk'
                  ? <ArrowUpRight className="w-4 h-4" />
                  : <ArrowDownRight className="w-4 h-4" />
                }
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-xs font-bold text-gray-800 truncate max-w-[150px] leading-snug">{tx.catatan}</p>
                  <span className="bg-gray-100/80 border border-gray-200/20 text-gray-500 text-[8px] font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider">{tx.kategori}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-gray-400 font-semibold">{formatDate(tx.tanggal)}</span>
                  {tx.bukti && (
                    <>
                      <span className="text-gray-300 text-[9px]">•</span>
                      <button onClick={() => setPreview(tx.bukti)}
                        className="text-[9px] text-emerald-600 font-extrabold hover:text-emerald-700 transition-colors uppercase tracking-wider flex items-center gap-0.5">
                        {t.transaksi.lihatBukti}
                      </button>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3 flex-shrink-0">
                {actionMode === 'none' && (
                  <p className={`text-xs font-black tracking-tight
                    ${tx.type === 'masuk' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {tx.type === 'masuk' ? '+' : '-'}{formatRupiah(tx.jumlah, true)}
                  </p>
                )}
                
                {actionMode === 'edit' && (
                  <button 
                    onClick={() => handleStartEdit(tx)} 
                    className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-100/50 transition-all duration-200 active:scale-90 flex items-center justify-center"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}

                {actionMode === 'delete' && (
                  <button 
                    onClick={() => handleDelete(tx.id)} 
                    className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-100/50 transition-all duration-200 active:scale-90 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview bukti */}
      {preview && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}>
          <div className="bg-white rounded-2xl p-3 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm font-bold text-gray-700">{t.transaksi.buktiStruk}</p>
              <button onClick={() => setPreview(null)}><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <img src={preview} alt="struk" className="w-full rounded-xl" />
          </div>
        </div>
      )}

    </div>
  )
}
