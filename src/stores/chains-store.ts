import { create } from "zustand";
import { mockChainsList, type ChainEntry } from "@/data/mock-chains";

interface ChainsState {
  chains: ChainEntry[];
  addChain: (chain: Omit<ChainEntry, "id" | "sedes" | "totalMembers" | "ingresos">) => ChainEntry;
  updateChain: (id: string, data: Partial<ChainEntry>) => void;
  deleteChain: (id: string) => void;
}

export const useChainsStore = create<ChainsState>((set) => ({
  chains: mockChainsList,

  addChain: (data) => {
    const newChain: ChainEntry = {
      ...data,
      id: `c${Date.now()}`,
      sedes: 0,
      totalMembers: 0,
      ingresos: "$0",
    };
    set((s) => ({ chains: [...s.chains, newChain] }));
    return newChain;
  },

  updateChain: (id, data) =>
    set((s) => ({
      chains: s.chains.map((c) => (c.id === id ? { ...c, ...data } : c)),
    })),

  deleteChain: (id) =>
    set((s) => ({ chains: s.chains.filter((c) => c.id !== id) })),
}));
