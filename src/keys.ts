export class Keys {
  keys: Map<string, KeyboardEvent> = new Map();
  disabled = false;
  keyups: Function[] = [];
  keydowns: Function[] = [];
  // refresh
  refresh() {
    this.keys = new Map();
  }

  _onkeyup(e: KeyboardEvent) {
    return (() => {
      for (const func of this.keyups) {
        func(e);
      }
    })();
  }
  _onkeydown(e: KeyboardEvent) {
    return (() => {
      for (const func of this.keydowns) {
        func(e);
      }
    })();
  }

  delete(...f: Function[]) {
    for (const func of f) {
      this.keyups = this.keyups.filter((k) => k !== func);
      this.keydowns = this.keydowns.filter((k) => k !== func);
    }
  }

  // setter
  set onkeyup(f: Function) {
    this.keyups.push(f);
  }
  set onkeydown(f: Function) {
    this.keydowns.push(f);
  }
  // getter
  get onkeyup() {
    return this._onkeyup;
  }
  get onkeydown() {
    return this._onkeydown;
  }

  disable() {
    this.disabled = true;
  }

  activate() {
    this.disabled = false;
  }

  // for handheld or screen typed
  push(keystr: string) {
    const event = new KeyboardEvent("down", { key: keystr });
    this.handleKeydown(event);
  }

  // handle release of  anything
  release(keystr: string) {
    const event = new KeyboardEvent("keyup", { key: keystr });
    this.handleKeyup(event);
  }

  handleKeydown(e: KeyboardEvent) {
    const self = this;
    if (!this.disabled) {
      self.keys.set(e.key, e);
      self.onkeydown(e);
    }
    console.debug(`active: ${e.key}`);
  }

  handleKeyup(e: KeyboardEvent) {
    const self = this;
    console.debug(`deleted: ${e.key}`);
    self.keys.delete(e.key);
    if (!self.disabled) this.onkeyup(e);
  }
  init() {
    document.addEventListener("keydown", (e: KeyboardEvent) =>
      this.handleKeydown(e),
    );
    document.addEventListener("keyup", (e: KeyboardEvent) =>
      this.handleKeyup(e),
    );
  }

  has(...keys: string[]) {
    for (const key of keys) {
      if (!this.keys.has(key)) return false;
    }
    return true;
  }
}
export const keys = new Keys();
let inited = false;
if (!inited) {
  keys.init();
  inited = true;
}
