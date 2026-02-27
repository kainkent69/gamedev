import { toSATCircle, toSATPoly, toSATRect, type CircleData, type PolyData, type RectData } from "./types";

import * as SAT from "sat"
// Circle vs Circle
export const testCC = (a: CircleData, b: CircleData) => {
  const res = new SAT.Response();
  return SAT.testCircleCircle(toSATCircle(a), toSATCircle(b), res) ? res : null;
};

// Rect vs Rect
export const testRR = (a: RectData, b: RectData) => {
  const res = new SAT.Response();
  return SAT.testPolygonPolygon(toSATRect(a), toSATRect(b), res) ? res : null;
};

// Rect vs Circle
export const testRC = (r: RectData, c: CircleData) => {
  const res = new SAT.Response();
  return SAT.testPolygonCircle(toSATRect(r), toSATCircle(c), res) ? res : null;
};

// Polygon vs Polygon
export const testPP = (a: PolyData, b: PolyData) => {
  const res = new SAT.Response();
  return SAT.testPolygonPolygon(toSATPoly(a), toSATPoly(b), res) ? res : null;
};

// Polygon vs Circle
export const testPC = (p: PolyData, c: CircleData) => {
  const res = new SAT.Response();
  return SAT.testPolygonCircle(toSATPoly(p), toSATCircle(c), res) ? res : null;
};

// Polygon vs Rect
export const testPR = (p: PolyData, r: RectData) => {
  const res = new SAT.Response();
  return SAT.testPolygonPolygon(toSATPoly(p), toSATRect(r), res) ? res : null;
};
