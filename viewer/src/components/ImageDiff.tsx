import { useCallback, useEffect, useRef, useState } from "react";
import { useViewerStore } from "../store";

export function ImageDiff() {
  const diffPair = useViewerStore((s) => s.diffPair);
  const cancelDiff = useViewerStore((s) => s.cancelDiff);

  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderX, setSliderX] = useState(0.5);
  const dragging = useRef(false);

  const updateSlider = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setSliderX(x);
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      updateSlider(e.clientX);
    },
    [updateSlider],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging.current) return;
      updateSlider(e.clientX);
    },
    [updateSlider],
  );

  const handleMouseUp = useCallback(() => {
    dragging.current = false;
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") cancelDiff();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelDiff]);

  if (!diffPair) return null;
  const [imgA, imgB] = diffPair;

  return (
    <div style={styles.overlay}>
      <div style={styles.backdrop} onClick={cancelDiff} />
      <div
        ref={containerRef}
        style={styles.container}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Image B (right/bottom layer) */}
        <img
          src={`data:image/png;base64,${imgB.data}`}
          style={styles.imgFull}
          alt={imgB.label || "B"}
          draggable={false}
        />
        {/* Image A (left, clipped) */}
        <div
          style={{
            ...styles.imgClip,
            clipPath: `inset(0 ${(1 - sliderX) * 100}% 0 0)`,
          }}
        >
          <img
            src={`data:image/png;base64,${imgA.data}`}
            style={styles.imgFull}
            alt={imgA.label || "A"}
            draggable={false}
          />
        </div>
        {/* Slider line */}
        <div
          style={{
            ...styles.slider,
            left: `${sliderX * 100}%`,
          }}
        >
          <div style={styles.sliderHandle} />
        </div>
        {/* Labels */}
        <div style={{ ...styles.sideLabel, left: 8 }}>
          A{imgA.label ? `: ${imgA.label}` : ""}
        </div>
        <div style={{ ...styles.sideLabel, right: 8 }}>
          B{imgB.label ? `: ${imgB.label}` : ""}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 100,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.85)",
  },
  container: {
    position: "relative",
    maxWidth: "90vw",
    maxHeight: "90vh",
    cursor: "col-resize",
    userSelect: "none",
    zIndex: 101,
  },
  imgFull: {
    display: "block",
    maxWidth: "90vw",
    maxHeight: "90vh",
    objectFit: "contain",
  },
  imgClip: {
    position: "absolute",
    inset: 0,
  },
  slider: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    background: "#fff",
    transform: "translateX(-50%)",
    pointerEvents: "none",
  },
  sliderHandle: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 24,
    height: 24,
    borderRadius: "50%",
    background: "#fff",
    border: "2px solid #333",
    transform: "translate(-50%, -50%)",
  },
  sideLabel: {
    position: "absolute",
    bottom: 8,
    background: "rgba(0,0,0,0.7)",
    padding: "2px 8px",
    borderRadius: 3,
    fontSize: 11,
    color: "#ccc",
  },
};
