// Turns whatever went wrong into one sentence we can show the user.
// FastAPI answers {"detail": "text"} for our own errors (404, 409) and
// {"detail": [{"loc": [...], "msg": "..."}]} when validation fails (422).

export function errorMessage(error: unknown): string {
  // fetch() itself throws a TypeError when the server can't be reached.
  if (error instanceof TypeError) return "Can't reach the API. Is the backend running?";

  if (typeof error === "object" && error !== null && "detail" in error) {
    const { detail } = error;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail.map((item) => `${item.loc?.at(-1) ?? "input"}: ${item.msg}`).join(". ");
    }
  }
  return "Something went wrong. Please try again.";
}
