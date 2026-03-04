import { useViewerSocket } from "./hooks/useViewerSocket";
import { useViewerStore } from "./store";
import { Sidebar } from "./components/Sidebar";
import { BatchGrid } from "./components/BatchGrid";
import { ImageZoom } from "./components/ImageZoom";
import { ImageDiff } from "./components/ImageDiff";
import { StatusBar } from "./components/StatusBar";

export function App() {
  useViewerSocket();

  const zoomedImage = useViewerStore((s) => s.zoomedImage);
  const diffPair = useViewerStore((s) => s.diffPair);

  return (
    <div style={styles.container}>
      <StatusBar />
      <div style={styles.body}>
        <Sidebar />
        <BatchGrid />
      </div>
      {zoomedImage && <ImageZoom />}
      {diffPair && <ImageDiff />}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#111",
    color: "#ccc",
    fontFamily: "monospace",
  },
  body: {
    display: "flex",
    flex: 1,
    overflow: "hidden",
  },
};
