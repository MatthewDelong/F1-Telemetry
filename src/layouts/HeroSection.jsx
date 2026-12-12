import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef } from "react";

const HeroSection = ({ layoutMobile, container }) => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-20% 0px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
    container: container,
  });

  // Apply parallax effect when scrolling
  const yTitle = useTransform(
    scrollYProgress,
    [0, 1],
    layoutMobile ? [0, 0] : [0, -50],
  );
  const yDecorLeft = useTransform(scrollYProgress, [0, 1], [-400, 0]);
  const yDecorRight = useTransform(scrollYProgress, [0, 1], [-500, 0]);

  return (
    <section
      ref={sectionRef}
      className="bg-black relative h-[100dvh] snap-start flex items-center justify-center z-10 overflow-hidden"
    >
      {/* Background Video */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        style={{ opacity: 0.4, filter: "brightness(1.0)" }}
      >
        <source src="/Media/Hero.mp4" type="video/mp4" />
      </video>

      {/* Video Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.3)", zIndex: 0 }}
      />

      {/* Animated Title (Triggers when in view, moves on scroll) */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        style={{ y: yTitle }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-center absolute top-[12%] sm:top-[15%] mx-auto w-[90%] max-w-4xl z-10 bg-black/40 backdrop-blur-md border border-white/10 p-6 sm:p-10 rounded-[2.4rem] shadow-[0_0_40px_rgba(255,255,255,0.05)]"
      >
        <h1 className="heading-2 gradient-text-white drop-shadow-2xl text-center">
          From the academy
          <br />
          to the grid
        </h1>
      </motion.div>

      {/* Left Decoration (Triggers when in view, moves on scroll) */}
      <motion.img
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        style={{ y: yDecorLeft }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="w-[300px] absolute right-32 top-1/2 -translate-y-1/2 z-0"
        src="/images/plusPatternsPurple.png"
        alt=""
      />

      {/* Right Decoration (Triggers when in view, moves on scroll) */}
      <motion.img
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        style={{ y: yDecorRight }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="w-[300px] absolute left-32 top-1/2 -translate-y-1/2 z-0 max-sm:hidden"
        src="/images/plusPatternsPurple.png"
        alt=""
      />

      {/* Side View Car (drives in from the left) */}
      <div className="absolute bottom-4 lg:bottom-6 w-full flex justify-center z-20 pointer-events-none">
        <motion.img
          src="/images/f1-telemetry.webp"
          alt="F1-Telemetry race car, side view"
          initial={{ x: "-120%" }}
          animate={{ x: isInView ? 0 : "-120%" }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="w-[95%] lg:w-[85%] h-auto drop-shadow-[0_20px_25px_rgba(0,85,255,0.35)]"
        />
      </div>
    </section>
  );
};

export default HeroSection;
