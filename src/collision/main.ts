import { Container, Graphics, Sprite, } from "pixi.js";
import type { CircleData, CollisionData, IShape, PolyData, RectData } from "./types";
import { testCC, testPC, testPP, testPR, testRC, testRR } from "./helpers";
import * as SAT from "sat"
export type IOffset = { x: number, y: number }
export type IPush = { x: number, y: number }

export class Collision<S extends IShape, T extends CollisionData<S> = any> {
  graphics: Graphics = undefined as any
  data: T
  shape: S
  offset: IOffset
  push: IPush
  onCollision: (result: SAT.Response) => any = undefined as any

  constructor(shape: S, data: T, options?: { offset?: IOffset, push?: IPush }) {
    this.shape = shape
    this.graphics = new Graphics()
    this.offset = options?.offset || { x: 0, y: 0 }
    this.push = options?.push || { x: 0, y: 0 }
    this.data = data
    if (this.shape === "rect") {
      const data = this.data as RectData
      data.h -= (this.offset.y / 2)
      data.w -= (this.offset.x / 2)
    }

  }


  _test(collision: Collision<any, any>) {
    switch (true) {
      case this.shape == "rect" && this.shape == collision.shape:
        return testRR(this.data as RectData, collision.data)
      case this.shape == "circle" && this.shape == collision.shape:
        return testCC(this.data as CircleData, collision.data)

      case this.shape == "polygon" && this.shape == collision.shape:
        return testPP(this.data as PolyData, collision.data)

      case this.shape == "rect" && "circle" == collision.shape:

        return testRC(this.data as RectData, collision.data as CircleData)
      case this.shape == "circle" && "rect" == collision.shape:

        return testRC(collision.data as RectData, this.data as CircleData,)


      case this.shape == "polygon" && "circle" == collision.shape:
        return testPC(this.data as PolyData, collision.data as CircleData)
      default:
        return testPR(this.data as PolyData, collision.data as RectData)
    }
  }

  test(collion: Collision<any>) {
    const result = this._test(collion)
    if (result) {
      this.onCollision?.bind(this).call(this, result)
      collion.onCollision?.bind(this).call(this, result)
    }
    return result
  }

  draw() {
    this.graphics.clear()
    switch (this.shape) {
      case "circle":
        {
          const data = this.data as CircleData
          this.graphics = new Graphics()
          this.graphics.circle(0, 0, data.r)
        }
        break
      case "rect":
        {

          const data = this.data as RectData
          this.graphics = new Graphics()
          this.graphics.rect(0, 0, data.w, data.h)
        }
        break
      case "polygon":
        {

          const data = this.data as PolyData
          this.graphics = new Graphics()
          this.graphics.poly(data.points)
        }
        break
    }


    // TODO: make it toggle-able when used 
    this.graphics.fill({
      color: "red",
      alpha: 0.3,
    })
  }



  // update the positions
  update() {
    this.data.x = this.graphics.x
    this.data.y = this.graphics.y
  }


  // update the position based on payrent
  updateParent(parentg: Sprite | Container | Graphics) {
    const parent = parentg.getGlobalPosition()
    this.graphics.x = parent.x
    this.graphics.y = parent.y
    const off = this.offset;
    this.graphics.x = parent.x + (off.x / 2) - (off.x / 4);
    this.graphics.y = parent.y + (off.y / 2) - (off.y / 6);
    this.graphics.y += this.push.y
    this.graphics.x += this.push.x
    this.update()

  }

  // render it
  render(parent: Container) {
    parent.addChild(this.graphics)
  }
}
