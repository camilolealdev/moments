import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MomentitoDraftField = "sender" | "recipient" | "dedication";

export type SavedMomentito = {
  moduleId: string;
  sender: string;
  recipient: string;
  dedication: string;
  consent: boolean;
  status: "draft" | "requested";
  savedAt: string;
  cinema?: { title: string; mode: "home" | "theater" };
};

type MomentitoSessionState = {
  activeModuleId: string;
  sender: string;
  recipient: string;
  dedication: string;
  consent: boolean;
  saved: Record<string, SavedMomentito>;
  selectModule: (moduleId: string) => void;
  setField: (field: MomentitoDraftField, value: string) => void;
  setConsent: (consent: boolean) => void;
  requestMomentito: (moduleId: string) => void;
  saveCinema: (card: Pick<SavedMomentito, "sender" | "recipient" | "dedication"> & {
    cinema: NonNullable<SavedMomentito["cinema"]>;
  }) => void;
  resetCurrent: () => void;
};

const initialDraft = {
  sender: "",
  recipient: "",
  dedication: "Pensé en ti y quiero que este momentito sí suceda.",
  consent: false,
};

export const useMomentitoSession = create<MomentitoSessionState>()(
  persist(
    (set) => ({
      activeModuleId: "M01",
      ...initialDraft,
      saved: {},
      selectModule: (moduleId) =>
        set((state) => {
          const saved = state.saved[moduleId];
          return {
            activeModuleId: moduleId,
            sender: saved?.sender ?? "",
            recipient: saved?.recipient ?? "",
            dedication: saved?.dedication ?? initialDraft.dedication,
            consent: saved?.consent ?? false,
          };
        }),
      setField: (field, value) => set({ [field]: value }),
      setConsent: (consent) => set({ consent }),
      saveCinema: (card) => set((state) => ({
        saved: {
          ...state.saved,
          M09: { ...card, moduleId: "M09", consent: true, status: "requested", savedAt: new Date().toISOString() },
        },
      })),
      requestMomentito: (moduleId) =>
        set((state) => ({
          saved: {
            ...state.saved,
            [moduleId]: {
              moduleId,
              sender: state.sender.trim(),
              recipient: state.recipient.trim(),
              dedication: state.dedication.trim(),
              consent: state.consent,
              status: "requested",
              savedAt: new Date().toISOString(),
            },
          },
        })),
      resetCurrent: () => set({ ...initialDraft }),
    }),
    {
      name: "momentitos-session",
      skipHydration: true,
      partialize: (state) => ({
        activeModuleId: state.activeModuleId,
        sender: state.sender,
        recipient: state.recipient,
        dedication: state.dedication,
        consent: state.consent,
        saved: state.saved,
      }),
    },
  ),
);

export const isMomentitoDraftReady = (draft: Pick<MomentitoSessionState, "sender" | "recipient" | "consent">) =>
  draft.sender.trim().length >= 2 && draft.recipient.trim().length >= 2 && draft.consent;
