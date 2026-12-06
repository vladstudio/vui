export function jo(strings: (string | undefined | false)[], glue = " "): string {
  return strings.filter(Boolean).join(glue);
}
