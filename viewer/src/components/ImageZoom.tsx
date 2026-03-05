import { useCallback, useEffect, useRef, useState } from "react";
import { useViewerStore } from "../store";

export function ImageZoom() {
  const zoomedImage = useViewerStore((s) => s.zoomedImage);
  const closeZoom = useViewerStore((s) => s.closeZoom);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((z) => Math.max(0.1, Math.min(z * factor, 20)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setOffset((o) => ({ x: o.x + dx, y: o.y + dy }));
  }, []);

  const handleMouseUp = useCallback(() => {
    dragging.current = false;
  }, []);

  // Reset zoom/pan when the image changes
  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [zoomedImage]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter") {
        closeZoom();
        e.preventDefault();
        return;
      }

      const store = useViewerStore.getState();
      const batch = store.batches.find((b) => b.id === store.selectedBatchId);
      if (!batch || batch.images.length === 0) return;

      const n = batch.images.length;
      const cols = n <= 1 ? 1 : n <= 4 ? 2 : Math.ceil(Math.sqrt(n));
      let idx = store.selectedImageIndex;
      const row = Math.floor(idx / cols);
      const col = idx % cols;

      switch (e.key) {
        case "h":
        case "ArrowLeft":
          if (col > 0) idx--;
          break;
        case "l":
        case "ArrowRight":
          if (idx + 1 < n) idx++;
          break;
        case "k":
        case "ArrowUp":
          if (row > 0) idx -= cols;
          break;
        case "j":
        case "ArrowDown":
          if (idx + cols < n) idx += cols;
          break;
        default:
          return;
      }
      e.preventDefault();
      store.selectImageIndex(idx);
      store.zoomImage(batch.images[idx]);
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeZoom]);

  if (!zoomedImage) return null;

  return (
    <div
      style={styles.overlay}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        style={styles.backdrop}
        onClick={closeZoom}
      />
      <img
        src={`data:image/png;base64,${zoomedImage.data}`}
        alt={zoomedImage.label || "zoomed"}
        style={{
          ...styles.image,
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
        }}
        draggable={false}
      />
      {zoomedImage.label && (
        <div style={styles.label}>{zoomedImage.label}</div>
      )}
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
    cursor: "grab",
  },
  backdrop: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.85)",
  },
  image: {
    position: "relative",
    maxWidth: "98vw",
    maxHeight: "98vh",
    objectFit: "contain",
    userSelect: "none",
    transformOrigin: "center center",
  },
  label: {
    position: "absolute",
    bottom: 16,
    left: "50%",
    transform: "translateX(-50%)",
    background: "rgba(0,0,0,0.7)",
    padding: "4px 12px",
    borderRadius: 4,
    fontSize: 12,
    color: "#ccc",
    zIndex: 101,
  },
};
