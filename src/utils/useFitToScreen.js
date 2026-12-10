import { useEffect } from "react";

// On large screens, shrinks boxRef until it fits inside sectionRef's screen.
export function useFitToScreen(sectionRef, boxRef) {
  useEffect(() => {
    const section = sectionRef.current;
    const box = boxRef.current;
    if (!section || !box) return undefined;

    const fit = () => {
      box.style.zoom = ""; // measure at full size
      if (window.innerWidth < 1024) return;

      const { paddingTop, paddingBottom } = getComputedStyle(section);
      const available =
        window.innerHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
      const scale = available / box.offsetHeight;
      if (scale < 1) box.style.zoom = scale;
    };

    // Re-fit when the content or the header padding changes
    const observer = new ResizeObserver(fit);
    observer.observe(section);
    observer.observe(box);
    window.addEventListener("resize", fit);
    fit();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
      box.style.zoom = "";
    };
  }, [sectionRef, boxRef]);
}
