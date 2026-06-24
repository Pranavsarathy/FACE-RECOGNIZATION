import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useTypewriter } from './hooks/useTypewriter';

const SENSITIVITY = 0.8;

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Video scrubbing state
  const prevX = useRef<number | null>(null);
  const targetTime = useRef<number>(0);
  const isSeeking = useRef<boolean>(false);
  const pendingSeek = useRef<boolean>(false);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showPills, setShowPills] = useState(false);

  // Typewriter
  const { displayed, done } = useTypewriter(
    "Glad you stopped in. Good taste tends to find us. Now, what are we building?",
    38,
    600
  );

  useEffect(() => {
    // Show pills 400ms after load
    const timer = setTimeout(() => {
      setShowPills(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    if (prevX.current === null) {
      prevX.current = e.clientX;
      return;
    }

    const currentX = e.clientX;
    const delta = currentX - prevX.current;
    prevX.current = currentX;

    const timeOffset = (delta / window.innerWidth) * SENSITIVITY * video.duration;
    
    let newTargetTime = targetTime.current + timeOffset;
    // Clamp
    newTargetTime = Math.max(0, Math.min(newTargetTime, video.duration));
    targetTime.current = newTargetTime;

    if (!isSeeking.current) {
      isSeeking.current = true;
      video.currentTime = targetTime.current;
    } else {
      pendingSeek.current = true;
    }
  }, []);

  const handleSeeked = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    // Check if we need to seek again
    if (pendingSeek.current && Math.abs(video.currentTime - targetTime.current) > 0.05) {
      pendingSeek.current = false;
      video.currentTime = targetTime.current;
    } else {
      isSeeking.current = false;
      pendingSeek.current = false;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [handleMouseMove]);

  const copyEmail = () => {
    navigator.clipboard.writeText("hello@mainframe.co");
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white text-black font-body">
      {/* Background Video */}
      <video
        ref={videoRef}
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4"
        muted
        playsInline
        preload="auto"
        onSeeked={handleSeeked}
        className="fixed inset-0 z-0 object-cover w-full h-full"
        style={{ objectPosition: '70% center' }}
      />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-[10] px-5 sm:px-8 py-4 sm:py-5 flex justify-between items-center pointer-events-auto">
        <div className="flex flex-row gap-3 items-center text-black">
          <span 
            className="text-[21px] sm:text-[26px] tracking-tight m-0 leading-none" 
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Mainframe®
          </span>
          <span 
            className="text-[25px] sm:text-[30px] select-none text-black m-0 leading-none"
            style={{ letterSpacing: '-0.02em', transform: 'translateY(2px)' }}
          >
            ✳︎
          </span>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex flex-row text-[23px] text-black">
          {["Labs", "Studio", "Openings", "Shop"].map((item, index, arr) => (
            <React.Fragment key={item}>
              <a href="#" className="hover:opacity-60 transition-opacity">{item}</a>
              {index < arr.length - 1 && <span className="mr-2">,</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <a href="#" className="text-[23px] text-black underline underline-offset-2 hover:opacity-60 transition-opacity">
            Get in touch
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button 
          className="md:hidden flex flex-col gap-[5px] z-[11] relative p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <div className={`w-6 h-[2px] bg-black transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-[7px]' : ''}`}></div>
          <div className={`w-6 h-[2px] bg-black transition-all duration-300 ${isMenuOpen ? 'opacity-0' : 'opacity-100'}`}></div>
          <div className={`w-6 h-[2px] bg-black transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`}></div>
        </button>
      </nav>

      {/* Mobile Overlay Menu */}
      <div 
        className={`fixed inset-0 z-[9] bg-white/95 backdrop-blur-sm flex flex-col justify-center px-8 gap-8 transition-all duration-300 md:hidden pointer-events-auto
          ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="flex flex-col gap-6 text-[32px] font-medium text-black">
          <a href="#" className="hover:opacity-60 transition-opacity">Labs</a>
          <a href="#" className="hover:opacity-60 transition-opacity">Studio</a>
          <a href="#" className="hover:opacity-60 transition-opacity">Openings</a>
          <a href="#" className="hover:opacity-60 transition-opacity">Shop</a>
          <a href="#" className="underline underline-offset-2 hover:opacity-60 transition-opacity mt-4">Get in touch</a>
        </div>
      </div>

      {/* Hero Section */}
      <main className="h-screen flex flex-col justify-end pb-12 md:justify-center md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden relative pointer-events-none">
        <div className="max-w-xl relative z-[1] pointer-events-auto">
          
          {/* Blurred Intro Label */}
          <div 
            className="pointer-events-none select-none mb-5 sm:mb-6 text-black"
            style={{ 
              fontSize: 'clamp(18px, 4vw, 26px)', 
              lineHeight: 1.3, 
              fontWeight: 400, 
              filter: 'blur(4px)' 
            }}
          >
            Hey there, meet A.R.I.A,<br/>Mainframe's Adaptive Response Interface Agent
          </div>

          {/* Typewriter Text */}
          <p 
            className="text-black mb-5 sm:mb-6"
            style={{
              fontSize: 'clamp(18px, 4vw, 26px)',
              lineHeight: 1.35,
              fontWeight: 400,
              minHeight: '54px'
            }}
          >
            {displayed}
            {!done && (
              <span 
                className="inline-block w-[2px] bg-black align-middle ml-[2px]"
                style={{ height: '1.1em', animation: 'blink 1s step-end infinite' }}
              />
            )}
          </p>

          {/* Action Pills */}
          <div 
            className="flex flex-wrap gap-y-1"
            style={{
              opacity: showPills ? 1 : 0,
              transform: showPills ? 'translateY(0)' : 'translateY(8px)',
              transition: 'opacity 0.4s ease, transform 0.4s ease'
            }}
          >
            {["Pitch us an idea", "Come work here", "Send a brief hello", "See how we operate"].map(label => (
              <button 
                key={label}
                className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200"
              >
                {label}
              </button>
            ))}

            <button 
              onClick={copyEmail}
              className="inline-flex items-center justify-center bg-transparent text-white border border-white rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-200 gap-2 sm:gap-3 group"
            >
              <span>Reach us: <span className="underline underline-offset-1">hello@mainframe.co</span></span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:stroke-black">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>

        </div>
      </main>

    </div>
  );
}
