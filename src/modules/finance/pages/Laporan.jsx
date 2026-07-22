import { useState, useRef, useEffect } from 'react'
import { Download, CalendarRange, FileText, Trash2, TrendingUp, TrendingDown, User, ImagePlus, X } from 'lucide-react'
import useLocalStorage from '../../../hooks/useLocalStorage'
import { formatRupiah, formatDate } from '../../../utils/currency'
import Modal from '../../../components/Modal'
import appIcon from '../../../assets/logo.png'
import { useTranslation } from '../../../context/LanguageContext'

// ── Helper: load image as base64 ─────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ── Helper: load image element from dataURL ───────────────────────────────────
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

async function generatePDF(transaksi, range, namaYayasan, namaPenanggungJawab, jabatan, logoBase64, ttdBase64) {
  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.width

  // ── Header laporan ──────────────────────────────────────────────
  doc.setFillColor(16, 185, 129)
  doc.rect(0, 0, 210, 38, 'F')

  let textOffsetX = 14
  let logoW = 0

  if (logoBase64) {
    try {
      const img = await loadImage(logoBase64)
      const ratio = img.width / img.height
      const logoH = 22
      logoW = logoH * ratio
      const logoX = pageW - 14 - logoW
      doc.addImage(logoBase64, 'PNG', logoX, 8, logoW, logoH)
    } catch (_) { /* abaikan jika logo gagal */ }
  }

  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(255, 255, 255)
  doc.text('LAPORAN KEUANGAN', textOffsetX, 13)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(namaYayasan || 'Organisasi / Lembaga DanaKita', textOffsetX, 20)
  doc.text(`Periode: ${range}`, textOffsetX, 26)

  doc.setFontSize(8)
  doc.setTextColor(200, 255, 220)
  doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}`, textOffsetX, 32)

  // ── Ringkasan ───────────────────────────────────────────────────
  const totalMasuk  = transaksi.filter(t => t.type === 'masuk').reduce((s, t) => s + t.jumlah, 0)
  const totalKeluar = transaksi.filter(t => t.type === 'keluar').reduce((s, t) => s + t.jumlah, 0)
  const saldo       = totalMasuk - totalKeluar

  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(30, 30, 30)
  doc.text('Ringkasan Keuangan', 14, 48)

  autoTable(doc, {
    startY: 52,
    head: [['Keterangan', 'Jumlah']],
    body: [
      ['Total Pemasukan',  formatRupiah(totalMasuk)],
      ['Total Pengeluaran', formatRupiah(totalKeluar)],
      ['Saldo Akhir',      formatRupiah(saldo)],
    ],
    styles: { fontSize: 9, cellPadding: 3.5 },
    headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' },
    columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'right' } },
    alternateRowStyles: { fillColor: [245, 255, 250] },
  })

  // ── Rincian transaksi ───────────────────────────────────────────
  const sorted = [...transaksi].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))

  if (sorted.length > 0) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 30, 30)
    doc.text('Rincian Transaksi', 14, doc.lastAutoTable.finalY + 10)

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 14,
      head: [['No', 'Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Jumlah']],
      body: sorted.map((t, i) => [
        i + 1,
        formatDate(t.tanggal),
        t.type === 'masuk' ? 'Pemasukan' : 'Pengeluaran',
        t.kategori || '-',
        t.catatan || '-',
        (t.type === 'masuk' ? '+' : '-') + formatRupiah(t.jumlah),
      ]),
      styles: { fontSize: 7.5, cellPadding: 2.5 },
      headStyles: { fillColor: [71, 85, 105], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        5: { halign: 'right' },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 2) {
          const t = sorted[data.row.index]
          if (t?.type === 'masuk') {
            data.cell.styles.textColor = [5, 150, 105]
            data.cell.styles.fontStyle = 'bold'
          } else if (t?.type === 'keluar') {
            data.cell.styles.textColor = [220, 38, 38]
            data.cell.styles.fontStyle = 'bold'
          }
        }
      },
    })
  }

  // ── Blok Pengesahan / Tanda Tangan ──────────────────────────────
  if (namaPenanggungJawab) {
    const lastY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 52
    const signY = lastY + 14

    const pageH = doc.internal.pageSize.height
    const needNewPage = signY + 50 > pageH - 14
    if (needNewPage) doc.addPage()

    const blockY = needNewPage ? 20 : signY

    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 30, 30)

    const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    doc.text(`..............., ${today}`, pageW - 14, blockY, { align: 'right' })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(jabatan || 'Penanggung Jawab / Bendahara', pageW - 14, blockY + 6, { align: 'right' })

    if (ttdBase64) {
      try {
        const ttdImg = await loadImage(ttdBase64)
        const ttdRatio = ttdImg.width / ttdImg.height
        const ttdH = 18
        const ttdW = Math.min(ttdH * ttdRatio, 55)
        const ttdX = pageW - 14 - ttdW
        doc.addImage(ttdBase64, 'PNG', ttdX, blockY + 9, ttdW, ttdH)
      } catch (_) { /* abaikan */ }
    }

    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text(namaPenanggungJawab, pageW - 14, blockY + 32, { align: 'right' })
    doc.setDrawColor(80, 80, 80)
    const nameW = doc.getTextWidth(namaPenanggungJawab)
    doc.line(pageW - 14 - nameW - 4, blockY + 33, pageW - 14, blockY + 33)
  }

  // ── Footer ──────────────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(7.5)
    doc.setTextColor(160)
    const pageH = doc.internal.pageSize.height
    const w = doc.internal.pageSize.width
    doc.text(`Halaman ${i} dari ${totalPages}`, w / 2, pageH - 8, { align: 'center' })
    doc.text('Dokumen ini digenerate otomatis oleh Sistem Keuangan DanaKita', 14, pageH - 8)
  }

  const filename = `Laporan-Keuangan-${new Date().toISOString().slice(0, 10)}.pdf`
  if (window.Android && typeof window.Android.savePdf === 'function') {
    const pdfDataUrl = doc.output('datauristring')
    const b64 = pdfDataUrl.split(',')[1]
    window.Android.savePdf(b64, filename)
  } else {
    doc.save(filename)
  }
}

// ── Komponen upload gambar kecil ─────────────────────────────────────────────
function ImageUploader({ label, preview, onSelect, onRemove, accept = 'image/*', hint, pickLabel }) {
  const inputRef = useRef()
  return (
    <div>
      <label className="form-label flex items-center gap-1.5">
        <ImagePlus className="w-3.5 h-3.5" /> {label}
      </label>
      {hint && <p className="text-[10px] text-gray-400 mb-1.5">{hint}</p>}

      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt={label}
            className="h-16 max-w-[160px] object-contain rounded-lg border border-gray-200 bg-gray-50 p-1"
          />
          <button
            type="button"
            onClick={onRemove}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-gray-300
                     text-xs text-gray-500 hover:border-emerald-400 hover:text-emerald-600
                     hover:bg-emerald-50 transition-all active:scale-95"
        >
          <ImagePlus className="w-4 h-4" />
          {pickLabel}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          const b64 = await fileToBase64(file)
          onSelect(b64)
          e.target.value = ''
        }}
      />
    </div>
  )
}

// ── Halaman Utama ─────────────────────────────────────────────────────────────
export default function FinanceLaporan() {
  const [transaksi]       = useLocalStorage('finance_transaksi', [])
  const { t } = useTranslation()
  const [range, setRange] = useState(() =>
    new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  )
  const [namaYayasan, setNamaYayasan]             = useState('')
  const [namaPenanggungJawab, setNamaPenanggungJawab] = useState('')
  const [jabatan, setJabatan]                     = useState(t.laporan.jabatanDefault)
  const [logoBase64, setLogoBase64]               = useState(appIcon)
  const [ttdBase64, setTtdBase64]                 = useState(null)
  const [loading, setLoading] = useState(false)
  const [modal, setModal]     = useState(null)

  useEffect(() => {
    const requested = localStorage.getItem('danakita_notif_requested')
    if (!requested) {
      if (window.Android && typeof window.Android.requestNotificationPermission === 'function') {
        window.Android.requestNotificationPermission()
      }
      localStorage.setItem('danakita_notif_requested', 'true')
    }
  }, [])

  const totalMasuk  = transaksi.filter(tx => tx.type === 'masuk').reduce((s, tx) => s + tx.jumlah, 0)
  const totalKeluar = transaksi.filter(tx => tx.type === 'keluar').reduce((s, tx) => s + tx.jumlah, 0)
  const saldo       = totalMasuk - totalKeluar

  const handleExport = async () => {
    if (transaksi.length === 0) {
      setModal({ type: 'alert', title: t.laporan.belumAdaModal, message: t.laporan.belumAdaModalMsg })
      return
    }
    setLoading(true)
    try {
      await generatePDF(transaksi, range, namaYayasan, namaPenanggungJawab, jabatan, logoBase64, ttdBase64)
      setModal({ type: 'success', title: t.laporan.suksesTitle, message: t.laporan.suksesMsg })
    } catch (e) {
      console.error(e)
      setModal({ type: 'alert', title: t.laporan.gagalTitle, message: t.laporan.gagalMsg })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setModal({
      type: 'danger',
      title: t.laporan.hapusSemuaTitle,
      message: t.laporan.hapusSemuaMsg,
      onConfirm: () => {
        localStorage.removeItem('finance_transaksi')
        localStorage.removeItem('finance_kategori')
        localStorage.removeItem('finance_donatur')
        window.location.reload()
      },
    })
  }

  return (
    <div className="px-4 pt-5 space-y-4 animate-slide-up">

      <Modal
        isOpen={!!modal}
        type={modal?.type}
        title={modal?.title}
        message={modal?.message}
        confirmLabel={t.laporan.hapusSemua2}
        onConfirm={modal?.onConfirm}
        onClose={() => setModal(null)}
      />

      <div>
        <h2 className="text-base font-bold text-gray-800">{t.laporan.title}</h2>
        <p className="text-xs text-gray-400">{t.laporan.subtitle}</p>
      </div>

      {/* Ringkasan finansial */}
      {transaksi.length === 0 ? (
        <div className="card flex flex-col items-center py-10 gap-3 text-center">
          <FileText className="w-12 h-12 text-gray-300" />
          <div>
            <p className="text-sm font-semibold text-gray-500">{t.laporan.belumAda}</p>
            <p className="text-xs text-gray-400 mt-1">{t.laporan.belumAdaSub}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="card border-l-4 border-emerald-400">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">{t.laporan.ringkasanKeseluruhan}</p>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-sm text-gray-600">
                  <TrendingUp className="w-4 h-4 text-emerald-500" /> {t.laporan.totalPemasukan}
                </span>
                <span className="text-sm font-bold text-emerald-600">{formatRupiah(totalMasuk)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-sm text-gray-600">
                  <TrendingDown className="w-4 h-4 text-red-500" /> {t.laporan.totalPengeluaran}
                </span>
                <span className="text-sm font-bold text-red-500">{formatRupiah(totalKeluar)}</span>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
                <span className="text-sm font-bold text-gray-700">{t.laporan.saldoAkhir}</span>
                <span className={`text-base font-extrabold ${saldo >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {formatRupiah(saldo)}
                </span>
              </div>
            </div>
          </div>

          {/* Preview transaksi */}
          <div className="card">
            <p className="text-sm font-bold text-gray-700 mb-3">
              {t.laporan.previewData} <span className="badge-green ml-1">{transaksi.length} {t.laporan.transaksi}</span>
            </p>
            <div className="divide-y divide-gray-50 max-h-52 overflow-y-auto">
              {[...transaksi]
                .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
                .map(tx => (
                  <div key={tx.id} className="py-2 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-medium text-gray-700 truncate max-w-[160px]">{tx.catatan}</p>
                      <p className="text-gray-400">{formatDate(tx.tanggal)} · {tx.kategori}</p>
                    </div>
                    <span className={`font-bold ${tx.type === 'masuk' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {tx.type === 'masuk' ? '+' : '-'}{formatRupiah(tx.jumlah, true)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}

      {/* ── Konfigurasi PDF ─────────────────────────────────────── */}
      <div className="card space-y-4">
        <p className="text-sm font-bold text-gray-700">{t.laporan.konfigurasi}</p>

        {/* Nama Organisasi */}
        <div>
          <label className="form-label">{t.laporan.namaOrg}</label>
          <input className="input-field" placeholder={t.laporan.namaOrgPlaceholder}
            value={namaYayasan} onChange={e => setNamaYayasan(e.target.value)} />
        </div>

        {/* Periode */}
        <div>
          <label className="form-label flex items-center gap-1.5">
            <CalendarRange className="w-3.5 h-3.5" /> {t.laporan.periode}
          </label>
          <input className="input-field" value={range}
            onChange={e => setRange(e.target.value)}
            placeholder={t.laporan.periodePlaceholder} />
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 pt-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" /> {t.laporan.pengesahan}
          </p>

          {/* Nama Penanggung Jawab */}
          <div className="space-y-3">
            <div>
              <label className="form-label">{t.laporan.namaPJ}</label>
              <input className="input-field" placeholder={t.laporan.namaPJPlaceholder}
                value={namaPenanggungJawab} onChange={e => setNamaPenanggungJawab(e.target.value)} />
            </div>

            {/* Jabatan */}
            <div>
              <label className="form-label">{t.laporan.jabatan}</label>
              <input className="input-field" placeholder={t.laporan.jabatanPlaceholder}
                value={jabatan} onChange={e => setJabatan(e.target.value)} />
            </div>

            {/* Upload Logo & TTD berdampingan */}
            <div className="grid grid-cols-2 gap-3">
              <ImageUploader
                label={t.laporan.logoOrg}
                hint={t.laporan.logoHint}
                preview={logoBase64}
                onSelect={setLogoBase64}
                onRemove={() => setLogoBase64(null)}
                pickLabel={t.laporan.pilihGambar}
              />
              <ImageUploader
                label={t.laporan.ttd}
                hint={t.laporan.ttdHint}
                preview={ttdBase64}
                onSelect={setTtdBase64}
                onRemove={() => setTtdBase64(null)}
                pickLabel={t.laporan.pilihGambar}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Export button */}
      <button onClick={handleExport} disabled={loading || transaksi.length === 0}
        className={`w-full py-3 text-base flex items-center justify-center gap-2 rounded-xl font-semibold transition-all
          ${transaksi.length === 0
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'btn-emerald'
          }`}>
        {loading
          ? <><span className="animate-spin inline-block">⏳</span> {t.laporan.membuatPdf}</>
          : <><Download className="w-5 h-5" /> {t.laporan.ekspor}</>
        }
      </button>

      {transaksi.length > 0 && (
        <p className="text-center text-xs text-gray-400 pb-2">
          {t.laporan.fileTersimpan}
        </p>
      )}

      {/* ── ZONA BERBAHAYA ──────────────────────────────── */}
      <div className="card border border-red-100 mt-2">
        <p className="text-xs font-bold text-red-400 uppercase tracking-wide mb-2">{t.laporan.zonaBerbahaya}</p>
        <p className="text-xs text-gray-400 mb-3">
          {t.laporan.zonaSub}
        </p>
        <button onClick={handleReset}
          className="w-full py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold
                     flex items-center justify-center gap-2 hover:bg-red-50 transition-all active:scale-95">
          <Trash2 className="w-4 h-4" />
          {t.laporan.hapusSemua}
        </button>
      </div>

    </div>
  )
}
