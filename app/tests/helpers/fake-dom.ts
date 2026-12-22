/** A stand-in for the page: enough of the DOM to drive the window's own views, their listeners and attributes, without a browser. */

export class FakeNode {
  parent: FakeElement | null = null;
  remove(): void {
    if (!this.parent) return;
    const index = this.parent.childNodes.indexOf(this);
    if (index >= 0) this.parent.childNodes.splice(index, 1);
    this.parent = null;
  }
}

/** What was brought into view, in order. */
export const scrolledTo: FakeElement[] = [];

export class FakeElement extends FakeNode {
  readonly tagName: string;
  readonly childNodes: FakeNode[] = [];
  readonly dataset: Record<string, string> = {};
  readonly attributes = new Map<string, string>();
  readonly listeners = new Map<string, ((event: Record<string, unknown>) => void)[]>();
  private readonly classes = new Set<string>();
  id = "";
  title = "";
  hidden = false;
  disabled = false;
  tabIndex = -1;
  textContent = "";
  type = "";
  placeholder = "";
  value = "";
  onclick: (() => void) | null = null;

  constructor(tagName: string) {
    super();
    this.tagName = tagName.toLowerCase();
  }

  get className(): string {
    return [...this.classes].join(" ");
  }

  set className(value: string) {
    this.classes.clear();
    for (const part of value.split(/\s+/).filter(Boolean)) this.classes.add(part);
  }

  readonly classList = {
    add: (...names: string[]) => names.forEach((name) => this.classes.add(name)),
    remove: (...names: string[]) => names.forEach((name) => this.classes.delete(name)),
    toggle: (name: string, force?: boolean) => {
      const on = force ?? !this.classes.has(name);
      if (on) this.classes.add(name);
      else this.classes.delete(name);
      return on;
    },
    contains: (name: string) => this.classes.has(name),
  };

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name: string): void {
    if (name === "title") this.title = "";
    this.attributes.delete(name);
  }

  append(...children: (FakeNode | string)[]): void {
    for (const child of children) {
      const node = typeof child === "string" ? new FakeNode() : child;
      node.remove();
      node.parent = this;
      this.childNodes.push(node);
    }
  }

  before(...nodes: (FakeNode | string)[]): void {
    if (!this.parent) return;
    const at = this.parent.childNodes.indexOf(this);
    if (at < 0) return;
    const inserted = nodes.map((each) => {
      const node = typeof each === "string" ? new FakeNode() : each;
      node.remove();
      node.parent = this.parent;
      return node;
    });
    this.parent.childNodes.splice(at, 0, ...inserted);
  }

  replaceChildren(): void {
    for (const child of this.childNodes) child.parent = null;
    this.childNodes.length = 0;
  }

  contains(other: FakeNode | null): boolean {
    for (let current = other; current; current = current.parent) if (current === this) return true;
    return false;
  }

  closest(selector: string): FakeElement | null {
    const parts = selector.split(",").map((part) => part.trim());
    for (let current: FakeElement | null = this; current; current = current.parent) {
      if (parts.some((part) => (part.startsWith(".") ? current.classList.contains(part.slice(1)) : current.tagName === part))) return current;
    }
    return null;
  }

  addEventListener(type: string, listener: (event: Record<string, unknown>) => void): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  focus(): void {}
  select(): void {}
  setCustomValidity(): void {}
  reportValidity(): void {}
  setPointerCapture(): void {}
  showModal(): void {}
  close(): void {}
  scrollIntoView(): void {
    scrolledTo.push(this);
  }
  querySelectorAll(tagName: string): FakeElement[] {
    return findElements(this, (each) => each.tagName === tagName);
  }
}

export function dispatch(target: FakeElement, type: string, init: Record<string, unknown> = {}): void {
  const event = { type, target, preventDefault() {}, stopPropagation() {}, ...init };
  for (let current: FakeElement | null = target; current; current = current.parent) {
    for (const listener of current.listeners.get(type) ?? []) listener(event);
  }
}

export function findElements(root: FakeElement, predicate: (each: FakeElement) => boolean): FakeElement[] {
  const found: FakeElement[] = [];
  const walk = (node: FakeElement) => {
    if (predicate(node)) found.push(node);
    for (const child of node.childNodes) if (child instanceof FakeElement) walk(child);
  };
  walk(root);
  return found;
}
