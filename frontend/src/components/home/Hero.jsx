import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    tag: "Safe & Gentle Essentials",
    title: "Pure Joy for Your Little Ones.",
    description: "Curated baby toys and portable fans designed for comfort. Minimalist quality for modern parenting.",
    buttonText: "Explore Collection",
    bgColor: "bg-[#FAFAFA]",
    textColor: "text-black",
    accentColor: "bg-black"
  },
  {
    id: 2,
    tag: "Cooling Comfort",
    title: "Stay Cool, Anywhere You Go.",
    description: "Our stroller-friendly portable fans ensure your baby stays comfortable even on the warmest days.",
    buttonText: "Shop Fans",
    bgColor: "bg-black",
    textColor: "text-white",
    accentColor: "bg-white"
  },
  {
    id: 3,
    tag: "Natural Play",
    title: "Sustainable Toys for Bright Minds.",
    description: "Non-toxic, wooden educational blocks designed to spark creativity and safe developmental play.",
    buttonText: "Shop Toys",
    bgColor: "bg-[#F5F5F5]",
    textColor: "text-black",
    accentColor: "bg-black"
  }
];

const Hero = () => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, 8000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 500 : -500,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 500 : -500,
      opacity: 0
    })
  };

  return (
    <section className="relative h-[60vh] w-full overflow-hidden border-b border-gray-100">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 200, damping: 30 },
            opacity: { duration: 0.4 }
          }}
          className={`absolute inset-0 flex flex-col items-center justify-center text-center px-4 ${SLIDES[current].bgColor} ${SLIDES[current].textColor}`}
        >
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center justify-center space-x-4 mb-8"
            >
              <div className={`h-[1px] w-8 ${SLIDES[current].textColor === 'text-white' ? 'bg-white/30' : 'bg-black/10'}`}></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.5em] opacity-60">
                {SLIDES[current].tag}
              </span>
              <div className={`h-[1px] w-8 ${SLIDES[current].textColor === 'text-white' ? 'bg-white/30' : 'bg-black/10'}`}></div>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-7xl font-bold mb-10 leading-tight uppercase tracking-tighter"
            >
              {SLIDES[current].title}
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-sm md:text-lg opacity-70 mb-12 max-w-xl mx-auto leading-relaxed uppercase tracking-widest font-medium"
            >
              {SLIDES[current].description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <button className={`px-12 py-5 text-[10px] font-bold uppercase tracking-[0.4em] transition-all hover:scale-105 active:scale-95 ${
                SLIDES[current].textColor === 'text-white' 
                  ? 'bg-white text-black hover:bg-gray-100' 
                  : 'bg-black text-white hover:bg-gray-800'
              }`}>
                {SLIDES[current].buttonText}
              </button>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Minimal Navigation */}
      <div className="absolute bottom-10 left-0 right-0 flex items-center justify-center space-x-12 z-20">
        <button 
          onClick={prevSlide}
          className={`p-2 transition-opacity hover:opacity-50 ${SLIDES[current].textColor === 'text-white' ? 'text-white' : 'text-black'}`}
        >
          <ChevronLeft size={20} />
        </button>

        {/* Slide Indicators */}
        <div className="flex space-x-4">
          {SLIDES.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setDirection(index > current ? 1 : -1);
                setCurrent(index);
              }}
              className={`h-[2px] transition-all duration-500 ${
                index === current 
                  ? `w-8 ${SLIDES[current].textColor === 'text-white' ? 'bg-white' : 'bg-black'}` 
                  : `w-4 ${SLIDES[current].textColor === 'text-white' ? 'bg-white/20' : 'bg-black/10'}`
              }`}
            />
          ))}
        </div>

        <button 
          onClick={nextSlide}
          className={`p-2 transition-opacity hover:opacity-50 ${SLIDES[current].textColor === 'text-white' ? 'text-white' : 'text-black'}`}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
};

export default Hero;
