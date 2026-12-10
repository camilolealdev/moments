import { create } from "zustand";

type EditableField = "sender" | "recipient" | "dedication" | "location";

type GiftDraftState = {
  sender: string;
  recipient: string;
  dedication: string;
  location: string;
  units: number;
  consent: boolean;
  redemptionRequested: boolean;
  setField: (field: EditableField, value: string) => void;
  setConsent: (consent: boolean) => void;
  requestRedemption: () => void;
};

export const useGiftDraft = create<GiftDraftState>((set) => ({
  sender: "",
  recipient: "",
  dedication: "Hay conversaciones que merecen otro café.",
  location: "",
  units: 2,
  consent: false,
  redemptionRequested: false,
  setField: (field, value) => set({ [field]: value }),
  setConsent: (consent) => set({ consent }),
  requestRedemption: () => set({ redemptionRequested: true }),
}));
