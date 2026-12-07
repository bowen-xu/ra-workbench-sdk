import {forwardRef, memo} from "react";
import {describe, expect, it} from "vitest";
import {validatePluginSessionContributions, type PluginViewContribution} from "../../packages/workbench-sdk/src/activation";
import {decodePluginManifest, WORKBENCH_UI_RUNTIME} from "../../packages/workbench-sdk/src/manifest";

const Session = () => null;
const Runtime = () => null;
const view = (id: string, kind: string): PluginViewContribution => ({id, title: id, render: () => null,
  sessionOwner: {Runtime}, sessions: [{kind, Session}]});

describe("explicit session contributions", () => {
  it("accepts old packages and several views of distinct declared kinds", () => {
    expect(() => validatePluginSessionContributions([{id: "old"}], [])).not.toThrow();
    expect(() => validatePluginSessionContributions([view("one", "example.document"), view("two", "example.graph")],
      ["example.document", "example.graph"])).not.toThrow();
  });
  it("permits a self-contained session without an owner", () => {
    expect(() => validatePluginSessionContributions([{id: "one", sessions: [{kind: "example", Session}]}], ["example"]))
      .not.toThrow();
  });
  it("preserves format 3 Agent declarations for comparison with Core's verified provider", () => {
    const agent = {submissionKinds: [{kind: "example", instructions: "example", check: "scope"}]};
    const decoded = decodePluginManifest({formatVersion: 3, id: "sample", version: "1.0.0", apiVersion: 1,
      entry: "entry.js", styles: [], uiRuntime: WORKBENCH_UI_RUNTIME, dependencies: {required: [], optional: []},
      provides: [], consumes: {required: [], optional: []}, agent});
    expect(decoded.formatVersion).toBe(3);
    if (decoded.formatVersion !== 3) throw new Error("format");
    expect(decoded.agent).toEqual(agent);
    // The renderer decoder preserves the object but does not validate its Agent schema.
    const raw = decodePluginManifest({formatVersion: 3, id: "sample", version: "1.0.0", apiVersion: 1,
      entry: "entry.js", styles: [], uiRuntime: WORKBENCH_UI_RUNTIME, dependencies: {required: [], optional: []},
      provides: [], consumes: {required: [], optional: []}, agent: {submissionKinds: "not-validated-here"}});
    expect(raw.formatVersion === 3 && raw.agent).toEqual({submissionKinds: "not-validated-here"});
  });
  it("rejects one kind assigned twice even across separate views of the same package", () => {
    expect(() => validatePluginSessionContributions([view("one", "example"), view("two", "example")], ["example"]))
      .toThrow("plugin_session_kind_duplicate");
    expect(() => validatePluginSessionContributions([{...view("one", "example"), sessions: [
      {kind: "example", Session}, {kind: "example", Session}]}], ["example"]))
      .toThrow("plugin_session_kind_duplicate");
  });
  it("rejects malformed and undeclared kinds without choosing a view", () => {
    for (const kind of ["missing", "bad kind", ""]) expect(() =>
      validatePluginSessionContributions([view("one", kind)], ["example"])).toThrow("plugin_session_contribution_invalid");
    expect(() => validatePluginSessionContributions([{id: "one", sessions: []}], ["example"]))
      .toThrow("plugin_session_contribution_invalid");
    expect(() => validatePluginSessionContributions([{...view("one", "example"), sessions: [
      {kind: "example", Session, extra: true} as unknown as NonNullable<PluginViewContribution["sessions"]>[number]]}], ["example"]))
      .toThrow("plugin_session_contribution_invalid");
  });
  it("allows one shared runtime for old and new interfaces and rejects two distinct owners", () => {
    const base = view("one", "example");
    expect(() => validatePluginSessionContributions([{...base, writing: {Runtime, Session}}], ["example"])).not.toThrow();
    expect(() => validatePluginSessionContributions([{...base, writing: {Runtime: () => null, Session}}], ["example"]))
      .toThrow("plugin_session_owner_invalid");
  });
  it("accepts React memo and forwardRef components without evaluating them", () => {
    const Wrapped = memo(Session), Forwarded = forwardRef<HTMLDivElement>(() => null);
    expect(() => validatePluginSessionContributions([{id: "one", sessions: [{kind: "example", Session: Wrapped}],
      sessionOwner: {Runtime: Forwarded}}], ["example"])).not.toThrow();
  });
});
