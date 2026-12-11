import { create } from "zustand";

/** Whether the expanded search panel under the navbar is open. */
export const useSearchUi = create<{ open: boolean; setOpen: (v: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
