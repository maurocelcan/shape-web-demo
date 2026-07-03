import { create } from "zustand";
import { mockPayments } from "@/data/mock-payments";
import type { Payment } from "@/types";

interface PaymentsState {
  payments: Payment[];
  addPayment: (payment: Omit<Payment, "id">) => void;
  updatePayment: (id: string, data: Partial<Payment>) => void;
  markAsPaid: (id: string) => void;
  deletePayment: (id: string) => void;
}

export const usePaymentsStore = create<PaymentsState>((set) => ({
  payments: mockPayments,

  addPayment: (data) =>
    set((s) => ({
      payments: [...s.payments, { ...data, id: `pay_${Date.now()}` }],
    })),

  updatePayment: (id, data) =>
    set((s) => ({
      payments: s.payments.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),

  markAsPaid: (id) =>
    set((s) => ({
      payments: s.payments.map((p) =>
        p.id === id
          ? { ...p, status: "paid", paidAt: new Date().toISOString().split("T")[0] }
          : p
      ),
    })),

  deletePayment: (id) =>
    set((s) => ({ payments: s.payments.filter((p) => p.id !== id) })),
}));
