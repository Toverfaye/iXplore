import { describe, it, expect } from "vitest";
import { buildRoute, emptyAnswers } from "./experience";

describe("buildRoute", () => {
  it("puts the robotics lab first for staff shortage + robotics", () => {
    const r = buildRoute({ ...emptyAnswers, sector: "metaal", challenge: "personeel", techs: ["robotica"] });
    expect(r[0]?.lab.id).toBe("robotics");
  });
  it("always includes all four labs", () => {
    expect(buildRoute(emptyAnswers)).toHaveLength(4);
  });
});
