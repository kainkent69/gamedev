import {
  Container,
  Graphics,
  GraphicsContext,
  Sprite,
  type GraphicsOptions,
} from "pixi.js";
import type {
  CircleData,
  IShape,
  PolyData,
  RectData,
} from "../collision/types";
import type { IOffset, IPush } from "../collision/main";
import {
  testCC,
  testPC,
  testPP,
  testPR,
  testRC,
  testRR,
} from "../collision/helpers";
import { GraphicsEntity } from "../entity/graphic";

export class Hit<T extends IShape = "rect"> extends GraphicsEntity {
  shape: T;
  r?: number = 0;
  w?: number = 0;
  h?: number = 0;
  onCollision: (result: SAT.Response) => any = undefined as any;
  points: { x: number; y: number }[] = [];
  offset: IOffset;
  push: IPush;
  constructor(
    shape: T,
    conf?: { offset?: IOffset; push?: IPush; name?: string; variant?: string },
    options?: GraphicsOptions | GraphicsContext,
  ) {
    super(options, conf?.name, conf?.variant);
    this.offset = conf?.offset || { x: 0, y: 0 };
    this.push = conf?.push || { x: 0, y: 0 };
    this.shape = shape;
  }

  // get the size and the bounds
  get data() {
    if (this.shape === "circle") {
      return { r: this.r, x: this.x, y: this.y } as CircleData;
    } else if (this.shape === "rect") {
      return { w: this.w, h: this.h, x: this.x, y: this.y } as RectData;
    } else {
      return { x: this.x, y: this.y, points: this.points } as PolyData;
    }
  }

  _test(collision: Hit<any>) {
    switch (true) {
      case this.shape == "rect" && this.shape == collision.shape:
        return testRR(this.data as RectData, collision.data as RectData);
      case this.shape == "circle" && this.shape == collision.shape:
        return testCC(this.data as CircleData, collision.data as CircleData);

      case this.shape == "polygon" && this.shape == collision.shape:
        return testPP(this.data as PolyData, collision.data as PolyData);

      case this.shape == "rect" && "circle" == collision.shape:
        return testRC(this.data as RectData, collision.data as CircleData);
      case this.shape == "circle" && "rect" == collision.shape:
        return testRC(collision.data as RectData, this.data as CircleData);

      case this.shape == "polygon" && "circle" == collision.shape:
        return testPC(this.data as PolyData, collision.data as CircleData);
      default:
        return testPR(this.data as PolyData, collision.data as RectData);
    }
  }

  test(collion: Hit<any>) {
    const result = this._test(collion);
    if (result) {
      this.onCollision?.bind(this).call(this, result);
      collion.onCollision?.bind(this).call(this, result);
    }
    return result;
  }

  // update the position based on parent
  updateParent(parent: Sprite | Container | Graphics) {
    // const parent = parentg.getGlobalPosition();
    const off = this.offset;
    this.x = parent.x + off.x - off.x / 2;
    this.y = parent.y + off.y - off.y / 3;
    this.y += this.push.y;
    this.x += this.push.x;
  }

  rect(x: number, y: number, w: number, h: number) {
    this.h = h;
    this.w = w;
    this.y = y;
    this.x = x;
    this.h -= this.offset.y;
    this.w -= this.offset.x;
    return super.rect(0, 0, this.w, this.h);
  }
  circle(x: number, y: number, r: number) {
    this.y = y;
    this.x = x;
    this.r = r;
    this.r -= this.offset.x;
    return super.circle(x, y, this.r);
  }
}
