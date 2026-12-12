import React from "react";

/**
 * Dark carbon diagonal stripes + red accent bars, the same look as the
 * Driver Line-Up box. Put it inside a box that is `relative isolate overflow-hidden`.
 */
export const StripedBackdrop = () => (
  <>
    <div
      className="absolute inset-0 -z-10 pointer-events-none"
      aria-hidden="true"
      style={{
        background:
          "radial-gradient(ellipse 70% 50% at 50% 45%, rgba(225, 6, 0, 0.08) 0%, transparent 65%), repeating-linear-gradient(125deg, rgba(255,255,255,0.018) 0 28px, transparent 28px 64px), linear-gradient(180deg, #0b0d14 0%, #050609 100%)",
      }}
    />
    <div
      className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#e10600] to-transparent opacity-80 pointer-events-none"
      aria-hidden="true"
    />
    <div
      className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#e10600] to-transparent opacity-80 pointer-events-none"
      aria-hidden="true"
    />
  </>
);

export default StripedBackdrop;
