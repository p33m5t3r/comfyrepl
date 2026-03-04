import { useViewerStore } from "../store";
import type { ImageEntry } from "../types";

export function BatchGrid() {
  const batches = useViewerStore((s) => s.batches);
  const selectedBatchId = useViewerStore((s) => s.selectedBatchId);
  const zoomImage = useViewerStore((s) => s.zoomImage);
  const diffSelecting = useViewerStore((s) => s.diffSelecting);
  const diffFirst = useViewerStore((s) => s.diffFirst);
  const selectForDiff = useViewerStore((s) => s.selectForDiff);

  const batch = batches.find((b) => b.id === selectedBatchId);

  if (!batch) {
    return (
      <div style={styles.empty}>
        <span style={{ color: "#555" }}>no images yet</span>
      </div>
    );
  }

  function handleClick(img: ImageEntry) {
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
    <div style={styles.grid}>
      {batch.images.map((img, i) => (
        <div
          key={i}
          style={{
            ...styles.cell,
            ...(diffSelecting ? styles.cellDiffMode : {}),
            ...(isFirstDiffSelection(img) ? styles.cellDiffSelected : {}),
          }}
          onClick={() => handleClick(img)}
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
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: 8,
    padding: 12,
    alignContent: "start",
    overflowY: "auto",
  },
  cell: {
    cursor: "pointer",
    borderRadius: 4,
    overflow: "hidden",
    border: "2px solid transparent",
    transition: "border-color 0.15s",
  },
  cellDiffMode: {
    borderColor: "#553",
  },
  cellDiffSelected: {
    borderColor: "#ff7",
  },
  image: {
    width: "100%",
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
