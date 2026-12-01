/** Resolve a port the application selected for this run under a plugin-owned
 * id, such as a preview mock. Without one, browser mode uses the supplied
 * fallback; desktop and preview report the port as unavailable. Workbench
 * replaces this module with its own resolver. A package used by itself has no
 * application, so only the fallback exists. */
export function resolveHostPort<T extends object>(id: string, browserFallback: T): T {
  void id;
  return browserFallback;
}
