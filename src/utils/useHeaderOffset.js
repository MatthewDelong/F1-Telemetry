import { useEffect } from "react";

// Sets --header-h to the bottom edge of the fixed ticker (navbar + ticker).
export function useHeaderOffset(tickerId) {
  useEffect(() => {
    const root = document.documentElement;
    let ticker = null;

    const update = () => {
      if (!ticker) return;
      const { bottom } = ticker.getBoundingClientRect();
      if (bottom > 0) root.style.setProperty("--header-h", `${bottom}px`);
    };
    const resizeObserver = new ResizeObserver(update);

    // The ticker may render after the page (e.g. once the news has loaded)
    const find = () => {
      ticker = document.getElementById(tickerId);
      if (!ticker) return false;
      resizeObserver.observe(ticker);
      update();
      return true;
    };
    const mutationObserver = new MutationObserver(() => {
      if (find()) mutationObserver.disconnect();
    });
    if (!find()) {
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    window.addEventListener("resize", update);
    return () => {
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", update);
      root.style.removeProperty("--header-h");
    };
  }, [tickerId]);
}
