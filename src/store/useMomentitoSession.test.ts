import { beforeEach, describe, expect, it } from "vitest";
import { isMomentitoDraftReady, useMomentitoSession } from "./useMomentitoSession";

describe("useMomentitoSession", () => {
  beforeEach(() => {
    useMomentitoSession.setState({
      activeModuleId: "M01",
      sender: "",
      recipient: "",
      dedication: "Pensé en ti y quiero que este momentito sí suceda.",
      consent: false,
      saved: {},
    });
  });

  it("keeps a shared draft per selected module", () => {
    const session = useMomentitoSession.getState();
    session.selectModule("M12");
    session.setField("sender", "Ana");
    session.setField("recipient", "Luis");
    session.setConsent(true);
    session.requestMomentito("M12");

    expect(useMomentitoSession.getState().saved.M12).toMatchObject({
      moduleId: "M12",
      sender: "Ana",
      recipient: "Luis",
      status: "requested",
      consent: true,
    });
  });

  it("does not consider an incomplete or unconsented draft ready", () => {
    expect(isMomentitoDraftReady({ sender: "A", recipient: "Luis", consent: true })).toBe(false);
    expect(isMomentitoDraftReady({ sender: "Ana", recipient: "Luis", consent: false })).toBe(false);
    expect(isMomentitoDraftReady({ sender: "Ana", recipient: "Luis", consent: true })).toBe(true);
  });
});
