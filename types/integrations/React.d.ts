export interface ReactRuntime {
  createElement(type: unknown, props?: unknown, ...children: unknown[]): unknown;
  createContext<T>(value: T): unknown;
  useContext<T>(context: unknown): T;
  useRef<T>(value: T): { current: T };
  useState<T>(value: T): [T, (value: T) => void];
  useEffect(effect: () => void | (() => void), dependencies?: readonly unknown[]): void;
  useLayoutEffect?(effect: () => void | (() => void), dependencies?: readonly unknown[]): void;
  useMemo<T>(factory: () => T, dependencies: readonly unknown[]): T;
}
export interface FaoxomCanvasState<TRenderer = unknown, TScene = unknown, TCamera = unknown> {
  renderer: TRenderer;
  canvas: HTMLCanvasElement;
  scene: TScene;
  camera: TCamera;
  invalidate(): void;
  subscribe(callback: (deltaSeconds: number, elapsedSeconds: number) => void, priority?: number): () => void;
}
export interface FaoxomCanvasProps<TRenderer, TScene, TCamera> {
  createRenderer(options: { canvas: HTMLCanvasElement; append: false }): TRenderer | Promise<TRenderer>;
  scene: TScene;
  camera: TCamera;
  frameloop?: "always" | "demand";
  canvasProps?: Record<string, unknown>;
  children?: unknown;
  onCreated?(state: FaoxomCanvasState<TRenderer, TScene, TCamera>): void;
}
export interface FaoxomObjectProps<T = unknown> {
  object?: T;
  type?: new (...args: readonly unknown[]) => T;
  args?: readonly unknown[];
  attach?: string;
  dispose?: boolean;
  children?: unknown;
  [property: string]: unknown;
}
export interface FaoxomReactBindings {
  Context: unknown;
  ParentContext: unknown;
  FaoxomCanvas<TRenderer, TScene, TCamera>(props: FaoxomCanvasProps<TRenderer, TScene, TCamera>): unknown;
  FaoxomObject<T>(props: FaoxomObjectProps<T>): unknown;
  Primitive<T>(props: FaoxomObjectProps<T> & { object: T }): unknown;
  createComponent<T>(type: new (...args: readonly unknown[]) => T): (props: FaoxomObjectProps<T>) => unknown;
  useFaoxom<TRenderer = unknown, TScene = unknown, TCamera = unknown>(): FaoxomCanvasState<TRenderer, TScene, TCamera>;
  useFrame(callback: (deltaSeconds: number, elapsedSeconds: number) => void, priority?: number): void;
  useFaoxomResource<T extends { dispose?(): void }>(factory: () => T, dependencies?: readonly unknown[]): T;
  useLoader<T>(loader: { loadAsync?(url: string): Promise<T>; load?(url: string): T | Promise<T> }, url: string): T;
}
export function createFaoxomReactBindings(React: ReactRuntime): FaoxomReactBindings;
