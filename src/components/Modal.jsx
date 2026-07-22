import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, Info, CheckCircle } from 'lucide-react'

/**
 * Modal konfirmasi / notifikasi kustom
 * Props:
 *  - isOpen: boolean
 *  - type: 'confirm' | 'alert' | 'danger'
 *  - title: string
 *  - message: string
 *  - confirmLabel: string (default: 'Ya, Lanjutkan')
 *  - cancelLabel: string (default: 'Batal')
 *  - onConfirm: () => void
 *  - onClose: () => void
 */
export default function Modal({
  isOpen,
  type = 'confirm',
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  onConfirm,
  onClose,
}) {
  // Tutup dengan tombol back hardware Android (escape)
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const icons = {
    danger:  <div className="p-3 bg-red-50 rounded-2xl"><AlertTriangle className="w-6 h-6 text-red-500" /></div>,
    confirm: <div className="p-3 bg-amber-50 rounded-2xl"><AlertTriangle className="w-6 h-6 text-amber-500" /></div>,
    alert:   <div className="p-3 bg-blue-50 rounded-2xl"><Info className="w-6 h-6 text-blue-500" /></div>,
    success: <div className="p-3 bg-emerald-50 rounded-2xl"><CheckCircle className="w-6 h-6 text-emerald-500" /></div>,
  }

  const confirmBtnClass = {
    danger:  'bg-red-500 hover:bg-red-600 text-white',
    confirm: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    alert:   'bg-blue-500 hover:bg-blue-600 text-white',
    success: 'bg-emerald-500 hover:bg-emerald-600 text-white',
  }

  return createPortal(
    // Backdrop
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Sheet card — slide up dari bawah */}
      <div
        className="w-full max-w-md bg-white rounded-t-3xl px-5 pt-6 pb-8 animate-slide-up
                   shadow-[0_-8px_40px_rgba(0,0,0,0.15)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />

        <div className="flex items-start gap-4 mb-5">
          {icons[type] ?? icons.confirm}
          <div className="flex-1 min-w-0">
            {title && (
              <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
            )}
            {message && (
              <p className="text-sm text-gray-500 leading-relaxed">{message}</p>
            )}
          </div>
        </div>

        {/* Tombol aksi */}
        <div className="flex flex-col gap-2.5">
          {onConfirm && (
            <button
              onClick={() => { onConfirm(); onClose?.() }}
              className={`w-full py-3 rounded-xl text-sm font-bold transition-all active:scale-95
                ${confirmBtnClass[type] ?? confirmBtnClass.confirm}`}
            >
              {confirmLabel}
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold text-gray-500
                       bg-gray-100 hover:bg-gray-200 transition-all active:scale-95"
          >
            {type === 'alert' || !onConfirm ? 'Tutup' : cancelLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
