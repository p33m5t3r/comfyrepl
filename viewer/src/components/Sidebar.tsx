import { useViewerStore } from "../store";

export function Sidebar() {
  const batches = useViewerStore((s) => s.batches);
  const selectedBatchId = useViewerStore((s) => s.selectedBatchId);
  const selectBatch = useViewerStore((s) => s.selectBatch);

  return (
    <div style={styles.sidebar}>
      {[...batches].reverse().map((batch) => (
        <div
          key={batch.id}
          style={{
            ...styles.batchRow,
            borderColor:
              batch.id === selectedBatchId ? "#7af" : "transparent",
          }}
          onClick={() => selectBatch(batch.id)}
        >
          <div style={styles.thumbStrip}>
            {batch.images.map((img, i) => (
              <img
                key={i}
                src={`data:image/png;base64,${img.data}`}
                style={styles.thumb}
                alt={img.label || `image ${i}`}
              />
            ))}
          </div>
          {batch.images.length > 0 && batch.images[0].label && (
            <div style={styles.label}>{batch.images[0].label}</div>
          )}
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: 180,
    minWidth: 180,
    background: "#1a1a1a",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 4,
    padding: 4,
    borderRight: "1px solid #333",
  },
  batchRow: {
    cursor: "pointer",
    border: "2px solid transparent",
    borderRadius: 4,
    overflow: "hidden",
    padding: 2,
  },
  thumbStrip: {
    display: "flex",
    gap: 2,
    overflowX: "hidden",
  },
  thumb: {
    height: 48,
    objectFit: "cover",
    borderRadius: 2,
    flexShrink: 0,
  },
  label: {
    fontSize: 10,
    padding: "2px 4px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    color: "#999",
  },
};
