import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Delete,
  Lock,
  Heart,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Play,
  Pause,
  Music,
} from 'lucide-react';

// Edit teks, tanggal/label, dan path foto momen kalian di sini
const STORY_SLIDES = [
  {
    id: 1,
    tag: 'Bagian 01 • Pembuka',
    title: 'Hai sayangku, lagi sibuk banget yah?',
    text: 'Kalau halaman ini terbuka, berarti sayang masih ingat tanggal lahir sayang sendiri hehehe. Coba nyalakan musiknya di pojok kanan atas dulu biar lebih santai bacanya sayangku.',
    image: '/assets/foto1.png',
    caption: 'Salah satu momen favorit kita',
    bgColor: '#FFFFFF',
    accent: '#FFD166',
  },
  {
    id: 2,
    tag: 'Bagian 02 • Tentang Jarak',
    title: 'LDR itu nggak selalu gampang.',
    text: 'Di sela sibukmu di sana dan shift panjangku di sini, tetap ada satu ruang kecil buat cerita-cerita sederhana kita sambil nunggu hari di mana layar HP ini nggak lagi jadi perantara.',
    image: '/assets/foto2.png',
    caption: 'Kapan bisa duduk bareng lagi?',
    bgColor: '#FFFDF7',
    accent: '#A8DADC',
  },
  {
    id: 3,
    tag: 'Bagian 03 • Rasa Kangen',
    title: 'Intinya cuma satu: aku kangen.',
    text: 'Jarak cuma memisahkan tempat kita berdiri sekarang, bukan alasan buat berhenti saling menunggu. Aku kangen semua hal sederhana yang cuma terasa pas kalau ada kamu sayangku.',
    image: '/assets/foto3.png',
    caption: 'Disimpan baik-baik sampai ketemu lagi',
    bgColor: '#FFFFFF',
    accent: '#FF6B6B',
  },
  {
    id: 4,
    tag: 'Bagian 04 • Penutup',
    title: 'Jaga kesehatan ya di sana sayangku cintaku.',
    text: 'Jangan telat makan, istirahat yang cukup kalau capek dan selalu ingat kalau di sini ada satu orang yang diam-diam sering mendoakan hal-hal baik untukmu.',
    image: null, // Slide terakhir fokus ke teks penutup
    caption: '',
    bgColor: '#FFD166',
    accent: '#FFFFFF',
    isFinal: true,
  },
];

export default function App() {
  const [stage, setStage] = useState('splash'); // 'splash' | 'pin' | 'letter'
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  // State untuk slide cerita & arah animasi
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  // State & Ref untuk pemutar musik orchestra
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Transisi otomatis dari Splash Screen ke Halaman PIN
  useEffect(() => {
    const timer = setTimeout(() => {
      setStage('pin');
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.volume = 0.5;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Jika file music.mp3 belum ada
          setIsPlaying(false);
        });
    }
  };

  // Verifikasi PIN ke backend Node.js
  const verifyPin = async (inputPin) => {
    try {
      const res = await fetch('/api/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: inputPin }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setError('');
        setSlideIndex(0);
        setStage('letter');
        // Coba putar musik otomatis saat PIN berhasil dibuka
        if (audioRef.current) {
          audioRef.current.volume = 0.45;
          audioRef.current
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
      } else {
        triggerError(data.message || 'PIN salah.');
      }
    } catch {
      triggerError('Gagal terhubung ke server.');
    }
  };

  const triggerError = (msg) => {
    setError(msg);
    setShake(true);
    setTimeout(() => {
      setShake(false);
      setPin('');
    }, 450);
  };

  const handleDigit = (digit) => {
    if (pin.length < 6) {
      setError('');
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 6) {
        setTimeout(() => verifyPin(newPin), 180);
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const nextSlide = () => {
    if (slideIndex < STORY_SLIDES.length - 1) {
      setDirection(1);
      setSlideIndex((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (slideIndex > 0) {
      setDirection(-1);
      setSlideIndex((prev) => prev - 1);
    }
  };

  // Support keyboard untuk PIN maupun navigasi panah kiri/kanan di halaman surat
  useEffect(() => {
    const onKeyDown = (e) => {
      if (stage === 'pin') {
        if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
        if (e.key === 'Backspace') handleDelete();
      } else if (stage === 'letter') {
        if (e.key === 'ArrowRight') nextSlide();
        if (e.key === 'ArrowLeft') prevSlide();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, pin, slideIndex]);

  // Variasi animasi geser antar slide
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
      rotate: dir > 0 ? 2 : -2,
    }),
    center: {
      x: 0,
      opacity: 1,
      rotate: 0,
      transition: { type: 'spring', stiffness: 160, damping: 20 },
    },
    exit: (dir) => ({
      x: dir > 0 ? -80 : 80,
      opacity: 0,
      rotate: dir > 0 ? -2 : 2,
      transition: { duration: 0.25 },
    }),
  };

  const currentSlide = STORY_SLIDES[slideIndex];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 overflow-x-hidden relative">
      {/* Elemen Audio tersembunyi */}
      <audio ref={audioRef} src="/assets/music.mp3" loop preload="auto" />

      <AnimatePresence mode="wait">
        {/* 1. SPLASH SCREEN */}
        {stage === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -30, transition: { duration: 0.4 } }}
            className="text-center"
          >
            <motion.div
              initial={{ rotate: -4, opacity: 0 }}
              animate={{ rotate: -2, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-flex items-center gap-2 bg-[#FFD166] px-4 py-1.5 neo-card mb-6 font-bold text-xs tracking-wider uppercase"
            >
              <Sparkles size={14} /> Ruang Pribadi • Kepada Orang Spesialku 💖
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="font-display text-4xl md:text-6xl font-bold tracking-tight text-[#141414]"
            >
              Nabiila Rahayu
              <br />
              Fithriyyah
            </motion.h1>

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '160px' }}
              transition={{ delay: 0.7, duration: 1.8, ease: 'easeInOut' }}
              className="h-2 bg-[#FF6B6B] border-2 border-[#141414] mx-auto mt-8"
            />
          </motion.div>
        )}

        {/* 2. HALAMAN PIN */}
        {stage === 'pin' && (
          <motion.div
            key="pin"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 140, damping: 18 }}
            className="w-full max-w-sm neo-card p-6 md:p-8 bg-[#FFFDF7]"
          >
            <div className="flex items-center justify-between border-b-3 border-[#141414] pb-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B6B]">
                  Akses Terkunci
                </span>
                <h2 className="font-display text-2xl font-bold">Masukkan PIN</h2>
              </div>
              <div className="bg-[#A8DADC] p-2.5 border-2 border-[#141414]">
                <Lock size={20} strokeWidth={2.5} />
              </div>
            </div>

            <p className="text-sm font-medium text-neutral-600 text-center mb-6">
              6 digit tanggal lahirmu{' '}
              <span className="font-bold text-[#141414]">(DDMMYY)</span>
            </p>

            <motion.div
              animate={shake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="flex justify-center gap-3 mb-4"
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  animate={{
                    scale: i < pin.length ? 1.15 : 1,
                    backgroundColor: i < pin.length ? '#141414' : '#FFFFFF',
                  }}
                  className="w-4 h-4 border-2 border-[#141414]"
                />
              ))}
            </motion.div>

            <div className="h-6 text-center mb-4">
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs font-bold text-[#D90429]"
                >
                  {error}
                </motion.p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => handleDigit(String(num))}
                  className="neo-btn bg-white hover:bg-[#FFD166] h-14 font-display text-xl font-bold cursor-pointer"
                >
                  {num}
                </button>
              ))}
              <div />
              <button
                onClick={() => handleDigit('0')}
                className="neo-btn bg-white hover:bg-[#FFD166] h-14 font-display text-xl font-bold cursor-pointer"
              >
                0
              </button>
              <button
                onClick={handleDelete}
                aria-label="Hapus"
                className="neo-btn bg-[#FF6B6B] text-white h-14 flex items-center justify-center cursor-pointer"
              >
                <Delete size={22} strokeWidth={2.5} />
              </button>
            </div>
          </motion.div>
        )}

        {/* 3. HALAMAN UTAMA (STORY SLIDES + FOTO + MUSIK ORCHESTRA) */}
        {stage === 'letter' && (
          <motion.main
            key="letter"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl py-6"
          >
            {/* Top Bar: Badge + Music Player + Tombol Kunci */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <span className="bg-[#FFD166] px-4 py-1.5 neo-card font-display font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                <Heart size={16} fill="#141414" /> Untuk Nabiila
              </span>

              <div className="flex items-center gap-2.5">
                {/* Tombol Play/Pause Musik Orchestra */}
                <button
                  onClick={toggleMusic}
                  className={`neo-btn px-3.5 py-1.5 text-sm font-bold flex items-center gap-2 cursor-pointer ${
                    isPlaying ? 'bg-[#A8DADC]' : 'bg-white hover:bg-[#A8DADC]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause size={15} fill="#141414" />
                      <span>Jeda Lagu</span>
                      <span className="flex items-end gap-0.5 h-3.5 ml-1">
                        {[0, 1, 2].map((bar) => (
                          <motion.span
                            key={bar}
                            animate={{ height: ['30%', '100%', '40%'] }}
                            transition={{
                              repeat: Infinity,
                              duration: 0.7,
                              delay: bar * 0.15,
                            }}
                            className="w-1 bg-[#141414] block"
                          />
                        ))}
                      </span> 
                    </>
                  ) : (
                    <>
                      <Play size={15} fill="#141414" />
                      <Music size={14} />
                      <span>Play Musik</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    if (audioRef.current) audioRef.current.pause();
                    setIsPlaying(false);
                    setPin('');
                    setStage('pin');
                  }}
                  className="neo-btn bg-white px-3 py-1.5 text-sm font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#FF6B6B] hover:text-white"
                  aria-label="Kunci Kembali"
                >
                  <Lock size={14} />
                </button>
              </div>
            </div>

            {/* Indikator Progress Slide */}
            <div className="flex gap-2 mb-5">
              {STORY_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => {
                    setDirection(idx > slideIndex ? 1 : -1);
                    setSlideIndex(idx);
                  }}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2.5 flex-1 border-2 border-[#141414] transition-all cursor-pointer ${
                    idx <= slideIndex ? 'bg-[#141414]' : 'bg-white'
                  }`}
                />
              ))}
            </div>

            {/* Area Kartu Cerita (AnimatePresence untuk transisi Next/Back) */}
            <div className="relative min-h-[420px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentSlide.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{ backgroundColor: currentSlide.bgColor }}
                  className="neo-card p-6 md:p-8 flex flex-col gap-6"
                >
                  {/* Tag Slide */}
                  <div className="flex items-center justify-between border-b-3 border-[#141414] pb-3">
                    <span
                      style={{ backgroundColor: currentSlide.accent }}
                      className="px-3 py-1 border-2 border-[#141414] text-xs font-bold uppercase tracking-wider"
                    >
                      {currentSlide.tag}
                    </span>
                    <span className="font-display font-bold text-sm text-neutral-500">
                      0{slideIndex + 1} / 0{STORY_SLIDES.length}
                    </span>
                  </div>

                  {/* Layout Konten + Foto Momen */}
                  <div
                    className={`grid gap-6 items-center ${
                      currentSlide.image ? 'md:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    <div className="space-y-4">
                      <h2 className="font-display text-3xl md:text-4xl font-bold leading-tight">
                        {currentSlide.title}
                      </h2>
                      <p className="text-base md:text-lg leading-relaxed font-medium text-neutral-800">
                        {currentSlide.text}
                      </p>

                      {currentSlide.isFinal && (
                        <div className="pt-4 border-t-2 border-[#141414]">
                          <p className="text-xs font-bold uppercase tracking-widest text-neutral-700">
                            Sampai ketemu lagi,
                          </p>
                          <p className="font-display text-xl font-bold mt-1">
                            Dari seseorang yang selalu kangen kamu.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Frame Foto Momen Ala Polaroid Neobrutalism */}
                    {currentSlide.image && (
                      <motion.div
                        whileHover={{ rotate: 0, scale: 1.03 }}
                        className="bg-white border-3 border-[#141414] p-3 shadow-[5px_5px_0px_#141414] rotate-2 transition-transform"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden border-2 border-[#141414] bg-neutral-200 flex items-center justify-center">
                          <img
                            src={currentSlide.image}
                            alt={currentSlide.caption}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        </div>
                        <p className="font-display text-xs font-bold text-center mt-2.5 text-neutral-700">
                          {currentSlide.caption}
                        </p>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Tombol Navigasi Prev / Next */}
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={prevSlide}
                disabled={slideIndex === 0}
                className={`neo-btn px-5 py-2.5 font-display font-bold flex items-center gap-2 ${
                  slideIndex === 0
                    ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-none'
                    : 'bg-white hover:bg-[#FFD166] cursor-pointer'
                }`}
              >
                <ArrowLeft size={18} strokeWidth={2.5} /> Sebelumnya
              </button>

              {slideIndex < STORY_SLIDES.length - 1 ? (
                <button
                  onClick={nextSlide}
                  className="neo-btn bg-[#141414] text-white hover:bg-[#FF6B6B] px-6 py-2.5 font-display font-bold flex items-center gap-2 cursor-pointer"
                >
                  Selanjutnya <ArrowRight size={18} strokeWidth={2.5} />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setDirection(-1);
                    setSlideIndex(0);
                  }}
                  className="neo-btn bg-[#A8DADC] px-5 py-2.5 font-display font-bold flex items-center gap-2 cursor-pointer"
                >
                  Baca dari Awal
                </button>
              )}
            </div>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}