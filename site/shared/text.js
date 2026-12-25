import { CAST, GAME } from './config.js';

const WORDS = { detective: CAST.detective, game: GAME };

// "{detective.short} nods" -> the name from config.js. Unknown tokens throw, so typos are found by the tests.
export function fill(text) {
  return String(text).replace(/\{(\w+)\.(\w+)\}/g, (all, group, key) => {
    const value = WORDS[group]?.[key];
    if (value === undefined) throw new Error(`Unknown word ${all}`);
    return value;
  });
}

// Small element builder. Text is always filled and never read as HTML.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false || value === null) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'svg') node.innerHTML = value; // only our own drawings
    else node.setAttribute(key, value === true ? '' : fill(value));
  }
  for (const child of children.flat(Infinity)) if (child || child === 0) node.append(child.nodeType ? child : fill(child));
  return node;
}
