import { Suspense } from "react";
import { experienceRegistry } from "@/lib/experiences";
import { CreateCard } from "./CreateCard";

export const metadata = {
  title: "Crea tu tarjeta privada · Momentitos",
  alternates: { canonical: "/crear/" },
};

export default function CreatePage() {
  const cards = experienceRegistry.map(({ id, title, palette }) => ({
    id,
    title,
    accent: palette.accent,
  }));

  return (
    <Suspense fallback={<p role="status">Preparando tu tarjeta…</p>}>
      <CreateCard cards={cards} />
    </Suspense>
  );
}
