"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import { MomentitoCommitBar } from "@/components/MomentitoCommitBar";
import { M01Experience } from "@/components/M01Experience";
import { experienceRegistry } from "@/lib/experiences";
import { qualifiedManifests } from "@/modules/qualified-manifests";
import { M02Experience } from "@/modules/M02/M02Experience";
import { M03Experience } from "@/modules/M03/M03Experience";
import { M04Experience } from "@/modules/M04/M04Experience";
import { M05Experience } from "@/modules/M05/M05Experience";
import { M06Experience } from "@/modules/M06/M06Experience";
import { M07Experience } from "@/modules/M07/M07Experience";
import { M08Experience } from "@/modules/M08/M08Experience";
import { M09Experience } from "@/modules/M09/M09Experience";
import { M10Experience } from "@/modules/M10/M10Experience";
import { M11Experience } from "@/modules/M11/M11Experience";
import { M12Experience } from "@/modules/M12/M12Experience";
import { M13Experience } from "@/modules/M13/M13Experience";
import { M14Experience } from "@/modules/M14/M14Experience";
import { M15Experience } from "@/modules/M15/M15Experience";
import { M16Experience } from "@/modules/M16/M16Experience";
import { M17Experience } from "@/modules/M17/M17Experience";
import { M18Experience } from "@/modules/M18/M18Experience";
import { M19Experience } from "@/modules/M19/M19Experience";
import M20Experience from "@/modules/M20/M20Experience";
import { M21Experience } from "@/modules/M21/M21Experience";
import { M22Experience } from "@/modules/M22/M22Experience";
import M23Experience from "@/modules/M23/M23Experience";
import M24Experience from "@/modules/M24/M24Experience";
import { useMomentitoSession } from "@/store/useMomentitoSession";
import styles from "./page.module.css";

const experienceComponents: Record<string, ComponentType> = {
  M01: M01Experience,
  M02: M02Experience,
  M03: M03Experience,
  M04: M04Experience,
  M05: M05Experience,
  M06: M06Experience,
  M07: M07Experience,
  M08: M08Experience,
  M09: M09Experience,
  M10: M10Experience,
  M11: M11Experience,
  M12: M12Experience,
  M13: M13Experience,
  M14: M14Experience,
  M15: M15Experience,
  M16: M16Experience,
  M17: M17Experience,
  M18: M18Experience,
  M19: M19Experience,
  M20: M20Experience,
  M21: M21Experience,
  M22: M22Experience,
  M23: M23Experience,
  M24: M24Experience,
};

export default function ModulesPage() {
  const [selectedId, setSelectedId] = useState("M01");
  const selectModule = useMomentitoSession((state) => state.selectModule);
  useEffect(() => {
    const syncFromUrl = () => {
      const requestedId = new URLSearchParams(window.location.search).get("module");
      const moduleId = requestedId && experienceRegistry.some((experience) => experience.id === requestedId) ? requestedId : "M01";
      setSelectedId(moduleId);
      selectModule(moduleId);
    };
    const hydration = useMomentitoSession.persist?.rehydrate?.();
    if (hydration) {
      void hydration.then(syncFromUrl).catch(syncFromUrl);
    } else {
      syncFromUrl();
    }
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [selectModule]);
  const selected = useMemo(
    () => experienceRegistry.find((experience) => experience.id === selectedId) ?? experienceRegistry[0],
    [selectedId],
  );
  const Component = experienceComponents[selected.id];
  const manifest = qualifiedManifests.find((module) => module.id === selected.id);
  const openModule = (moduleId: string) => {
    setSelectedId(moduleId);
    selectModule(moduleId);
    window.history.pushState(null, "", `./?module=${encodeURIComponent(moduleId)}`);
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a className={styles.wordmark} href="../">momenti<span>tos</span></a>
        <div>
          <p className={styles.kicker}>Laboratorio local · 24 módulos</p>
          <h1>Escoge un momentito<br /><em>y hazlo suceder.</em></h1>
          <p className={styles.intro}>Cada módulo conserva su escena, su planner y su fallback accesible. Todo lo que ves aquí funciona localmente: no hay reservas, envíos ni datos inventados.</p>
        </div>
        <a className={styles.backLink} href="../">← Volver a la colección</a>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Selector de experiencias">
          <div className={styles.sidebarHeading}>
            <span>Catálogo</span>
            <strong>{selectedId} / 24</strong>
          </div>
          <div className={styles.moduleList}>
            {experienceRegistry.map((experience) => (
              <button
                className={`${styles.moduleButton} ${experience.id === selected.id ? styles.moduleButtonActive : ""}`}
                key={experience.id}
                type="button"
                aria-current={experience.id === selected.id ? "true" : undefined}
                onClick={() => openModule(experience.id)}
              >
                <span>{experience.id}</span>
                <span>{experience.title}</span>
                <small>{experience.status === "ready" ? "listo" : "planned"}</small>
              </button>
            ))}
          </div>
        </aside>

        <section className={styles.stage} aria-labelledby="module-title">
          <div className={styles.stageHeading}>
            <div>
              <p className={styles.kicker}>{selected.id} · {selected.category}</p>
              <h2 id="module-title">{selected.title}</h2>
              <p>{selected.copy.promise}</p>
            </div>
            <span className={styles.status}>{selected.status === "ready" ? "listo para regalar" : "en laboratorio"}</span>
          </div>

          <div className={styles.experienceFrame}>
            {Component ? <Component /> : <p>Este módulo todavía está preparando su escena.</p>}
          </div>

          <MomentitoCommitBar moduleId={selected.id} title={selected.title} />

          <div className={styles.metaGrid}>
            <article>
              <span className={styles.metaLabel}>Interacción</span>
              <p>{selected.interaction}</p>
            </article>
            <article>
              <span className={styles.metaLabel}>Planificador</span>
              <p>{manifest ? `${manifest.planner.duration} · ${manifest.planner.freeAlternative}` : "Disponible en la experiencia M01."}</p>
            </article>
            <article>
              <span className={styles.metaLabel}>Estado</span>
              <p>{manifest ? "Escena y criterios construidos; backend de redención pendiente." : "Vertical funcional con redención simulada."}</p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
