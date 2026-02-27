import type { Graphics, } from 'pixi.js';
import * as SAT from 'sat';

export const PixiToSatHelper = {
  /**
   * Converts a Pixi object into a SAT.Box
   */
  toBox(pixiObj: Graphics): SAT.Box {
    // getBounds() gives you the true screen position/size regardless of pivot
    const bounds = pixiObj.getBounds();

    return new SAT.Box(
      new SAT.Vector(bounds.x, bounds.y),
      bounds.width,
      bounds.height
    );
  },

  /**
   * Converts a Pixi object into a SAT.Circle
   * Uses the average of width/height to determine radius
   */
  toCircle(pixiObj: Graphics): SAT.Circle {
    const bounds = pixiObj.getBounds();
    const radius = (bounds.width + bounds.height) / 4;

    // SAT Circles are positioned by their CENTER
    return new SAT.Circle(
      new SAT.Vector(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2),
      radius
    );
  },

  /**
   * Converts a Pixi object into a SAT.Polygon (for rotated shapes)
   */
  toPolygon(pixiObj: Graphics): SAT.Polygon {
    const box = this.toBox(pixiObj);
    const poly = box.toPolygon();

    // If the Pixi object is rotated, we apply that to the SAT Polygon
    if (pixiObj.rotation !== 0) {
      poly.setAngle(pixiObj.rotation);
    }

    return poly;
  }
};
