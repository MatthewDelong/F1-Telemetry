import React, { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { StripedBackdrop } from "../components/StripedBackdrop";
import { useNavigate } from "react-router-dom";
import { Button, LumaKeyVideo } from "../components";

const TeamGaragesSection = ({ layoutMobile, container }) => {
  const navigate = useNavigate();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
    container: container,
  });

  const yTextContent = useTransform(
    scrollYProgress,
    [0, 1],
    layoutMobile ? [0, 0] : [100, -100],
  );

  return (
    <section
      ref={sectionRef}
      className="min-h-screen h-screen snap-start flex items-center justify-center px-4 md:px-16 max-md:bg-neutral-950 relative pt-[var(--header-height,76px)] z-0 overflow-x-hidden"
    >
      {/* Framed box with carbon stripes (matches the home page sections) */}
      <div className="absolute top-[var(--header-height,76px)] bottom-0 left-0 right-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden px-4 md:px-8">
        <motion.div
          className="relative w-full max-w-[1360px] h-[86%] max-h-[760px] isolate rounded-[2.5rem] border border-white/10 bg-[#080a10]/90 overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.85)]"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <StripedBackdrop />
        </motion.div>
      </div>

      <div className="max-w-[1200px] w-full mx-auto px-16 relative z-10">
        <h2 className="heading-2 text-center mb-16 uppercase">
          Explore the 2027 Team Garages
        </h2>
        <div className="flex max-sm:flex-col-reverse sm:flex-row items-center mx-auto relative">
          <motion.div
            className="w-full sm:w-3/4 flex flex-col max-sm:items-center gap-8 sm:gap-12 relative z-10 bg-[#0a0d14] border border-white/10 p-16 sm:p-24 sm:mr-[-40px] rounded-[2.4rem] shadow-[0_0_40px_rgba(255,255,255,0.05)] max-sm:text-center text-left"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ y: yTextContent }}
          >
            <div
              className="absolute inset-0 z-0 opacity-10 rounded-[2.4rem] pointer-events-none"
              style={{
                background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.5) 0%, rgba(0,0,0,0) 70%)`,
              }}
            />
            <div className="relative z-10 flex flex-col gap-8 sm:gap-12">
              <p className="text-neutral-300 text-lg">
                Discover the latest 2027 driver line-ups and team principals.
                <br />
                <br />
                Dive into the team garages to learn about the history of the
                constructors and see who is leading them into the new era of
                Formula 1!
              </p>
              <Button
                as="button"
                onClick={() => {
                  navigate("/team-garages");
                  if (typeof window.trackButtonClick === "function") {
                    window.trackButtonClick(
                      `Home/Click/Section/Team Garages - /team-garages`,
                    );
                  }
                }}
                size="sm"
                className="shadow-xl w-fit"
              >
                View 2027 Team Garages
              </Button>
            </div>
          </motion.div>
          <motion.div
            className="w-2/3 sm:w-1/2 z-10"
            initial={{ opacity: 0, scale: 1.2 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <img
              src="/images/2026/cars/ferrari.png"
              alt="2026 Team Garages"
              className="w-full h-auto max-h-[70vh] object-contain drop-shadow-2xl"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeamGaragesSection;
