// All times in seconds. Layout is designed for 1080x1920.
type Span = {a: number; b?: number};
export type Timeline = {
  duration: number;
  fps: number;
  video: string; // file name inside the public dir
  cutout?: string; // transparent webm from segment.py
  zooms?: [number, number, number][]; // [start, scaleFrom, scaleTo]
  series?: {title: string; subtitle?: string; pill?: string; pillAt?: number};
  heads?: {a: number; b: number; lead: [number, string]; l1: [number, string]; l2?: [number, string]; sub?: [number, string]; color: string}[];
  hangs?: (Span & {x: number; len: number; emoji: string; size?: number})[];
  thumbs?: (Span & {images: string[]})[];
  pills?: (Span & {y: number; text: string; solid?: boolean; blue?: boolean; x?: number; right?: number})[];
  cards?: (Span & {title: string; rows: [number, string][]})[];
  terminals?: (Span & {command: string; file?: string; title?: string})[];
  confetti?: number[];
  hearts?: number[];
};
