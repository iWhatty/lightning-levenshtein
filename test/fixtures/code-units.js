export function codeUnits(value) {
  return Array.from({ length: value.length }, (_, index) => value.charCodeAt(index));
}
