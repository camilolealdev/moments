import { handleCard } from "@/lib/card-server";

export const runtime = "nodejs";
export function POST(request: Request) {
  return handleCard(request, "recover");
}
