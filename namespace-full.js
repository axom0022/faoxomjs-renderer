import Engine from "faoxomjs/namespace";
import * as renderers from "./src/renderers/index.js";
import * as integrations from "./src/integrations/index.js";

const FXOMJS = Object.assign({}, Engine, renderers, integrations);

if (typeof globalThis !== "undefined") globalThis.FXOMJS = FXOMJS;

export { FXOMJS };

export default FXOMJS;
