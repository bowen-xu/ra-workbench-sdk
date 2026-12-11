import type {ReactNode} from "react";

export interface SearchablePickerOption {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly meta?: string;
  readonly searchText?: string;
  readonly disabled?: boolean;
}

export interface SearchablePickerPanelProps {
  readonly options: readonly SearchablePickerOption[];
  readonly selectedId?: string | undefined;
  readonly searchPlaceholder: string;
  readonly listLabel: string;
  readonly emptyText: string;
  readonly itemIcon?: ReactNode;
  readonly autoFocus?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly onSelect: (id: string) => void;
  readonly onDismiss?: () => void;
}

export interface SearchablePickerProps {
  readonly options: readonly SearchablePickerOption[];
  readonly selectedId: string | undefined;
  readonly placeholder: string;
  readonly searchPlaceholder: string;
  readonly dialogLabel: string;
  readonly listLabel: string;
  readonly emptyText: string;
  readonly prefixIcon?: ReactNode | null;
  readonly itemIcon?: ReactNode;
  readonly showCaret?: boolean;
  readonly compact?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: (id: string) => void;
}
