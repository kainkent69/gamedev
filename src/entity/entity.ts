function idGen(len: number) {
  const charset =
    "012344567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ@-+";
  function random() {
    const randF = Math.random() * 100;
    const floor = Math.floor(randF);
    const rand =
      floor > charset.length ? charset.length - 1 : floor > 0 ? floor : 0;
    return rand;
  }
  const bytes: string[] = [];
  for (let i = 0; i < len; i++) {
    bytes.push(charset[random()]);
  }
  return bytes.join("");
}
export interface Entity<T extends object = {}> {
  id: string;
  name: string;
  variant: string;
  properties: T;
}
export class BaseEntity<T extends {} = {}> {
  _id = "";
  name: string;
  variant: string;
  properties: T = {} as T;
  constructor(name?: string, variant?: string) {
    this.name = name || "";
    this.variant = variant || "";
  }

  // the intity id
  get id() {
    if (!this._id) this._id = idGen(12);
    return this._id;
  }

  // when doing it after init
  setup(name?: string, variant?: string) {
    this.name = name || "";
    this.variant = variant || "";
  }
}
