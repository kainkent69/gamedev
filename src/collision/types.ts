
import * as SAT from "sat"
export type IShape = "circle" | "rect" | "polygon"
export type RectData = { x: number; y: number; w: number; h: number };
export type CircleData = { x: number; y: number; r: number };
export type PolyData = { x: number; y: number; points: { x: number; y: number }[] };

// This maps the string "rect" to the RectData object, etc.
export type CollisionData<S extends IShape> =
  S extends "rect" ? RectData :
  S extends "circle" ? CircleData :
  PolyData;

// Helper to turn our simple types into SAT objects
export const toSATRect = (r: RectData) => new SAT.Box(new SAT.Vector(r.x, r.y), r.w, r.h).toPolygon();
export const toSATCircle = (c: CircleData) => new SAT.Circle(new SAT.Vector(c.x, c.y), c.r);
export const toSATPoly = (p: PolyData) => new SAT.Polygon(new SAT.Vector(p.x, p.y), p.points.map(v => new SAT.Vector(v.x, v.y)));
