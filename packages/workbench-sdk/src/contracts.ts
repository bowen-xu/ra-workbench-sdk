export interface BuiltinPluginRequirement {
  readonly id: string;
  readonly apiVersion: number;
}

export interface BuiltinCapabilityContract {
  readonly id: string;
  readonly version: number;
}

export interface BuiltinCapabilityRequirement extends BuiltinCapabilityContract {
  /** Core and a particular plugin are explicit provider identities, not permissions. */
  readonly provider?: string;
}

/** Static navigation metadata declared in the package manifest so the host can
 * render navigation entries before loading and activating the plugin's code. */
export interface PluginViewContributionManifest {
  readonly id: string;
  readonly title: string;
  /** Generic neutral icon name (e.g. "library-big"). Hosts fall back to a
   * neutral icon when omitted or unrecognized. */
  readonly icon?: string;
  readonly priority?: number;
  readonly sourceRole?: "reader" | "editor";
  readonly homeTabId?: string;
}

/** Static contribution points read from the manifest without executing JS. */
export interface PluginContributesManifest {
  readonly views?: readonly PluginViewContributionManifest[];
}

/** Declarative assembly input. Availability does not authorize a model/tool run. */
export interface BuiltinPluginManifest {
  readonly id: string;
  readonly apiVersion: number;
  /** The generic native role, when this package publishes a native host. */
  readonly nativeRole?: "preview" | "project" | "source";
  /** Display metadata the package publishes for itself. Core only shows it;
   * a package without it is listed under its id and a generic description. */
  readonly displayName?: string;
  readonly description?: string;
  /** Optional static UI contributions used to populate navigation before activation. */
  readonly contributes?: PluginContributesManifest;
  /** Optional VS Code-style activation triggers (e.g. `onView:<id>`,
   * `onCapability:<id>`, `onSourceRole:<role>`, `onSessionKind:<kind>`,
   * `onStartupFinished`, `*`). When omitted, the host activates eagerly at startup. */
  readonly activationEvents?: readonly string[];
  readonly dependencies: {
    readonly required: readonly BuiltinPluginRequirement[];
    readonly optional: readonly BuiltinPluginRequirement[];
  };
  readonly provides: readonly BuiltinCapabilityContract[];
  readonly consumes: {
    readonly required: readonly BuiltinCapabilityRequirement[];
    readonly optional: readonly BuiltinCapabilityRequirement[];
  };
}
