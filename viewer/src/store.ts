import { create } from "zustand";
import type { Batch, ImageEntry } from "./types";

interface ViewerStore {
  batches: Batch[];
  selectedBatchId: string | null;
  zoomedImage: ImageEntry | null;
  diffSelecting: boolean;
  diffFirst: ImageEntry | null;
  diffPair: [ImageEntry, ImageEntry] | null;
  connected: boolean;

  addBatch(batch: Batch): void;
  selectBatch(id: string): void;
  zoomImage(img: ImageEntry): void;
  closeZoom(): void;
  startDiffSelect(): void;
  selectForDiff(img: ImageEntry): void;
  cancelDiff(): void;
  clearAll(): void;
  setConnected(v: boolean): void;
}

export const useViewerStore = create<ViewerStore>((set, get) => ({
  batches: [],
  selectedBatchId: null,
  zoomedImage: null,
  diffSelecting: false,
  diffFirst: null,
  diffPair: null,
  connected: false,

  addBatch(batch) {
    set((s) => ({
      batches: [...s.batches, batch],
      selectedBatchId: batch.id,
    }));
  },

  selectBatch(id) {
    set({
      selectedBatchId: id,
      zoomedImage: null,
      diffPair: null,
      diffSelecting: false,
      diffFirst: null,
    });
  },

  zoomImage(img) {
    set({ zoomedImage: img });
  },

  closeZoom() {
    set({ zoomedImage: null });
  },

  startDiffSelect() {
    set({ diffSelecting: true, diffFirst: null, diffPair: null });
  },

  selectForDiff(img) {
    const { diffFirst } = get();
    if (!diffFirst) {
      set({ diffFirst: img });
    } else {
      set({
        diffPair: [diffFirst, img],
        diffSelecting: false,
        diffFirst: null,
      });
    }
  },

  cancelDiff() {
    set({
      diffSelecting: false,
      diffFirst: null,
      diffPair: null,
    });
  },

  clearAll() {
    set({
      batches: [],
      selectedBatchId: null,
      zoomedImage: null,
      diffSelecting: false,
      diffFirst: null,
      diffPair: null,
    });
  },

  setConnected(v) {
    set({ connected: v });
  },
}));
