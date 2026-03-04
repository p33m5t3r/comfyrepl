import { useViewerStore } from "../store";

export function StatusBar() {
  const connected = useViewerStore((s) => s.connected);
  const diffSelecting = useViewerStore((s) => s.diffSelecting);
  const diffFirst = useViewerStore((s) => s.diffFirst);
  const diffPair = useViewerStore((s) => s.diffPair);
  const startDiffSelect = useViewerStore((s) => s.startDiffSelect);
  const cancelDiff = useViewerStore((s) => s.cancelDiff);

  const diffActive = diffSelecting || diffPair !== null;

  let diffLabel = "diff";
  if (diffSelecting && !diffFirst) diffLabel = "select first image...";
  else if (diffSelecting && diffFirst) diffLabel = "select second image...";

  return (
    <div style={styles.bar}>
      <span style={{ color: connected ? "#7f7" : "#f77" }}>
        {connected ? "connected" : "disconnected"}
      </span>
      <button
        style={{
          ...styles.btn,
          ...(diffActive ? styles.btnActive : {}),
        }}
        onClick={diffActive ? cancelDiff : startDiffSelect}
      >
        {diffActive ? `${diffLabel} [esc]` : "diff"}
      </button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  bar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "4px 12px",
    fontSize: 11,
    borderBottom: "1px solid #333",
    flexShrink: 0,
  },
  btn: {
    background: "#333",
    color: "#ccc",
    border: "1px solid #555",
    borderRadius: 3,
    padding: "2px 10px",
    cursor: "pointer",
    fontFamily: "monospace",
    fontSize: 11,
  },
  btnActive: {
    background: "#553",
    borderColor: "#aa7",
    color: "#ff7",
  },
};
