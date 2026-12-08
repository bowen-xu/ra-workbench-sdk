/** A capability-scoped request sent by an activated plugin to its Workbench host. */
export interface PluginTransportRequest {
  /** A capability the plugin declares in `provides`. The host rejects any other. */
  readonly capability: string;
  /** One operation the host registers under that capability. */
  readonly operation: string;
  /** The package identity is added by the host and cannot be supplied here. */
  readonly payload?: Readonly<Record<string, unknown>>;
  /** Required by write operations a package declares in its `data`. Retrying
   * with the same id and payload returns the first result. */
  readonly requestId?: string;
  /** Drops this observation. It never undoes an operation the host accepted. */
  readonly signal?: AbortSignal;
}

/** Exact JSON values: integer tokens are bigint, floating tokens are number.
 * Both directions use this distinction; finite reals include negative zero. */
export type PluginExactJsonValue = null | boolean | string | number | bigint
  | readonly PluginExactJsonValue[] | {readonly [key: string]: PluginExactJsonValue};
export interface PluginTransportExactRequest extends Omit<PluginTransportRequest, "payload"> {
  readonly payload?: Readonly<Record<string, PluginExactJsonValue>>;
}

/** A work declared by this package under its own provided capability.
 * The host supplies the package identity; it is never caller-controlled. */
export interface PluginBackgroundWorkStartRequest {
  readonly capability: string;
  readonly name: string;
  readonly requestId: string;
  readonly input: Readonly<Record<string, unknown>>;
  /** Stops only this observation, including while awaiting admission. Accepted
   * work remains owned by the application and is not cancelled. */
  readonly signal?: AbortSignal;
}
/** Stable opaque identity of one accepted attempt, scoped to this package and
 * work name. A confirmed failure may be retried as a new attempt with a new
 * workId; observers of the old ticket still observe the old attempt. */
export interface PluginBackgroundWorkTicket {
  readonly workId: string;
}
export interface PluginBackgroundWorkWaitRequest {
  readonly capability: string;
  readonly name: string;
  readonly workId: string;
  /** Stops this waiter only; it never cancels accepted work. */
  readonly signal?: AbortSignal;
}

/** Host diagnostics of the transport itself. Domain failures keep the code,
 * identifiers and details their owner reported. */
export type PluginTransportErrorCode =
  | "plugin_transport_closed"
  | "plugin_transport_aborted"
  | "plugin_transport_unavailable"
  | "plugin_transport_runtime_replaced"
  | "plugin_transport_payload_invalid"
  | "plugin_capability_unavailable"
  | "plugin_operation_unavailable";

/** One follow-up reserved while the plugin was active. It may be sent once,
 * also after the plugin closed, so accepted work can be settled. */
export interface PluginTransportSettlement {
  settle<TResponse>(payload?: Readonly<Record<string, unknown>>): Promise<TResponse>;
  /** Gives the reservation up without sending anything. */
  release(): void;
}

/** The only runtime data boundary exposed to a plugin. The host owns routing,
 * SQLite admission, transactions, version conflicts and diagnostic mapping. */
export interface PluginTransport {
  /** Identity of the activated package, for diagnostics. Absent when the host
   * has no packaged data service, as in previews. */
  readonly packageKey: string | undefined;
  request<TResponse>(request: PluginTransportRequest): Promise<TResponse>;
  /** Requires `core.plugin-transport.exact-json` v1 and an operation explicitly
   * declared with exact-json encoding. Unavailable in previews without a lossless path. */
  requestExact?<TResponse extends PluginExactJsonValue>(request: PluginTransportExactRequest): Promise<TResponse>;
  /** Requires `core.plugin-background-work` v1 and a matching nonempty
   * `data.backgroundWork` declaration. Its stages belong to this dedicated
   * host path, not ordinary request or settlement calls. */
  startBackground?(request: PluginBackgroundWorkStartRequest): Promise<PluginBackgroundWorkTicket>;
  /** Requires `core.plugin-background-work` v1. Observe the ticket's own
   * attempt. A terminal failure rejects with the plugin's committed domain
   * error; stopping observation does not undo work. */
  waitBackground?<TResponse>(request: PluginBackgroundWorkWaitRequest): Promise<TResponse>;
  /** `requestId` follows the rule of `PluginTransportRequest.requestId` and is
   * checked now, while the plugin is still active: a settlement reserved for a
   * declared write operation without one would otherwise be refused by the host
   * data service at the only moment it can be sent. */
  prepareSettlement(request: {readonly capability: string; readonly operation: string; readonly requestId?: string}): PluginTransportSettlement;
  isActive(): boolean;
  /** Called once when the plugin instance ends. Returns an unsubscribe function. */
  onClose(listener: () => void): () => void;
}
