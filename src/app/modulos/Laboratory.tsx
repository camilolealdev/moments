"use client";

import { Component, Suspense, lazy, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { MomentitoCommitBar } from "@/components/MomentitoCommitBar";
import type { ExperienceManifest } from "@/lib/experiences";
import { useMomentitoSession } from "@/store/useMomentitoSession";
import styles from "./page.module.css";

const scenes: Record<string, ComponentType> = {
  M01: lazy(async () => {
    const { M01Experience } = await import("@/components/M01Experience");
    return { default: function CoffeeLab() { return <M01Experience inLaboratory />; } };
  }),
  M02: lazy(() => import("@/modules/M02/M02Experience").then((m) => ({ default: m.M02Experience }))),
  M03: lazy(() => import("@/modules/M03/M03Experience").then((m) => ({ default: m.M03Experience }))),
  M04: lazy(() => import("@/modules/M04/M04Experience").then((m) => ({ default: m.M04Experience }))),
  M05: lazy(() => import("@/modules/M05/M05Experience").then((m) => ({ default: m.M05Experience }))),
  M06: lazy(() => import("@/modules/M06/M06Experience").then((m) => ({ default: m.M06Experience }))),
  M07: lazy(() => import("@/modules/M07/M07Experience").then((m) => ({ default: m.M07Experience }))),
  M08: lazy(() => import("@/modules/M08/M08Experience").then((m) => ({ default: m.M08Experience }))),
  M09: lazy(() => import("@/modules/M09/M09Experience").then((m) => ({ default: m.M09Experience }))),
  M10: lazy(() => import("@/modules/M10/M10Experience").then((m) => ({ default: m.M10Experience }))),
  M11: lazy(() => import("@/modules/M11/M11Experience").then((m) => ({ default: m.M11Experience }))),
  M12: lazy(() => import("@/modules/M12/M12Experience").then((m) => ({ default: m.M12Experience }))),
  M13: lazy(() => import("@/modules/M13/M13Experience").then((m) => ({ default: m.M13Experience }))),
  M14: lazy(() => import("@/modules/M14/M14Experience").then((m) => ({ default: m.M14Experience }))),
  M15: lazy(() => import("@/modules/M15/M15Experience").then((m) => ({ default: m.M15Experience }))),
  M16: lazy(() => import("@/modules/M16/M16Experience").then((m) => ({ default: m.M16Experience }))),
  M17: lazy(() => import("@/modules/M17/M17Experience").then((m) => ({ default: m.M17Experience }))),
  M18: lazy(() => import("@/modules/M18/M18Experience").then((m) => ({ default: m.M18Experience }))),
  M19: lazy(() => import("@/modules/M19/M19Experience").then((m) => ({ default: m.M19Experience }))),
  M20: lazy(() => import("@/modules/M20/M20Experience")),
  M21: lazy(() => import("@/modules/M21/M21Experience").then((m) => ({ default: m.M21Experience }))),
  M22: lazy(() => import("@/modules/M22/M22Experience").then((m) => ({ default: m.M22Experience }))),
  M23: lazy(() => import("@/modules/M23/M23Experience")),
  M24: lazy(() => import("@/modules/M24/M24Experience")),
};

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>No pudimos abrir la tarjeta. Revisa tu conexión o elige otro plan.</p>
        <button type="button" className="button button--ink" onClick={() => window.location.reload()}>Volver a intentar</button>
      </div>
    );
  }
}

export function Laboratory({ experiences }: { experiences: ExperienceManifest[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectModule = useMomentitoSession((state) => state.selectModule);
  const heading = useRef<HTMLHeadingElement>(null);
  const selected = experiences.find((item) => item.id === selectedId);
  const Scene = selected && scenes[selected.id];

  useEffect(() => {
    const syncFromUrl = () => {
      const id = new URLSearchParams(window.location.search).get("module") ?? "M01";
      setSelectedId(id);
      if (experiences.some((item) => item.id === id)) selectModule(id);
    };
    // localStorage hydration is synchronous. Query selection must win over the last session.
    void useMomentitoSession.persist?.rehydrate();
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [selectModule, experiences]);

  useEffect(() => {
    if (selectedId === null) return;
    document.title = (selected?.title ?? "Tarjeta no encontrada") + " · Momentitos";
    document.querySelector<HTMLButtonElement>('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    if (new URLSearchParams(window.location.search).has("module")) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [selected, selectedId]);

  function openModule(id: string) {
    if (id === selectedId) {
      heading.current?.focus();
      return;
    }
    window.history.pushState(null, "", `?module=${encodeURIComponent(id)}`);
    setSelectedId(id);
    selectModule(id);
  }

  return (
    <main className={styles.page}>
      <a className="skip-link" href="#module-title">Saltar a la tarjeta</a>
      <header className={styles.header}>
        <Link className={styles.wordmark} href="/" prefetch={false}>momenti<span>tos</span></Link>
        <div>
          <p className={styles.kicker}>Colección · {experiences.length} tarjetas</p>
          <h1>Escoge un momentito<br /><em>y hazlo suceder.</em></h1>
          <p className={styles.intro}>Prueba la escena y escribe tu dedicatoria. Las solicitudes locales son simulaciones. Para compartir la tarjeta, elige «Enviar por enlace privado». Aquí no se envían mensajes ni se hacen reservas o cobros.</p>
        </div>
        <Link className={styles.backLink} href="/#catalogo" prefetch={false}>← Volver a la colección</Link>
      </header>
      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Selector de experiencias">
          <div className={styles.sidebarHeading}>
            <span>Catálogo</span>
            <strong>{selected?.id ?? "—"} / {experiences.length}</strong>
          </div>
          <div className={styles.moduleList}>
            {experiences.map(({ id, title }) => (
              <button
                className={`${styles.moduleButton} ${id === selectedId ? styles.moduleButtonActive : ""}`}
                key={id}
                type="button"
                aria-current={id === selectedId ? "true" : undefined}
                onClick={() => openModule(id)}
              >
                <span>{id}</span><span>{title}</span>
              </button>
            ))}
          </div>
        </aside>
        <section className={styles.stage} aria-labelledby="module-title">
          <div className={styles.stageHeading}>
            <div>
              {selected && <p className={styles.kicker}>{selected.id} · {selected.category}</p>}
              <h2 ref={heading} id="module-title" tabIndex={-1}>
                {selectedId === null ? "Abriendo la colección…" : selected?.title ?? "No encontramos esa tarjeta"}
              </h2>
              {selected && <p>{selected.copy.promise}</p>}
            </div>
            {selected && <span className={styles.status}>Simulación local</span>}
          </div>
          {selected && Scene ? (
            <SceneBoundary key={selected.id}>
              <Suspense fallback={<p role="status">Preparando tu momentito…</p>}>
                <button className={styles.jump} type="button" onClick={() => document.getElementById("envio-privado")?.focus()}>
                  Ir al envío privado ↓
                </button>
                <div className={styles.experienceFrame} data-scene={selected.id}><Scene /></div>
                {selected.id !== "M01" && selected.id !== "M09" && (
                  <MomentitoCommitBar moduleId={selected.id} title={selected.title} />
                )}
              </Suspense>
            </SceneBoundary>
          ) : selectedId !== null && (
            <div>
              <p>Elige otra tarjeta del catálogo para empezar.</p>
              <button type="button" className="button button--ink" onClick={() => openModule("M01")}>Abrir Dos cafés, cero afán</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
