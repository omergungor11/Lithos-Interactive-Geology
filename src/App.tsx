import { useState, useEffect, useRef } from 'react';
import { Menu, X, Layers, Compass, Landmark, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Constant values requested by user
const SPOTLIGHT_R = 260;
const BG_IMAGE_1 = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85";
const BG_IMAGE_2 = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_201152_bba90a12-bf12-459f-91f0-51f237dbaf3b.png&w=1280&q=85";

interface RevealLayerProps {
  image: string;
  cursorX: number;
  cursorY: number;
}

export function RevealLayer({ image, cursorX, cursorY }: RevealLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reveal = revealRef.current;
    if (!canvas || !reveal) return;

    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Build radial gradient at (cursorX, cursorY) from radius 0 -> SPOTLIGHT_R
    const grad = ctx.createRadialGradient(cursorX, cursorY, 0, cursorX, cursorY, SPOTLIGHT_R);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,1)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.75)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.4)');
    grad.addColorStop(0.88, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cursorX, cursorY, SPOTLIGHT_R, 0, Math.PI * 2);
    ctx.fill();

    try {
      const dataUrl = canvas.toDataURL();
      reveal.style.maskImage = `url(${dataUrl})`;
      reveal.style.webkitMaskImage = `url(${dataUrl})`;
      reveal.style.maskSize = '100% 100%';
      reveal.style.webkitMaskSize = '100% 100%';
    } catch (err) {
      console.error('Error generating canvas mask:', err);
    }
  }, [cursorX, cursorY, dimensions]);

  return (
    <>
      <canvas
        ref={canvasRef}
        id="spotlight-canvas"
        className="absolute inset-0 pointer-events-none z-20"
        style={{ display: 'none' }}
      />
      <div
        ref={revealRef}
        id="reveal-layer"
        className="absolute inset-0 bg-center bg-cover bg-no-repeat z-30 pointer-events-none"
        style={{ backgroundImage: `url(${image})` }}
      />
    </>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('Course');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [diggingLevel, setDiggingLevel] = useState(0); // Interactive fun feature
  const [showNotification, setShowNotification] = useState(false);

  // Mouse tracking with smoothing (LERP)
  const mouse = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const smooth = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const rafRef = useRef<number | null>(null);

  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    // LERP tick function
    const tick = () => {
      smooth.current.x += (mouse.current.x - smooth.current.x) * 0.1;
      smooth.current.y += (mouse.current.y - smooth.current.y) * 0.1;

      setCursorPos({ x: smooth.current.x, y: smooth.current.y });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchStart);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleStartDigging = () => {
    setDiggingLevel(prev => prev + 1);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 4000);
  };

  const navItems = ['Course', 'Field Guides', 'Geology', 'Plans', 'Live Tour'];

  return (
    <div className="min-h-screen bg-white tracking-[-0.02em] select-none" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Navigation Bar */}
      <nav id="main-nav" className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between p-4 sm:p-5 transition-all duration-300">
        {/* Left Side: Logo and Wordmark */}
        <div className="flex items-center gap-2.5 z-50">
          <svg
            id="lithos-logo"
            className="w-[26px] h-[26px] hover:rotate-12 transition-transform duration-500"
            viewBox="0 0 256 256"
            fill="#ffffff"
          >
            <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
          </svg>
          <span className="text-white text-2xl font-playfair italic leading-none tracking-tight">Lithos</span>
        </div>

        {/* Center Navigation Pill (Desktop) */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-2 py-2 items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item;
            return (
              <button
                key={item}
                id={`nav-item-${item.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setActiveTab(item)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'text-white bg-white/25 shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Right Side: Sign Up Button (Desktop) */}
        <div className="hidden md:block z-50">
          <button
            id="desktop-signup-btn"
            className="bg-white text-gray-900 text-sm font-semibold px-6 py-2.5 rounded-full hover:bg-gray-100 active:scale-95 transition-all duration-200"
          >
            Sign Up
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          id="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden z-50 p-2 text-white/90 hover:text-white transition-colors cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu-overlay"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-xl flex flex-col justify-center items-center gap-6 p-10 md:hidden"
          >
            <div className="flex flex-col items-center gap-4 w-full max-w-xs">
              {navItems.map((item, idx) => (
                <motion.button
                  key={item}
                  id={`mobile-nav-item-${item.toLowerCase().replace(/\s+/g, '-')}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => {
                    setActiveTab(item);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full py-3 rounded-xl text-lg font-medium text-center transition-all ${
                    activeTab === item
                      ? 'text-white bg-white/15'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item}
                </motion.button>
              ))}
              <hr className="w-full border-white/10 my-2" />
              <motion.button
                id="mobile-signup-btn"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: navItems.length * 0.05 }}
                className="w-full bg-[#e8702a] text-white py-3 rounded-full text-lg font-medium shadow-lg shadow-[#e8702a]/20 hover:bg-[#d2611f]"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign Up
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Micro-notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            id="digging-notification"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] bg-zinc-900/90 border border-zinc-800 backdrop-blur-lg text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3"
          >
            <div className="p-2 bg-[#e8702a]/10 rounded-lg text-[#e8702a]">
              <Layers className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-xs text-white/50 font-medium uppercase tracking-widest">Excavation Layer</p>
              <p className="text-sm font-semibold text-white">
                Dug down to <span className="text-[#e8702a]">{(diggingLevel * 142.5).toLocaleString()} meters</span>!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section Container */}
      <section
        id="hero-section"
        className="relative w-full overflow-hidden h-screen bg-black"
        style={{ height: '100dvh' }}
      >
        {/* Layer 1: Base Image (Ken Burns Zoom Out effect) */}
        <div
          id="base-image-layer"
          className="absolute inset-0 bg-center bg-cover bg-no-repeat z-10 hero-zoom"
          style={{ backgroundImage: `url(${BG_IMAGE_1})` }}
        />

        {/* Ambient Dark Overlay to enhance text legibility and atmosphere */}
        <div id="ambient-shadow-overlay" className="absolute inset-0 bg-black/35 z-20 pointer-events-none" />

        {/* Layer 2: Reveal Image with cursor tracking spotlight mask */}
        <RevealLayer image={BG_IMAGE_2} cursorX={cursorPos.x} cursorY={cursorPos.y} />

        {/* Layer 3: Central Heading */}
        <div
          id="hero-headings"
          className="absolute top-[14%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none z-50"
        >
          <h1 className="text-white leading-[0.95]">
            <span
              className="block font-playfair italic font-normal text-5xl sm:text-7xl md:text-8xl hero-anim hero-reveal"
              style={{ letterSpacing: '-0.05em', animationDelay: '0.25s' }}
            >
              Layers hold
            </span>
            <span
              className="block font-normal text-5xl sm:text-7xl md:text-8xl -mt-1 hero-anim hero-reveal"
              style={{ letterSpacing: '-0.08em', animationDelay: '0.42s' }}
            >
              tales of time
            </span>
          </h1>
          
          {/* Subtle cursor instruction cue that auto-fades */}
          <div className="mt-8 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm flex items-center gap-2 select-none animate-bounce sm:flex hidden text-[11px] text-white/60 tracking-wider uppercase font-medium">
            <Compass className="w-3.5 h-3.5 text-[#e8702a]" />
            Move cursor to explore the bedrock
          </div>
        </div>

        {/* Layer 4: Bottom Left Paragraph */}
        <div
          id="bottom-left-paragraph-container"
          className="hidden sm:block absolute bottom-14 left-10 md:left-14 max-w-[260px] z-50 hero-anim hero-fade"
          style={{ animationDelay: '0.7s' }}
        >
          <p className="text-sm text-white/80 leading-relaxed">
            Every layer of sediment records a chapter of our planet, from ancient seabeds to drifting ash, layered across millions of years beneath us.
          </p>
        </div>

        {/* Layer 5: Bottom Right Content Block */}
        <div
          id="bottom-right-block-container"
          className="absolute bottom-10 sm:bottom-24 left-5 right-5 sm:left-auto sm:right-10 md:right-14 max-w-full sm:max-w-[260px] flex flex-col items-start gap-4 sm:gap-5 z-50 hero-anim hero-fade"
          style={{ animationDelay: '0.85s' }}
        >
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            Our interactive maps let you peel back the crust to trace how stones, fossils, and deep time combine to shape the ground beneath your feet.
          </p>
          <button
            id="start-digging-btn"
            onClick={handleStartDigging}
            className="w-full sm:w-auto bg-[#e8702a] hover:bg-[#d2611f] text-white text-sm font-medium px-7 py-3 rounded-full transition-all hover:scale-[1.03] active:scale-95 hover:shadow-lg hover:shadow-[#e8702a]/30 cursor-pointer flex items-center justify-center gap-2 group"
          >
            <span>Start Digging</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>
    </div>
  );
}
