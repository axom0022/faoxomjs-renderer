import FXOMJSCore from "faoxomjs";

import * as renderers from "./src/renderers/index.js";

const FXOMJS = Object.assign(FXOMJSCore, renderers);

if (typeof globalThis !== "undefined") globalThis.FXOMJS = FXOMJS;

export * from "./src/renderers/index.js";

export { FXOMJS };

export default FXOMJS;
