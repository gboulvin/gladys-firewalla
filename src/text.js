// Multi-language texts shown by the code (action messages, widget content, status).
// The core picks the user's language and falls back to `en`.

/**
 * Build a multi-language object.
 */
export function msg(en, fr, de, es) {
  return { en, fr, de, es };
}
