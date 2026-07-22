import { useState } from 'react'
import { Wallet, ShieldCheck, FileText, ArrowRight, Sparkles } from 'lucide-react'
import { useTranslation } from '../../../context/LanguageContext'

const SLIDE_ICONS = [Wallet, ShieldCheck, FileText]
const SLIDE_ICON_STYLES = [
  { iconColor: 'text-emerald-400', iconBg: 'bg-emerald-500/10' },
  { iconColor: 'text-teal-400',    iconBg: 'bg-teal-500/10'    },
  { iconColor: 'text-amber-400',   iconBg: 'bg-amber-500/10'   },
]

export default function WelcomePage({ onComplete }) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const { t } = useTranslation()

  const slides = t.welcome.slides.map((s, i) => ({
    ...s,
    Icon: SLIDE_ICONS[i],
    ...SLIDE_ICON_STYLES[i],
  }))

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(s => s + 1)
    } else {
      onComplete()
    }
  }

  const activeSlide = slides[currentSlide]
  const SlideIcon = activeSlide.Icon

  return (
    <div className="fixed inset-0 z-[99999] flex flex-col justify-between bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white p-6 select-none animate-fade-in transform-gpu">
      
      {/* Top Header Row with Skip button */}
      <div className="flex items-center justify-between pt-4">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-emerald-500/20 border border-emerald-500/20 text-emerald-400">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <span className="text-[10px] font-black tracking-widest text-emerald-300 uppercase">DanaKita</span>
        </div>
        
        {currentSlide < slides.length - 1 && (
          <button 
            onClick={onComplete}
            className="text-[10px] font-black tracking-widest text-white/50 hover:text-white uppercase transition-colors px-3 py-1.5 rounded-full hover:bg-white/5 active:scale-95"
          >
            {t.welcome.skip}
          </button>
        )}
      </div>

      {/* Slide Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-8 max-w-sm mx-auto">
        {/* Animated Glowing Icon Ring */}
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-[2.5rem] bg-emerald-500/20 blur-xl scale-125 animate-pulse" />
          <div className={`relative w-20 h-20 rounded-[2rem] ${activeSlide.iconBg} border border-white/10 flex items-center justify-center shadow-2xl`}>
            <SlideIcon className={`w-9 h-9 ${activeSlide.iconColor}`} />
          </div>
        </div>

        {/* Captions */}
        <div className="space-y-3.5 px-2 animate-slide-up transform-gpu">
          <span className="inline-block text-[10px] font-black uppercase tracking-[0.25em] text-emerald-400">
            {activeSlide.tagline}
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white leading-tight">
            {activeSlide.title}
          </h1>
          <p className="text-xs text-emerald-100/70 font-medium leading-relaxed">
            {activeSlide.desc}
          </p>
        </div>
      </div>

      {/* Bottom Area: Slide indicators & Actions */}
      <div className="space-y-6 pb-6 w-full mx-auto">
        
        {/* Step dots */}
        <div className="flex items-center justify-center gap-2">
          {slides.map((_, idx) => (
            <div 
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300
                ${idx === currentSlide 
                  ? 'w-6 bg-emerald-400 shadow-md shadow-emerald-400/20' 
                  : 'w-1.5 bg-white/20'}`}
            />
          ))}
        </div>

        {/* Action Button */}
        <button 
          onClick={handleNext}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-xs tracking-widest uppercase py-4 rounded-2xl active:scale-97 transition-all duration-300 shadow-lg shadow-emerald-500/20 border border-emerald-400/20 flex items-center justify-center gap-2"
        >
          <span>{currentSlide === slides.length - 1 ? t.welcome.start : t.welcome.next}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>

    </div>
  )
}
