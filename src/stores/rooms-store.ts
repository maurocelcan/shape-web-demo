import { create } from "zustand";
import { mockRooms } from "@/data/mock-rooms";
import type { Room } from "@/types";

interface RoomsState {
  rooms: Room[];
  addRoom: (room: Omit<Room, "id" | "createdAt">) => Room;
  updateRoom: (id: string, data: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  getRoomsByBranch: (branchId: string) => Room[];
  assignClassToRoom: (roomId: string, classId: string) => void;
  unassignClassFromRoom: (roomId: string, classId: string) => void;
  assignCoachToRoom: (roomId: string, coachId: string) => void;
  unassignCoachFromRoom: (roomId: string, coachId: string) => void;
}

export const useRoomsStore = create<RoomsState>((set, get) => ({
  rooms: mockRooms,

  addRoom: (data) => {
    const newRoom: Room = {
      ...data,
      id: `room_${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    set((s) => ({ rooms: [...s.rooms, newRoom] }));
    return newRoom;
  },

  updateRoom: (id, data) =>
    set((s) => ({ rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...data } : r)) })),

  deleteRoom: (id) =>
    set((s) => ({ rooms: s.rooms.filter((r) => r.id !== id) })),

  getRoomsByBranch: (branchId) => get().rooms.filter((r) => r.branchId === branchId),

  assignClassToRoom: (roomId, classId) =>
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, assignedClassIds: Array.from(new Set([...(r.assignedClassIds ?? []), classId])) }
          : r
      ),
    })),

  unassignClassFromRoom: (roomId, classId) =>
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, assignedClassIds: (r.assignedClassIds ?? []).filter((id) => id !== classId) }
          : r
      ),
    })),

  assignCoachToRoom: (roomId, coachId) =>
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, assignedCoachIds: Array.from(new Set([...(r.assignedCoachIds ?? []), coachId])) }
          : r
      ),
    })),

  unassignCoachFromRoom: (roomId, coachId) =>
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, assignedCoachIds: (r.assignedCoachIds ?? []).filter((id) => id !== coachId) }
          : r
      ),
    })),
}));
