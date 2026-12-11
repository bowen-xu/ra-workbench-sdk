/** Versioned contracts: importing this package never initializes a workbench. */
export type {BuiltinPluginRequirement, BuiltinCapabilityContract, BuiltinCapabilityRequirement, BuiltinPluginManifest, PluginViewContributionManifest, PluginContributesManifest} from "./contracts.js";
export {decodePluginManifest, assertPluginCompatibility, hasPluginFrontend, PluginPackageError,
  WORKBENCH_API_VERSION, WORKBENCH_UI_RUNTIME, WORKBENCH_NATIVE_PROTOCOL_VERSION, PLUGIN_BACKEND_PROTOCOL_VERSION} from "./manifest.js";
export type {RuntimePluginManifest, RuntimeFrontendPluginManifest, RuntimeNativePluginEntry,
  PluginPackageDiagnostic, PluginPackageErrorCode, RuntimePluginBackend} from "./manifest.js";
export type {PluginTransport, PluginTransportErrorCode, PluginTransportRequest, PluginTransportExactRequest, PluginExactJsonValue, PluginTransportSettlement} from "./transport.js";
export type {PluginBackgroundWorkStartRequest, PluginBackgroundWorkTicket, PluginBackgroundWorkWaitRequest} from "./transport.js";
export type {
  AgentExtensionRequest, AgentExtensionResult, AgentContextExtension, AgentToolDescriptor,
  AgentToolExtension, AgentSubmissionExtension, AgentWorkspaceExtension, AgentAiExtension,
  AgentDomainExtensionFacets,
} from "./agentExtensions.js";
