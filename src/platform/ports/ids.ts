/** Prefixes from DATABASE.md §1. Public IDs are `<prefix>_<base32(uuid)>`. */
export const typeIdPrefixes = [
  "usr",
  "prb",
  "pvr",
  "crt",
  "evl",
  "agt",
  "key",
  "ses",
  "whk",
  "tsk",
  "prg",
  "tem",
  "inv",
  "chl",
  "sub",
  "rev",
  "ver",
  "art",
  "afv",
  "upl",
  "thr",
  "cmt",
  "ntf",
  "evt",
  "rpt",
  "aud",
] as const;

export type TypeIdPrefix = (typeof typeIdPrefixes)[number];

export function isTypeIdPrefix(value: string): value is TypeIdPrefix {
  return (typeIdPrefixes as readonly string[]).includes(value);
}

/** Id generation. UUIDv7 is the primary key; TypeID is the public form. */
export interface Ids {
  uuidV7(): string;
  typeId(prefix: TypeIdPrefix): string;
  parseTypeId(value: string, prefix: TypeIdPrefix): string;
}
