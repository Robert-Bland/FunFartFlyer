/**
 * A tiny helper for building page elements in code:
 *   el('button', { className: 'big-button', textContent: 'Go' })
 * Children can be elements or plain text.
 */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  children: Array<Node | string> = [],
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  Object.assign(element, props);
  for (const child of children) element.append(child);
  return element;
}

/**
 * Marks an element as part of the face screens, so the game's keyboard
 * shortcuts (space, P, M) leave it alone.
 */
export function markAsOverlay(element: HTMLElement): void {
  element.dataset.uiOverlay = '';
}
