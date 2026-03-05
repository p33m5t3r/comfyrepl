import { useEffect } from "react";
import { useViewerStore } from "../store";
import type { ImageEntry } from "../types";

export function BatchGrid() {
  const batches = useViewerStore((s) => s.batches);
  const selectedBatchId = useViewerStore((s) => s.selectedBatchId);
  const selectedImageIndex = useViewerStore((s) => s.selectedImageIndex);
  const selectImageIndex = useViewerStore((s) => s.selectImageIndex);
  const zoomImage = useViewerStore((s) => s.zoomImage);
  const zoomedImage = useViewerStore((s) => s.zoomedImage);
  const closeZoom = useViewerStore((s) => s.closeZoom);
  const diffSelecting = useViewerStore((s) => s.diffSelecting);
  const diffFirst = useViewerStore((s) => s.diffFirst);
  const selectForDiff = useViewerStore((s) => s.selectForDiff);

  const batch = batches.find((b) => b.id === selectedBatchId);
  const count = batch?.images.length ?? 0;
  const cols = count <= 1 ? 1 : count <= 4 ? 2 : Math.ceil(Math.sqrt(count));

  useEffect(() => {
    if (!batch || zoomedImage) return;

    function onKey(e: KeyboardEvent) {
      // Don't capture if an overlay is open (diff handles its own Escape)
      const { diffPair } = useViewerStore.getState();
      if (diffPair) return;

      const n = batch!.images.length;
      if (n === 0) return;

      let idx = useViewerStore.getState().selectedImageIndex;
      const row = Math.floor(idx / cols);
      const col = idx % cols;

      switch (e.key) {
        case "h":
        case "ArrowLeft":
          if (col > 0) selectImageIndex(idx - 1);
          break;
        case "l":
        case "ArrowRight":
          if (idx + 1 < n) selectImageIndex(idx + 1);
          break;
        case "k":
        case "ArrowUp":
          if (row > 0) selectImageIndex(idx - cols);
          break;
        case "j":
        case "ArrowDown": {
          const next = idx + cols;
          if (next < n) selectImageIndex(next);
          break;
        }
        case "Enter":
          if (diffSelecting) {
            selectForDiff(batch!.images[idx]);
          } else {
            zoomImage(batch!.images[idx]);
          }
          break;
        default:
          return;
      }
      e.preventDefault();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [batch, cols, zoomedImage, diffSelecting, selectImageIndex, zoomImage, selectForDiff, closeZoom]);

  if (!batch) {
    return (
      <div style={styles.empty}>
        <span style={{ color: "#555" }}>no images yet</span>
      </div>
    );
  }

  function handleClick(img: ImageEntry, i: number) {
    selectImageIndex(i);
    if (diffSelecting) {
      selectForDiff(img);
    } else {
      zoomImage(img);
    }
  }

  function isFirstDiffSelection(img: ImageEntry) {
    return diffFirst !== null && diffFirst.data === img.data;
  }

  return (
    <div
      style={{
        ...styles.grid,
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
      }}
    >
      {batch.images.map((img, i) => (
        <div
          key={i}
          style={{
            ...styles.cell,
            ...(i === selectedImageIndex ? styles.cellSelected : {}),
            ...(diffSelecting ? styles.cellDiffMode : {}),
            ...(isFirstDiffSelection(img) ? styles.cellDiffSelected : {}),
          }}
          onClick={() => handleClick(img, i)}
        >
          <img
            src={`data:image/png;base64,${img.data}`}
            style={styles.image}
            alt={img.label || `image ${i}`}
          />
          {img.label && <div style={styles.label}>{img.label}</div>}
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  empty: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    flex: 1,
    display: "grid",
    gap: 8,
    padding: 12,
    alignContent: "center",
    justifyItems: "center",
    overflowY: "auto",
  },
  cell: {
    cursor: "pointer",
    borderRadius: 4,
    overflow: "hidden",
    border: "2px solid transparent",
    transition: "border-color 0.15s",
  },
  cellSelected: {
    borderColor: "#7af",
  },
  cellDiffMode: {
    borderColor: "#553",
  },
  cellDiffSelected: {
    borderColor: "#ff7",
  },
  image: {
    width: "100%",
    maxHeight: "80vh",
    objectFit: "contain",
    display: "block",
  },
  label: {
    fontSize: 11,
    padding: "4px 6px",
    color: "#999",
    background: "#1a1a1a",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
};
