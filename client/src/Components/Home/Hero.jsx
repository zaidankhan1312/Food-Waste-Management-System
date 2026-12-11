import React, { useRef, useEffect, useState } from "react";
import { FaPlay, FaLeaf, FaRecycle, FaHeart, FaUsers } from "react-icons/fa";
import foodImage from "../.././assets/hero-img.png";
import Navbar from "./Navbar";

const HeroSection = () => {
  const sectionRef = useRef(null);
  const plateRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);

  // Continuous rotation for the plate
  useEffect(() => {
    let animationFrameId;
    let startTime = null;

    const rotatePlate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      
      // One full rotation every 40 seconds
      const newRotation = (elapsed / 40000) * 360;
      setRotation(newRotation % 360);
      
      animationFrameId = requestAnimationFrame(rotatePlate);
    };

    animationFrameId = requestAnimationFrame(rotatePlate);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setMousePosition({ x, y });
      }
    };

    const section = sectionRef.current;
    section?.addEventListener("mousemove", handleMouseMove);

    return () => {
      section?.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <>
      <style>
        {`
          @keyframes orbit {
            0% {
              transform: rotate(0deg) translateX(100px) rotate(0deg);
            }
            100% {
              transform: rotate(360deg) translateX(100px) rotate(-360deg);
            }
          }
          
          @keyframes pulseRing {
            0% {
              transform: scale(0.95);
              opacity: 0.6;
            }
            50% {
              transform: scale(1.05);
              opacity: 0.3;
            }
            100% {
              transform: scale(0.95);
              opacity: 0.6;
            }
          }
          
          @keyframes shimmer {
            0% {
              background-position: -200% center;
            }
            100% {
              background-position: 200% center;
            }
          }
          
          @keyframes wave {
            0%, 100% {
              clip-path: polygon(0% 45%, 15% 44%, 30% 50%, 45% 60%, 60% 65%, 75% 60%, 90% 55%, 100% 45%, 100% 100%, 0% 100%);
            }
            50% {
              clip-path: polygon(0% 60%, 15% 65%, 30% 66%, 45% 62%, 60% 50%, 75% 45%, 90% 55%, 100% 60%, 100% 100%, 0% 100%);
            }
          }
          
          @keyframes floatUp {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-20px);
            }
          }
          
          @keyframes lineFlow {
            0% {
              stroke-dashoffset: 1000;
            }
            100% {
              stroke-dashoffset: 0;
            }
          }
          
          @keyframes sparkle {
            0%, 100% {
              opacity: 0;
              transform: scale(0.5);
            }
            50% {
              opacity: 1;
              transform: scale(1);
            }
          }
          
          .gradient-text {
            background: linear-gradient(45deg, #10b981, #34d399, #22d3ee, #a78bfa);
            background-size: 300% 300%;
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: shimmer 3s ease-in-out infinite;
          }
          
          .plate-container {
            position: relative;
            transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          }
        `}
      </style>
    

      <section
        ref={sectionRef}
        className="relative mt-10 w-full min-h-screen flex flex-col md:flex-row items-center justify-between px-4 md:px-12 lg:px-16 py-8 md:py-12 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #475569 75%, #64748b 100%)",
          backgroundSize: "400% 400%",
          animation: "gradientShift 20s ease infinite",
        }}
      >
        {/* Animated Background Elements (No Bubbles) */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Geometric pattern */}
          <div 
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%2310b981'/%3E%3C/svg%3E")`,
              backgroundSize: '50px 50px'
            }}
          />
          
          {/* Animated SVG lines */}
          <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.1 }}>
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#34d399" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            {Array.from({ length: 8 }).map((_, i) => (
              <path
                key={i}
                d={`M${i * 15} ${100 + i * 10} Q${50 + i * 10} ${i * 20}, ${100 - i * 15} ${i * 30}`}
                fill="none"
                stroke="url(#lineGradient)"
                strokeWidth="1"
                strokeDasharray="10,5"
                style={{
                  animation: `lineFlow ${15 + i * 2}s linear infinite`,
                  animationDelay: `${i * 0.5}s`,
                }}
              />
            ))}
          </svg>
          
          {/* Wave animation at bottom */}
          <div 
            className="absolute bottom-0 left-0 w-full h-32 md:h-48"
            style={{
              background: "linear-gradient(to top, rgba(16, 185, 129, 0.1), transparent)",
              animation: "wave 10s ease-in-out infinite",
            }}
          />
          
          {/* Orbiting icons - Enhanced */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            {[FaLeaf, FaRecycle, FaHeart, FaUsers].map((Icon, index) => (
              <div
                key={index}
                className="absolute flex items-center justify-center"
                style={{
                  animation: `orbit ${20 + index * 3}s linear infinite`,
                  animationDelay: `${index * 2}s`,
                  width: '50px',
                  height: '50px',
                  color: `rgba(${100 + index * 40}, ${185 + index * 20}, ${129 - index * 20}, 0.4)`,
                }}
              >
                <Icon className="text-3xl" />
              </div>
            ))}
          </div>
          
          {/* Pulsing rings */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            {[1, 2, 3, 4].map((ring) => (
              <div
                key={ring}
                className="absolute border-2 border-emerald-500/10 rounded-full"
                style={{
                  width: `${150 + ring * 80}px`,
                  height: `${150 + ring * 80}px`,
                  animation: `pulseRing ${6 + ring * 1.5}s ease-in-out infinite`,
                  animationDelay: `${ring * 0.8}s`,
                }}
              />
            ))}
          </div>
          
          {/* REMOVED: Floating abstract shapes (bubbles) */}
        </div>

        {/* Left Content */}
        <div className="relative z-10 text-center md:text-left md:w-1/2 space-y-8">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 hover:border-emerald-400/50 transition-all duration-300">
              <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-white font-medium text-base md:text-lg">
                🌱 Sustainable Food Revolution
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
              <span className="gradient-text">
                Waste Less,
              </span>
              <br />
              <span className="text-white">
                Feed <span className="text-emerald-300">More Hearts</span>
              </span>
            </h1>
          </div>

          {/* Mission Statement */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl max-w-2xl hover:shadow-emerald-500/20 transition-all duration-500">
            <div className="space-y-4">
              <p className="text-white/90 text-lg md:text-xl leading-relaxed">
                <strong className="text-emerald-300">Our Mission:</strong> We're bridging the gap between 
                food abundance and hunger. Every day, perfect food goes to waste while people go hungry. 
                Our platform connects surplus food with those who need it most, creating a sustainable 
                ecosystem of sharing and caring.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                {[
                  { icon: "♻️", title: "Zero Waste", desc: "Reduce landfill waste" },
                  { icon: "🤝", title: "Community", desc: "Local partnerships" },
                  { icon: "⚡", title: "Efficient", desc: "Quick food matching" }
                ].map((item, index) => (
                  <div 
                    key={index} 
                    className="bg-white/5 p-4 rounded-xl border border-white/10 hover:border-emerald-400/30 transition-all duration-300 hover:scale-105"
                  >
                    <div className="text-3xl mb-2">{item.icon}</div>
                    <div className="text-white font-semibold">{item.title}</div>
                    <div className="text-white/70 text-sm">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pt-8">
            <a
              href="#donate"
              className="group relative px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-2xl hover:shadow-emerald-500/40 transition-all duration-300 transform hover:-translate-y-1"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                <span className="text-xl animate-bounce">🍽️</span>
                <span>Share Food Today</span>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-teal-600 to-emerald-500 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-300 -z-20"></div>
            </a>

            <button className="group flex items-center gap-4 text-white hover:text-emerald-300 transition-all duration-300">
              <span className="relative">
                <div className="absolute inset-0 bg-emerald-400 rounded-full blur group-hover:blur-lg transition-all duration-300"></div>
                <span className="relative bg-gradient-to-r from-emerald-600 to-teal-700 rounded-full p-4 text-white group-hover:scale-110 transition-transform duration-300 flex items-center justify-center shadow-lg">
                  <FaPlay className="ml-1" />
                </span>
              </span>
              <div className="text-left">
                <div className="font-medium text-lg">Learn More</div>
                <div className="text-white/70 text-sm">Watch our journey</div>
              </div>
            </button>
          </div>
        </div>

        {/* Right Image with Enhanced Plate Animation */}
        <div className="relative mt-12 md:mt-0 md:w-1/2 flex justify-center items-center">
          <div className="plate-container" ref={plateRef}>
            {/* Glowing rings around plate */}
            <div className="absolute inset-0">
              {[1, 2, 3].map((ring) => (
                <div
                  key={ring}
                  className="absolute border-2 border-emerald-500/15 rounded-full"
                  style={{
                    width: `${ring === 1 ? '380px' : ring === 2 ? '440px' : '500px'}`,
                    height: `${ring === 1 ? '380px' : ring === 2 ? '440px' : '500px'}`,
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    animation: `pulseRing ${4 + ring}s ease-in-out infinite`,
                    animationDelay: `${ring * 0.4}s`,
                  }}
                />
              ))}
            </div>
            
            {/* Main plate with slow rotation */}
            <div className="relative">
              {/* Glow effect */}
              <div className="absolute -inset-4">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 rounded-full blur-2xl"></div>
              </div>
              
              {/* Plate with continuous slow rotation */}
              <div className="relative">
                <img
                  src={foodImage}
                  alt="Food Donation"
                  className="relative z-10 w-72 sm:w-96 md:w-[420px] lg:w-[460px] drop-shadow-2xl"
                  style={{
                    animation: 'floatUp 6s ease-in-out infinite',
                    transform: `rotate(${rotation}deg)`,
                    transition: 'transform 0.1s linear',
                    filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.4))',
                  }}
                />
              </div>
              
              {/* Sparkle effects */}
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-white rounded-full"
                  style={{
                    top: `${30 + Math.sin(i) * 40}%`,
                    left: `${30 + Math.cos(i) * 40}%`,
                    animation: `sparkle ${3 + i}s ease-in-out infinite`,
                    animationDelay: `${i * 0.5}s`,
                    transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)`,
                  }}
                />
              ))}
            </div>
            
            {/* Stats badges with enhanced animation */}
            <div className="absolute -top-3 -right-3 md:-top-4 md:-right-4">
              <div 
                className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl p-4 md:p-5 shadow-2xl backdrop-blur-sm border border-white/10"
                style={{
                  animation: 'floatUp 3s ease-in-out infinite',
                }}
              >
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold">10K+</div>
                  <div className="text-xs md:text-sm opacity-90">Meals Shared</div>
                </div>
              </div>
            </div>
            
            <div 
              className="absolute -bottom-3 -left-3 md:-bottom-4 md:-left-4"
              style={{
                animation: 'floatUp 3s ease-in-out infinite',
                animationDelay: '0.7s',
              }}
            >
              <div className="bg-gradient-to-br from-teal-500 to-emerald-600 text-white rounded-2xl p-4 md:p-5 shadow-2xl backdrop-blur-sm border border-white/10">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold">500+</div>
                  <div className="text-xs md:text-sm opacity-90">Partners</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HeroSection;