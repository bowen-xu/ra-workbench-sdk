export interface TextChangeStats {
  readonly additions: number;
  readonly deletions: number;
}

/** Uses Core's existing line comparison for the two captured text versions. */
export declare function countTextChangedLines(before: string, after: string): TextChangeStats;
