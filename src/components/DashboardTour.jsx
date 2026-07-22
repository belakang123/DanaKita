import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight } from 'lucide-react'

const TOUR_STEPS = [
  {
    title: '💰 Saldo Kas Bersih',
    desc: 'Menampilkan rangkuman total dana kas bersih yayasan saat ini. Angka ini didapatkan otomatis dari (Total Pemasukan - Total Pengeluaran).',
    element: 'Hero Saldo Kas',
    selector: 'hero-saldo'
  },
  {
    title: '⚡ Navigasi Cepat',
    desc: 'Gunakan 4 tombol jalan pintas interaktif ini untuk Catat Transaksi, Kelola Divisi Anggaran, Database Donatur, dan Menu Cetak Laporan PDF.',
    element: 'Panel Pintasan',
    selector: 'action-grid'
  },
  {
    title: '📈 Grafik Tren Kas',
    desc: 'Visualisasi grafik interaktif untuk membandingkan Pemasukan (hijau) & Pengeluaran (merah) 5 bulan terakhir. Klik "Layar Penuh" untuk analisis harian.',
    element: 'Grafik Tren Kas',
    selector: 'tren-grafik'
  },
  {
    title: '🛡️ Kontrol Anggaran',
    desc: 'Pengawas pengeluaran otomatis divisi. Status anggaran akan berubah dari Aman, Waspada, ke Kritis bila pengeluaran bulanan divisi mendekati limit.',
    element: 'Kesehatan Divisi',
    selector: 'anggaran-divisi'
  },
  {
    title: '🕒 Aktivitas Terkini',
    desc: 'Umpan pencatatan log aktivitas kas terbaru yang mencatat detail nominal, waktu, kategori divisi, serta keterangan catatan kas secara real-time.',
    element: 'Log Aktivitas Kas',
    selector: 'aktivitas-terkini'
  }
]

export default function DashboardTour({ isOpen, onClose }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [highlightStyle, setHighlightStyle] = useState(null)

  useEffect(() => {
    if (!isOpen) return

    const activeStep = TOUR_STEPS[currentStep]
    const element = document.querySelector(`[data-tour="${activeStep.selector}"]`)
    const container = document.querySelector('main') // Scrolling main container in AppLayout.jsx
    
    if (element && container) {
      // Get initial rects
      const rect = element.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()
      
      // Set initial highlight style immediately
      setHighlightStyle({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height
      })

      // Calculate the target scroll position inside the container to align element beautifully
      // exactly 16px below the top of the main scrollable layout container
      const targetScrollTop = rect.top - containerRect.top + container.scrollTop - 16
      
      // Perform manual gradual smooth scrolling with continuous coordinate tracking
      const startScrollTop = container.scrollTop
      const difference = targetScrollTop - startScrollTop
      const startTime = performance.now()
      const duration = 750 // 750ms duration for comfortable premium speed
      
      let animationFrameId;

      const animateScroll = (currentTime) => {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)

        // Cubic ease-out curve for extremely smooth deceleration
        const easeProgress = 1 - Math.pow(1 - progress, 3)
        
        // Scroll the parent container
        container.scrollTop = startScrollTop + difference * easeProgress

        // Track and update targeted element rect in viewport dynamically during scroll!
        const currentRect = element.getBoundingClientRect()
        setHighlightStyle({
          top: currentRect.top,
          left: currentRect.left,
          width: currentRect.width,
          height: currentRect.height
        })

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(animateScroll)
        }
      }

      animationFrameId = requestAnimationFrame(animateScroll)

      return () => {
        cancelAnimationFrame(animationFrameId)
      }
    }
  }, [currentStep, isOpen])

  if (!isOpen) return null

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(s => s + 1)
    } else {
      setCurrentStep(0)
      onClose()
    }
  }

  const handleSkip = () => {
    setCurrentStep(0)
    onClose()
  }

  const activeStep = TOUR_STEPS[currentStep]

  return createPortal(
    <>
      {/* Dynamic Cinematic Spotlight Element (uses fixed coordinates for viewport tracking) */}
      {highlightStyle && (
        <div 
          className="fixed rounded-[2rem] border-2 border-emerald-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.65)] pointer-events-none transition-all duration-300 z-[99997] transform-gpu"
          style={{
            top: highlightStyle.top - 6,
            left: highlightStyle.left - 6,
            width: highlightStyle.width + 12,
            height: highlightStyle.height + 12,
          }}
        />
      )}

      {/* Fullscreen Overlay click-blocker to prevent background touches */}
      <div className="fixed inset-0 z-[99996] pointer-events-auto bg-transparent" />

      {/* Floating Tutorial Card Container (Permanently Locked at the bottom for perfect stability) */}
      <div className="fixed inset-x-0 bottom-0 z-[99999] p-5 pb-8 pointer-events-none select-none">
        
        {/* Spacious, premium card matching onboarding style */}
        <div className="bg-gradient-to-br from-emerald-950/95 via-emerald-900/95 to-teal-950/95 backdrop-blur-md border border-emerald-500/20 rounded-[2rem] p-6 shadow-2xl max-w-sm w-full mx-auto space-y-4.5 text-white pointer-events-auto animate-slide-up">
          
          {/* Top Row: Navigation status */}
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">
              Langkah {currentStep + 1} dari {TOUR_STEPS.length}
            </span>
            
            <span className="text-[8px] font-black bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3 py-1 rounded-full uppercase tracking-wider">
              {activeStep.element}
            </span>
          </div>

          {/* Spacious premium title */}
          <h4 className="text-base font-black text-white tracking-tight leading-tight">
            {activeStep.title}
          </h4>

          {/* Comfortable & beautiful description */}
          <p className="text-xs text-emerald-100/80 font-medium leading-relaxed min-h-[4rem] flex items-center">
            {activeStep.desc}
          </p>

          {/* Premium Progress Bar Line */}
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-300"
              style={{ width: `${((currentStep + 1) / TOUR_STEPS.length) * 100}%` }}
            />
          </div>

          {/* Spacious Actions Footer */}
          <div className="flex items-center justify-between pt-2.5">
            <button 
              onClick={handleSkip}
              className="text-[10px] font-black uppercase tracking-wider text-white/50 hover:text-white px-3 py-2 active:scale-95 transition-all whitespace-nowrap"
            >
              Lewati
            </button>
            
            <button 
              onClick={handleNext}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 border border-emerald-400/20 text-white text-[10px] font-black uppercase tracking-wider px-5 py-3 rounded-2xl active:scale-95 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>{currentStep === TOUR_STEPS.length - 1 ? 'Selesai 🎉' : 'Lanjut'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>
    </>,
    document.body
  )
}
