/**
 * Draws a frame on a canvas with WebGL2, one layer over another: all black first (frame), then each picture (layer),
 * upright (the clip's clockwise rotation, applied here once), the part of it in view (all of it, a short's 9:16 window, a
 * punch-in: shorts/view.ts) between the corners it's given (layer-rect.ts), and the captions last (overlay). The
 * preview and the export draw through the same code, so the export is what the preview showed.
 */
import { layerRect, WHOLE, type Corners, type LayerRect, type QuarterTurns, type View } from "./layer-rect.ts";
import type { FittedRectangle } from "./picture-transform.ts";

export { WHOLE, type QuarterTurns, type View };

const VERTEX = `#version 300 es
in vec2 position;
uniform vec2 corners[4]; // where each corner goes, in the order they're drawn: bottom left, bottom right, top left, top right
uniform int quarterTurns; // clockwise
uniform vec4 view;      // the part shown, in the upright picture with y up: left, bottom, width, height
out vec2 place; // where in the picture this corner reads (not named texture: that is GLSL's own function)
void main() {
  // The shown corner (x right, y up) is first placed in the upright picture's part in view; that maps to the stored
  // picture's point it must show. Turned a quarter clockwise, the upright top-left is the stored bottom-left: stored
  // x = 1 - upright y, stored y = upright x.
  vec2 corner = view.xy + (position * 0.5 + 0.5) * view.zw;
  vec2 stored = corner;
  if (quarterTurns == 1) stored = vec2(1.0 - corner.y, corner.x);
  if (quarterTurns == 2) stored = vec2(1.0 - corner.x, 1.0 - corner.y);
  if (quarterTurns == 3) stored = vec2(corner.y, 1.0 - corner.x);
  place = vec2(stored.x, 1.0 - stored.y); // a frame's first row is its top: texture y runs down
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 place;
uniform sampler2D picture;
uniform float alpha;
out vec4 color;
void main() {
  color = texture(picture, place) * alpha; // premultiplied
}`;

/** How a picture is drawn over what's on the canvas. */
export interface Layer {
  /** Quarter turns, clockwise, that stand it upright. */
  turns: QuarterTurns;
  view: View;
  corners: Corners;
  /** 1 hides what's under it, 0 shows only that. */
  alpha?: number;
}

export class Compositor {
  private readonly gl: WebGL2RenderingContext;
  private readonly cornersAt: WebGLUniformLocation | null;
  private readonly turnsAt: WebGLUniformLocation | null;
  private readonly viewAt: WebGLUniformLocation | null;
  private readonly alphaAt: WebGLUniformLocation | null;
  private readonly pictureTexture: WebGLTexture;
  private readonly overlayTexture: WebGLTexture;
  /** Where draw() put its picture: an overlay covers exactly the picture, not the black bars. */
  private drawn!: LayerRect;
  readonly canvas: HTMLCanvasElement | OffscreenCanvas;

  /** On a canvas on screen, sized to it as it's shown; on an OffscreenCanvas (export), at the size it was made. */
  constructor(canvas: HTMLCanvasElement | OffscreenCanvas) {
    this.canvas = canvas;
    // preserveDrawingBuffer: the checks read the drawn frame back (scripts/check-preview.ts).
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true }) as WebGL2RenderingContext | null;
    if (!gl) throw new Error("COMPOSITOR_NO_WEBGL2");
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`COMPOSITOR_SHADER: ${gl.getShaderInfoLog(shader)}`);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`COMPOSITOR_PROGRAM: ${gl.getProgramInfoLog(program)}`);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const texture = () => {
      const made = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, made);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return made;
    };
    this.pictureTexture = texture();
    this.overlayTexture = texture();
    // Each layer covers what's under it by its own transparency, premultiplied as a 2D canvas is.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.cornersAt = gl.getUniformLocation(program, "corners");
    this.turnsAt = gl.getUniformLocation(program, "quarterTurns");
    this.viewAt = gl.getUniformLocation(program, "view");
    this.alphaAt = gl.getUniformLocation(program, "alpha");
    gl.clearColor(0, 0, 0, 1);
  }

  /** Draws a frame of one picture (stored `width` × `height`, to be turned `turns` quarter turns clockwise), the part `view`
   * of it as it shows upright, fitted to the canvas. */
  draw(picture: TexImageSource, width: number, height: number, turns: QuarterTurns, view: View = WHOLE): void {
    this.drawn = layerRect({ width, height, turns, view }, this.frame());
    this.layer(picture, { turns, view, corners: this.drawn.corners });
  }

  /** The size in canvas pixels the picture just drawn fills: an overlay drawn at this size is sharp. */
  get pictureSize(): { width: number; height: number } {
    return { width: Math.round(this.drawn.rectangle.width), height: Math.round(this.drawn.rectangle.height) };
  }

  /** Lays `overlay` (upright, with transparency) over the picture just drawn. */
  drawOverlay(overlay: TexImageSource): void {
    this.overlay(overlay, this.drawn.corners);
  }

  /** Begins a frame, all black. Returns the canvas's own rectangle, for placing what goes on it (layer-rect.ts). */
  frame(): FittedRectangle {
    this.fitCanvas();
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    return { left: 0, top: 0, width: this.canvas.width, height: this.canvas.height };
  }

  /** Draws `picture` over what the frame has so far. */
  layer(picture: TexImageSource, layer: Layer): void {
    this.lay(this.pictureTexture, picture, layer);
  }

  /** Lays `overlay` (upright, with transparency) over the frame, between `corners`. */
  overlay(overlay: TexImageSource, corners: Corners): void {
    this.lay(this.overlayTexture, overlay, { turns: 0, view: WHOLE, corners });
  }

  private lay(texture: WebGLTexture, source: TexImageSource, { turns, view, corners: [topLeft, topRight, bottomRight, bottomLeft], alpha = 1 }: Layer): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    // From the canvas's pixels, y down, to WebGL's own places: -1 to 1, y up.
    gl.uniform2fv(this.cornersAt, [bottomLeft, bottomRight, topLeft, topRight].flatMap(({ x, y }) => [(x / this.canvas.width) * 2 - 1, 1 - (y / this.canvas.height) * 2]));
    gl.uniform1i(this.turnsAt, turns);
    gl.uniform4f(this.viewAt, view.left, 1 - view.top - view.height, view.width, view.height);
    gl.uniform1f(this.alphaAt, alpha);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Gives the graphics context back now, rather than when it's collected: Chromium keeps about 16 and drops the oldest. */
  release(): void {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  /** The canvas's pixels match its size on screen, sharp on a high-density display; an export's canvas keeps its own. */
  private fitCanvas(): void {
    if (!(this.canvas instanceof HTMLCanvasElement)) return;
    const width = Math.max(1, Math.round(this.canvas.clientWidth * devicePixelRatio));
    const height = Math.max(1, Math.round(this.canvas.clientHeight * devicePixelRatio));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
  }
}
