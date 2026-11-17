/** Original fixed-fragment catalog query assembly from SDK 864a8e5 catalog_sql.rs. */
export interface CatalogSearchSql {
  readonly scanBody: string;
  readonly scanMetadata: string;
  readonly ftsBody: string;
  readonly ftsMetadata: string;
  readonly result: string;
}

/** Terms remain bound parameters; callers supply the same fixed reviewed SQL. */
export function catalogSearchSql(fragments: CatalogSearchSql, scans: readonly boolean[]): string {
  const hits: string[] = [];
  for (let index = 0; index < scans.length; index += 1) {
    const parameter = index + 5;
    const raw = parameter + scans.length;
    const pair = scans[index] ? [fragments.scanBody, fragments.scanMetadata] : [fragments.ftsBody, fragments.ftsMetadata];
    for (const template of pair) {
      hits.push(template.replace(/\n+$/u, '').replaceAll('{{index}}', String(index))
        .replaceAll('{{parameter}}', String(parameter)).replaceAll('{{raw}}', String(raw)));
    }
  }
  return fragments.result.replace(/\n+$/u, '').replaceAll('{{hits}}', hits.join(' union all '))
    .replaceAll('{{count}}', String(scans.length));
}
