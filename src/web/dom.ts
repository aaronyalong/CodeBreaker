type Child = Node | string | null | undefined | false;
type Prop = string | number | boolean | EventListener | undefined;

/**
 * Creates an element: h('button', { class: 'go', onclick: fn }, 'Guess').
 * `on*` props become event listeners; false/undefined props and children are skipped.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, Prop> = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (typeof value === 'function') el.addEventListener(name.slice(2), value);
    else el.setAttribute(name, value === true ? '' : String(value));
  }
  el.append(...children.flat().filter((child): child is Node | string => child != null && child !== false));
  return el;
}
