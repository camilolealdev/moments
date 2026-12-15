export type Status = "sent" | "requested" | "approved" | "redeemed" | "declined" | "cancelled";
export type Action = "view" | "request" | "approve" | "complete" | "decline" | "cancel";
export type Role = "sender" | "recipient";
export type Card = {
  module: string;
  sender: string;
  recipient: string;
  message: string;
  plan: string;
  status: Status;
  proposal: string | null;
  created_at: string;
  requested_at: string | null;
  approved_at: string | null;
  closed_at: string | null;
};
export type CardView = { role: Role; card: Card; title: string; recipientToken?: string };
export const tokenPattern = /^[a-f0-9]{64}$/;
