declare module 'trim-canvas' {
  export type TrimCanvas = (canvas: HTMLCanvasElement) => HTMLCanvasElement;
  const trimCanvas: TrimCanvas;
  export default trimCanvas;
  export { trimCanvas };
}
