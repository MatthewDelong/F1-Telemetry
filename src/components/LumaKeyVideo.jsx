import React, { useRef, useEffect } from "react";

/**
 * LumaKeyVideo component
 * Renders a "matted" video (RGB on left, Alpha Matte on right) with transparency using Canvas.
 *
 * @param {string} src - Path to the matted MP4 file.
 * @param {string} poster - Path to the poster image.
 * @param {string} className - Additional CSS classes.
 * @param {object} style - Inline styles for the canvas wrapper.
 * @param {boolean} autoPlay - Whether to autoplay.
 * @param {boolean} loop - Whether to loop.
 * @param {boolean} muted - Whether to mute.
 * @param {boolean} playsInline - Whether to play inline.
 */
export const LumaKeyVideo = ({
  src,
  poster,
  className = "",
  style,
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
  ...props
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const hasRenderedRef = useRef(false);
  const prevSrcRef = useRef(src);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });

    // Hidden buffer canvas for processing
    const buffer = document.createElement("canvas");
    const bctx = buffer.getContext("2d", {
      alpha: false,
      willReadFrequently: true,
    });

    // Ensure mobile/PWA autoplay requirements are set directly on the DOM element
    if (muted) {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
    }
    if (playsInline) {
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
    }

    const drawPoster = () => {
      if (hasRenderedRef.current || !posterImg || !posterImg.complete) return;
      const h = posterImg.naturalHeight || posterImg.height;
      const w = posterImg.naturalWidth || posterImg.width;
      if (w > 0 && h > 0) {
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.drawImage(posterImg, 0, 0);
      }
    };

    // Pre-load poster image for fallback
    let posterImg = null;
    if (poster) {
      posterImg = new Image();
      posterImg.onload = drawPoster;
      posterImg.src = poster;
    }

    const tryPlay = () => {
      if (!autoPlay || !video.paused) return;
      if (muted) {
        video.muted = true;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Autoplay may be deferred until user interaction (e.g. Low Power Mode)
        });
      }
    };

    const render = () => {
      if (!video) return;

      const isNotPlaying = video.paused || video.ended || video.readyState < 2;

      if (isNotPlaying) {
        drawPoster();
        requestRef.current = requestAnimationFrame(render);
        return;
      }

      const fullWidth = video.videoWidth;
      const h = video.videoHeight;
      const w = Math.floor(fullWidth / 2);

      if (w > 0 && h > 0) {
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        if (buffer.width !== fullWidth || buffer.height !== h) {
          buffer.width = fullWidth;
          buffer.height = h;
        }

        // 1. Draw full video to buffer
        bctx.drawImage(video, 0, 0);

        // 2. Get pixel data from buffer
        const imageData = bctx.getImageData(0, 0, fullWidth, h);
        const fullData = imageData.data;

        // 3. Create output image data (left half size)
        const output = ctx.createImageData(w, h);
        const outData = output.data;

        for (let i = 0; i < h; i++) {
          const srcRowStart = i * fullWidth * 4;
          const outRowStart = i * w * 4;
          const alphaOffset = w * 4;

          for (let j = 0; j < w; j++) {
            const outPixelStart = outRowStart + j * 4;
            const srcPixelStart = srcRowStart + j * 4;

            outData[outPixelStart] = fullData[srcPixelStart];
            outData[outPixelStart + 1] = fullData[srcPixelStart + 1];
            outData[outPixelStart + 2] = fullData[srcPixelStart + 2];
            outData[outPixelStart + 3] = fullData[srcPixelStart + alphaOffset];
          }
        }

        ctx.putImageData(output, 0, 0);
        hasRenderedRef.current = true;
      }

      requestRef.current = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!requestRef.current) {
        requestRef.current = requestAnimationFrame(render);
      }
    };

    const handleCanPlay = () => {
      tryPlay();
      startLoop();
    };

    const handleVisibilityOrGesture = () => {
      if (document.visibilityState === "visible") {
        tryPlay();
      }
    };

    video.addEventListener("play", startLoop);
    video.addEventListener("playing", startLoop);
    video.addEventListener("loadeddata", handleCanPlay);
    video.addEventListener("canplay", handleCanPlay);
    document.addEventListener("visibilitychange", handleVisibilityOrGesture);
    window.addEventListener("touchstart", tryPlay, { passive: true, once: true });
    window.addEventListener("pointerdown", tryPlay, { passive: true, once: true });

    tryPlay();
    startLoop();

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
      video.removeEventListener("play", startLoop);
      video.removeEventListener("playing", startLoop);
      video.removeEventListener("loadeddata", handleCanPlay);
      video.removeEventListener("canplay", handleCanPlay);
      document.removeEventListener("visibilitychange", handleVisibilityOrGesture);
      window.removeEventListener("touchstart", tryPlay);
      window.removeEventListener("pointerdown", tryPlay);
    };
  }, [autoPlay, muted, playsInline, poster]);

  // Only reload when the `src` prop actually changes (avoid comparing resolved URL)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prevSrcRef.current === src) return;
    prevSrcRef.current = src;
    hasRenderedRef.current = false;
    video.src = src;
    video.load();
    if (autoPlay) {
      video.play().catch(() => {});
    }
  }, [src, autoPlay]);

  const isCrossOrigin =
    typeof window !== "undefined" &&
    /^https?:\/\//i.test(src) &&
    !src.startsWith(window.location.origin);

  return (
    <div className="relative w-full" style={{ lineHeight: 0, ...style }}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline={playsInline}
        preload="auto"
        crossOrigin={isCrossOrigin ? "anonymous" : undefined}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.001,
          pointerEvents: "none",
          zIndex: -1,
        }}
      />
      <canvas
        ref={canvasRef}
        className={`w-full h-auto ${className}`}
        {...props}
      />
    </div>
  );
};
