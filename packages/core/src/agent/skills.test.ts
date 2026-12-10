import { describe, expect, it } from "vitest";
import { decodeSubmissionSkills } from "./skills";
const fail = (): never => { throw new Error("invalid"); };
const skill = { descriptor: { identity: { environment_id: "source", source_id: "review/SKILL.md", revision: "v1" }, name: "Review", description: "Review text", allow_implicit_invocation: false }, explicit: true };
describe("frozen submission skills", () => {
  it("preserves version and host invocation policy", () => {
    expect(decodeSubmissionSkills([skill], fail)).toEqual([skill]);
    expect(decodeSubmissionSkills([], fail)).toEqual([]);
  });
  it("rejects forged native paths, duplicate identities, malformed text and oversized metadata", () => {
    for (const input of [
      [{ ...skill, root: "/tmp/forged" }],
      [skill, { ...skill, descriptor: { ...skill.descriptor, identity: { ...skill.descriptor.identity, revision: "v2" } } }],
      [{ ...skill, explicit: "true" }],
      [{ ...skill, descriptor: { ...skill.descriptor, name: "\ud800" } }],
      [{ ...skill, descriptor: { ...skill.descriptor, description: "x".repeat(65537) } }],
    ]) expect(() => decodeSubmissionSkills(input, fail)).toThrow();
  });
});

import { decodeAgentSubmissionInput } from "./submission";
it("round-trips optional skills through the complete submission input decoder", () => {
  const legacy = { text: "Review", model: { providerId: "fixture", modelId: "test", revision: null }, reasoningEffort: null, context: [] };
  expect(decodeAgentSubmissionInput(legacy)).toEqual(legacy);
  const current = { ...legacy, skills: [skill] };
  expect(decodeAgentSubmissionInput(current)).toEqual(current);
});
