import { useState, useRef, useEffect } from "react";
import { useActiveBreakpoint } from "figma:react";
import { defineProperties } from "figma:react";
import { motion } from "motion/react";
import { BusFront, Clock, TicketPercent, BadgePercent, Headset } from "lucide-react";

function Arrow({ direction = "left" }) {
  return (
    <div className="bg-white flex items-center justify-center rounded-full shadow-[0px_4px_4px_0px_rgba(0,0,0,0.1)] w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12">
      <svg
        className={`w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 ${direction === "right" ? "rotate-180" : ""}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#0065BA"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
    </div>
  );
}

export default function Cards({
  autoplaySpeed = 3000,
  slideSpeed = 500,
  pauseOnHover = true
}) {
  const { width } = useActiveBreakpoint();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const carouselRef = useRef(null);
  const autoplayTimerRef = useRef(null);

  // Card data
  const cardsData = [
    {
      icon: <BusFront className="text-white w-[100px] h-[100px]" strokeWidth={1} />,
      iconBg: "#F58410",
      title: "Estacionamento",
      description: "Estacionamento com acesso facilitado para ônibus e vans. Serviço cobrado separadamente."
    },
    {
      icon: <Clock className="text-[#0065BA] w-[100px] h-[100px]" strokeWidth={1} />,
      iconBg: "#ffffff",
      title: "Evite filas",
      description: "Adquira seus ingressos antecipadamente, evite filas na entrada e garanta mais tempo para aproveitar o parque."
    },
    {
      icon: <TicketPercent className="text-white w-[100px] h-[100px]" strokeWidth={1} />,
      iconBg: "#0FC4CF",
      title: "Cortesia guia e motorista",
      description: "Quem organiza a excursão também recebe benefícios especiais. Guia e motorista têm entrada gratuita!"
    },
    {
      icon: <BadgePercent className="text-white w-[100px] h-[100px]" strokeWidth={1} />,
      iconBg: "#F58410",
      title: "Ofertas exclusivas",
      description: "Aproveite os melhores preços trazendo seu grupo com mais de 15 pessoas."
    },
    {
      icon: <Headset className="text-[#0065BA] w-[100px] h-[100px]" strokeWidth={1} />,
      iconBg: "#ffffff",
      title: "Atendimento Exclusivo",
      description: "Além do suporte online, sua excursão recebe atendimento prioritário no dia da visita."
    }
  ];

  // Determine number of visible cards based on screen width
  const getVisibleCards = () => {
    if (width <= 699) return 1;
    if (width <= 1399) return 2;
    return 3;
  };

  const visibleCards = getVisibleCards();
  const maxIndex = Math.max(0, cardsData.length - visibleCards);

  // Start autoplay
  useEffect(() => {
    const startAutoplay = () => {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }

      if (!pauseOnHover || !isHovering) {
        autoplayTimerRef.current = setInterval(() => {
          setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
        }, autoplaySpeed);
      }
    };

    startAutoplay();

    return () => {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }
    };
  }, [autoplaySpeed, maxIndex, isHovering, pauseOnHover]);

  // Navigation functions
  const goToPrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  // Touch/mouse drag handlers
  const handleDragStart = (e) => {
    setIsDragging(true);
    setDragStart(e.clientX || (e.touches && e.touches[0].clientX));
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    const currentPosition = e.clientX || (e.touches && e.touches[0].clientX);
    setDragOffset(currentPosition - dragStart);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    
    if (dragOffset > 100) {
      goToPrev();
    } else if (dragOffset < -100) {
      goToNext();
    }
    
    setIsDragging(false);
    setDragOffset(0);
  };

  // Calculate transform based on current index and drag state
  const getTransform = () => {
    const cardWidth = 502; // Fixed card width
    const cardGap = 48;   // Gap between cards
    const baseTransform = -currentIndex * (cardWidth + cardGap);
    
    return isDragging 
      ? `translateX(${baseTransform + dragOffset}px)` 
      : `translateX(${baseTransform}px)`;
  };

  return (
    <div className="flex flex-col w-full pt-4 md:pt-6 pb-8">
      <div 
        className="relative max-w-[90%] mx-auto"
        ref={carouselRef}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Navigation arrows */}
        <button
          className="absolute top-1/2 -left-6 -translate-y-1/2 z-10 cursor-pointer"
          onClick={goToPrev}
          aria-label="Previous slide"
        >
          <Arrow direction="left" />
        </button>

        <button
          className="absolute top-1/2 -right-6 -translate-y-1/2 z-10 cursor-pointer"
          onClick={goToNext}
          aria-label="Next slide"
        >
          <Arrow direction="right" />
        </button>

        {/* Carousel container */}
        <div className="overflow-visible">
          <motion.div
            className="flex space-x-12"
            style={{
              transform: getTransform(),
              transition: isDragging ? 'none' : `transform ${slideSpeed / 1000}s ease-in-out`
            }}
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
          >
            {cardsData.map((card, index) => (
              <div 
                key={index} 
                className="flex-shrink-0"
                style={{ width: "502px" }}
              >
                <div className="bg-[#0065BA] flex flex-col gap-8 items-center pb-[56px] pt-[24px] px-[12px] md:pb-[64px] md:pt-[28px] md:px-[14px] lg:pb-[72px] lg:pt-[32px] lg:px-[16px] rounded-[32px] md:rounded-[36px] lg:rounded-[40px] shadow-[8px_8px_16px_0px_rgba(5,25,38,0.15),-8px_-8px_16px_0px_rgba(255,255,255,0.05)] h-[340px] md:h-[380px] lg:h-[400px]">
                  {/* Icon */}
                  <div 
                    className="flex items-center justify-center p-6 rounded-full" 
                    style={{ backgroundColor: card.iconBg }}
                  >
                    {card.icon}
                  </div>
                  
                  {/* Content */}
                  <div className="flex flex-col gap-3 items-center text-center w-full">
                    <h3 className="text-white text-2xl font-bold">{card.title}</h3>
                    <p className="text-[#e2e2e2] text-base leading-snug">{card.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Pagination dots */}
      <div className="flex justify-center mt-16 lg:mt-20 gap-2">
        {Array.from({ length: maxIndex + 1 }).map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className="mx-1 h-3 rounded-full transition-all duration-300"
            style={{
              width: index === currentIndex ? '80px' : '16px',
              backgroundColor: index === currentIndex ? '#F58410' : 'rgba(255,255,255,0.3)'
            }}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// Define interactive properties
defineProperties(Cards, {
  autoplaySpeed: {
    label: "Velocidade de transição automática (ms)",
    type: "number",
    defaultValue: 3000
  },
  slideSpeed: {
    label: "Velocidade da animação (ms)",
    type: "number",
    defaultValue: 500
  },
  pauseOnHover: {
    label: "Pausar ao passar o mouse",
    type: "boolean",
    defaultValue: true
  }
});