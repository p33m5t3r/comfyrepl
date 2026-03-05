import { create } from "zustand";
import type { Batch, ImageEntry } from "./types";

interface ViewerStore {
  batches: Batch[];
  selectedBatchId: string | null;
  selectedImageIndex: number;
  zoomedImage: ImageEntry | null;
  diffSelecting: boolean;
  diffFirst: ImageEntry | null;
  diffPair: [ImageEntry, ImageEntry] | null;
  connected: boolean;

  addBatch(batch: Batch): void;
  appendToBatch(id: string, images: ImageEntry[]): void;
  selectBatch(id: string): void;
  selectImageIndex(i: number): void;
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
  selectedImageIndex: 0,
  zoomedImage: null,
  diffSelecting: false,
  diffFirst: null,
  diffPair: null,
  connected: false,

  addBatch(batch) {
    set((s) => ({
      batches: [...s.batches, batch],
      selectedBatchId: batch.id,
      selectedImageIndex: 0,
    }));
  },

  appendToBatch(id, images) {
    set((s) => ({
      batches: s.batches.map((b) =>
        b.id === id ? { ...b, images: [...b.images, ...images] } : b,
      ),
      selectedBatchId: id,
    }));
  },

  selectBatch(id) {
    set({
      selectedBatchId: id,
      selectedImageIndex: 0,
      zoomedImage: null,
      diffPair: null,
      diffSelecting: false,
      diffFirst: null,
    });
  },

  selectImageIndex(i) {
    set({ selectedImageIndex: i });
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
      selectedImageIndex: 0,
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
