import React, { useEffect, useState } from "react";
import classNames from "classnames";
import "./Loading.scss";

/**
 * Full-screen loading overlay.
 * Dark glass panel, F1-red comet ring around the site logo, a status message
 * and an indeterminate "racing line" progress bar.
 *
 * The overlay only appears if loading takes longer than `delay` ms, so fast
 * (cached) loads don't cause a distracting flash.
 */
export const Loading = ({ className, message, delay = 200 }) => {
  const [visible, setVisible] = useState(delay <= 0);

  useEffect(() => {
    if (delay <= 0) return undefined;
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!visible) return null;

  const label = message || "Loading data";

  return (
    <div
      className={classNames("loading-screen-overlay", className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="f1-loader">
        <div className="f1-loader__ring" aria-hidden="true">
          <span className="f1-loader__track" />
          <span className="f1-loader__comet" />
          <span className="f1-loader__core">
            <img src="/logos/header.png" alt="" draggable="false" />
          </span>
        </div>

        <div className="f1-loader__text">
          <span className="f1-loader__eyebrow">
            <span className="f1-loader__live-dot" />
            F1 Telemetry
          </span>
          <p className="f1-loader__message">{label}</p>
        </div>

        <div className="f1-loader__bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
};
