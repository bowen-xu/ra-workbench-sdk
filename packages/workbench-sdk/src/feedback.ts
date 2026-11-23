import {useCallback, useRef, useState, type Dispatch, type ReactNode, type SetStateAction} from "react";
import type {ExternalToast} from "sonner";

export type NotificationKind = "error" | "info" | "loading" | "success" | "warning";
export interface NotificationAction {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
  readonly onClick: () => void | Promise<void>;
}
export type NotificationOptions = Omit<ExternalToast, "id" | "description" | "action" | "cancel"> & {
  readonly id?: string | number;
  readonly description?: ReactNode;
  readonly action?: NotificationAction;
  readonly cancel?: NotificationAction;
  readonly actions?: readonly NotificationAction[];
};
export interface NotificationUpdate extends NotificationOptions { readonly message?: string }
export interface NotificationPort {
  dismiss(id: string | number): void;
  hide(id: string | number): void;
  showHidden(): void;
  update(id: string | number, update: NotificationUpdate): void;
  error(message: string, options?: NotificationOptions): string | number;
  info(message: string, options?: NotificationOptions): string | number;
  loading(message: string, options?: NotificationOptions): string | number;
  success(message: string, options?: NotificationOptions): string | number;
  warning(message: string, options?: NotificationOptions): string | number;
}

/** The existing Core notification owner; no Sonner instance is constructed here. */
const notifications = new Map<string | number, string>();
let notificationSequence = 0;
function show(message: string, options?: NotificationOptions): string | number {const id = options?.id ?? `notification:${++notificationSequence}`; notifications.set(id, message); return id;}
export const notify: NotificationPort = {dismiss: id => {notifications.delete(id);}, hide: id => {notifications.delete(id);}, showHidden: () => undefined, update: (id, update) => {if (notifications.has(id) && update.message !== undefined) notifications.set(id, update.message);}, error: show, info: show, loading: show, success: show, warning: show};
/** Uses the same notification owner while retaining the caller's local state. */
export function useNotificationState(kind: "error" | "info" = "error"): [string | undefined, Dispatch<SetStateAction<string | undefined>>] {const [message, setMessage] = useState<string>(); const latest = useRef(message); const update = useCallback<Dispatch<SetStateAction<string | undefined>>>(action => {const next = typeof action === "function" ? action(latest.current) : action; latest.current = next; setMessage(next); if (next) notify[kind](next);}, [kind]); return [message, update];}
export function NotificationEffect(_props: {
  readonly id: string;
  readonly message: string | undefined;
  readonly kind?: "warning" | "error" | "info";
}): null {return null;}
