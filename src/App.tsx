import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Confetti from "react-confetti";
import QRCode from "qrcode";
import {
  ArrowDown, Gift, Heart, Menu, Pause, Play, QrCode,
  Volume2, VolumeX, X, Download, Mail,
} from "lucide-react";
import {
  BACKGROUND_MUSIC, BIRTHDAY_PHOTO, FRIEND_MESSAGE, FRIEND_NAME, LAST_IMAGE, MUSIC_START_SECONDS,
  GALLERY_IMAGES, SECRET_MESSAGE, WEBSITE_URL,
} from "./config";
import { Cake } from "./components/Cake";
import { Lightbox } from "./components/Lightbox";
import { Particles } from "./components/Particles";

const navItems = [
  { label: "Her Story", id: "story" },
  { label: "Memories", id: "memories" },
  { label: "A Wish", id: "wish" },
];

const reveal = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.22 },
  transition: { duration: 0.8 },
};

function App() {
  const [loading, setLoading] = useState(true);
  const [opened, setOpened] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [albumViewed, setAlbumViewed] = useState(false);
  const [finalUnlocked, setFinalUnlocked] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState(WEBSITE_URL);
  const [qrData, setQrData] = useState("");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [muted, setMuted] = useState(false);
  const [wishMade, setWishMade] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const setStartPosition = () => {
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > MUSIC_START_SECONDS) {
        audio.currentTime = MUSIC_START_SECONDS;
      }
    };
    audio.addEventListener("loadedmetadata", setStartPosition);
    setStartPosition();
    return () => audio.removeEventListener("loadedmetadata", setStartPosition);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleEnded = () => {
      audio.currentTime = MUSIC_START_SECONDS;
    };
    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, []);

  useEffect(() => {
    const section = document.querySelector(".final-section");
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setConfetti(true);
    }, { threshold: 0.45 });
    observer.observe(section);
    return () => observer.disconnect();
  }, [opened, wishMade]);

  useEffect(() => {
    if (!qrOpen) return;
    const target = qrUrl.trim() || window.location.href;
    QRCode.toDataURL(target, {
      width: 700, margin: 3, errorCorrectionLevel: "H",
      color: { dark: "#24142d", light: "#ffffff" },
    }).then(setQrData).catch(console.error);
  }, [qrOpen, qrUrl]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
      sessionStorage.setItem("birthday-music", "off");
    } else {
      try {
        if (audio.duration && Number.isFinite(audio.duration) && audio.duration > MUSIC_START_SECONDS) {
          audio.currentTime = MUSIC_START_SECONDS;
        }
        await audio.play();
        setMusicPlaying(true);
        sessionStorage.setItem("birthday-music", "on");
      } catch (error) {
        console.error("Birthday music could not start:", error);
      }
    }
  };

  const enterExperience = async () => {
    setOpened(true);
    setConfetti(true);
    const audio = audioRef.current;
    if (audio) {
      try {
        if (audio.duration && Number.isFinite(audio.duration) && audio.duration > MUSIC_START_SECONDS) {
          audio.currentTime = MUSIC_START_SECONDS;
        }
        await audio.play();
        setMusicPlaying(true);
        sessionStorage.setItem("birthday-music", "on");
      } catch (error) {
        console.error("Birthday music could not start:", error);
      }
    }
  };

  const revealNextSurprise = () => {
    setWishMade(true);
    setConfetti(true);
    window.setTimeout(() => setAlbumOpen(true), 700);
  };

  const closeAlbum = () => {
    setAlbumOpen(false);
    setAlbumViewed(true);
  };

  const unlockFinalMessage = () => {
    setSecretOpen(false);
    setFinalUnlocked(true);
    window.setTimeout(() => scrollTo("final"), 350);
  };

  const closeLightbox = useCallback(() => setLightbox(null), []);
  const changeLightbox = useCallback((index: number) => setLightbox(index), []);

  const downloadQr = (format: "png" | "svg") => {
    const target = qrUrl.trim() || window.location.href;
    const filename = `birthday-surprise.${format}`;
    if (format === "png") {
      const link = document.createElement("a");
      link.href = qrData;
      link.download = filename;
      link.click();
      return;
    }
    QRCode.toString(target, { type: "svg", width: 700, margin: 3, errorCorrectionLevel: "H" })
      .then((svg) => {
        const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      });
  };

  return (
    <>
      <AnimatePresence>
        {loading && (
          <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-[120] grid place-items-center bg-[#090917]">
            <div className="text-center">
              <motion.div animate={{ rotate: [0, 360] }} transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}
                className="mx-auto mb-6 h-16 w-16 rounded-full border border-gold/30 border-t-gold p-2">
                <div className="h-full w-full rounded-full bg-gold/10" />
              </motion.div>
              <p className="font-display text-2xl italic text-beige">Preparing a little universe…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <audio ref={audioRef} src={BACKGROUND_MUSIC} loop preload="metadata" />
      {confetti && <Confetti width={window.innerWidth} height={window.innerHeight} numberOfPieces={170} recycle={false} colors={["#cda96a", "#f7e5c3", "#d7c1ff", "#fff"]} onConfettiComplete={() => setConfetti(false)} />}

      {!opened ? (
        <main className="opening relative min-h-[100svh] overflow-hidden px-5 py-10">
          <Particles />
          <div className="moon" aria-hidden="true" />
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }} className="relative z-10 mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl flex-col items-center justify-center text-center">
            <motion.div animate={{ y: [0, -9, 0] }} transition={{ repeat: Infinity, duration: 5 }} className="hero-frame mb-8">
              <img src={BIRTHDAY_PHOTO} alt={`${FRIEND_NAME}'s birthday portrait`} className="h-full w-full object-cover" />
              <span className="frame-sparkle">✦</span>
            </motion.div>
            <p className="eyebrow-gold">A little world, made especially for you</p>
            <h1 className="mt-5 max-w-5xl font-display text-5xl leading-[.98] text-beige sm:text-7xl lg:text-8xl">Hey, Someone Special Was Born Today! <span className="text-gold">✨</span></h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-beige/70 sm:text-lg">And today, the universe deserves to celebrate you.</p>
            <motion.button whileHover={{ scale: 1.045 }} whileTap={{ scale: 0.97 }} onClick={enterExperience} className="gold-button mt-9">
              <Gift size={19} /> Enter Your Little World <span>✨</span>
            </motion.button>
            <p className="mt-5 text-xs tracking-[.16em] text-beige/45">HEADPHONES RECOMMENDED · MUSIC IS NEVER AUTOMATIC</p>
          </motion.div>
        </main>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
            <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-gold/20 bg-[#0d0d1a]/75 px-5 py-3 shadow-2xl backdrop-blur-xl">
              <button onClick={() => scrollTo("story")} className="font-display text-xl text-beige" aria-label="Return to the top">
                A Little World <Heart size={14} className="inline text-gold" fill="currentColor" />
              </button>
              <div className="hidden items-center gap-7 md:flex">
                {navItems.map((item) => <button key={item.id} onClick={() => scrollTo(item.id)} className="nav-link">{item.label}</button>)}
                <button onClick={() => setQrOpen(true)} className="nav-link">Surprise QR</button>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={toggleMusic} className="music-toggle" aria-label={musicPlaying ? "Pause music" : "Play birthday music"}>
                  {musicPlaying ? <><span className="visualizer"><i /><i /><i /><i /></span><Pause size={16} /></> : <Play size={16} />}
                </button>
                <button onClick={() => setMenuOpen(!menuOpen)} className="icon-button md:hidden" aria-label="Toggle navigation">
                  {menuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </div>
            </nav>
            <AnimatePresence>
              {menuOpen && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="mx-auto mt-2 max-w-6xl rounded-3xl border border-gold/20 bg-[#0d0d1a]/95 p-3 backdrop-blur-xl md:hidden">
                  {navItems.map((item) => <button key={item.id} onClick={() => scrollTo(item.id)} className="mobile-nav">{item.label}</button>)}
                  <button onClick={() => { setQrOpen(true); setMenuOpen(false); }} className="mobile-nav">Surprise QR</button>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <main>
            <section id="story" className="hero-main relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-16 pt-28">
              <Particles />
              <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.04fr]">
                <motion.div {...reveal} className="order-2 lg:order-1">
                  <p className="eyebrow-gold">A chapter written with friendship</p>
                  <h2 className="mt-5 font-display text-6xl leading-[.92] text-beige sm:text-7xl">Some People Become <em className="text-gold">Beautiful Chapters</em> of Life.</h2>
                  <p className="mt-7 max-w-xl text-lg leading-relaxed text-beige/65">Zindagi mein kuch log dua ki tarah milte hain... aur unki dosti ek khoobsurat ehsaas ban jaati hai.</p>
                  <button onClick={() => scrollTo("memories")} className="mt-9 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[.2em] text-gold">
                    Explore your little world <ArrowDown size={16} />
                  </button>
                </motion.div>
                <motion.div initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}
                  className="cinematic-photo order-1 mx-auto w-full max-w-[520px] lg:order-2">
                  <img src={BIRTHDAY_PHOTO} alt={`${FRIEND_NAME}, the birthday girl`} className="h-[470px] w-full object-cover sm:h-[600px]" />
                  <div className="photo-glow" />
                  <div className="photo-label"><span>FOR</span> {FRIEND_NAME}</div>
                </motion.div>
              </div>
            </section>

            <section className="message-section relative px-5 py-24 sm:py-32">
              <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[.8fr_1.2fr]">
                <motion.div {...reveal}>
                  <p className="eyebrow-gold">A little something from my heart</p>
                  <h2 className="mt-5 font-display text-5xl leading-tight text-beige sm:text-6xl">For the Person Who Makes the World <em className="text-gold">A Little Brighter</em></h2>
                </motion.div>
                <motion.article {...reveal} transition={{ duration: .9, delay: .15 }} className="letter-card">
                  {FRIEND_MESSAGE.split("\n\n").map((p, i) => <p key={i} className={i === FRIEND_MESSAGE.split("\n\n").length - 1 ? "text-gold" : ""}>{p}</p>)}
                  <div className="mt-8 text-right font-display text-xl italic text-gold">— with heartfelt friendship</div>
                </motion.article>
              </div>
            </section>

            <section className="poetry-section relative overflow-hidden px-5 py-28 text-center sm:py-40">
              <Particles />
              <motion.div {...reveal} className="relative z-10 mx-auto max-w-4xl">
                <span className="text-5xl text-gold">“</span>
                <blockquote className="font-display text-3xl leading-relaxed text-beige sm:text-5xl">
                  Kuch rishte lafzon ke mohtaaj nahi hote,<br />
                  Kuch log dil ke bohot paas hote hain,<br />
                  Dua hai har khushi tumhare naam ho,<br />
                  Kyunki tum jaise dost bohot khaas hote hain.
                </blockquote>
                <div className="mt-8 mx-auto h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
              </motion.div>
            </section>

            <section className="friendship-section px-5 py-24 sm:py-32">
              <motion.div {...reveal} className="mx-auto max-w-4xl">
                <div className="mb-10 text-center">
                  <p className="eyebrow-gold">Ek chhota sa ehsaas, dil se</p>
                  <h2 className="mt-4 font-display text-5xl text-beige sm:text-6xl">Farida, <em className="text-gold">Rubi Ji</em> Aur Dosti</h2>
                </div>
                <div className="shayari-card">
                  <span className="text-5xl text-gold">“</span>
                  <p>Ghar mein sab tumhein <strong>Police</strong> keh kar bulate hain,</p>
                  <p>Magar humare liye aap sirf <em>Rubi Ji</em> hain.</p>
                  <p className="mt-5"><strong>Farida</strong> hai haqeeqat wala naam tumhara,</p>
                  <p>Par Rubi Ji kehne mein apnapan ka ehsaas hai.</p>
                  <p className="mt-5">Dua hai har khushi aapke naam ho,</p>
                  <p>Har saal aapki muskurahat aur bhi khoobsurat ho.</p>
                  <span className="mt-5 block text-5xl text-gold">”</span>
                </div>
              </motion.div>
            </section>

            <section id="memories" className="memory-section px-5 py-24 sm:py-32">
              <motion.div {...reveal} className="mx-auto max-w-6xl">
                <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div><p className="eyebrow-gold">Little moments, timeless feelings</p><h2 className="mt-4 font-display text-5xl text-beige sm:text-6xl">Memory <em className="text-gold">Lane</em></h2></div>
                  <p className="max-w-sm text-sm leading-relaxed text-beige/55">A few frames of the moments that make friendship feel like a beautiful story.</p>
                </div>
                <div className="memory-grid">
                  {GALLERY_IMAGES.map((src, i) => (
                    <motion.button
                      key={src}
                      initial={{ opacity: 0, y: 55, scale: 0.92, rotate: i % 2 === 0 ? -2.5 : 2.5 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                      viewport={{ once: true, amount: 0.18 }}
                      transition={{ duration: 0.75, delay: (i % 4) * 0.11, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -10, scale: 1.015, zIndex: 5 }}
                      onClick={() => setLightbox(i)}
                      className={`memory-item memory-${i + 1}`}
                      aria-label={`Open memory photo ${i + 1}`}
                    >
                      <img src={src} alt={`Birthday memory ${i + 1}`} loading="lazy" />
                      <div className="memory-shimmer" />
                      <div className="memory-overlay"><span>MEMORY 0{i + 1}</span><Heart size={18} /></div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </section>

            <section id="wish" className="wish-section relative overflow-hidden px-5 py-24 text-center sm:py-32">
              <Particles />
              <motion.div {...reveal} className="relative z-10 mx-auto max-w-3xl">
                <p className="eyebrow-gold">The sweetest part</p>
                <h2 className="mt-4 font-display text-5xl text-beige sm:text-6xl">Make a <em className="text-gold">Wish</em> ✨</h2>
                <div className="mt-12"><Cake onWish={revealNextSurprise} /></div>
              </motion.div>
            </section>

            {wishMade && albumViewed && <motion.section id="secret" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }} className="secret-section px-5 py-24 sm:py-32">
              <motion.div {...reveal} className="mx-auto max-w-xl text-center">
                <p className="mb-8 text-xs uppercase tracking-[.25em] text-beige/35">There is one more little secret</p>
                <button onClick={() => setSecretOpen(true)} className="envelope" aria-label="Open a secret birthday message">
                  <span className="envelope-flap" /><span className="envelope-heart"><Heart size={28} fill="currentColor" /></span>
                </button>
                <p className="mt-7 font-display text-xl italic text-beige/50">Some treasures prefer to stay hidden.</p>
              </motion.div>
            </motion.section>}

            {finalUnlocked && <motion.section id="final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="final-section relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-24 text-center">
              <Particles />
              <motion.div {...reveal} className="relative z-10 max-w-5xl">
                <div className="final-photo mx-auto mb-10"><img src={LAST_IMAGE} alt={`${FRIEND_NAME} in the final birthday moment`} /></div>
                <p className="eyebrow-gold">Ek Khoobsurat Insaan Ke Naam...</p>
                <h2 className="mt-5 font-display text-6xl leading-none text-beige sm:text-8xl">May Your Smile <em className="text-gold">Never Fade</em></h2>
                <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-beige/65">May Allah bless you with everything your heart silently wishes for. May your smile never fade and may every coming year be more beautiful than the last.</p>
                <p className="mt-12 font-display text-5xl italic text-gold">Happy Birthday! ❤️</p>
              </motion.div>
            </motion.section>}
          </main>
          <footer className="flex flex-col items-center gap-4 bg-[#080812] px-5 py-8 text-center text-sm text-beige/40 sm:flex-row sm:justify-between">
            <span>Made with love, dua, and a little moonlight ✨</span>
            <button onClick={() => setQrOpen(true)} className="inline-flex items-center gap-2 text-gold"><QrCode size={16} /> Create a surprise QR</button>
          </footer>
        </motion.div>
      )}

      {opened && (
        <div className="music-player">
          <button onClick={toggleMusic} aria-label={musicPlaying ? "Pause music" : "Play music"} className="music-main">
            {musicPlaying ? <Pause size={17} /> : <Play size={17} />}
          </button>
          {musicPlaying && <span className="visualizer"><i /><i /><i /><i /></span>}
          <button onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute music" : "Mute music"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
          <input aria-label="Music volume" type="range" min="0" max="1" step=".05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
        </div>
      )}

      <AnimatePresence>
        {albumOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Rubi Ji birthday album">
            <motion.div initial={{ y: 35, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }} className="album-modal">
              <button onClick={closeAlbum} className="modal-close" aria-label="Close birthday album"><X /></button>
              <p className="eyebrow-gold">A little birthday album</p>
              <h2 className="mt-3 font-display text-4xl text-beige">Rubi Ji ke kuch khoobsurat pal</h2>
              <div className="album-grid">
                {GALLERY_IMAGES.map((src, i) => (
                  <button key={src} onClick={() => setLightbox(i)} className="album-photo" aria-label={`Open album photo ${i + 1}`}>
                    <img src={src} alt={`Rubi Ji memory ${i + 1}`} />
                  </button>
                ))}
              </div>
              <button onClick={closeAlbum} className="gold-button mt-7">Continue to your secret <Heart size={16} /></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {secretOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Secret birthday message">
            <motion.div initial={{ scale: .7, opacity: 0, rotateY: -20 }} animate={{ scale: 1, opacity: 1, rotateY: 0 }} exit={{ scale: .8, opacity: 0 }}
              className="secret-modal">
              <button onClick={() => setSecretOpen(false)} className="modal-close" aria-label="Close secret message"><X /></button>
              <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-gold/15 text-gold"><Mail /></div>
              <p className="eyebrow-gold">A hidden reminder</p>
              <p className="mt-7 font-display text-2xl leading-relaxed text-beige">{SECRET_MESSAGE}</p>
              <button onClick={unlockFinalMessage} className="gold-button mt-8">Keep this in your heart <Heart size={16} fill="currentColor" /></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {qrOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Birthday QR code">
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="qr-modal">
              <button onClick={() => setQrOpen(false)} className="modal-close" aria-label="Close QR generator"><X /></button>
              <p className="eyebrow-gold">Share the little world</p>
              <h2 className="mt-3 font-display text-4xl text-beige">Your Birthday Surprise QR</h2>
              <label className="qr-label">Final website URL
                <input value={qrUrl} onChange={(e) => setQrUrl(e.target.value)} placeholder="https://happybirthday-hername.vercel.app" />
              </label>
              {qrData && <div className="qr-preview"><img src={qrData} alt="Scannable QR code for the birthday website" /><Heart className="qr-heart" fill="currentColor" /></div>}
              <p className="text-sm text-beige/55">Scan to Open Your Birthday Surprise ❤️</p>
              <div className="mt-6 flex justify-center gap-3">
                <button onClick={() => downloadQr("png")} className="download-button"><Download size={16} /> PNG</button>
                <button onClick={() => downloadQr("svg")} className="download-button"><Download size={16} /> SVG</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {lightbox !== null && <Lightbox images={GALLERY_IMAGES} index={lightbox} onClose={closeLightbox} onChange={changeLightbox} />}
    </>
  );
}

export default App;
