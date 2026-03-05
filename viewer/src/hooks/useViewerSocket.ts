import { useEffect, useRef } from "react";
import { useViewerStore } from "../store";


export function useViewerSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const addBatch = useViewerStore((s) => s.addBatch);
  const appendToBatch = useViewerStore((s) => s.appendToBatch);
  const clearAll = useViewerStore((s) => s.clearAll);
  const setConnected = useViewerStore((s) => s.setConnected);

  useEffect(() => {
    let disposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      if (disposed) return;
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${proto}//${location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
      };

      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;
        if (!disposed) {
          reconnectTimer = setTimeout(connect, 1000);
        }
      };

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === "batch") {
          addBatch({
            id: msg.batchId,
            images: msg.images,
            timestamp: Date.now(),
          });
        } else if (msg.type === "append") {
          appendToBatch(msg.batchId, msg.images);
        } else if (msg.type === "history") {
          for (const b of msg.batches) {
            addBatch({
              id: b.batchId,
              images: b.images,
              timestamp: Date.now(),
            });
          }
        } else if (msg.type === "clear") {
          clearAll();
        }
      };
    }

    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [addBatch, appendToBatch, clearAll, setConnected]);
}
