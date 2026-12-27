// Form fields are always text: "" means not filled in, "81.4" becomes the number 81.4.

export function readText(form: FormData, name: string): string | null {
  return String(form.get(name) ?? "").trim() || null;
}

export function readNumber(form: FormData, name: string): number | null {
  const text = readText(form, name);
  return text === null ? null : Number(text);
}
