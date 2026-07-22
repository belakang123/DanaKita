import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Info, CircleHelp, ShieldCheck, ArrowLeft, ChevronDown, Check,
  Database, Lock, Smartphone, Heart, Landmark, Globe, CheckCircle2,
} from 'lucide-react'
import { useTranslation, LANGUAGES } from '../../../context/LanguageContext'

export default function FinanceTentang() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('about')
  const [openFaq, setOpenFaq] = useState(null)
  const [langApplied, setLangApplied] = useState(false)
  const { t, lang, changeLang } = useTranslation()

  const handleChangeLang = (code) => {
    changeLang(code)
    setLangApplied(true)
    setTimeout(() => setLangApplied(false), 2000)
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-gray-50 overflow-hidden select-none">
      {/* ── HEADER ────────────────────────────────────────────── */}
      <header className="flex-shrink-0 z-40 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 shadow-md text-white px-5 pt-8 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-2xl bg-white/15 hover:bg-white/25 transition-all active:scale-95 shadow-inner"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-base font-extrabold leading-tight tracking-tight">{t.tentang.headerTitle}</h1>
            <p className="text-[11px] text-white/80 font-medium">{t.tentang.headerSub}</p>
          </div>
        </div>

        {/* ── TAB NAVIGATION ───────────────────────────────────── */}
        <div className="flex gap-1.5 mt-4 p-1 bg-white/15 backdrop-blur-md rounded-2xl border border-white/20 shadow-inner overflow-x-auto scrollbar-none">
          {[
            { id: 'about',    label: t.tentang.tabTentang, Icon: Info },
            { id: 'help',     label: t.tentang.tabBantuan, Icon: CircleHelp },
            { id: 'privacy',  label: t.tentang.tabPrivasi, Icon: ShieldCheck },
            { id: 'language', label: t.tentang.tabBahasa,  Icon: Globe },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all
                ${activeTab === tab.id
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
            >
              <tab.Icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── CONTENT AREA ──────────────────────────────────────── */}
      <main className="flex-1 w-full overflow-y-auto overscroll-contain bg-gray-50 px-4 pt-5 pb-20">
        <div className="max-w-md mx-auto w-full space-y-4">
        
          {/* ── TAB 1: TENTANG APLIKASI ─────────────────────────── */}
          {activeTab === 'about' && (
            <div className="space-y-4 animate-slide-up">
              <div className="card text-center py-8 relative overflow-hidden bg-gradient-to-br from-white to-emerald-50/30">
                <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full bg-emerald-400/10 blur-xl pointer-events-none" />
                
                <div className="w-20 h-20 rounded-[1.75rem] mx-auto flex items-center justify-center shadow-[0_10px_25px_-4px_rgba(16,185,129,0.3)] mb-4 bg-gradient-to-br from-emerald-500 to-teal-600 border border-emerald-400">
                  <Landmark className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-xl font-black text-gray-800 tracking-tight">DanaKita</h2>
                <p className="text-xs text-emerald-600 font-bold tracking-widest uppercase mt-0.5">{t.tentang.appTagline}</p>
                <p className="text-xs text-gray-500 mt-3 leading-relaxed px-4">
                  {t.tentang.appDesc}
                </p>
              </div>

            <div className="card space-y-3">
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <Heart className="w-4 h-4 text-emerald-600" /> {t.tentang.keunggulanTitle}
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                {t.tentang.keunggulan.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-2xl bg-gray-50/80 border border-gray-100">
                    <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-gray-800">{item.title}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5 leading-normal">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center py-4 text-xs text-gray-400 font-medium">
              <p>{t.tentang.versi}</p>
              <p className="mt-1">{t.tentang.hak}</p>
            </div>
          </div>
        )}

        {/* ── TAB 2: BANTUAN & FAQ ────────────────────────────── */}
        {activeTab === 'help' && (
          <div className="space-y-4 animate-slide-up">
            <div className="card bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5">
              <h3 className="text-base font-extrabold mb-1">{t.tentang.pusatBantuan}</h3>
              <p className="text-xs text-white/80 leading-relaxed">
                {t.tentang.pusatBantuanDesc}
              </p>
            </div>

            <div className="space-y-2.5">
              {t.tentang.faqs.map((faq, i) => {
                const isOpen = openFaq === i
                return (
                  <div key={i} className="card !p-4 transition-all duration-300">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between text-left font-bold text-xs text-gray-800 gap-3"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                    </button>
                    {isOpen && (
                      <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100 leading-relaxed animate-fade-in">
                        {faq.a}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── TAB 3: KEBIJAKAN PRIVASI ────────────────────────── */}
        {activeTab === 'privacy' && (
          <div className="space-y-4 animate-slide-up">
            <div className="card text-center py-6 bg-emerald-50/50 border-emerald-100/80">
              <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
              <h2 className="text-base font-bold text-gray-800">{t.tentang.privasiTitle}</h2>
              <p className="text-xs text-gray-500 mt-1 px-2">
                {t.tentang.privasiSub}
              </p>
            </div>

            <div className="card space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-emerald-100/50 text-emerald-600 rounded-2xl flex-shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 mb-0.5">{t.tentang.offlineTitle}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {t.tentang.offlineDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-emerald-100/50 text-emerald-600 rounded-2xl flex-shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 mb-0.5">{t.tentang.tanpaDataTitle}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {t.tentang.tanpaDataDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 bg-emerald-100/50 text-emerald-600 rounded-2xl flex-shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 mb-0.5">{t.tentang.izinTitle}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {t.tentang.izinDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: PILIH BAHASA ──────────────────────────────── */}
        {activeTab === 'language' && (
          <div className="space-y-4 animate-slide-up">

            {/* Header card */}
            <div className="card bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 text-white p-6 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-white/5 pointer-events-none" />
              <div className="absolute -right-2 -top-6 w-20 h-20 rounded-full bg-white/5 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-emerald-100/80 uppercase tracking-widest leading-none mb-1">{t.tentang.bahasaAktif}</p>
                    <p className="text-base font-black text-white leading-tight">
                      {LANGUAGES.find(l => l.code === lang)?.flag} {LANGUAGES.find(l => l.code === lang)?.name}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-emerald-100/80 leading-relaxed">{t.tentang.pilihBahasa}</p>
              </div>
            </div>

            {/* Notifikasi sukses */}
            {langApplied && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 rounded-2xl px-4 py-3 animate-slide-up">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <p className="text-xs font-bold text-emerald-700">{t.tentang.bahasaDiterapkan}</p>
              </div>
            )}

            {/* Daftar bahasa */}
            <div className="space-y-2.5">
              {LANGUAGES.map((language) => {
                const isActive = lang === language.code
                return (
                  <button
                    key={language.code}
                    onClick={() => handleChangeLang(language.code)}
                    className={`w-full flex items-center gap-4 p-4 rounded-3xl border-2 transition-all duration-300 active:scale-[0.98] text-left
                      ${isActive
                        ? 'border-emerald-500 bg-emerald-50/80 shadow-md shadow-emerald-500/10'
                        : 'border-gray-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/30 shadow-sm'
                      }`}
                  >
                    {/* Flag emoji */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 transition-all duration-300
                      ${isActive
                        ? 'bg-emerald-500/15 shadow-inner'
                        : 'bg-gray-50 border border-gray-100'
                      }`}>
                      {language.flag}
                    </div>

                    {/* Language name */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-black tracking-tight transition-colors
                        ${isActive ? 'text-emerald-700' : 'text-gray-800'}`}>
                        {language.name}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                        {language.code.toUpperCase()}
                      </p>
                    </div>

                    {/* Active indicator */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300
                      ${isActive
                        ? 'bg-emerald-500 shadow-md shadow-emerald-500/30'
                        : 'bg-gray-100 border border-gray-200'
                      }`}>
                      {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </button>
                )
              })}
            </div>

          </div>
        )}

        </div>
      </main>
    </div>
  )
}
