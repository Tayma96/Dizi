// giris.tsx
import { renderToStaticMarkup } from "react-dom/server";

// ../../../dizi-studio/src/studio/rig/Character.tsx
import { useId } from "react";

// ../../../dizi-studio/node_modules/remotion/dist/esm/chunk-n0cmrtjq.mjs
function validateFps(fps, location, isGif) {
  if (typeof fps !== "number") {
    throw new Error(`"fps" must be a number, but you passed a value of type ${typeof fps} ${location}`);
  }
  if (!Number.isFinite(fps)) {
    throw new Error(`"fps" must be a finite, but you passed ${fps} ${location}`);
  }
  if (isNaN(fps)) {
    throw new Error(`"fps" must not be NaN, but got ${fps} ${location}`);
  }
  if (fps <= 0) {
    throw new TypeError(`"fps" must be positive, but got ${fps} ${location}`);
  }
  if (isGif && fps > 50) {
    throw new TypeError(`The FPS for a GIF cannot be higher than 50. Use the --every-nth-frame option to lower the FPS: https://remotion.dev/docs/render-as-gif`);
  }
}
var transformSchema = {
  "style.transformOrigin": {
    type: "transform-origin",
    step: 1,
    default: "50% 50%",
    description: "Origin"
  },
  "style.translate": {
    type: "translate",
    step: 1,
    default: "0px 0px",
    description: "Offset"
  },
  "style.scale": {
    type: "scale",
    max: 100,
    step: 0.01,
    default: 1,
    description: "Scale",
    defaultKeyframeOutput: "perceptual-scale"
  },
  "style.rotate": {
    type: "rotation-css",
    step: 1,
    default: "0deg",
    description: "Rotation"
  },
  "style.opacity": {
    type: "number",
    min: 0,
    max: 1,
    step: 0.01,
    default: 1,
    description: "Opacity",
    hiddenFromList: false
  }
};
var borderSchema = {
  "style.borderWidth": {
    type: "number",
    default: void 0,
    min: 0,
    step: 1,
    description: "Border width",
    hiddenFromList: false
  },
  "style.borderStyle": {
    type: "enum",
    default: "none",
    description: "Border style",
    variants: {
      none: {},
      hidden: {},
      solid: {},
      dashed: {},
      dotted: {},
      double: {},
      groove: {},
      ridge: {},
      inset: {},
      outset: {}
    }
  },
  "style.borderColor": {
    type: "color",
    default: void 0,
    description: "Border color"
  }
};
var borderRadiusSchema = {
  "style.borderRadius": {
    type: "number",
    default: 0,
    min: 0,
    step: 1,
    description: "Border radius",
    hiddenFromList: false,
    keyframable: true
  },
  "style.borderTopLeftRadius": {
    type: "number",
    default: 0,
    min: 0,
    step: 1,
    description: "Top left radius",
    hiddenFromList: false
  },
  "style.borderTopRightRadius": {
    type: "number",
    default: 0,
    min: 0,
    step: 1,
    description: "Top right radius",
    hiddenFromList: false
  },
  "style.borderBottomRightRadius": {
    type: "number",
    default: 0,
    min: 0,
    step: 1,
    description: "Bottom right radius",
    hiddenFromList: false
  },
  "style.borderBottomLeftRadius": {
    type: "number",
    default: 0,
    min: 0,
    step: 1,
    description: "Bottom left radius",
    hiddenFromList: false
  }
};
var backgroundSchema = {
  "style.backgroundColor": {
    type: "color",
    default: "transparent",
    description: "Color"
  }
};
var svgColorSchema = {
  color: {
    type: "color",
    default: void 0,
    description: "Current color"
  }
};
var svgStrokeSchema = {
  ...svgColorSchema,
  stroke: {
    type: "color",
    default: "none",
    description: "Stroke"
  },
  strokeWidth: {
    type: "number",
    default: 1,
    description: "Stroke width",
    min: 0,
    step: 1,
    hiddenFromList: false
  }
};
var svgPaintSchema = {
  fill: {
    type: "color",
    default: void 0,
    description: "Fill"
  },
  ...svgStrokeSchema
};
var premountSchema = {
  premountFor: {
    type: "number",
    default: void 0,
    description: "Premount For",
    min: 0,
    step: 1,
    hiddenFromList: false,
    keyframable: false
  },
  postmountFor: {
    type: "number",
    default: 0,
    min: 0,
    step: 1,
    hiddenFromList: true,
    keyframable: false
  }
};
var sequencePremountSchema = {
  ...premountSchema
};
var cropSchema = {
  cropLeft: {
    type: "number",
    default: 0,
    description: "Crop left",
    min: 0,
    max: 1,
    step: 0.01,
    hiddenFromList: false,
    keyframable: true
  },
  cropRight: {
    type: "number",
    default: 0,
    description: "Crop right",
    min: 0,
    max: 1,
    step: 0.01,
    hiddenFromList: false,
    keyframable: true
  },
  cropTop: {
    type: "number",
    default: 0,
    description: "Crop top",
    min: 0,
    max: 1,
    step: 0.01,
    hiddenFromList: false,
    keyframable: true
  },
  cropBottom: {
    type: "number",
    default: 0,
    description: "Crop bottom",
    min: 0,
    max: 1,
    step: 0.01,
    hiddenFromList: false,
    keyframable: true
  }
};
var sequenceCropSchema = cropSchema;
var sequenceStyleSchema = {
  ...sequenceCropSchema,
  ...transformSchema,
  ...backgroundSchema,
  ...borderSchema,
  ...borderRadiusSchema
};
var hiddenField = {
  type: "boolean",
  default: false,
  description: "Hidden"
};
var showInTimelineField = {
  type: "hidden"
};
var sequenceNameField = {
  type: "hidden"
};
var durationInFramesField = {
  type: "number",
  default: void 0,
  min: 1,
  step: 1,
  hiddenFromList: true
};
var fromField = {
  type: "number",
  default: 0,
  step: 1,
  hiddenFromList: true
};
var trimBeforeField = {
  type: "number",
  default: 0,
  min: 0,
  step: 1,
  hiddenFromList: true
};
var sequenceTimingSchema = {
  from: {
    ...fromField,
    description: "From",
    hiddenFromList: false,
    keyframable: false
  },
  durationInFrames: {
    ...durationInFramesField,
    description: "Duration",
    hiddenFromList: false,
    keyframable: false
  },
  trimBefore: {
    ...trimBeforeField,
    description: "Trim before",
    hiddenFromList: false,
    keyframable: false
  }
};
var freezeField = {
  type: "number",
  default: null,
  step: 1,
  hiddenFromList: true
};
var playbackRateField = {
  type: "number",
  default: 1,
  min: 0.01,
  step: 0.1,
  description: "Playback rate",
  hiddenFromList: false,
  keyframable: false
};
var baseSchema = {
  durationInFrames: durationInFramesField,
  from: fromField,
  trimBefore: trimBeforeField,
  playbackRate: playbackRateField,
  freeze: freezeField,
  hidden: hiddenField,
  name: sequenceNameField,
  showInTimeline: showInTimelineField
};
var sequenceSchema = {
  ...baseSchema,
  layout: {
    type: "enum",
    default: "absolute-fill",
    description: "Layout",
    variants: {
      "absolute-fill": sequenceStyleSchema,
      none: {}
    }
  }
};
var baseSchemaWithoutFrom = {
  durationInFrames: durationInFramesField,
  trimBefore: trimBeforeField,
  playbackRate: playbackRateField,
  freeze: freezeField,
  hidden: hiddenField,
  name: sequenceNameField,
  showInTimeline: showInTimelineField
};
var sequenceSchemaWithoutFrom = {
  ...baseSchemaWithoutFrom,
  layout: sequenceSchema.layout
};
var sequenceSchemaDefaultLayoutNone = {
  ...sequenceSchema,
  layout: {
    ...sequenceSchema.layout,
    default: "none"
  }
};
var NEWTON_ITERATIONS = 4;
var NEWTON_MIN_SLOPE = 1e-3;
var SUBDIVISION_PRECISION = 1e-7;
var SUBDIVISION_MAX_ITERATIONS = 10;
var kSplineTableSize = 11;
var kSampleStepSize = 1 / (kSplineTableSize - 1);
var float32ArraySupported = typeof Float32Array === "function";
function a(aA1, aA2) {
  return 1 - 3 * aA2 + 3 * aA1;
}
function b(aA1, aA2) {
  return 3 * aA2 - 6 * aA1;
}
function c(aA1) {
  return 3 * aA1;
}
function calcBezier(aT, aA1, aA2) {
  return ((a(aA1, aA2) * aT + b(aA1, aA2)) * aT + c(aA1)) * aT;
}
function getSlope(aT, aA1, aA2) {
  return 3 * a(aA1, aA2) * aT * aT + 2 * b(aA1, aA2) * aT + c(aA1);
}
function binarySubdivide({
  aX,
  _aA,
  _aB,
  mX1,
  mX2
}) {
  let currentX;
  let currentT;
  let i = 0;
  let aA = _aA;
  let aB = _aB;
  do {
    currentT = aA + (aB - aA) / 2;
    currentX = calcBezier(currentT, mX1, mX2) - aX;
    if (currentX > 0) {
      aB = currentT;
    } else {
      aA = currentT;
    }
  } while (Math.abs(currentX) > SUBDIVISION_PRECISION && ++i < SUBDIVISION_MAX_ITERATIONS);
  return currentT;
}
function newtonRaphsonIterate(aX, _aGuessT, mX1, mX2) {
  let aGuessT = _aGuessT;
  for (let i = 0; i < NEWTON_ITERATIONS; ++i) {
    const currentSlope = getSlope(aGuessT, mX1, mX2);
    if (currentSlope === 0) {
      return aGuessT;
    }
    const currentX = calcBezier(aGuessT, mX1, mX2) - aX;
    aGuessT -= currentX / currentSlope;
  }
  return aGuessT;
}
function bezier(mX1, mY1, mX2, mY2) {
  if (!(mX1 >= 0 && mX1 <= 1 && mX2 >= 0 && mX2 <= 1)) {
    throw new Error("bezier x values must be in [0, 1] range");
  }
  const sampleValues = float32ArraySupported ? new Float32Array(kSplineTableSize) : new Array(kSplineTableSize);
  if (mX1 !== mY1 || mX2 !== mY2) {
    for (let i = 0; i < kSplineTableSize; ++i) {
      sampleValues[i] = calcBezier(i * kSampleStepSize, mX1, mX2);
    }
  }
  function getTForX(aX) {
    let intervalStart = 0;
    let currentSample = 1;
    const lastSample = kSplineTableSize - 1;
    for (; currentSample !== lastSample && sampleValues[currentSample] <= aX; ++currentSample) {
      intervalStart += kSampleStepSize;
    }
    --currentSample;
    const dist = (aX - sampleValues[currentSample]) / (sampleValues[currentSample + 1] - sampleValues[currentSample]);
    const guessForT = intervalStart + dist * kSampleStepSize;
    const initialSlope = getSlope(guessForT, mX1, mX2);
    if (initialSlope >= NEWTON_MIN_SLOPE) {
      return newtonRaphsonIterate(aX, guessForT, mX1, mX2);
    }
    if (initialSlope === 0) {
      return guessForT;
    }
    return binarySubdivide({
      aX,
      _aA: intervalStart,
      _aB: intervalStart + kSampleStepSize,
      mX1,
      mX2
    });
  }
  return function(x) {
    const clampedX = Math.min(1, Math.max(0, x));
    if (mX1 === mY1 && mX2 === mY2) {
      return clampedX;
    }
    if (clampedX === 0) {
      return 0;
    }
    if (clampedX === 1) {
      return 1;
    }
    return calcBezier(getTForX(clampedX), mY1, mY2);
  };
}
var normalizeNumber = (value) => {
  return Math.round(value * 1e6) / 1e6;
};
var angleUnits = /* @__PURE__ */ new Set(["deg", "rad", "grad", "turn"]);
var lengthUnits = /* @__PURE__ */ new Set([
  "%",
  "cap",
  "ch",
  "cm",
  "cqb",
  "cqh",
  "cqi",
  "cqmax",
  "cqmin",
  "cqw",
  "dvh",
  "dvw",
  "em",
  "ex",
  "ic",
  "in",
  "lh",
  "lvh",
  "lvw",
  "mm",
  "pc",
  "pt",
  "px",
  "q",
  "rem",
  "rlh",
  "svh",
  "svw",
  "vb",
  "vh",
  "vi",
  "vmax",
  "vmin",
  "vw"
]);
var cssNumberRegex = /^([+-]?(?:\d+\.?\d*|\.\d+))([a-zA-Z%]+)?$/;
var transformOriginKeywords = /* @__PURE__ */ new Set([
  "left",
  "center",
  "right",
  "top",
  "bottom"
]);
var transformOriginKeywordOptions = (keyword) => {
  if (keyword === "left") {
    return [{ axis: "x", value: { value: 0, unit: "%" } }];
  }
  if (keyword === "right") {
    return [{ axis: "x", value: { value: 100, unit: "%" } }];
  }
  if (keyword === "top") {
    return [{ axis: "y", value: { value: 0, unit: "%" } }];
  }
  if (keyword === "bottom") {
    return [{ axis: "y", value: { value: 100, unit: "%" } }];
  }
  return [
    { axis: "x", value: { value: 50, unit: "%" } },
    { axis: "y", value: { value: 50, unit: "%" } }
  ];
};
var transformOriginCenter = { value: 50, unit: "%" };
var stringifyNumber = (value) => {
  return String(normalizeNumber(value));
};
var UnsupportedStringInterpolationValueError = class extends TypeError {
};
var parseStringInterpolationComponent = (component, value) => {
  const match = cssNumberRegex.exec(component);
  if (match === null) {
    throw new UnsupportedStringInterpolationValueError(`Cannot interpolate "${value}" because "${component}" is not a supported scale, translate, or rotate value`);
  }
  const unit = match[2] ?? null;
  const numberValue = Number(match[1]);
  if (!Number.isFinite(numberValue)) {
    throw new TypeError(`Cannot interpolate "${value}" because "${component}" is not finite`);
  }
  if (unit === null) {
    return { kind: "scale", value: numberValue, unit: null };
  }
  if (angleUnits.has(unit)) {
    return { kind: "rotate", value: numberValue, unit };
  }
  if (lengthUnits.has(unit)) {
    return { kind: "translate", value: numberValue, unit };
  }
  throw new TypeError(`Cannot interpolate "${value}" because "${unit}" is not a supported translate or rotate unit`);
};
var parseTransformOriginLengthPercentage = ({
  component,
  value,
  allowPercentage
}) => {
  const match = cssNumberRegex.exec(component);
  if (match === null) {
    throw new TypeError(`Cannot interpolate "${value}" because "${component}" is not a supported transform-origin ${allowPercentage ? "length-percentage" : "z length"}`);
  }
  const unit = match[2] ?? null;
  const numberValue = Number(match[1]);
  if (!Number.isFinite(numberValue)) {
    throw new TypeError(`Cannot interpolate "${value}" because "${component}" is not finite`);
  }
  if (unit === null || !lengthUnits.has(unit) || !allowPercentage && unit === "%") {
    throw new TypeError(`Cannot interpolate "${value}" because "${component}" is not a supported transform-origin ${allowPercentage ? "length-percentage" : "z length"}`);
  }
  return { value: numberValue, unit };
};
var parseTransformOriginToken = (component, value) => {
  const lower = component.toLowerCase();
  if (transformOriginKeywords.has(lower)) {
    return { type: "keyword", keyword: lower };
  }
  return {
    type: "length-percentage",
    parsed: parseTransformOriginLengthPercentage({
      component,
      value,
      allowPercentage: true
    })
  };
};
var parseTwoTransformOriginKeywords = (first, second, value) => {
  const candidates = [];
  for (const firstOption of transformOriginKeywordOptions(first)) {
    for (const secondOption of transformOriginKeywordOptions(second)) {
      if (firstOption.axis === secondOption.axis) {
        continue;
      }
      candidates.push(firstOption.axis === "x" ? [firstOption.value, secondOption.value] : [secondOption.value, firstOption.value]);
    }
  }
  if (candidates.length === 0) {
    throw new TypeError(`Cannot interpolate "${value}" because "${first} ${second}" is not a valid transform-origin keyword pair`);
  }
  return candidates[0];
};
var parseTransformOriginXY = (parts, value) => {
  if (parts.length === 1) {
    const token = parseTransformOriginToken(parts[0], value);
    if (token.type === "length-percentage") {
      return [token.parsed, transformOriginCenter];
    }
    if (token.keyword === "top" || token.keyword === "bottom") {
      return [
        transformOriginCenter,
        transformOriginKeywordOptions(token.keyword)[0].value
      ];
    }
    return [
      transformOriginKeywordOptions(token.keyword)[0].value,
      transformOriginCenter
    ];
  }
  const first = parseTransformOriginToken(parts[0], value);
  const second = parseTransformOriginToken(parts[1], value);
  if (first.type === "length-percentage" && second.type === "length-percentage") {
    return [first.parsed, second.parsed];
  }
  if (first.type === "keyword" && second.type === "keyword") {
    return parseTwoTransformOriginKeywords(first.keyword, second.keyword, value);
  }
  const keyword = first.type === "keyword" ? first : second.type === "keyword" ? second : null;
  const length = first.type === "length-percentage" ? first.parsed : second.type === "length-percentage" ? second.parsed : null;
  if (keyword === null || length === null) {
    throw new Error("Expected a keyword and a length-percentage value");
  }
  const keywordIsFirst = first.type === "keyword";
  if (keyword.keyword === "left" || keyword.keyword === "right") {
    if (!keywordIsFirst) {
      throw new TypeError(`Cannot interpolate "${value}" because horizontal transform-origin keywords must come before a length-percentage value`);
    }
    return [transformOriginKeywordOptions(keyword.keyword)[0].value, length];
  }
  if (keyword.keyword === "top" || keyword.keyword === "bottom") {
    return [length, transformOriginKeywordOptions(keyword.keyword)[0].value];
  }
  return keywordIsFirst ? [transformOriginCenter, length] : [length, transformOriginCenter];
};
var parseTransformOriginValue = (output, parts) => {
  const [x, y] = parseTransformOriginXY(parts.slice(0, 2), output);
  const z = parts[2] === void 0 ? { value: 0, unit: null } : parseTransformOriginLengthPercentage({
    component: parts[2],
    value: output,
    allowPercentage: false
  });
  return {
    kind: "translate",
    values: [x.value, y.value, z.value, 0],
    units: [x.unit, y.unit, z.unit, null],
    dimensions: parts[2] === void 0 ? 2 : 3,
    axisRotation: false
  };
};
var parseAxisRotationValue = (output) => {
  const parts = output.trim().split(/\s+/);
  const keywordAxis = parts.length === 2 ? parts[0].toLowerCase() : null;
  if (keywordAxis === "x" || keywordAxis === "y" || keywordAxis === "z") {
    const keywordAngle = parseStringInterpolationComponent(parts[1], output);
    if (keywordAngle.kind !== "rotate") {
      return null;
    }
    return {
      kind: "rotate",
      values: keywordAxis === "x" ? [1, 0, 0, keywordAngle.value] : keywordAxis === "y" ? [0, 1, 0, keywordAngle.value] : [0, 0, 1, keywordAngle.value],
      units: [null, null, null, keywordAngle.unit],
      dimensions: 4,
      axisRotation: true
    };
  }
  if (parts.length !== 4) {
    return null;
  }
  const axis = parts.slice(0, 3).map(Number);
  if (!axis.every(Number.isFinite)) {
    return null;
  }
  const vectorAngle = parseStringInterpolationComponent(parts[3], output);
  if (vectorAngle.kind !== "rotate") {
    return null;
  }
  return {
    kind: "rotate",
    values: [axis[0], axis[1], axis[2], vectorAngle.value],
    units: [null, null, null, vectorAngle.unit],
    dimensions: 4,
    axisRotation: true
  };
};
var parseStringInterpolationValue = (output, outputType) => {
  if (typeof output === "number") {
    if (!Number.isFinite(output)) {
      throw new Error(`outputRange must contain only finite numbers, but got [${output}]`);
    }
    return {
      kind: "scale",
      values: [output, output, 1, 0],
      units: [null, null, null, null],
      dimensions: 1,
      axisRotation: false
    };
  }
  if (outputType === "transform-origin") {
    const transformOriginParts = output.trim().split(/\s+/);
    if (transformOriginParts.length < 1 || transformOriginParts.length > 3 || transformOriginParts[0] === "") {
      throw new TypeError(`String outputRange values must contain 1 to 3 components, but got "${output}"`);
    }
    return parseTransformOriginValue(output, transformOriginParts);
  }
  const axisRotation = parseAxisRotationValue(output);
  if (axisRotation !== null) {
    if (outputType !== void 0 && outputType !== "rotate") {
      throw new TypeError(`Cannot interpolate "${output}" as ${outputType} because it is a rotate value`);
    }
    return axisRotation;
  }
  const parts = output.trim().split(/\s+/);
  if (parts.length < 1 || parts.length > 3 || parts[0] === "") {
    const ErrorType = outputType === void 0 && parts.some((part) => !cssNumberRegex.test(part) && !transformOriginKeywords.has(part.toLowerCase())) ? UnsupportedStringInterpolationValueError : TypeError;
    throw new ErrorType(`String outputRange values must contain 1 to 3 components, but got "${output}"`);
  }
  if (parts.some((part) => transformOriginKeywords.has(part.toLowerCase()))) {
    if (outputType !== void 0) {
      throw new TypeError(`Cannot interpolate "${output}" as ${outputType} because it is a transform-origin value`);
    }
    return parseTransformOriginValue(output, parts);
  }
  const parsed = parts.map((part) => parseStringInterpolationComponent(part, output));
  const [{ kind }] = parsed;
  for (const part of parsed) {
    if (part.kind !== kind) {
      throw new TypeError(`Cannot interpolate "${output}" because it mixes ${kind} and ${part.kind} values`);
    }
  }
  if (outputType !== void 0 && outputType !== kind) {
    throw new TypeError(`Cannot interpolate "${output}" as ${outputType} because it is a ${kind} value`);
  }
  if (kind === "scale") {
    const x = parsed[0].value;
    const y = parsed[1]?.value ?? x;
    const z = parsed[2]?.value ?? 1;
    return {
      kind,
      values: [x, y, z, 0],
      units: [null, null, null, null],
      dimensions: parsed.length,
      axisRotation: false
    };
  }
  return {
    kind,
    values: [parsed[0].value, parsed[1]?.value ?? 0, parsed[2]?.value ?? 0, 0],
    units: [
      parsed[0].unit,
      parsed[1]?.unit ?? null,
      parsed[2]?.unit ?? null,
      null
    ],
    dimensions: parsed.length,
    axisRotation: false
  };
};
var serializeStringInterpolationValue = ({
  kind,
  values,
  units,
  dimensions,
  axisRotation
}) => {
  if (axisRotation) {
    return `${stringifyNumber(values[0])} ${stringifyNumber(values[1])} ${stringifyNumber(values[2])} ${stringifyNumber(values[3])}${units[3]}`;
  }
  if (kind === "scale") {
    return values.slice(0, dimensions).map((value) => stringifyNumber(value)).join(" ");
  }
  return values.slice(0, dimensions).map((value, index) => `${stringifyNumber(value)}${units[index]}`).join(" ");
};
var toSignedArea = (scale) => {
  if (scale === 0) {
    return 0;
  }
  return Math.sign(scale) * scale * scale;
};
var fromSignedArea = (area) => {
  if (area === 0) {
    return 0;
  }
  return Math.sign(area) * Math.sqrt(Math.abs(area));
};
function interpolateFunction(input, inputRange, outputRange, options) {
  const { extrapolateLeft, extrapolateRight, easing, output } = options;
  let result = input;
  const [inputMin, inputMax] = inputRange;
  const [outputMin, outputMax] = outputRange;
  if (result < inputMin) {
    if (extrapolateLeft === "identity") {
      return result;
    }
    if (extrapolateLeft === "clamp") {
      result = inputMin;
    } else if (extrapolateLeft === "wrap") {
      const range = inputMax - inputMin;
      result = ((result - inputMin) % range + range) % range + inputMin;
    } else if (extrapolateLeft === "extend") {
    }
  }
  if (result > inputMax) {
    if (extrapolateRight === "identity") {
      return result;
    }
    if (extrapolateRight === "clamp") {
      result = inputMax;
    } else if (extrapolateRight === "wrap") {
      const range = inputMax - inputMin;
      result = ((result - inputMin) % range + range) % range + inputMin;
    } else if (extrapolateRight === "extend") {
    }
  }
  if (outputMin === outputMax) {
    return outputMin;
  }
  result = (result - inputMin) / (inputMax - inputMin);
  result = easing(result);
  if (output === "perceptual-scale") {
    const signedAreaMin = toSignedArea(outputMin);
    const signedAreaMax = toSignedArea(outputMax);
    result = fromSignedArea(result * (signedAreaMax - signedAreaMin) + signedAreaMin);
  } else {
    result = result * (outputMax - outputMin) + outputMin;
  }
  return result;
}
function findRange(input, inputRange) {
  let i;
  for (i = 1; i < inputRange.length - 1; ++i) {
    if (inputRange[i] >= input) {
      break;
    }
  }
  return i - 1;
}
var defaultEasing = (num) => num;
var resolveOutputOption = (output) => {
  return output ?? "linear";
};
var shouldExtendRightForEasing = (easing) => {
  return easing.remotionShouldExtendRight === true;
};
var resolveEasingForSegment = ({
  easing,
  segmentIndex
}) => {
  if (easing === void 0) {
    return defaultEasing;
  }
  if (typeof easing === "function") {
    return easing;
  }
  return easing[segmentIndex];
};
var interpolateSegment = ({
  input,
  inputRange,
  outputRange,
  easing,
  extrapolateLeft,
  extrapolateRight,
  output
}) => {
  return interpolateFunction(input, inputRange, outputRange, {
    easing,
    extrapolateLeft,
    extrapolateRight: input > inputRange[1] && extrapolateRight === "clamp" && shouldExtendRightForEasing(easing) ? "extend" : extrapolateRight,
    output
  });
};
var getInputForInterpolation = ({
  input,
  inputRange,
  options
}) => {
  const posterizedInput = options?.posterize === void 0 ? input : Math.floor(input / options.posterize) * options.posterize;
  const inputMin = inputRange[0];
  const inputMax = inputRange[inputRange.length - 1];
  if (inputRange.length === 1 || !(posterizedInput < inputMin && options?.extrapolateLeft === "wrap" || posterizedInput > inputMax && options?.extrapolateRight === "wrap")) {
    return posterizedInput;
  }
  const range = inputMax - inputMin;
  return ((posterizedInput - inputMin) % range + range) % range + inputMin;
};
var interpolateNumber = ({
  input,
  inputRange,
  outputRange,
  options
}) => {
  const output = resolveOutputOption(options?.output);
  if (inputRange.length === 1) {
    return outputRange[0];
  }
  const easingOption = options?.easing;
  let extrapolateLeft = "extend";
  if (options?.extrapolateLeft !== void 0) {
    extrapolateLeft = options.extrapolateLeft;
  }
  let extrapolateRight = "extend";
  if (options?.extrapolateRight !== void 0) {
    extrapolateRight = options.extrapolateRight;
  }
  const resolvedInput = getInputForInterpolation({
    input,
    inputRange,
    options: options ?? null
  });
  const range = findRange(resolvedInput, inputRange);
  const easing = resolveEasingForSegment({
    easing: easingOption,
    segmentIndex: range
  });
  let result = interpolateSegment({
    input: resolvedInput,
    inputRange: [inputRange[range], inputRange[range + 1]],
    outputRange: [outputRange[range], outputRange[range + 1]],
    easing,
    extrapolateLeft,
    extrapolateRight,
    output
  });
  for (let segmentIndex = 0; segmentIndex < range; segmentIndex++) {
    const previousEasing = resolveEasingForSegment({
      easing: easingOption,
      segmentIndex
    });
    if (!shouldExtendRightForEasing(previousEasing)) {
      continue;
    }
    const previousSegmentEnd = inputRange[segmentIndex + 1];
    if (resolvedInput <= previousSegmentEnd) {
      continue;
    }
    const continuedSegmentValue = interpolateSegment({
      input: resolvedInput,
      inputRange: [inputRange[segmentIndex], previousSegmentEnd],
      outputRange: [outputRange[segmentIndex], outputRange[segmentIndex + 1]],
      easing: previousEasing,
      extrapolateLeft,
      extrapolateRight: "extend",
      output
    });
    result += continuedSegmentValue - outputRange[segmentIndex + 1];
  }
  return result;
};
var interpolateString = ({
  input,
  inputRange,
  outputRange,
  options,
  outputType
}) => {
  const initiallyParsedOutputRange = outputRange.map((output) => parseStringInterpolationValue(output, outputType));
  const hasAxisRotation = initiallyParsedOutputRange.some((parsed) => parsed.axisRotation);
  const resolvedInput = getInputForInterpolation({
    input,
    inputRange,
    options: options ?? null
  });
  const segmentIndex = inputRange.length === 1 ? 0 : findRange(resolvedInput, inputRange);
  const parsedOutputRange = hasAxisRotation ? initiallyParsedOutputRange.map((parsed, index) => {
    if (parsed.kind !== "rotate") {
      return parsed;
    }
    if (parsed.axisRotation) {
      return parsed;
    }
    if (parsed.dimensions !== 1) {
      throw new TypeError("Cannot interpolate a multi-angle rotate value with an axis rotation");
    }
    const adjacentAxisRotation = parsed.values[0] === 0 ? index === 0 ? initiallyParsedOutputRange.find((candidate) => candidate.axisRotation) : index === initiallyParsedOutputRange.length - 1 ? [...initiallyParsedOutputRange].reverse().find((candidate) => candidate.axisRotation) : index === segmentIndex ? initiallyParsedOutputRange[index + 1] : index === segmentIndex + 1 ? initiallyParsedOutputRange[index - 1] : void 0 : void 0;
    const axis = adjacentAxisRotation?.axisRotation ? adjacentAxisRotation.values : [0, 0, 1];
    return {
      kind: "rotate",
      values: [axis[0], axis[1], axis[2], parsed.values[0]],
      units: [null, null, null, parsed.units[0]],
      dimensions: 4,
      axisRotation: true
    };
  }) : initiallyParsedOutputRange;
  const kind = parsedOutputRange[0]?.kind;
  if (kind === void 0) {
    throw new Error("outputRange must have at least 1 element");
  }
  for (const parsed of parsedOutputRange) {
    if (parsed.kind !== kind) {
      throw new TypeError(`Cannot interpolate ${kind} values with ${parsed.kind} values`);
    }
  }
  const dimensions = Math.max(...parsedOutputRange.map((parsed) => parsed.dimensions));
  const units = [
    null,
    null,
    null,
    null
  ];
  if (kind !== "scale") {
    for (let axis = 0; axis < dimensions; axis++) {
      if (hasAxisRotation && axis < 3) {
        continue;
      }
      for (const parsed of parsedOutputRange) {
        const unit = parsed.units[axis];
        if (unit === null) {
          continue;
        }
        if (units[axis] === null) {
          units[axis] = unit;
          continue;
        }
        if (units[axis] !== unit) {
          throw new TypeError(`Cannot interpolate ${kind} values with different units on axis ${axis + 1}: ${units[axis]} and ${unit}`);
        }
      }
      if (units[axis] === null) {
        throw new TypeError(`Cannot interpolate ${kind} values because axis ${axis + 1} has no unit`);
      }
    }
  }
  const values = [0, 0, 0, 0];
  for (let axis = 0; axis < dimensions; axis++) {
    values[axis] = interpolateNumber({
      input,
      inputRange,
      outputRange: parsedOutputRange.map((parsed) => parsed.values[axis]),
      options
    });
  }
  return serializeStringInterpolationValue({
    kind,
    values,
    units,
    dimensions,
    axisRotation: hasAxisRotation
  });
};
var interpolateFontWeight = ({
  input,
  inputRange,
  outputRange,
  options
}) => {
  const normalizedOutputRange = outputRange.map((output) => {
    if (typeof output === "string") {
      const lowerCaseOutput = output.toLowerCase();
      if (lowerCaseOutput === "normal") {
        return 400;
      }
      if (lowerCaseOutput === "bold") {
        return 700;
      }
    }
    const match = typeof output === "string" ? cssNumberRegex.exec(output) : null;
    const value = typeof output === "number" ? output : match !== null && match[2] === void 0 ? Number(match[1]) : Number.NaN;
    if (!Number.isFinite(value) || value < 1 || value > 1e3) {
      throw new TypeError(`Cannot interpolate font weight "${output}". Expected "normal", "bold", or a number between 1 and 1000`);
    }
    return value;
  });
  return interpolateNumber({
    input,
    inputRange,
    outputRange: normalizedOutputRange,
    options
  });
};
var interpolateDiscreteValue = ({
  input,
  inputRange,
  outputRange,
  options
}) => {
  if (inputRange.length === 1) {
    return outputRange[0];
  }
  for (let segmentIndex = 0; segmentIndex < inputRange.length - 1; segmentIndex++) {
    if (resolveEasingForSegment({
      easing: options?.easing,
      segmentIndex
    }) !== Easing2.step1) {
      throw new TypeError(typeof outputRange[0] === "boolean" ? "Booleans can only be interpolated using Easing.step1" : "Non-numeric strings can only be interpolated using Easing.step1");
    }
  }
  const resolvedInput = getInputForInterpolation({
    input,
    inputRange,
    options: options ?? null
  });
  const inputMin = inputRange[0];
  const inputMax = inputRange[inputRange.length - 1];
  if (resolvedInput < inputMin) {
    if (options?.extrapolateLeft === "identity") {
      throw new TypeError(typeof outputRange[0] === "boolean" ? 'extrapolateLeft: "identity" is not supported for booleans' : 'extrapolateLeft: "identity" is not supported for non-numeric strings');
    }
    return outputRange[0];
  }
  if (resolvedInput > inputMax) {
    if (options?.extrapolateRight === "identity") {
      throw new TypeError(typeof outputRange[0] === "boolean" ? 'extrapolateRight: "identity" is not supported for booleans' : 'extrapolateRight: "identity" is not supported for non-numeric strings');
    }
    return outputRange[outputRange.length - 1];
  }
  const range = findRange(resolvedInput, inputRange);
  return resolvedInput >= inputRange[range + 1] ? outputRange[range + 1] : outputRange[range];
};
var validateTupleOutputRange = (outputRange) => {
  const dimensions = outputRange[0]?.length;
  if (dimensions === void 0) {
    throw new Error("outputRange must have at least 1 element");
  }
  if (dimensions === 0) {
    throw new TypeError("outputRange tuples must contain at least 1 number");
  }
  for (const output of outputRange) {
    if (output.length !== dimensions) {
      throw new TypeError(`outputRange tuples must all have the same length, but got ${dimensions} and ${output.length}`);
    }
    for (const value of output) {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new TypeError(`outputRange tuples must contain only finite numbers, but got [${output.join(",")}]`);
      }
    }
  }
  return dimensions;
};
var interpolateTuple = ({
  input,
  inputRange,
  outputRange,
  options
}) => {
  const dimensions = validateTupleOutputRange(outputRange);
  return new Array(dimensions).fill(true).map((_, axis) => interpolateNumber({
    input,
    inputRange,
    outputRange: outputRange.map((output) => output[axis]),
    options
  }));
};
function checkValidInputRange(arr) {
  for (let i = 1; i < arr.length; ++i) {
    if (!(arr[i] > arr[i - 1])) {
      throw new Error(`inputRange must be strictly monotonically increasing but got [${arr.join(",")}]`);
    }
  }
}
function checkInfiniteRange(name, arr) {
  if (arr.length < 1) {
    throw new Error(name + " must have at least 1 element");
  }
  for (const element of arr) {
    if (typeof element !== "number") {
      throw new Error(`${name} must contain only numbers`);
    }
    if (!Number.isFinite(element)) {
      throw new Error(`${name} must contain only finite numbers, but got [${arr.join(",")}]`);
    }
  }
}
function assertValidInterpolateEasingOption2(easing, inputRangeLength) {
  if (easing === void 0) {
    return;
  }
  if (typeof easing === "function") {
    return;
  }
  const expectedLength = inputRangeLength - 1;
  if (easing.length !== expectedLength) {
    throw new Error(`When easing is an array, it must have one entry per segment between keyframes (length inputRange.length - 1 = ${expectedLength}), but got length ${easing.length}`);
  }
  for (let i = 0; i < easing.length; i++) {
    if (typeof easing[i] !== "function") {
      throw new Error(`easing[${i}] must be a function`);
    }
  }
}
function assertValidInterpolatePosterizeOption2(posterize) {
  if (posterize === void 0) {
    return;
  }
  if (typeof posterize !== "number" || !Number.isFinite(posterize) || posterize <= 0) {
    throw new Error(`posterize must be a positive finite number, but got ${posterize}`);
  }
}
function assertValidInterpolateOutputOption(output) {
  if (output === void 0 || output === "linear" || output === "perceptual-scale") {
    return;
  }
  throw new Error(`output must be "linear" or "perceptual-scale", but got ${String(output)}`);
}
function assertValidInterpolateOutputType(outputType) {
  if (outputType === void 0 || outputType === "font-weight" || outputType === "scale" || outputType === "translate" || outputType === "rotate" || outputType === "transform-origin") {
    return;
  }
  throw new Error(`outputType must be "font-weight", "scale", "translate", "rotate", or "transform-origin", but got ${String(outputType)}`);
}
function interpolate2(input, inputRange, outputRange, options) {
  if (typeof input === "undefined") {
    throw new Error("input can not be undefined");
  }
  if (typeof inputRange === "undefined") {
    throw new Error("inputRange can not be undefined");
  }
  if (typeof outputRange === "undefined") {
    throw new Error("outputRange can not be undefined");
  }
  if (inputRange.length !== outputRange.length) {
    throw new Error("inputRange (" + inputRange.length + ") and outputRange (" + outputRange.length + ") must have the same length");
  }
  checkInfiniteRange("inputRange", inputRange);
  checkValidInputRange(inputRange);
  assertValidInterpolateEasingOption2(options?.easing, inputRange.length);
  assertValidInterpolatePosterizeOption2(options?.posterize);
  assertValidInterpolateOutputOption(options?.output);
  assertValidInterpolateOutputType(options?.outputType);
  if (typeof input !== "number") {
    throw new TypeError("Cannot interpolate an input which is not a number");
  }
  if (!Array.isArray(outputRange)) {
    throw new Error("outputRange must contain only numbers");
  }
  const outputType = options?.outputType;
  if (outputRange.some((output) => typeof output === "boolean")) {
    if (!outputRange.every((output) => typeof output === "boolean")) {
      throw new TypeError("Boolean outputRange must contain only booleans");
    }
    if (outputType !== void 0) {
      throw new TypeError("Boolean outputRange cannot use outputType");
    }
    return interpolateDiscreteValue({
      input,
      inputRange,
      outputRange,
      options
    });
  }
  if (outputType === "font-weight") {
    if (!outputRange.every((output) => typeof output === "number" || typeof output === "string")) {
      throw new TypeError("Font weight outputRange must contain only numbers or strings");
    }
    return interpolateFontWeight({
      input,
      inputRange,
      outputRange,
      options
    });
  }
  const hasStringOutput = outputRange.some((output) => typeof output === "string");
  if (outputType !== void 0 && outputType !== "scale" && !hasStringOutput) {
    throw new TypeError(`${outputType} outputRange must contain strings with the appropriate CSS units`);
  }
  if (hasStringOutput) {
    if (!outputRange.every((output) => typeof output === "string" || typeof output === "number")) {
      throw new TypeError("outputRange must contain only numbers, or supported scale, translate, and rotate strings");
    }
    try {
      return interpolateString({
        input,
        inputRange,
        outputRange,
        options,
        outputType
      });
    } catch (error) {
      if (!outputRange.every((output) => typeof output === "string")) {
        throw error;
      }
      const hasNonNumericString = outputRange.some((output) => {
        try {
          parseStringInterpolationValue(output, outputType);
          return false;
        } catch (parseError) {
          return parseError instanceof UnsupportedStringInterpolationValueError;
        }
      });
      if (!hasNonNumericString) {
        throw error;
      }
      return interpolateDiscreteValue({
        input,
        inputRange,
        outputRange,
        options
      });
    }
  }
  if (outputRange.every((output) => Array.isArray(output))) {
    return interpolateTuple({ input, inputRange, outputRange, options });
  }
  if (!outputRange.every((output) => typeof output === "number")) {
    throw new TypeError("outputRange must contain only numbers, numeric tuples, or supported scale, translate, and rotate strings");
  }
  checkInfiniteRange("outputRange", outputRange);
  return interpolateNumber({ input, inputRange, outputRange, options });
}
var validateFrame = ({
  allowFloats,
  durationInFrames,
  frame
}) => {
  if (typeof frame === "undefined") {
    throw new TypeError(`Argument missing for parameter "frame"`);
  }
  if (typeof frame !== "number") {
    throw new TypeError(`Argument passed for "frame" is not a number: ${frame}`);
  }
  if (!Number.isFinite(frame)) {
    throw new RangeError(`Frame ${frame} is not finite`);
  }
  if (frame % 1 !== 0 && !allowFloats) {
    throw new RangeError(`Argument for frame must be an integer, but got ${frame}`);
  }
  if (frame < 0 && frame < -durationInFrames) {
    throw new RangeError(`Cannot use frame ${frame}: Duration of composition is ${durationInFrames}, therefore the lowest frame that can be rendered is ${-durationInFrames}`);
  }
  if (frame > durationInFrames - 1) {
    throw new RangeError(`Cannot use frame ${frame}: Duration of composition is ${durationInFrames}, therefore the highest frame that can be rendered is ${durationInFrames - 1}`);
  }
};
var validateSpringDuration = (dur) => {
  if (typeof dur === "undefined") {
    return;
  }
  if (typeof dur !== "number") {
    throw new TypeError(`A "duration" of a spring must be a "number" but is "${typeof dur}"`);
  }
  if (Number.isNaN(dur)) {
    throw new TypeError('A "duration" of a spring is NaN, which it must not be');
  }
  if (!Number.isFinite(dur)) {
    throw new TypeError('A "duration" of a spring must be finite, but is ' + dur);
  }
  if (dur <= 0) {
    throw new TypeError('A "duration" of a spring must be positive, but is ' + dur);
  }
};
var defaultSpringConfig = {
  damping: 10,
  mass: 1,
  stiffness: 100,
  overshootClamping: false
};
var advanceCache = {};
function advance({
  animation,
  now,
  config
}) {
  const { toValue, lastTimestamp, current, velocity } = animation;
  const deltaTime = Math.min(now - lastTimestamp, 64);
  if (config.damping <= 0) {
    throw new Error("Spring damping must be greater than 0, otherwise the spring() animation will never end, causing an infinite loop.");
  }
  const c2 = config.damping;
  const m = config.mass;
  const k = config.stiffness;
  const cacheKey = [
    toValue,
    lastTimestamp,
    current,
    velocity,
    c2,
    m,
    k,
    now
  ].join("-");
  if (advanceCache[cacheKey]) {
    return advanceCache[cacheKey];
  }
  const v0 = -velocity;
  const x0 = toValue - current;
  const zeta = c2 / (2 * Math.sqrt(k * m));
  const omega0 = Math.sqrt(k / m);
  const omega1 = omega0 * Math.sqrt(1 - zeta ** 2);
  const t = deltaTime / 1e3;
  const sin1 = Math.sin(omega1 * t);
  const cos1 = Math.cos(omega1 * t);
  const underDampedEnvelope = Math.exp(-zeta * omega0 * t);
  const underDampedFrag1 = underDampedEnvelope * (sin1 * ((v0 + zeta * omega0 * x0) / omega1) + x0 * cos1);
  const underDampedPosition = toValue - underDampedFrag1;
  const underDampedVelocity = zeta * omega0 * underDampedFrag1 - underDampedEnvelope * (cos1 * (v0 + zeta * omega0 * x0) - omega1 * x0 * sin1);
  const criticallyDampedEnvelope = Math.exp(-omega0 * t);
  const criticallyDampedPosition = toValue - criticallyDampedEnvelope * (x0 + (v0 + omega0 * x0) * t);
  const criticallyDampedVelocity = criticallyDampedEnvelope * (v0 * (t * omega0 - 1) + t * x0 * omega0 * omega0);
  const animationNode = {
    toValue,
    prevPosition: current,
    lastTimestamp: now,
    current: zeta < 1 ? underDampedPosition : criticallyDampedPosition,
    velocity: zeta < 1 ? underDampedVelocity : criticallyDampedVelocity
  };
  advanceCache[cacheKey] = animationNode;
  return animationNode;
}
var calculationCache = {};
function springCalculation({
  frame,
  fps,
  config = {}
}) {
  const from = 0;
  const to = 1;
  const resolvedConfig = {
    damping: config.damping ?? defaultSpringConfig.damping,
    mass: config.mass ?? defaultSpringConfig.mass,
    stiffness: config.stiffness ?? defaultSpringConfig.stiffness,
    overshootClamping: config.overshootClamping ?? defaultSpringConfig.overshootClamping
  };
  const configKey = [
    fps,
    resolvedConfig.damping,
    resolvedConfig.mass,
    resolvedConfig.overshootClamping,
    resolvedConfig.stiffness
  ].join("-");
  const cacheKey = `${frame}-${configKey}`;
  if (calculationCache[cacheKey]) {
    return calculationCache[cacheKey];
  }
  const frameClamped = Math.max(0, frame);
  const previousFrame = Math.ceil(frameClamped) - 1;
  const previousAnimation = previousFrame >= 0 ? calculationCache[`${previousFrame}-${configKey}`] : void 0;
  let animation = previousAnimation ?? {
    lastTimestamp: 0,
    current: from,
    toValue: to,
    velocity: 0,
    prevPosition: 0
  };
  const unevenRest = frameClamped % 1;
  const startFrame = previousAnimation ? previousFrame + 1 : 0;
  for (let f = startFrame; f <= Math.floor(frameClamped); f++) {
    const time = f / fps * 1e3;
    animation = advance({
      animation,
      now: time,
      config: resolvedConfig
    });
  }
  if (unevenRest > 0) {
    animation = advance({
      animation,
      now: frameClamped / fps * 1e3,
      config: resolvedConfig
    });
  }
  calculationCache[cacheKey] = animation;
  return animation;
}
var cache = /* @__PURE__ */ new Map();
function measureSpring2({
  fps,
  config = {},
  threshold = 5e-3
}) {
  if (typeof threshold !== "number") {
    throw new TypeError(`threshold must be a number, got ${threshold} of type ${typeof threshold}`);
  }
  if (threshold === 0) {
    return Infinity;
  }
  if (threshold === 1) {
    return 0;
  }
  if (isNaN(threshold)) {
    throw new TypeError("Threshold is NaN");
  }
  if (!Number.isFinite(threshold)) {
    throw new TypeError("Threshold is not finite");
  }
  if (threshold < 0) {
    throw new TypeError("Threshold is below 0");
  }
  const cacheKey = [
    fps,
    config.damping,
    config.mass,
    config.overshootClamping,
    config.stiffness,
    threshold
  ].join("-");
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  validateFps(fps, "to the measureSpring() function", false);
  let frame = 0;
  let finishedFrame = 0;
  const calc = () => {
    return springCalculation({
      fps,
      frame,
      config
    });
  };
  let animation = calc();
  const calcDifference = () => {
    return Math.abs(animation.current - animation.toValue);
  };
  let difference = calcDifference();
  while (difference >= threshold) {
    frame++;
    animation = calc();
    difference = calcDifference();
  }
  finishedFrame = frame;
  for (let i = 0; i < 20; i++) {
    frame++;
    animation = calc();
    difference = calcDifference();
    if (difference >= threshold) {
      i = 0;
      finishedFrame = frame + 1;
    }
  }
  cache.set(cacheKey, finishedFrame);
  return finishedFrame;
}
function spring2({
  frame: passedFrame,
  fps,
  config = {},
  from = 0,
  to = 1,
  durationInFrames: passedDurationInFrames,
  durationRestThreshold,
  delay = 0,
  reverse = false
}) {
  validateSpringDuration(passedDurationInFrames);
  validateFrame({
    frame: passedFrame,
    durationInFrames: Infinity,
    allowFloats: true
  });
  validateFps(fps, "to spring()", false);
  const needsToCalculateNaturalDuration = reverse || typeof passedDurationInFrames !== "undefined";
  const naturalDuration = needsToCalculateNaturalDuration ? measureSpring2({
    fps,
    config,
    threshold: durationRestThreshold
  }) : void 0;
  const naturalDurationGetter = needsToCalculateNaturalDuration ? {
    get: () => naturalDuration
  } : {
    get: () => {
      throw new Error("did not calculate natural duration, this is an error with Remotion. Please report");
    }
  };
  const reverseProcessed = reverse ? (passedDurationInFrames ?? naturalDurationGetter.get()) - passedFrame : passedFrame;
  const delayProcessed = reverseProcessed + (reverse ? delay : -delay);
  const durationProcessed = passedDurationInFrames === void 0 ? delayProcessed : delayProcessed / (passedDurationInFrames / naturalDurationGetter.get());
  if (passedDurationInFrames && delayProcessed > passedDurationInFrames) {
    return to;
  }
  const spr = springCalculation({
    fps,
    frame: durationProcessed,
    config
  });
  const inner = config.overshootClamping ? Math.min(spr.current, 1) : spr.current;
  const interpolated = from === 0 && to === 1 ? inner : interpolate2(inner, [0, 1], [from, to]);
  return interpolated;
}
var clampUnit = (t) => Math.min(1, Math.max(0, t));
var springEasingDurationInFrames = 30;
var easeBezier = null;
var Easing2 = class _Easing2 {
  static step0(n) {
    return n > 0 ? 1 : 0;
  }
  static step1(n) {
    return n >= 1 ? 1 : 0;
  }
  static linear(t) {
    return t;
  }
  static ease(t) {
    easeBezier ??= _Easing2.bezier(0.42, 0, 1, 1);
    return easeBezier(t);
  }
  static quad(t) {
    return t * t;
  }
  static cubic(t) {
    return t * t * t;
  }
  static poly(n) {
    return (t) => t ** n;
  }
  static sin(t) {
    return 1 - Math.cos(t * Math.PI / 2);
  }
  static circle(t) {
    const u = clampUnit(t);
    return 1 - Math.sqrt(1 - u * u);
  }
  static exp(t) {
    return 2 ** (10 * (t - 1));
  }
  static elastic(bounciness = 1) {
    const p = bounciness * Math.PI;
    return (t) => 1 - Math.cos(t * Math.PI / 2) ** 3 * Math.cos(t * p);
  }
  static back(s = 1.70158) {
    return (t) => t * t * ((s + 1) * t - s);
  }
  static spring({
    allowTail = false,
    durationRestThreshold,
    ...config
  } = {}) {
    const easing = (t) => {
      if (t <= 0) {
        return 0;
      }
      if (!allowTail && t >= 1) {
        return 1;
      }
      if (allowTail) {
        return spring2({
          fps: springEasingDurationInFrames,
          frame: t * measureSpring2({
            fps: springEasingDurationInFrames,
            config,
            threshold: durationRestThreshold
          }),
          config
        });
      }
      return spring2({
        fps: springEasingDurationInFrames,
        frame: t * springEasingDurationInFrames,
        config,
        durationInFrames: springEasingDurationInFrames,
        durationRestThreshold
      });
    };
    return Object.assign(easing, {
      remotionShouldExtendRight: allowTail
    });
  }
  static bounce(t) {
    const u = clampUnit(t);
    if (u < 1 / 2.75) {
      return 7.5625 * u * u;
    }
    if (u < 2 / 2.75) {
      const t2_ = u - 1.5 / 2.75;
      return 7.5625 * t2_ * t2_ + 0.75;
    }
    if (u < 2.5 / 2.75) {
      const t2_ = u - 2.25 / 2.75;
      return 7.5625 * t2_ * t2_ + 0.9375;
    }
    const t2 = u - 2.625 / 2.75;
    return 7.5625 * t2 * t2 + 0.984375;
  }
  static bezier(x1, y1, x2, y2) {
    return bezier(x1, y1, x2, y2);
  }
  static in(easing) {
    return easing;
  }
  static out(easing) {
    return (t) => 1 - easing(1 - t);
  }
  static inOut(easing) {
    return (t) => {
      if (t < 0.5) {
        return easing(t * 2) / 2;
      }
      return 1 - easing((1 - t) * 2) / 2;
    };
  }
};
var NUMBER = "[-+]?\\d*\\.?\\d+";
var PERCENTAGE = NUMBER + "%";
function mulberry32(a2) {
  let t = a2 + 1831565813;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function hashCode(str) {
  let i = 0;
  let chr = 0;
  let hash = 0;
  for (i = 0; i < str.length; i++) {
    chr = str.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return hash;
}
var random2 = (seed, dummy) => {
  if (dummy !== void 0) {
    throw new TypeError("random() takes only one argument");
  }
  if (seed === null) {
    return Math.random();
  }
  if (typeof seed === "string") {
    return mulberry32(hashCode(seed));
  }
  if (typeof seed === "number") {
    return mulberry32(seed * 1e10);
  }
  throw new Error("random() argument must be a number or a string");
};

// golge/remotion.js
import React from "react";
var useCurrentFrame = () => globalThis.__KARE || 0;
var useVideoConfig = () => ({ fps: 30, width: 1080, height: 1920, durationInFrames: 9999 });
var staticFile = (s) => s;
var bz = (x1, y1, x2, y2) => (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let a2 = 0, b2 = 1, u = t;
  for (let i = 0; i < 24; i++) {
    const x = 3 * u * (1 - u) * (1 - u) * x1 + 3 * u * u * (1 - u) * x2 + u * u * u;
    if (x < t) a2 = u;
    else b2 = u;
    u = (a2 + b2) / 2;
  }
  return 3 * u * (1 - u) * (1 - u) * y1 + 3 * u * u * (1 - u) * y2 + u * u * u;
};
var Easing = { linear: (t) => t, ease: bz(0.42, 0, 1, 1), quad: (t) => t * t, cubic: (t) => t * t * t, poly: (n) => (t) => t ** n, sin: (t) => 1 - Math.cos(t * Math.PI / 2), circle: (t) => 1 - Math.sqrt(1 - t * t), exp: (t) => 2 ** (10 * (t - 1)), bezier: bz, in: (f) => f, out: (f) => (t) => 1 - f(1 - t), inOut: (f) => (t) => t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2, back: (s = 1.70158) => (t) => t * t * ((s + 1) * t - s), bounce: (t) => t, elastic: () => (t) => t };

// ../../../dizi-studio/src/studio/rig/face.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var OUT = "#2b1d1a";
var yuzKaristir = (a2, b2, k) => {
  if (k >= 1) return b2;
  if (k <= 0) return a2;
  const L = (x, y) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k;
  return {
    browInner: L(a2.browInner, b2.browInner),
    browOuter: L(a2.browOuter, b2.browOuter),
    browLift: L(a2.browLift, b2.browLift),
    eyeOpen: L(a2.eyeOpen, b2.eyeOpen),
    eyeSmile: k < 0.5 ? a2.eyeSmile : b2.eyeSmile,
    pupil: L(a2.pupil, b2.pupil),
    mouth: k < 0.5 ? a2.mouth : b2.mouth,
    blush: L(a2.blush, b2.blush),
    sklera: L(a2.sklera, b2.sklera),
    kasDuz: L(a2.kasDuz, b2.kasDuz),
    kasIc: L(a2.kasIc, b2.kasIc),
    alin: L(a2.alin, b2.alin),
    gergin: L(a2.gergin, b2.gergin)
  };
};
var EMOTION_FACE = {
  aci: { browInner: 18, browOuter: -6, browLift: 6, eyeOpen: 0.3, eyeSmile: false, pupil: 0.9, mouth: "frown", blush: 0.1 },
  /** baygın: gevşek yüz, düz ağız, hafif acı izi; gülümseme yok */
  baygin: { browInner: 5, browOuter: -3, browLift: 3, eyeOpen: 0.5, eyeSmile: false, pupil: 1, mouth: "flat", blush: 0 },
  notr: { browInner: 0, browOuter: 0, browLift: 0, eyeOpen: 1, eyeSmile: false, pupil: 1, mouth: "line", blush: 0.4 },
  mutlu: { browInner: 3, browOuter: 3, browLift: -3, eyeOpen: 0.95, eyeSmile: false, pupil: 1.05, mouth: "smile", blush: 0.6 },
  gulen: { browInner: 5, browOuter: 4, browLift: -6, eyeOpen: 1, eyeSmile: true, pupil: 1, mouth: "grin", blush: 0.8 },
  uzgun: { browInner: 12, browOuter: -6, browLift: -2, eyeOpen: 0.64, eyeSmile: false, pupil: 1, mouth: "frown", blush: 0.5 },
  agliyor: { browInner: 16, browOuter: -8, browLift: -4, eyeOpen: 0.6, eyeSmile: false, pupil: 1, mouth: "wavy", blush: 0.9 },
  ofkeli: { browInner: -14, browOuter: 6, browLift: 6, eyeOpen: 0.58, eyeSmile: false, pupil: 0.85, mouth: "tight", blush: 0.7 },
  korkmus: { browInner: 16, browOuter: 2, browLift: -10, eyeOpen: 1.08, eyeSmile: false, pupil: 0.6, mouth: "frown", blush: 0 },
  saskin: { browInner: 10, browOuter: 10, browLift: -10, eyeOpen: 1, eyeSmile: false, pupil: 0.9, mouth: "line", blush: 0.4 },
  agizAcik: { browInner: 4, browOuter: 0, browLift: -2, eyeOpen: 0.9, eyeSmile: false, pupil: 1, mouth: "open", blush: 0.2 },
  dehset: { browInner: 20, browOuter: 16, browLift: -18, eyeOpen: 1.18, eyeSmile: false, pupil: 0.42, mouth: "open", blush: 0 },
  sok: { browInner: 12, browOuter: 12, browLift: -12, eyeOpen: 1.05, eyeSmile: false, pupil: 0.55, mouth: "flat", blush: 0 },
  supheli: { browInner: -6, browOuter: 4, browLift: 2, eyeOpen: 0.5, eyeSmile: false, pupil: 1, mouth: "flat", blush: 0.3 },
  utangac: { browInner: 6, browOuter: 0, browLift: -2, eyeOpen: 0.8, eyeSmile: false, pupil: 1.1, mouth: "smile", blush: 1.3 },
  alayci: { browInner: -2, browOuter: 6, browLift: 0, eyeOpen: 0.72, eyeSmile: false, pupil: 1, mouth: "smirk", blush: 0.3 },
  dusunceli: { browInner: 6, browOuter: -2, browLift: -2, eyeOpen: 0.7, eyeSmile: false, pupil: 1, mouth: "flat", blush: 0.3 },
  yorgun: { browInner: 4, browOuter: -4, browLift: 2, eyeOpen: 0.55, eyeSmile: false, pupil: 1, mouth: "line", blush: 0.2 },
  soguk: { browInner: -4, browOuter: 0, browLift: 2, eyeOpen: 0.6, eyeSmile: false, pupil: 0.9, mouth: "flat", blush: 0.1 },
  kararli: { browInner: -8, browOuter: 2, browLift: 3, eyeOpen: 0.68, eyeSmile: false, pupil: 1, mouth: "tight", blush: 0.4 },
  sahteGulus: { browInner: 2, browOuter: 3, browLift: -3, eyeOpen: 1.04, eyeSmile: false, pupil: 0.72, mouth: "grin", blush: 0 },
  zorGulumse: { browInner: 17, browOuter: 4, browLift: -9, eyeOpen: 1.12, eyeSmile: false, pupil: 0.55, mouth: "grin", blush: 0.1 },
  mahcup: { browInner: 19, browOuter: -7, browLift: -5, eyeOpen: 0.92, eyeSmile: false, pupil: 1.05, mouth: "isir", blush: 1.25 },
  /** B17 P2 (GENEL): GERÇEK korku (üzgün değil): kaşlar YUKARI, düz ve iç uçları toplanmış; göz akı irisin üstünde; dudaklar kapalı ama yana gergin */
  korkuGercek: { browInner: 12, browOuter: 4, browLift: -5, eyeOpen: 1.1, eyeSmile: false, pupil: 0.72, mouth: "korkuKapali", blush: 0, sklera: 0.35, kasDuz: 0.55, kasIc: 3, alin: 0.4, gergin: 0.3 },
  /** B17 P2 (GENEL): GERÇEK dehşet (donmuş, çığlık değil): kaşlar en yukarıda ve ortada birleşik, kapaklar sonuna kadar açık,
   *  göz akı irisin üstünde, göz bebekleri iğne ucu; ağız yarı açık, dudaklar yana çekik ve gergin; boyun kirişleri, omuzlar kalkık */
  dehsetGercek: { browInner: 16, browOuter: 6, browLift: -7, eyeOpen: 1.2, eyeSmile: false, pupil: 0.55, mouth: "korku", blush: 0, sklera: 0.7, kasDuz: 0.7, kasIc: 4.5, alin: 0.7, gergin: 0.7 },
  igrenmis: { browInner: -8, browOuter: -2, browLift: 4, eyeOpen: 0.55, eyeSmile: false, pupil: 1, mouth: "wavy", blush: 0.3 }
};
var Eye = ({ cx, cy, look, lookX: lookX0, lookY: lookY0, open: open00, smile, pupil, flip, squeeze = 1, uid, sok = 0, parilti = 0, bos = 0, kara = 0, sklera = 0 }) => {
  const kA = Math.min(1, Math.max(0, kara * 2)), kB = Math.min(1, Math.max(0, kara * 2 - 1));
  const kSon = kara > 0.86 ? Math.min(1, (kara - 0.86) / 0.12) : 0;
  const open0 = open00 * (1 - 0.18 * bos);
  const lookX = lookX0 * (1 - bos), lookY = lookY0 * (1 - bos) + 0.15 * bos;
  const open = sok > 0 ? open0 * (1 + 0.42 * sok) : open0;
  const w = 22 * squeeze * (look.zarif ? 1.1 : 1);
  const h = look.zarif ? 17 : 15;
  const clipId = `eye-${uid}`;
  const s = flip ? -1 : 1;
  const old = look.age === "old";
  if (smile || open <= 0.05) {
    const d = smile ? `M ${cx - w} ${cy + 4} Q ${cx} ${cy - 16} ${cx + w} ${cy + 4}` : `M ${cx - w} ${cy + 1} Q ${cx} ${cy + 4} ${cx + w} ${cy + 1}`;
    return /* @__PURE__ */ jsx("path", { d, fill: "none", stroke: OUT, strokeWidth: 5, strokeLinecap: "round" });
  }
  if (look.gozStili === "kd") return /* @__PURE__ */ jsx(KdGoz, { cx, cy, look, lookX, lookY, open, pupil, flip, squeeze, uid });
  const skK = Math.max(0, Math.min(1, sklera)) * Math.min(1, open / 0.9);
  const top = cy - h * 1.35 * Math.min(1.35, open) * (1 + 0.62 * skK);
  const bot = cy + h * 1.1 * Math.min(1.2, 0.35 + open * 0.65) * (1 - 0.06 * skK);
  const squint = open < 0.85 ? Math.min(1, (0.85 - open) / 0.4) : 0;
  const shape = `M ${cx - w * s} ${cy} Q ${cx - w * 0.3 * s} ${top} ${cx + w * s} ${cy - 2} Q ${cx + w * 0.2 * s} ${bot} ${cx - w * s} ${cy} Z`;
  const ix = cx + lookX * (10 + 5 * sok) * squeeze;
  const iy = cy + lookY * (8 + 3 * sok);
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", { id: clipId, children: /* @__PURE__ */ jsx("path", { d: shape }) }) }),
    /* @__PURE__ */ jsx("path", { d: shape, fill: "#fdfaf5" }),
    /* @__PURE__ */ jsxs("g", { clipPath: `url(#${clipId})`, children: [
      /* @__PURE__ */ jsx("circle", { cx: ix, cy: iy + 1.5 * skK, r: (11.5 - 7.6 * sok + 2.5 * parilti) * (1 - 0.12 * skK), fill: look.iris }),
      bos > 0.01 ? /* @__PURE__ */ jsx("circle", { cx: ix, cy: iy, r: 11.5 - 7.6 * sok, fill: "#9aa0a6", opacity: 0.75 * bos }) : null,
      /* @__PURE__ */ jsx("circle", { cx: ix, cy: iy + 1.5 * skK, r: (6 * pupil * (1 - sok) + 2.1 * sok + 1.6 * parilti) * (1 - 0.72 * bos) + kA * 6.5, fill: "#120c0a" }),
      kara > 0.01 ? /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", { id: `${clipId}k`, gradientUnits: "userSpaceOnUse", cx: ix, cy: iy, r: w + 8, children: [
          /* @__PURE__ */ jsx("stop", { offset: Math.max(0, 1 - kB * 1.15), stopColor: "#07060a", stopOpacity: 0 }),
          /* @__PURE__ */ jsx("stop", { offset: Math.min(1, Math.max(0.02, 1 - kB * 1.15) + 0.16), stopColor: "#07060a", stopOpacity: 0.96 }),
          /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#07060a", stopOpacity: 1 })
        ] }) }),
        kB > 0.01 ? /* @__PURE__ */ jsx("path", { d: shape, fill: `url(#${clipId}k)` }) : null,
        kB > 0.01 ? [0, 1, 2, 3, 4].map((i) => {
          const a2 = i / 5 * Math.PI * 2 + 0.4, L = (w + 6) * (1 - 0.55 * kB);
          return /* @__PURE__ */ jsx("path", { d: `M ${ix + Math.cos(a2) * (w + 6)} ${iy + Math.sin(a2) * (h + 6)} Q ${ix + Math.cos(a2 + 0.3) * L * 0.8} ${iy + Math.sin(a2 + 0.3) * L * 0.6} ${ix + Math.cos(a2) * L * 0.45} ${iy + Math.sin(a2) * L * 0.4}`, stroke: "#07060a", strokeWidth: 2.4 + 2 * kB, fill: "none", opacity: Math.min(1, kB * 2.2) }, i);
        }) : null,
        kSon >= 1 ? /* @__PURE__ */ jsx("path", { d: shape, fill: "#050407" }) : null
      ] }) : null,
      /* @__PURE__ */ jsx("circle", { cx: ix + 4, cy: iy - 4, r: 3.2 + 2 * parilti + 1.2 * kA, fill: "#fff", opacity: (1 - sok) * (1 - bos) * (1 - kSon) }),
      /* @__PURE__ */ jsx("circle", { cx: ix - 4, cy: iy + 4, r: 1.4 + 1.4 * parilti, fill: "#fff", opacity: 0.8 * (1 - sok) * (1 - bos) * (1 - kA) }),
      parilti > 0.01 ? /* @__PURE__ */ jsxs("g", { opacity: parilti, children: [
        /* @__PURE__ */ jsx("path", { d: `M ${ix - 12} ${iy + 3} A 13 13 0 0 0 ${ix + 12} ${iy + 3} Z`, fill: "#ff9ad0", opacity: 0.45 }),
        /* @__PURE__ */ jsx("path", { d: `M ${ix - 3} ${iy - 13} l 2.2 -6.5 l 2.2 6.5 l 6.5 2.2 l -6.5 2.2 l -2.2 6.5 l -2.2 -6.5 l -6.5 -2.2 Z`, fill: "#fff" }),
        /* @__PURE__ */ jsx("path", { d: `M ${ix + 7} ${iy + 6} l 1.2 -3.2 l 1.2 3.2 l 3.2 1.2 l -3.2 1.2 l -1.2 3.2 l -1.2 -3.2 l -3.2 -1.2 Z`, fill: "#fff" })
      ] }) : null
    ] }),
    squint > 0 ? /* @__PURE__ */ jsx("path", { d: `M ${cx - w * 0.8 * s} ${cy + 2} Q ${cx} ${bot + 3} ${cx + w * 0.85 * s} ${cy}`, fill: "none", stroke: OUT, strokeWidth: 2.6, strokeOpacity: 0.35 + squint * 0.4, strokeLinecap: "round" }) : null,
    skK > 0.05 ? /* @__PURE__ */ jsx("path", { d: `M ${cx - w * 0.85 * s} ${cy - 4} Q ${cx - w * 0.2 * s} ${top - 9} ${cx + w * 0.9 * s} ${cy - 6}`, fill: "none", stroke: OUT, strokeWidth: 2, strokeOpacity: 0.3 * skK, strokeLinecap: "round" }) : null,
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M ${cx - (w + 2) * s} ${cy + 1} Q ${cx - w * 0.3 * s} ${top - 1} ${cx + (w + 2) * s} ${cy - 2}`,
        fill: "none",
        stroke: OUT,
        strokeWidth: 4.5,
        strokeLinecap: "round"
      }
    ),
    look.zarif ? /* @__PURE__ */ jsxs("g", { stroke: OUT, strokeLinecap: "round", fill: "none", children: [
      /* @__PURE__ */ jsx("path", { d: `M ${cx - (w + 2) * s} ${cy + 1} Q ${cx - w * 0.3 * s} ${top - 1} ${cx + (w + 2) * s} ${cy - 2}`, strokeWidth: 6 }),
      /* @__PURE__ */ jsx("path", { d: `M ${cx - (w + 1) * s} ${cy} q ${-6 * s} -2 ${-10 * s} -7`, strokeWidth: 3.6 }),
      /* @__PURE__ */ jsx("path", { d: `M ${cx - (w - 2) * s} ${cy - 6} q ${-6 * s} -2 ${-9 * s} -10 M ${cx - (w - 9) * s} ${cy - 10} q ${-4 * s} -3 ${-5 * s} -10`, strokeWidth: 2.8 })
    ] }) : look.gender === "f" && look.age !== "child" ? /* @__PURE__ */ jsx(
      "path",
      {
        d: `M ${cx - (w + 1) * s} ${cy} l ${-8 * s} -5 M ${cx - (w - 5) * s} ${cy - 8} l ${-7 * s} -7`,
        stroke: OUT,
        strokeWidth: 3.5,
        strokeLinecap: "round"
      }
    ) : null,
    look.age !== "child" && !look.yakisikli && !look.gozAltiYok ? (
      // göz altı çizgisi: yetişkinlerde hafif, yaşlılarda belirgin (yüze doğallık verir)
      /* @__PURE__ */ jsx(
        "path",
        {
          d: `M ${cx - w * 0.7} ${cy + h * 1.15} Q ${cx} ${cy + h * 1.6} ${cx + w * 0.7} ${cy + h * 1}`,
          fill: "none",
          stroke: OUT,
          strokeOpacity: old ? 0.35 : 0.18,
          strokeWidth: old ? 2 : 2.2,
          strokeLinecap: "round"
        }
      )
    ) : null
  ] });
};
var Brow = ({ cx, cy, inner, outer, lift, color, flip, thick = 7, squeeze = 1, duz = 0, ic = 0 }) => {
  const s = flip ? -1 : 1;
  const xi = cx + (22 * squeeze + ic) * s;
  const xo = cx - 22 * squeeze * s;
  const yi = cy + 3 + lift - inner;
  const yo = cy + 3 + lift - outer;
  const ym = Math.min(yi, yo) - 7 * (1 - 0.75 * duz) + ((yi + yo) / 2 - Math.min(yi, yo)) * 0.6 * duz;
  return /* @__PURE__ */ jsx(
    "path",
    {
      d: `M ${xo} ${yo} Q ${cx} ${ym} ${xi} ${yi}`,
      fill: "none",
      stroke: color,
      strokeWidth: thick,
      strokeLinecap: "round"
    }
  );
};
var Dudak = ({ viseme, rest, cx, cy, ruj, parlak }) => {
  const R2 = "#c8485a";
  const acik = viseme && viseme !== "X" && viseme !== "M";
  if (rest === "o" && !acik) return /* @__PURE__ */ jsxs("g", { opacity: ruj, children: [
    /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + 2, rx: 13, ry: 11, fill: R2 }),
    /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + 2, rx: 5, ry: 4, fill: "#6a0e1a" }),
    /* @__PURE__ */ jsx("ellipse", { cx: cx - 4, cy: cy + 7, rx: 4, ry: 2, fill: "#ffffff", opacity: 0.8 * parlak })
  ] });
  if (acik) {
    const w = viseme === "O" || viseme === "U" ? 12 : 19, h = viseme === "A" ? 20 : viseme === "O" ? 15 : 10;
    return /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + h * 0.45, rx: w + 5, ry: h * 0.6 + 6, fill: "none", stroke: R2, strokeWidth: 7, opacity: ruj });
  }
  return /* @__PURE__ */ jsxs("g", { opacity: ruj, children: [
    /* @__PURE__ */ jsx("path", { d: `M ${cx - 15} ${cy + 3} Q ${cx} ${cy + 10} ${cx + 15} ${cy + 3} Q ${cx} ${cy + 6} ${cx - 15} ${cy + 3} Z`, fill: "#e07a86", opacity: 0.75 }),
    /* @__PURE__ */ jsx("ellipse", { cx: cx - 2, cy: cy + 6, rx: 4, ry: 1.4, fill: "#ffffff", opacity: 0.6 * parlak })
  ] });
};
var Mouth = (p) => /* @__PURE__ */ jsx("g", { children: p.opucuk ? (
  // öpücük: büzülmüş dolgun dudak (koyu ağız açıklığı YOK), ortada ince kıvrım, parlak nokta
  /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("path", { d: `M ${p.cx - 13} ${p.cy + 1} Q ${p.cx - 12} ${p.cy - 9} ${p.cx} ${p.cy - 7} Q ${p.cx + 12} ${p.cy - 9} ${p.cx + 13} ${p.cy + 1} Q ${p.cx + 11} ${p.cy + 13} ${p.cx} ${p.cy + 13} Q ${p.cx - 11} ${p.cy + 13} ${p.cx - 13} ${p.cy + 1} Z`, fill: (p.ruj ?? 0) > 0.3 ? "#c8485a" : "#d87878", stroke: OUT, strokeWidth: 3 }),
    /* @__PURE__ */ jsx("path", { d: `M ${p.cx - 7} ${p.cy + 2} Q ${p.cx} ${p.cy + 5} ${p.cx + 7} ${p.cy + 2}`, stroke: OUT, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("ellipse", { cx: p.cx - 4, cy: p.cy + 8, rx: 3.5, ry: 1.8, fill: "#ffffff", opacity: 0.8 })
  ] })
) : /* @__PURE__ */ jsxs(Fragment, { children: [
  (p.ruj ?? 0) > 0.01 ? /* @__PURE__ */ jsx(Dudak, { viseme: p.viseme, rest: p.rest, cx: p.cx, cy: p.cy, ruj: p.ruj ?? 0, parlak: p.parlak ?? 0 }) : null,
  /* @__PURE__ */ jsx(MouthIc, { ...p })
] }) });
var MouthIc = ({
  viseme,
  rest,
  cx,
  cy,
  amp = 1,
  scream
}) => {
  const lip = "#c4605f";
  const inside = "#5e2324";
  const tongue = "#d9777a";
  const teeth = "#fffaf2";
  if (scream && viseme && viseme !== "X" && viseme !== "M") {
    const k = viseme === "A" || viseme === "O" ? 1 : 0.8;
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d: `M ${cx} ${cy - 10} C ${cx + 22 * k} ${cy - 10} ${cx + 20 * k} ${cy + 44 * k} ${cx} ${cy + 46 * k} C ${cx - 20 * k} ${cy + 44 * k} ${cx - 22 * k} ${cy - 10} ${cx} ${cy - 10} Z`, fill: inside, stroke: OUT, strokeWidth: 4 }),
      /* @__PURE__ */ jsx("path", { d: `M ${cx - 13 * k} ${cy - 4} Q ${cx} ${cy - 9} ${cx + 13 * k} ${cy - 4} L ${cx + 11 * k} ${cy + 2} Q ${cx} ${cy - 1} ${cx - 11 * k} ${cy + 2} Z`, fill: teeth }),
      /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + 34 * k, rx: 9 * k, ry: 6 * k, fill: tongue })
    ] });
  }
  if (viseme && viseme !== "X") {
    const shapes = {
      A: { w: 17, h: 20 },
      E: { w: 19, h: 12, teeth: true },
      I: { w: 18, h: 7, teeth: true },
      O: { w: 11, h: 15, round: true },
      U: { w: 8, h: 9, round: true },
      M: { w: 15, h: 0, closed: true },
      F: { w: 15, h: 6, f: true },
      L: { w: 14, h: 8, teeth: true }
    };
    const s = shapes[viseme];
    const h = s.h * amp;
    if (s.closed) {
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M ${cx - s.w} ${cy} Q ${cx} ${cy + 3} ${cx + s.w} ${cy}`, fill: "none", stroke: OUT, strokeWidth: 4.5, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - s.w * 0.6} ${cy + 5} Q ${cx} ${cy + 8} ${cx + s.w * 0.6} ${cy + 5}`, fill: "none", stroke: lip, strokeWidth: 3, strokeLinecap: "round", opacity: 0.6 })
      ] });
    }
    if (s.round) {
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + h * 0.45, rx: s.w, ry: Math.max(4, h * 0.75), fill: inside, stroke: OUT, strokeWidth: 4 }),
        /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + h * 0.8, rx: s.w * 0.5, ry: Math.max(2, h * 0.25), fill: tongue })
      ] });
    }
    const dn = rest === "frown" || rest === "wavy" ? 1 : rest === "tight" || rest === "flat" || rest === "korku" || rest === "korkuKapali" ? 0.6 : rest === "line" ? 0.35 : 0;
    const up = rest === "smile" || rest === "grin" ? 1 : 0;
    const cyK = cy + 7 * dn - 4 * up;
    const w = s.w * (1 - 0.18 * dn);
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx(
        "path",
        {
          d: `M ${cx - w} ${cyK} Q ${cx} ${cy - 5 - 3 * dn} ${cx + w} ${cyK} Q ${cx} ${cy + h * 1.5 + 4} ${cx - w} ${cyK} Z`,
          fill: inside,
          stroke: OUT,
          strokeWidth: 4,
          strokeLinejoin: "round"
        }
      ),
      s.teeth ? /* @__PURE__ */ jsx("path", { d: `M ${cx - w * 0.6} ${cy + 1 + 3 * dn} Q ${cx} ${cy - 2 - 2 * dn} ${cx + w * 0.6} ${cy + 1 + 3 * dn} L ${cx + w * 0.5} ${cy + 5 + 3 * dn} Q ${cx} ${cy + 3} ${cx - w * 0.5} ${cy + 5 + 3 * dn} Z`, fill: teeth }) : null,
      s.f ? /* @__PURE__ */ jsx("path", { d: `M ${cx - s.w * 0.7} ${cy + 1} L ${cx + s.w * 0.7} ${cy + 1} L ${cx + s.w * 0.6} ${cy + 6} L ${cx - s.w * 0.6} ${cy + 6} Z`, fill: teeth }) : null,
      h > 10 ? /* @__PURE__ */ jsx("path", { d: `M ${cx - s.w * 0.5} ${cy + h * 1.2} Q ${cx} ${cy + h * 0.7} ${cx + s.w * 0.5} ${cy + h * 1.2}`, fill: tongue }) : null
    ] });
  }
  const stroke = { fill: "none", stroke: OUT, strokeWidth: 4.5, strokeLinecap: "round" };
  switch (rest) {
    case "smile":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 18} ${cy - 5} Q ${cx} ${cy + 12} ${cx + 18} ${cy - 5}`, ...stroke });
    case "grin":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 22} ${cy - 4} Q ${cx} ${cy + 30} ${cx + 22} ${cy - 4} Z`, fill: inside, stroke: OUT, strokeWidth: 4, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 18} ${cy - 2} L ${cx + 18} ${cy - 2} L ${cx + 14} ${cy + 5} L ${cx - 14} ${cy + 5} Z`, fill: teeth }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 9} ${cy + 17} Q ${cx} ${cy + 10} ${cx + 9} ${cy + 17}`, fill: tongue })
      ] });
    case "frown":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 16} ${cy + 6} Q ${cx} ${cy - 6} ${cx + 16} ${cy + 6}`, ...stroke });
    case "open":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 12} ${cy} Q ${cx} ${cy - 6} ${cx + 12} ${cy} Q ${cx + 10} ${cy + 22} ${cx} ${cy + 22} Q ${cx - 10} ${cy + 22} ${cx - 12} ${cy} Z`, fill: inside, stroke: OUT, strokeWidth: 4 });
    case "o":
      return /* @__PURE__ */ jsx("ellipse", { cx, cy: cy + 5, rx: 9, ry: 11, fill: inside, stroke: OUT, strokeWidth: 4 });
    case "smirk":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 14} ${cy + 2} Q ${cx + 4} ${cy + 6} ${cx + 18} ${cy - 6}`, ...stroke });
    case "tight":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 12} ${cy + 2} Q ${cx} ${cy - 1} ${cx + 12} ${cy + 2}`, ...stroke, strokeWidth: 5.5 });
    case "wavy":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 16} ${cy + 4} Q ${cx - 8} ${cy - 3} ${cx} ${cy + 3} Q ${cx + 8} ${cy + 9} ${cx + 16} ${cy + 2}`, ...stroke });
    case "flat":
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 13} ${cy + 1} L ${cx + 13} ${cy + 1}`, ...stroke });
    case "korku":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 19} ${cy + 4} Q ${cx - 10} ${cy} ${cx} ${cy} Q ${cx + 10} ${cy} ${cx + 19} ${cy + 4} L ${cx + 14} ${cy + 10} Q ${cx} ${cy + 13} ${cx - 14} ${cy + 10} Z`, fill: inside, stroke: OUT, strokeWidth: 3.6, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 12} ${cy + 1.5} Q ${cx} ${cy + 0.8} ${cx + 12} ${cy + 1.5} L ${cx + 11} ${cy + 4} Q ${cx} ${cy + 3.4} ${cx - 11} ${cy + 4} Z`, fill: teeth, opacity: 0.9 }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 12} ${cy + 19} Q ${cx} ${cy + 21} ${cx + 12} ${cy + 19}`, fill: "none", stroke: lip, strokeWidth: 2.2, opacity: 0.4, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 22} ${cy + 2} q -2 5 -1 9 M ${cx + 22} ${cy + 2} q 2 5 1 9`, fill: "none", stroke: OUT, strokeWidth: 1.6, opacity: 0.22, strokeLinecap: "round" })
      ] });
    case "korkuKapali":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 11} ${cy + 2.2} Q ${cx} ${cy + 0.6} ${cx + 11} ${cy + 2.2} Q ${cx} ${cy + 4.6} ${cx - 11} ${cy + 2.2} Z`, fill: inside, opacity: 0.85 }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 20} ${cy + 4} Q ${cx - 11} ${cy + 1} ${cx} ${cy + 1.2} Q ${cx + 11} ${cy + 1} ${cx + 20} ${cy + 4}`, ...stroke, strokeWidth: 3.8 }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 12} ${cy + 8} Q ${cx} ${cy + 10} ${cx + 12} ${cy + 8}`, fill: "none", stroke: lip, strokeWidth: 2.4, opacity: 0.5, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 25} ${cy + 3} q -2 4 0 8 M ${cx + 25} ${cy + 3} q 2 4 0 8`, fill: "none", stroke: OUT, strokeWidth: 1.8, opacity: 0.28, strokeLinecap: "round" })
      ] });
    case "isir":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 16} ${cy - 3} Q ${cx} ${cy + 9} ${cx + 16} ${cy - 3}`, ...stroke, strokeWidth: 4 }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 7} ${cy + 1} L ${cx + 7} ${cy + 1} L ${cx + 6} ${cy + 6} L ${cx - 6} ${cy + 6} Z`, fill: teeth, stroke: OUT, strokeWidth: 2, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx("path", { d: `M ${cx - 9} ${cy + 7} Q ${cx} ${cy + 13} ${cx + 9} ${cy + 7}`, fill: "none", stroke: lip, strokeWidth: 3.5, strokeLinecap: "round" })
      ] });
    default:
      return /* @__PURE__ */ jsx("path", { d: `M ${cx - 14} ${cy} Q ${cx} ${cy + 4} ${cx + 14} ${cy}`, ...stroke });
  }
};
var KdGoz = ({ cx, cy, look, lookX, lookY, open, pupil, flip, squeeze, uid }) => {
  const s = flip ? -1 : 1;
  const w = 27 * squeeze;
  const hTop = 26 * Math.min(1.25, open), hBot = 20 * Math.min(1.1, 0.5 + open * 0.5);
  const shape = `M ${cx - w} ${cy + 2} C ${cx - w} ${cy - hTop} ${cx + w} ${cy - hTop} ${cx + w} ${cy + 2} C ${cx + w} ${cy + hBot} ${cx - w} ${cy + hBot} ${cx - w} ${cy + 2} Z`;
  const ix = cx + lookX * 10 * squeeze, iy = cy + 3 + lookY * 7;
  const gid = `kdg-${uid}`;
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsx("clipPath", { id: `kdc-${uid}`, children: /* @__PURE__ */ jsx("path", { d: shape }) }),
      /* @__PURE__ */ jsxs("linearGradient", { id: gid, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#120c0a", stopOpacity: 0.5 }),
        /* @__PURE__ */ jsx("stop", { offset: "0.4", stopColor: look.iris, stopOpacity: 0 }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#ffffff", stopOpacity: 0.18 })
      ] })
    ] }),
    /* @__PURE__ */ jsx("path", { d: shape, fill: "#fffdf8" }),
    /* @__PURE__ */ jsxs("g", { clipPath: `url(#kdc-${uid})`, children: [
      /* @__PURE__ */ jsx("rect", { x: ix - 15, y: iy - 18, width: 30, height: 36, rx: 13, fill: look.iris }),
      /* @__PURE__ */ jsx("rect", { x: ix - 15, y: iy - 18, width: 30, height: 36, rx: 13, fill: `url(#${gid})` }),
      /* @__PURE__ */ jsx("rect", { x: ix - 7 * pupil, y: iy - 9 * pupil, width: 14 * pupil, height: 18 * pupil, rx: 6.5 * pupil, fill: "#120c0a" }),
      /* @__PURE__ */ jsx("rect", { x: ix - 12, y: iy - 15, width: 11, height: 12, rx: 4.5, fill: "#ffffff" }),
      /* @__PURE__ */ jsx("path", { d: `M ${ix + 7} ${iy + 3} l 1.6 4 l 4 1.6 l -4 1.6 l -1.6 4 l -1.6 -4 l -4 -1.6 l 4 -1.6 Z`, fill: "#ffffff" })
    ] }),
    /* @__PURE__ */ jsx("path", { d: `M ${cx - w - 2} ${cy + 3} C ${cx - w - 2} ${cy - hTop - 2} ${cx + w + 2} ${cy - hTop - 2} ${cx + w + 2} ${cy + 3}`, fill: "none", stroke: OUT, strokeWidth: 6.5, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("path", { d: `M ${cx - (w + 1) * s} ${cy - 2} q ${-9 * s} -2 ${-12 * s} -11`, fill: "none", stroke: OUT, strokeWidth: 4.5, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("path", { d: `M ${cx - w * 0.6} ${cy + hBot * 0.78} Q ${cx} ${cy + hBot * 0.98} ${cx + w * 0.6} ${cy + hBot * 0.78}`, fill: "none", stroke: OUT, strokeWidth: 2, opacity: 0.3, strokeLinecap: "round" })
  ] });
};

// ../../../dizi-studio/src/studio/rig/gestures.ts
var GESTURES = {
  rest: { L: { upper: 6, fore: 0 }, R: { upper: 6, fore: 0 } },
  elBelde: { L: { upper: 40, fore: -100 }, R: { upper: 40, fore: -100 } },
  kollarBagli: { L: { upper: 8, fore: -122, ul: 0.85 }, R: { upper: 8, fore: -112, ul: 0.85 } },
  isaret: { L: { upper: 6, fore: 0 }, R: { upper: 92, fore: 4 } },
  elSalla: { L: { upper: 6, fore: 0 }, R: { upper: 145, fore: -20 } },
  eliYuzunde: { L: { upper: 6, fore: 0 }, R: { upper: -14, fore: -166, ul: 0.42 } },
  eliKalbinde: { L: { upper: 6, fore: 0 }, R: { upper: -18, fore: -128, ul: 0.8 } },
  omuzSilk: { L: { upper: 30, fore: 64 }, R: { upper: 30, fore: 64 } },
  yumruk: { L: { upper: 14, fore: -32 }, R: { upper: 14, fore: -32 } },
  dusunme: { L: { upper: 8, fore: -112, ul: 0.85 }, R: { upper: -10, fore: -168, ul: 0.45 } },
  telefon: { L: { upper: 6, fore: 0 }, R: { upper: 24, fore: -160, ul: 0.5 } },
  tutuyor: { L: { upper: 6, fore: 0 }, R: { upper: -4, fore: -78 } },
  ellerAcik: { L: { upper: 22, fore: -70, fl: 0.8 }, R: { upper: 22, fore: -70, fl: 0.8 } },
  ellerYuzde: { L: { upper: -16, fore: -166, ul: 0.42 }, R: { upper: -16, fore: -166, ul: 0.42 } },
  durDur: { L: { upper: 6, fore: 0 }, R: { upper: -6, fore: -150, ul: 0.6 } },
  /** fincanı ağza götürme (sağ el, fincan prop) */
  yudum: { L: { upper: 10, fore: -58, ul: 0.8 }, R: { upper: -12, fore: -158, ul: 0.48 } },
  /** iki el önde, masadaki notların üstünde */
  okuma: { L: { upper: 12, fore: -62, ul: 0.8 }, R: { upper: 12, fore: -62, ul: 0.8 } },
  basTutma: { L: { upper: 6, fore: 0 }, R: { upper: 144, fore: 82, ul: 0.9, fl: 0.9 } },
  /** gözlerini kamaştıran ışığa karşı elini siper eder */
  golge: { L: { upper: 12, fore: -62, ul: 0.8 }, R: { upper: 155, fore: 92 } },
  /** iki el direksiyonda */
  direksiyon: { L: { upper: 14, fore: -66, ul: 0.78 }, R: { upper: 14, fore: -66, ul: 0.78 } },
  /** yanındaki oturan kişinin saçını okşar (sol kol) */
  ok\u015Fa: { L: { upper: 126, fore: 0, ul: 0.45, fl: 0.35 }, R: { upper: 6, fore: 0 } },
  /** yanındakinin kolundan tutup çeker (sol kol, ekranın soluna uzanır) */
  kolTut: { L: { upper: 64, fore: -30, ul: 0.86, fl: 0.95 }, R: { upper: 10, fore: -20 } },
  /** havaya imza atar (sol taraftaki kol = karakterin sağ eli; kalem tutar gibi önde yazar) */
  havaImza: { L: { upper: 34, fore: -104, ul: 0.74, fl: 0.95 }, R: { upper: 6, fore: 0 } },
  /** sol eliyle (ekranın sağındaki kol) imzayı dener: beceriksiz */
  havaImzaSol: { L: { upper: 6, fore: 0 }, R: { upper: 34, fore: -104, ul: 0.74, fl: 0.95 } },
  /** iki avuç önde aşağı: yatan birini omzundan ve göğsünden yavaşça yatırır */
  bastir: { L: { upper: 30, fore: -48, ul: 0.9, fl: 1.05 }, R: { upper: 30, fore: -48, ul: 0.9, fl: 1.05 } },
  krem: { L: { upper: 6, fore: 0 }, R: { upper: 85, fore: 122, ul: 0.41, fl: 1.03 } },
  yuzGoster: { L: { upper: 6, fore: 0 }, R: { upper: 85, fore: 119, ul: 0.41, fl: 0.8 } },
  kafaKasi: { L: { upper: 6, fore: 0 }, R: { upper: 150, fore: 76, ul: 0.9, fl: 0.88 } },
  basTut: { L: { upper: 150, fore: 56, ul: 0.78, fl: 0.75 }, R: { upper: 150, fore: 56, ul: 0.78, fl: 0.75 } },
  raf: { L: { upper: 34, fore: -78, ul: 0.85 }, R: { upper: 44, fore: -64, ul: 0.85 } },
  uzat: { L: { upper: 6, fore: 0 }, R: { upper: 52, fore: -34, ul: 0.72, fl: 0.9 } },
  cagir: { L: { upper: 30, fore: -112, ul: 0.86, fl: 0.9 }, R: { upper: 6, fore: 0 } },
  ellerKenetli: { L: { upper: -6, fore: -134, ul: 0.74, fl: 0.92 }, R: { upper: -6, fore: -134, ul: 0.74, fl: 0.92 } },
  /** Kırmızı Düğme: sol el göbeğin üstünde (kaşır; Character'da salınım) */
  gobekKasi: { L: { upper: -6, fore: -58, ul: 0.92, fl: 0.9 }, R: { upper: 6, fore: 0 } },
  /** Kırmızı Düğme: iki el göğüs-bel arasında önde, slime yoğurur */
  telefonYatay: { L: { upper: 14, fore: -50, ul: 0.8, fl: 0.9 }, R: { upper: 14, fore: -50, ul: 0.8, fl: 0.9 } },
  slime: { L: { upper: 8, fore: -72, ul: 0.8, fl: 0.92 }, R: { upper: 8, fore: -72, ul: 0.8, fl: 0.92 } }
};

// ../../../dizi-studio/src/studio/rig/hair.tsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var SW = 4;
var dalgaliYol = (dx, sway, dalga, faz) => {
  const A = 9 + 16 * dalga;
  const sol = [], sag = [];
  for (let y = 180; y <= 500; y += 20) {
    const u = (y - 180) / 320;
    const w = A * u * Math.sin(y * 0.045 + faz);
    sol.push([104 - 10 * u + w + sway * u, y]);
    sag.push([296 + 10 * u + A * u * Math.sin(y * 0.045 + faz + 1.7) + sway * u, y]);
  }
  const yum = (pts) => pts.slice(1).map((pt, i) => {
    const a2 = pts[i];
    return `Q ${a2[0].toFixed(1)} ${a2[1]} ${((a2[0] + pt[0]) / 2).toFixed(1)} ${(a2[1] + pt[1]) / 2}`;
  }).join(" ");
  const sL = sol[sol.length - 1], sR = sag[sag.length - 1];
  const bukle = [0, 1, 2, 3].map((i) => {
    const x0 = sL[0] + (sR[0] - sL[0]) * (i + 1) / 4, xm = sL[0] + (sR[0] - sL[0]) * (i + 0.5) / 4;
    return `Q ${xm.toFixed(1)} ${(sL[1] + 34 + 8 * Math.sin(faz + i)).toFixed(1)} ${x0.toFixed(1)} ${sL[1] + 4 * Math.sin(faz * 1.3 + i)}`;
  }).join(" ");
  return `M ${108 + dx} 170 L ${sol[0][0].toFixed(1)} ${sol[0][1]} ${yum(sol)} L ${sL[0].toFixed(1)} ${sL[1]} ${bukle} L ${sR[0].toFixed(1)} ${sR[1]} ${yum([...sag].reverse())} L ${292 + dx} 170 C 280 70 120 70 ${108 + dx} 170 Z`;
};
var HairBack = ({ look, dx, sway, dalga = 0, faz = 0 }) => {
  const { color, shade, style } = look.hair;
  const p = { fill: color, stroke: OUT, strokeWidth: SW, strokeLinejoin: "round" };
  switch (style) {
    case "longStraight":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${106 + dx} 170 C 100 300 104 420 ${112 + sway} 540 L ${288 + sway} 540 C 296 420 300 300 ${294 + dx} 170 C 282 66 118 66 ${106 + dx} 170 Z`, ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${150 + sway} 530 L ${150} 380 M ${250 + sway} 530 L 250 380`, stroke: shade, strokeWidth: 5 })
      ] });
    case "longWavy":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: dalgaliYol(dx, sway, dalga, faz), ...p }),
        [[124, 0], [146, 1.1], [254, 2.2], [276, 3.1]].map(([x, ph], i) => {
          const A = 7 + 10 * dalga;
          const d = `M ${x + sway * 0.3} 300 C ${x + A * Math.sin(faz + ph)} 350 ${x - A * Math.sin(faz + ph + 1)} 400 ${x + sway * 0.8} 460`;
          return /* @__PURE__ */ jsx2("path", { d, stroke: shade, strokeWidth: 5, fill: "none", strokeLinecap: "round" }, i);
        }),
        [[134, 0.4], [266, 2.6]].map(([x, ph], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x} 250 C ${x + 8 * Math.sin(faz + ph)} 300 ${x - 8 * Math.sin(faz + ph)} 350 ${x + sway * 0.5} 400`, stroke: "#ffffff", strokeWidth: 4, opacity: 0.18 + 0.12 * dalga, fill: "none", strokeLinecap: "round" }, `p${i}`))
      ] });
    case "ponytail":
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M ${270 + dx} 120 C ${330 + dx} 140 ${350 + sway} 250 ${330 + sway * 1.5} 420 C ${320 + sway} 450 ${300 + sway} 430 ${300 + sway} 400 C ${310 + sway} 300 ${300 + dx} 200 ${262 + dx} 150 Z`,
          ...p
        }
      );
    case "bob":
      return /* @__PURE__ */ jsx2("path", { d: `M ${100 + dx} 180 C 92 240 96 290 ${112 + sway * 0.3} 318 C 150 332 250 332 ${288 + sway * 0.3} 318 C 304 290 308 240 ${300 + dx} 180 C 290 70 110 70 ${100 + dx} 180 Z`, ...p });
    case "curly":
      return /* @__PURE__ */ jsx2("g", { children: [
        [110, 150, 50],
        [290, 150, 50],
        [100, 230, 46],
        [300, 230, 46],
        [112, 300, 40],
        [288, 300, 40],
        [150, 330, 34],
        [250, 330, 34]
      ].map(([x, y, r], i) => /* @__PURE__ */ jsx2("circle", { cx: x + dx, cy: y, r, ...p }, i)) });
    case "braids":
      return /* @__PURE__ */ jsx2("g", { children: [0, 1].map((side) => {
        const x = side ? 292 : 108;
        return /* @__PURE__ */ jsxs2("g", { children: [
          [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx2("ellipse", { cx: x + dx + (side ? 6 : -6) + sway * (i / 5), cy: 250 + i * 40, rx: 20 - i * 1.5, ry: 24, ...p }, i)),
          /* @__PURE__ */ jsx2("circle", { cx: x + dx + (side ? 6 : -6) + sway, cy: 460, r: 9, fill: look.outfit.accent ?? "#e05a6a", stroke: OUT, strokeWidth: 3 })
        ] }, side);
      }) });
    case "perma":
      return /* @__PURE__ */ jsx2("g", { children: [[108, 204], [292, 204], [112, 236], [288, 236]].map(([x, y], i) => /* @__PURE__ */ jsx2("circle", { cx: x + dx, cy: y, r: 18, ...p }, i)) });
    case "perdeli": {
      const gid = `perde-${(color + (look.hair.uc ?? "")).replace(/[^a-zA-Z0-9]/g, "")}`;
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsxs2("linearGradient", { id: gid, x1: "0", y1: "330", x2: "0", y2: "560", gradientUnits: "userSpaceOnUse", children: [
          /* @__PURE__ */ jsx2("stop", { offset: "0", stopColor: color }),
          /* @__PURE__ */ jsx2("stop", { offset: "0.45", stopColor: color }),
          /* @__PURE__ */ jsx2("stop", { offset: "1", stopColor: look.hair.uc ?? shade })
        ] }) }),
        /* @__PURE__ */ jsx2(
          "path",
          {
            d: `M ${106 + dx} 170 C 96 300 100 420 ${108 + sway} 512 Q ${126 + sway} 556 ${150 + sway} 536 Q ${172 + sway} 574 ${200 + sway} 546 Q ${228 + sway} 574 ${250 + sway} 536 Q ${274 + sway} 556 ${292 + sway} 512 C 300 420 304 300 ${294 + dx} 170 C 282 64 118 64 ${106 + dx} 170 Z`,
            fill: `url(#${gid})`,
            stroke: OUT,
            strokeWidth: SW,
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ jsx2("path", { d: `M ${138 + sway * 0.6} 400 q -6 60 ${8 + sway * 0.4} 120 M ${262 + sway * 0.6} 400 q 6 60 ${-8 + sway * 0.4} 120 M ${200 + sway * 0.8} 430 q -4 50 0 100`, stroke: shade, strokeWidth: 4, fill: "none", strokeLinecap: "round", opacity: 0.8 })
      ] });
    }
    case "geriTarama":
      return /* @__PURE__ */ jsx2("path", { d: `M ${109 + dx} 192 C 100 112 136 46 ${200 + dx} 40 C 264 46 300 112 ${291 + dx} 192 Z`, fill: color, stroke: OUT, strokeWidth: SW, strokeLinejoin: "round" });
    case "hijab":
      if (look.basortu)
        return /* @__PURE__ */ jsx2(
          "path",
          {
            d: `M ${110 + dx} 186 C 106 104 150 72 200 72 C 250 72 294 104 ${290 + dx} 186 C 290 256 282 300 266 334 Q 200 352 134 334 C 118 300 110 256 ${110 + dx} 186 Z`,
            fill: color,
            stroke: OUT,
            strokeWidth: SW,
            strokeLinejoin: "round"
          }
        );
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M ${96 + dx} 190 C 90 90 140 52 200 52 C 260 52 310 90 ${304 + dx} 190 C 310 280 320 330 340 360 C 300 380 100 380 60 360 C 80 330 90 280 ${96 + dx} 190 Z`,
          fill: color,
          stroke: OUT,
          strokeWidth: SW,
          strokeLinejoin: "round"
        }
      );
    default:
      return null;
  }
};
var HairFront = ({ look, dx }) => {
  const { color, shade, style } = look.hair;
  const p = { fill: color, stroke: OUT, strokeWidth: SW, strokeLinejoin: "round" };
  const strand = (d, w = 5) => /* @__PURE__ */ jsx2("path", { d, stroke: shade, strokeWidth: w, fill: "none", strokeLinecap: "round" });
  switch (style) {
    case "longStraight":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 210 C 104 110 150 82 ${200 + dx} 84 C 250 82 296 110 ${288 + dx} 210 C 268 150 236 110 ${200 + dx} 104 C 164 110 132 150 ${112 + dx} 210 Z`, ...p }),
        strand(`M ${200 + dx} 88 L ${200 + dx} 106`, 4),
        strand(`M 116 220 C 110 280 112 330 110 380`),
        strand(`M 284 220 C 290 280 288 330 290 380`)
      ] });
    case "longWavy":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 196 C 108 110 160 82 ${205 + dx} 84 C 258 84 296 120 ${290 + dx} 200 C 276 160 250 128 ${214 + dx} 118 C 196 150 150 170 ${112 + dx} 196 Z`, ...p }),
        strand(`M ${230 + dx} 104 C 252 116 270 140 278 168`),
        strand(`M ${180 + dx} 106 C 160 120 140 140 126 168`),
        strand(`M 112 196 C 104 260 112 320 104 380`),
        strand(`M 290 200 C 298 260 290 320 298 380`),
        look.sacToka ? (
          // B10,5: sağ taraf kulağın arkasına alınmış (şakaktan kulak arkasına telller) + beyaz incili toka saçı orada tutar
          /* @__PURE__ */ jsxs2("g", { children: [
            strand(`M ${238 + dx} 112 C 262 128 280 152 294 188`),
            strand(`M ${226 + dx} 120 C 252 140 268 164 286 196`),
            /* @__PURE__ */ jsxs2("g", { transform: `translate(${268 + dx} 148) rotate(-52)`, children: [
              /* @__PURE__ */ jsx2("rect", { x: -15, y: -3, width: 30, height: 6, rx: 3, fill: look.sacToka, stroke: OUT, strokeWidth: 2 }),
              /* @__PURE__ */ jsx2("path", { d: "M -11 -1 L 11 -1", stroke: "#ffffff", strokeWidth: 1.5, opacity: 0.9 })
            ] })
          ] })
        ) : null
      ] });
    case "ponytail":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 190 C 104 104 156 78 ${202 + dx} 80 C 254 80 298 108 ${290 + dx} 190 C 280 150 250 124 ${200 + dx} 118 C 160 120 128 146 ${112 + dx} 190 Z`, ...p }),
        strand(`M ${150 + dx} 100 Q ${200 + dx} 90 ${260 + dx} 110`),
        /* @__PURE__ */ jsx2("rect", { x: 262 + dx, y: 112, width: 22, height: 18, rx: 6, fill: look.outfit.accent ?? "#e05a6a", stroke: OUT, strokeWidth: 3 })
      ] });
    case "bun":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("circle", { cx: 200 + dx, cy: 64, r: 44, ...p }),
        strand(`M ${172 + dx} 60 Q ${200 + dx} 40 ${228 + dx} 62`),
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 196 C 104 106 156 80 ${202 + dx} 82 C 254 82 298 108 ${290 + dx} 196 C 280 150 250 120 ${200 + dx} 116 C 160 118 128 146 ${112 + dx} 196 Z`, ...p })
      ] });
    case "bob":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${108 + dx} 214 C 100 110 160 84 ${204 + dx} 86 C 262 86 302 124 ${292 + dx} 214 C 270 150 236 132 ${200 + dx} 128 C 168 132 130 150 ${108 + dx} 214 Z`, ...p }),
        strand(`M ${200 + dx} 100 C 180 112 168 124 160 140`)
      ] });
    case "curly":
      return /* @__PURE__ */ jsx2("g", { children: [
        [130, 110, 40],
        [175, 88, 42],
        [225, 88, 42],
        [270, 110, 40],
        [118, 160, 30],
        [282, 160, 30],
        [200, 108, 34]
      ].map(([x, y, r], i) => /* @__PURE__ */ jsx2("circle", { cx: x + dx, cy: y, r, ...p }, i)) });
    case "braids":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 200 C 104 106 156 80 ${202 + dx} 82 C 254 82 298 108 ${290 + dx} 200 C 284 150 260 120 ${202 + dx} 116 C 150 120 120 150 ${112 + dx} 200 Z`, ...p }),
        strand(`M ${202 + dx} 86 L ${202 + dx} 114`, 4)
      ] });
    case "perdeli": {
      const L = `M ${200 + dx} 86 C ${150 + dx} 86 ${108 + dx} 118 ${108 + dx} 204 C ${108 + dx} 262 112 300 116 352 C 124 300 126 236 ${140 + dx} 190 C ${152 + dx} 150 ${174 + dx} 118 ${200 + dx} 100 Z`;
      const R2 = `M ${200 + dx} 86 C ${250 + dx} 86 ${292 + dx} 118 ${292 + dx} 204 C ${292 + dx} 262 288 300 284 352 C 276 300 274 236 ${260 + dx} 190 C ${248 + dx} 150 ${226 + dx} 118 ${200 + dx} 100 Z`;
      const star = (x, y, c2, r = 9) => /* @__PURE__ */ jsx2("path", { d: `M ${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z`, fill: c2, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" });
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: L, ...p }),
        /* @__PURE__ */ jsx2("path", { d: R2, ...p }),
        strand(`M ${186 + dx} 98 C ${160 + dx} 124 ${140 + dx} 160 ${128 + dx} 220`, 4),
        strand(`M ${214 + dx} 98 C ${240 + dx} 124 ${260 + dx} 160 ${272 + dx} 220`, 4),
        /* @__PURE__ */ jsx2("path", { d: `M 118 300 L 116 350 M 282 300 L 284 350`, stroke: look.hair.uc ?? shade, strokeWidth: 7, strokeLinecap: "round" }),
        look.kalpToka ? [[260, 126, 12], [280, 154, 9]].map(([x, y, r], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x + dx} ${y + r * 0.9} C ${x - r * 1.6 + dx} ${y - r * 0.2} ${x - r * 0.6 + dx} ${y - r * 1.4} ${x + dx} ${y - r * 0.5} C ${x + r * 0.6 + dx} ${y - r * 1.4} ${x + r * 1.6 + dx} ${y - r * 0.2} ${x + dx} ${y + r * 0.9} Z`, fill: look.kalpToka, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }, i)) : /* @__PURE__ */ jsxs2(Fragment2, { children: [
          star(262 + dx, 128, "#ffd84a"),
          star(280 + dx, 152, "#ff9cc8", 7)
        ] })
      ] });
    }
    case "yagli":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${108 + dx} 214 C 98 170 102 132 ${124 + dx} 112 Q ${110 + dx} 96 ${134 + dx} 96 L ${150 + dx} 128 C 132 146 120 176 ${116 + dx} 214 Z`, ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${292 + dx} 214 C 302 170 298 132 ${276 + dx} 112 Q ${292 + dx} 94 ${266 + dx} 96 L ${250 + dx} 128 C 268 146 280 176 ${284 + dx} 214 Z`, ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${104 + dx} 176 q -14 2 -14 -12 M ${296 + dx} 176 q 14 2 14 -12 M ${110 + dx} 140 q -12 -4 -8 -16`, stroke: color, strokeWidth: 6, fill: "none", strokeLinecap: "round" }),
        [[150, 96, 136, 150], [176, 88, 170, 158], [204, 86, 208, 150], [232, 90, 248, 146]].map(([x0, y0, x1, y1], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x0 + dx} ${y0} Q ${(x0 + x1) / 2 + (i - 1.5) * 6 + dx} ${(y0 + y1) / 2 - 6} ${x1 + dx} ${y1}`, stroke: color, strokeWidth: 7 - i % 2 * 2, fill: "none", strokeLinecap: "round" }, i)),
        /* @__PURE__ */ jsx2("path", { d: `M ${186 + dx} 92 Q ${196 + dx} 70 ${214 + dx} 64`, stroke: color, strokeWidth: 5, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${176 + dx} 100 Q ${174 + dx} 122 ${172 + dx} 140 M ${206 + dx} 96 Q ${207 + dx} 116 ${208 + dx} 134`, stroke: shade, strokeWidth: 2.5, fill: "none", opacity: 0.9 }),
        /* @__PURE__ */ jsx2("ellipse", { cx: 192 + dx, cy: 104, rx: 18, ry: 6, fill: "#ffffff", opacity: 0.35 })
      ] });
    case "perma":
      return /* @__PURE__ */ jsxs2("g", { children: [
        [[122, 150], [116, 186], [130, 118], [154, 96], [182, 86], [212, 84], [242, 92], [268, 112], [282, 146], [286, 184], [168, 110], [198, 102], [228, 106]].map(([x, y], i) => /* @__PURE__ */ jsx2("circle", { cx: x + dx, cy: y, r: i > 9 ? 16 : 20, ...p }, i)),
        [[154, 96], [212, 84], [268, 112]].map(([x, y], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x - 8 + dx} ${y} q 8 -8 16 0`, stroke: shade, strokeWidth: 3, fill: "none" }, `s${i}`))
      ] });
    case "daginik":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2(
          "path",
          {
            d: `M ${112 + dx} 200 C 100 150 106 110 ${130 + dx} 98 Q ${112 + dx} 72 ${148 + dx} 80 Q ${156 + dx} 50 ${186 + dx} 70 Q ${206 + dx} 46 ${224 + dx} 70 Q ${254 + dx} 54 ${260 + dx} 86 Q ${294 + dx} 84 ${280 + dx} 114 C 298 136 296 172 ${290 + dx} 200 C 284 166 266 146 ${244 + dx} 138 Q ${232 + dx} 156 ${212 + dx} 146 Q ${190 + dx} 160 ${172 + dx} 142 Q ${150 + dx} 152 ${138 + dx} 150 C 124 162 116 180 ${112 + dx} 200 Z`,
            ...p
          }
        ),
        /* @__PURE__ */ jsx2("path", { d: `M ${108 + dx} 176 q -16 -6 -12 -22 q 10 4 16 6 M ${292 + dx} 176 q 16 -6 12 -22 q -10 4 -16 6`, ...p, strokeWidth: 3 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${204 + dx} 58 Q ${196 + dx} 26 ${222 + dx} 18 Q ${212 + dx} 36 ${214 + dx} 60`, ...p, strokeWidth: 3.5 }),
        strand(`M ${160 + dx} 96 Q ${190 + dx} 88 ${214 + dx} 100`, 4),
        strand(`M ${232 + dx} 92 Q ${250 + dx} 100 ${262 + dx} 116`, 3.5)
      ] });
    case "shortMale":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 196 C 100 120 140 80 ${200 + dx} 80 C 262 80 302 118 ${290 + dx} 196 C 284 160 270 140 ${250 + dx} 132 C 230 146 190 150 ${150 + dx} 138 C 130 150 118 170 ${112 + dx} 196 Z`, ...p }),
        strand(`M ${170 + dx} 96 C 190 104 220 104 ${240 + dx} 98`, 4)
      ] });
    case "spiky":
      return /* @__PURE__ */ jsx2(
        "path",
        {
          d: `M ${112 + dx} 190 L ${104 + dx} 120 L ${140 + dx} 130 L ${142 + dx} 70 L ${180 + dx} 100 L ${200 + dx} 50 L ${222 + dx} 100 L ${262 + dx} 66 L ${262 + dx} 126 L ${300 + dx} 116 L ${290 + dx} 190 C 270 150 240 140 ${200 + dx} 140 C 160 140 130 150 ${112 + dx} 190 Z`,
          ...p
        }
      );
    case "kabarik": {
      const hl = "#6a5040";
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${111 + dx} 200 C 106 170 108 146 ${120 + dx} 128 L ${130 + dx} 140 C 122 156 118 176 ${119 + dx} 200 Z`, fill: shade, stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${289 + dx} 200 C 294 170 292 146 ${280 + dx} 128 L ${270 + dx} 140 C 278 156 282 176 ${281 + dx} 200 Z`, fill: shade, stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${118 + dx} 144 C 108 100 130 66 ${172 + dx} 54 L ${182 + dx} 44 L ${192 + dx} 52 C 206 44 224 40 ${242 + dx} 44 L ${254 + dx} 38 L ${258 + dx} 50 C 280 58 296 80 ${294 + dx} 104 C 296 122 294 138 ${290 + dx} 150 C 286 128 268 116 ${246 + dx} 116 C 222 116 198 109 ${172 + dx} 113 C 150 117 130 126 ${118 + dx} 144 Z`, ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${236 + dx} 60 C 254 50 274 52 ${290 + dx} 66 C 278 62 266 64 ${258 + dx} 70 Z`, fill: color, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${182 + dx} 60 C 198 48 222 46 ${240 + dx} 52 C 224 54 210 58 ${200 + dx} 66 Z`, fill: color, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
        strand(`M ${136 + dx} 132 C 140 100 164 74 ${206 + dx} 62`, 3.5),
        strand(`M ${160 + dx} 118 C 170 92 196 74 ${236 + dx} 66`, 3.5),
        strand(`M ${190 + dx} 112 C 204 90 228 76 ${264 + dx} 74`, 3.5),
        strand(`M ${222 + dx} 114 C 238 96 260 86 ${284 + dx} 90`, 3),
        strand(`M ${254 + dx} 117 C 268 106 282 104 ${292 + dx} 116`, 3),
        /* @__PURE__ */ jsx2("path", { d: `M ${150 + dx} 92 C 172 70 206 58 ${246 + dx} 56`, stroke: hl, strokeWidth: 4, fill: "none", strokeLinecap: "round", opacity: 0.55 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${176 + dx} 98 C 196 80 222 72 ${256 + dx} 70`, stroke: hl, strokeWidth: 2.5, fill: "none", strokeLinecap: "round", opacity: 0.4 })
      ] });
    }
    case "ortaAyrik":
    case "ortaAyrik2": {
      const h2 = style === "ortaAyrik2";
      const hl = "#5a4a44";
      const per = (m) => {
        const X = (x) => 200 + m * (x - 200) + dx;
        if (h2) return `M ${X(203)} 56 C ${X(228)} 28 ${X(284)} 42 ${X(298)} 96 C ${X(306)} 130 ${X(302)} 172 ${X(292)} 204 C ${X(298)} 212 ${X(306)} 214 ${X(310)} 208 C ${X(306)} 224 ${X(290)} 228 ${X(278)} 216 C ${X(274)} 196 ${X(262)} 172 ${X(246)} 156 C ${X(228)} 140 ${X(216)} 128 ${X(210)} 108 C ${X(206)} 94 ${X(204)} 78 ${X(203)} 56 Z`;
        return `M ${X(202)} 74 C ${X(232)} 60 ${X(278)} 66 ${X(294)} 104 C ${X(302)} 132 ${X(300)} 172 ${X(294)} 214 C ${X(290)} 224 ${X(280)} 226 ${X(276)} 214 C ${X(280)} 196 ${X(272)} 176 ${X(254)} 162 C ${X(236)} 150 ${X(218)} 134 ${X(210)} 114 C ${X(206)} 104 ${X(203)} 92 ${X(202)} 74 Z`;
      };
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: h2 ? `M ${112 + dx} 160 C 100 90 140 44 ${200 + dx} 40 C 260 44 300 90 ${288 + dx} 160 C 272 124 240 106 ${200 + dx} 102 C 160 106 128 124 ${112 + dx} 160 Z` : `M ${114 + dx} 150 C 104 96 142 60 ${200 + dx} 58 C 258 60 296 96 ${286 + dx} 150 C 270 120 240 104 ${200 + dx} 100 C 160 104 130 120 ${114 + dx} 150 Z`, fill: shade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx2("path", { d: per(1), ...p }),
        /* @__PURE__ */ jsx2("path", { d: per(-1), ...p }),
        strand(`M ${206 + dx} 80 C ${236 + dx} 78 ${268 + dx} 96 ${282 + dx} 140`, 3.2),
        strand(`M ${210 + dx} 92 C ${238 + dx} 104 ${266 + dx} 130 ${284 + dx} 196`, 3),
        strand(`M ${194 + dx} 80 C ${164 + dx} 78 ${132 + dx} 96 ${118 + dx} 140`, 3.2),
        strand(`M ${190 + dx} 92 C ${162 + dx} 104 ${134 + dx} 130 ${116 + dx} 196`, 3),
        /* @__PURE__ */ jsx2("path", { d: `M ${203 + dx} 96 C ${210 + dx} 118 ${214 + dx} 136 ${210 + dx} 152`, stroke: color, strokeWidth: 4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${203 + dx} 96 C ${210 + dx} 118 ${214 + dx} 136 ${210 + dx} 152`, stroke: OUT, strokeWidth: 1.4, fill: "none", strokeLinecap: "round", opacity: 0.7 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${197 + dx} 98 C ${190 + dx} 116 ${186 + dx} 130 ${189 + dx} 144`, stroke: color, strokeWidth: 3, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${197 + dx} 98 C ${190 + dx} 116 ${186 + dx} 130 ${189 + dx} 144`, stroke: OUT, strokeWidth: 1.2, fill: "none", strokeLinecap: "round", opacity: 0.6 }),
        h2 ? /* @__PURE__ */ jsx2("path", { d: `M ${200 + dx} 42 C ${196 + dx} 50 ${197 + dx} 60 ${202 + dx} 68`, stroke: OUT, strokeWidth: 2, fill: "none", opacity: 0.7 }) : null,
        /* @__PURE__ */ jsx2("path", { d: `M ${214 + dx} 72 C ${244 + dx} 66 ${270 + dx} 80 ${282 + dx} 102`, stroke: hl, strokeWidth: 4, fill: "none", strokeLinecap: "round", opacity: 0.6 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${186 + dx} 72 C ${156 + dx} 66 ${130 + dx} 80 ${118 + dx} 102`, stroke: hl, strokeWidth: 4, fill: "none", strokeLinecap: "round", opacity: 0.6 })
      ] });
    }
    case "islakPercem": {
      const f = (x) => (x + dx).toFixed(1);
      const d = `M ${f(112)} 202 Q ${f(100)} 196 ${f(84)} 188 Q ${f(98)} 180 ${f(104)} 170 Q ${f(96)} 164 ${f(80)} 156 Q ${f(98)} 148 ${f(104)} 136 C ${f(100)} 82 ${f(148)} 58 ${f(200)} 56 C ${f(252)} 58 ${f(300)} 82 ${f(296)} 136 Q ${f(302)} 148 ${f(320)} 156 Q ${f(304)} 164 ${f(296)} 170 Q ${f(302)} 180 ${f(316)} 188 Q ${f(300)} 196 ${f(288)} 202 Q ${f(282)} 160 ${f(262)} 128 C ${f(240)} 104 ${f(216)} 98 ${f(200)} 100 C ${f(184)} 98 ${f(160)} 104 ${f(138)} 128 Q ${f(118)} 160 ${f(112)} 202 Z`;
      const tel = [
        [252, 118, 266, 176, 11],
        [236, 106, 246, 184, 9],
        [218, 100, 222, 162, 8],
        [206, 100, 212, 190, 7],
        [192, 100, 186, 170, 7],
        [176, 102, 170, 192, 9],
        [160, 110, 150, 178, 10],
        [146, 120, 132, 168, 10]
      ];
      const isl = "#8c96b4";
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d, ...p }),
        tel.map(([kx, ky, ux, uy, w], i) => {
          const mx = (kx + ux) / 2 + (ux > kx ? 3 : -3), my = (ky + uy) / 2;
          const sol = `M ${f(kx - w)} ${ky - 16} Q ${f(mx - w * 0.6)} ${my} ${f(ux)} ${uy}`, sag = `Q ${f(mx + w * 0.6)} ${my - 4} ${f(kx + w)} ${ky - 16}`;
          return /* @__PURE__ */ jsxs2("g", { children: [
            /* @__PURE__ */ jsx2("path", { d: `${sol} ${sag} Z`, fill: color }),
            /* @__PURE__ */ jsx2("path", { d: `${sol} ${sag}`, fill: "none", stroke: OUT, strokeWidth: 2.6, strokeLinejoin: "round" })
          ] }, i);
        }),
        [[150, 70, 112, 150], [250, 70, 288, 150], [176, 66, 150, 120], [224, 66, 250, 120], [200, 62, 200, 96]].map(([x1, y1, x2, y2], i) => /* @__PURE__ */ jsx2("path", { d: `M ${f(x1)} ${y1} Q ${f((x1 + x2) / 2 + (x2 > x1 ? 8 : -8))} ${(y1 + y2) / 2} ${f(x2)} ${y2}`, stroke: shade, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" }, `c${i}`)),
        [[104, 150], [296, 150], [110, 184], [290, 184]].map(([x, y], i) => /* @__PURE__ */ jsx2("path", { d: `M ${f(x + (x < 200 ? 14 : -14))} ${y - 30} Q ${f(x + (x < 200 ? 6 : -6))} ${y - 10} ${f(x + (x < 200 ? -12 : 12))} ${y + 2}`, stroke: shade, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }, `y${i}`)),
        [[230, 64, 256, 112], [176, 66, 150, 112], [240, 116, 246, 170], [178, 110, 172, 176]].map(([x1, y1, x2, y2], i) => /* @__PURE__ */ jsx2("path", { d: `M ${f(x1)} ${y1} Q ${f((x1 + x2) / 2 + (i % 2 ? -4 : 4))} ${(y1 + y2) / 2} ${f(x2)} ${y2}`, stroke: isl, strokeWidth: i < 2 ? 3.5 : 1.8, fill: "none", strokeLinecap: "round", opacity: 0.55 }, `p${i}`))
      ] });
    }
    case "daginikPerma": {
      const cx = 200 + dx, cy = 134, rx = 110, ry = 104;
      const nB = 13;
      const a0 = 200 * Math.PI / 180, a1 = -20 * Math.PI / 180;
      const pt = (a2, k = 1) => [cx + Math.cos(a2) * rx * k, cy - Math.sin(a2) * ry * k * (Math.sin(a2) > 0 ? 1 : 0.9)];
      let d = "";
      for (let i = 0; i <= nB; i++) {
        const a2 = a0 + (a1 - a0) * i / nB;
        const [x, y] = pt(a2);
        if (i === 0) {
          d += `M ${x.toFixed(1)} ${(y + 70).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
          continue;
        }
        const am = a0 + (a1 - a0) * (i - 0.5) / nB;
        const [qx, qy] = pt(am, 1.13 + 0.04 * Math.sin(i * 2.3));
        d += ` Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      const [ex, ey] = pt(a1);
      d += ` L ${ex.toFixed(1)} ${(ey + 70).toFixed(1)}`;
      const D = [[270, 150], [248, 132], [226, 124], [202, 108], [178, 124], [156, 132], [134, 150]];
      const alt = [170, 160, 154, 154, 160, 170];
      const f = (x) => (x + dx).toFixed(1);
      d += ` C ${f(ex - 7)} 246 ${f(ex - 21)} 242 ${f(ex - 23)} 226 Q ${f(ex - 19)} 188 ${f(D[0][0])} ${D[0][1]}`;
      for (let i = 0; i < D.length - 1; i++) {
        const [xa] = D[i], [xb, yb] = D[i + 1];
        d += ` C ${f(xa - 1)} ${alt[i] + 4} ${f(xb + 1)} ${alt[i] + 4} ${f(xb)} ${yb}`;
      }
      const sx = 2 * 200 - ex;
      d += ` Q ${f(sx + 19)} 188 ${f(sx + 23)} 226 C ${f(sx + 21)} 242 ${f(sx + 7)} 246 ${f(sx)} ${(pt(a0)[1] + 70).toFixed(1)} Z`;
      const kivrim = [[150, 72, 1], [184, 58, -1], [222, 56, 1], [256, 70, -1], [284, 100, 1], [118, 100, -1], [134, 132, 1], [170, 100, -1], [206, 86, 1], [242, 98, -1], [270, 130, 1], [292, 160, -1], [110, 160, 1], [196, 118, -1], [232, 128, 1], [158, 124, -1]];
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d, ...p }),
        kivrim.map(([x, y, m], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x - 9 * m + dx} ${y + 4} C ${x - 10 * m + dx} ${y - 8} ${x + 8 * m + dx} ${y - 10} ${x + 9 * m + dx} ${y} C ${x + 10 * m + dx} ${y + 8} ${x + dx} ${y + 10} ${x - 2 * m + dx} ${y + 4}`, stroke: shade, strokeWidth: 3, fill: "none", strokeLinecap: "round" }, i)),
        [[176, 64], [236, 62], [128, 112], [276, 108]].map(([x, y], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x - 12 + dx} ${y + 4} Q ${x + dx} ${y - 8} ${x + 12 + dx} ${y + 2}`, stroke: "#6e5e58", strokeWidth: 4, fill: "none", strokeLinecap: "round", opacity: 0.45 }, `p${i}`))
      ] });
    }
    case "kabarikAyrik": {
      const hl = "#6e5e58";
      const kanat = (m) => {
        const X = (x) => 200 + m * (x - 200) + dx;
        return `M ${X(203)} 100 C ${X(201)} 80 ${X(202)} 54 ${X(206)} 32 C ${X(236)} 14 ${X(286)} 30 ${X(304)} 82 C ${X(314)} 116 ${X(310)} 158 ${X(304)} 192 C ${X(300)} 210 ${X(294)} 222 ${X(284)} 226 C ${X(276)} 228 ${X(270)} 222 ${X(272)} 214 C ${X(276)} 196 ${X(270)} 168 ${X(256)} 148 C ${X(242)} 128 ${X(222)} 112 ${X(203)} 100 Z`;
      };
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${110 + dx} 196 C 96 120 120 46 ${200 + dx} 34 C 280 46 304 120 ${290 + dx} 196 C 280 150 246 116 ${200 + dx} 104 C 154 116 120 150 ${110 + dx} 196 Z`, fill: shade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx2("path", { d: kanat(1), ...p }),
        /* @__PURE__ */ jsx2("path", { d: kanat(-1), ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${204 + dx} 34 C ${201 + dx} 58 ${201 + dx} 80 ${203 + dx} 100`, stroke: OUT, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
        [1, -1].map((m) => {
          const X = (x) => 200 + m * (x - 200) + dx;
          return /* @__PURE__ */ jsxs2("g", { children: [
            strand(`M ${X(210)} 56 C ${X(244)} 34 ${X(290)} 56 ${X(298)} 120`, 3.2),
            strand(`M ${X(212)} 80 C ${X(250)} 64 ${X(290)} 100 ${X(294)} 176`, 3),
            strand(`M ${X(214)} 100 C ${X(244)} 112 ${X(270)} 140 ${X(282)} 206`, 2.6),
            /* @__PURE__ */ jsx2("path", { d: `M ${X(224)} 40 C ${X(258)} 30 ${X(288)} 56 ${X(296)} 98`, stroke: hl, strokeWidth: 7, fill: "none", strokeLinecap: "round", opacity: 0.42 }),
            /* @__PURE__ */ jsx2("path", { d: `M ${X(236)} 60 C ${X(262)} 58 ${X(282)} 80 ${X(288)} 110`, stroke: hl, strokeWidth: 3, fill: "none", strokeLinecap: "round", opacity: 0.3 })
          ] }, m);
        }),
        /* @__PURE__ */ jsx2("path", { d: `M ${204 + dx} 98 C ${212 + dx} 116 ${214 + dx} 134 ${208 + dx} 150`, stroke: color, strokeWidth: 3.4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${204 + dx} 98 C ${212 + dx} 116 ${214 + dx} 134 ${208 + dx} 150`, stroke: OUT, strokeWidth: 1.2, fill: "none", strokeLinecap: "round", opacity: 0.6 }),
        /* @__PURE__ */ jsx2("path", { d: `M ${199 + dx} 100 C ${193 + dx} 114 ${190 + dx} 126 ${193 + dx} 138`, stroke: color, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${199 + dx} 100 C ${193 + dx} 114 ${190 + dx} 126 ${193 + dx} 138`, stroke: OUT, strokeWidth: 1, fill: "none", strokeLinecap: "round", opacity: 0.6 })
      ] });
    }
    case "slick":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${114 + dx} 186 C 104 104 152 74 ${206 + dx} 74 C 266 74 300 110 ${288 + dx} 186 C 284 140 266 116 ${236 + dx} 110 C 200 104 160 112 ${130 + dx} 140 C 122 156 116 170 ${114 + dx} 186 Z`, ...p }),
        strand(`M ${150 + dx} 100 Q ${210 + dx} 80 ${270 + dx} 120`, 4),
        strand(`M ${160 + dx} 118 Q ${215 + dx} 98 ${276 + dx} 140`, 3)
      ] });
    case "buzz":
      return /* @__PURE__ */ jsx2("path", { d: `M ${116 + dx} 170 C 112 104 152 84 ${200 + dx} 84 C 250 84 290 104 ${284 + dx} 170 C 270 130 240 118 ${200 + dx} 118 C 160 118 130 130 ${116 + dx} 170 Z`, fill: color, opacity: 0.85, stroke: OUT, strokeWidth: 3 });
    case "balding":
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 200 C 108 160 112 140 ${124 + dx} 128 L ${140 + dx} 170 C 128 180 118 190 ${112 + dx} 200 Z`, ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${288 + dx} 200 C 292 160 288 140 ${276 + dx} 128 L ${260 + dx} 170 C 272 180 282 190 ${288 + dx} 200 Z`, ...p }),
        /* @__PURE__ */ jsx2("path", { d: `M ${170 + dx} 112 Q ${190 + dx} 104 ${210 + dx} 110`, stroke: "#fff", strokeOpacity: 0.5, strokeWidth: 6, fill: "none", strokeLinecap: "round" })
      ] });
    case "bald":
      return /* @__PURE__ */ jsx2("path", { d: `M ${165 + dx} 112 Q ${190 + dx} 100 ${215 + dx} 108`, stroke: "#fff", strokeOpacity: 0.5, strokeWidth: 7, fill: "none", strokeLinecap: "round" });
    case "geriTarama": {
      const kutle = `M ${109 + dx} 192 C 100 112 136 46 ${200 + dx} 40 C 264 46 300 112 ${291 + dx} 192 L ${279 + dx} 192 Q ${280 + dx} 150 ${279 + dx} 130 Q ${276 + dx} 104 ${254 + dx} 94 Q ${200 + dx} 84 ${146 + dx} 94 Q ${124 + dx} 104 ${121 + dx} 130 Q ${120 + dx} 150 ${121 + dx} 192 Z`;
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2("path", { d: `M ${112 + dx} 132 C 110 86 150 58 ${200 + dx} 56 C 250 58 290 86 ${288 + dx} 132 Z`, fill: look.skin }),
        /* @__PURE__ */ jsx2("path", { ...p, d: kutle }),
        /* @__PURE__ */ jsx2("path", { ...p, d: `M ${142 + dx} 62 Q ${150 + dx} 34 ${174 + dx} 40 Q ${190 + dx} 30 ${208 + dx} 40 Q ${226 + dx} 38 ${236 + dx} 52 L ${232 + dx} 62 Z` }),
        strand(`M ${156 + dx} 90 Q ${152 + dx} 66 ${170 + dx} 46`, 2.4),
        strand(`M ${188 + dx} 86 Q ${190 + dx} 66 ${204 + dx} 52`, 2.6),
        strand(`M ${226 + dx} 88 Q ${236 + dx} 70 ${250 + dx} 62`, 2.2),
        strand(`M ${132 + dx} 104 Q ${130 + dx} 84 ${146 + dx} 68`, 2),
        strand(`M ${206 + dx} 64 Q ${222 + dx} 52 ${236 + dx} 54`, 2),
        /* @__PURE__ */ jsx2("path", { d: `M ${160 + dx} 72 Q ${196 + dx} 56 ${236 + dx} 66`, stroke: "#9a7c64", strokeWidth: 4, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx2("g", { stroke: color, strokeWidth: 1.6, strokeLinecap: "round", opacity: 0.8, children: [[132, 100], [146, 95], [160, 91], [174, 89], [188, 88], [202, 88], [216, 88], [230, 90], [244, 93], [258, 97], [270, 103]].map(([x, y], i) => /* @__PURE__ */ jsx2("path", { d: `M ${x + dx} ${y} l ${i % 2 ? 1 : -1} 4` }, i)) })
      ] });
    }
    case "hijab":
      if (look.basortu?.stil === "ipek") {
        const b2 = look.basortu;
        const desen = b2.desen ?? ["#3a6ab8", "#d84a4a", "#e8b840", "#1e2a4a"];
        const kenar = b2.kenar ?? "#f2b8b0";
        const dis = `M ${124 + dx * 0.6} 372 C 118 320 110 262 ${110 + dx} 186 C 110 114 140 74 ${200 + dx} 74 C 260 74 290 114 ${290 + dx} 186 C 290 262 282 320 ${276 + dx * 0.6} 372 L 238 378 L ${240 + dx} 318 C 266 290 282 240 ${280 + dx} 176 C 276 128 246 100 ${200 + dx} 100 C 154 100 124 128 ${120 + dx} 176 C 118 240 134 290 ${160 + dx} 318 L 162 378 Z`;
        const cid = `ipek-${Math.round(dx * 10)}`;
        return /* @__PURE__ */ jsxs2("g", { children: [
          /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsx2("clipPath", { id: cid, children: /* @__PURE__ */ jsx2("path", { d: dis }) }) }),
          /* @__PURE__ */ jsx2("path", { d: dis, fill: color, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsxs2("g", { clipPath: `url(#${cid})`, children: [
            new Array(44).fill(0).map((_, i) => {
              const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
              const a2 = i / 44 * Math.PI * 2 + r1 * 0.1;
              const k = i % 2 ? 1.04 : 0.95;
              const x = 200 + dx + Math.cos(a2) * 86 * k, y = 207 + Math.sin(a2) * 122 * k, c2 = desen[i % desen.length];
              return i % 3 === 0 ? /* @__PURE__ */ jsx2("circle", { cx: x, cy: y, r: 5, fill: "none", stroke: c2, strokeWidth: 2.6 }, i) : i % 3 === 1 ? /* @__PURE__ */ jsx2("path", { d: `M ${x - 7} ${y} q 7 -6 14 0`, stroke: c2, strokeWidth: 3, fill: "none", strokeLinecap: "round" }, i) : /* @__PURE__ */ jsx2("ellipse", { cx: x, cy: y, rx: 6, ry: 3.4, fill: c2, transform: `rotate(${r1 * 180} ${x} ${y})` }, i);
            }),
            /* @__PURE__ */ jsx2("path", { d: dis, fill: "none", stroke: kenar, strokeWidth: 9 })
          ] }),
          /* @__PURE__ */ jsx2("path", { d: dis, fill: "none", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx2("path", { d: `M ${120 + dx} 132 Q ${150 + dx} 96 ${190 + dx} 86`, stroke: shade, strokeWidth: 2.5, fill: "none", strokeLinecap: "round", opacity: 0.6 }),
          /* @__PURE__ */ jsxs2("g", { transform: `translate(${226 + dx * 0.5} 352)`, fill: kenar, stroke: OUT, strokeWidth: 2.4, strokeLinejoin: "round", children: [
            /* @__PURE__ */ jsx2("path", { d: "M 0 0 L -14 22 L -4 24 Z" }),
            /* @__PURE__ */ jsx2("path", { d: "M 0 0 L 12 26 L 18 18 Z" }),
            /* @__PURE__ */ jsx2("path", { d: "M 0 0 C -10 -10 -20 -4 -16 4 C -12 10 -4 6 0 0 Z" }),
            /* @__PURE__ */ jsx2("path", { d: "M 0 0 C 10 -10 20 -4 16 4 C 12 10 4 6 0 0 Z" }),
            /* @__PURE__ */ jsx2("circle", { r: 4.5 })
          ] })
        ] });
      }
      if (look.basortu?.stil === "spor") {
        const b2 = look.basortu;
        const bant = b2.bant ?? shade;
        const kuyruk = `M ${156 + dx} 318 C ${150 + dx} 344 156 372 164 398 C 172 436 174 480 170 540 Q 182 552 194 544 Q 196 490 192 440 C 188 400 184 366 ${182 + dx * 0.6} 334 Z`;
        return /* @__PURE__ */ jsxs2("g", { children: [
          /* @__PURE__ */ jsx2(
            "path",
            {
              d: `M ${200 + dx} 74 C 140 74 110 114 ${110 + dx} 186 C 110 256 128 300 ${156 + dx} 326 C 182 342 218 342 ${244 + dx} 326 C 272 300 290 256 ${290 + dx} 186 C 290 114 260 74 ${200 + dx} 74 Z M ${200 + dx} 100 C 154 100 124 128 ${120 + dx} 176 C 118 248 148 302 ${200 + dx} 312 C 252 302 282 248 ${280 + dx} 176 C 276 128 246 100 ${200 + dx} 100 Z`,
              fill: color,
              fillRule: "evenodd",
              stroke: OUT,
              strokeWidth: 3.5
            }
          ),
          /* @__PURE__ */ jsx2("path", { d: `M ${120 + dx} 132 Q ${150 + dx} 96 ${190 + dx} 86`, stroke: shade, strokeWidth: 3, fill: "none", strokeLinecap: "round", opacity: 0.7 }),
          /* @__PURE__ */ jsx2(
            "path",
            {
              d: `M ${121 + dx} 158 C ${128 + dx} 116 ${164 + dx} 98 ${200 + dx} 98 C ${236 + dx} 98 ${272 + dx} 116 ${279 + dx} 158 L ${276 + dx} 164 C ${266 + dx} 128 ${234 + dx} 108 ${200 + dx} 108 C ${166 + dx} 108 ${134 + dx} 128 ${124 + dx} 164 Z`,
              fill: bant,
              stroke: OUT,
              strokeWidth: 2.2,
              strokeLinejoin: "round"
            }
          ),
          /* @__PURE__ */ jsxs2("g", { transform: `translate(${234 + dx} 104) scale(0.6)`, fill: b2.logo ?? "#f4f0ee", children: [
            /* @__PURE__ */ jsx2("circle", { cx: -3, cy: -2, r: 3 }),
            /* @__PURE__ */ jsx2("circle", { cx: 3, cy: -2, r: 3 }),
            /* @__PURE__ */ jsx2("circle", { cx: 0, cy: -6, r: 3 }),
            /* @__PURE__ */ jsx2("path", { d: "M 0 0 L 0 6", stroke: b2.logo ?? "#f4f0ee", strokeWidth: 1.6 })
          ] }),
          /* @__PURE__ */ jsx2("path", { d: `M ${158 + dx} 326 Q ${200 + dx} 352 ${242 + dx} 326`, stroke: shade, strokeWidth: 4, fill: "none", opacity: 0.8 }),
          /* @__PURE__ */ jsx2("path", { d: kuyruk, fill: color, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsxs2("g", { stroke: shade, strokeWidth: 1.8, fill: "none", strokeLinecap: "round", opacity: 0.75, children: [
            new Array(12).fill(0).map((_, i) => {
              const y = 340 + i * 17;
              const t = (y - 340) / 200;
              const x0 = 160 + 12 * Math.min(1, t * 1.6);
              return /* @__PURE__ */ jsx2("path", { d: `M ${x0} ${y} q 3 -4 5 0 q 3 4 5 0 q 3 -4 5 0` }, i);
            }),
            /* @__PURE__ */ jsx2("path", { d: "M 170 344 C 170 400 182 450 182 540", strokeWidth: 2.5, opacity: 0.5 })
          ] }),
          b2.cicek ? /* @__PURE__ */ jsxs2("g", { transform: "translate(180 404) scale(0.7)", children: [
            new Array(6).fill(0).map((_, i) => {
              const a2 = i / 6 * Math.PI * 2 + 0.3;
              return /* @__PURE__ */ jsx2("ellipse", { cx: Math.cos(a2) * 15, cy: Math.sin(a2) * 15, rx: 13, ry: 10, transform: `rotate(${a2 * 180 / Math.PI} ${Math.cos(a2) * 15} ${Math.sin(a2) * 15})`, fill: b2.cicek, stroke: OUT, strokeWidth: 2.2 }, i);
            }),
            new Array(6).fill(0).map((_, i) => {
              const a2 = i / 6 * Math.PI * 2 + 0.3;
              return /* @__PURE__ */ jsx2("path", { d: `M ${Math.cos(a2) * 8} ${Math.sin(a2) * 8} L ${Math.cos(a2) * 20} ${Math.sin(a2) * 20}`, stroke: "#d8d2cc", strokeWidth: 1.6 }, `d${i}`);
            }),
            /* @__PURE__ */ jsx2("circle", { r: 7, fill: "#f2e2b0", stroke: OUT, strokeWidth: 2 }),
            /* @__PURE__ */ jsx2("circle", { r: 2.4, cx: -2, cy: -2, fill: "#fffaf0" })
          ] }) : null
        ] });
      }
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2(
          "path",
          {
            d: `M ${200 + dx} 60 C 130 60 96 110 ${100 + dx} 190 C 102 260 120 300 ${150 + dx} 330 C 180 350 220 350 ${250 + dx} 330 C 280 300 298 260 ${300 + dx} 190 C 304 110 270 60 ${200 + dx} 60 Z M ${200 + dx} 100 C 150 100 124 130 ${124 + dx} 180 C 124 250 150 300 ${200 + dx} 306 C 250 300 276 250 ${276 + dx} 180 C 276 130 250 100 ${200 + dx} 100 Z`,
            fill: color,
            fillRule: "evenodd",
            stroke: OUT,
            strokeWidth: SW
          }
        ),
        /* @__PURE__ */ jsx2("path", { d: `M ${150 + dx} 330 Q ${200 + dx} 370 ${250 + dx} 330`, stroke: shade, strokeWidth: 6, fill: "none" }),
        /* @__PURE__ */ jsx2("path", { d: `M ${130 + dx} 120 Q ${200 + dx} 86 ${270 + dx} 120`, stroke: shade, strokeWidth: 5, fill: "none" }),
        look.oya ? /* @__PURE__ */ jsxs2("g", { children: [
          [[118, 150], [112, 220], [126, 285], [282, 150], [288, 220], [274, 285], [160, 76], [240, 76], [200, 68]].map(([x, y], i) => /* @__PURE__ */ jsxs2("g", { children: [
            /* @__PURE__ */ jsx2("circle", { cx: x + dx, cy: y, r: 4, fill: look.oya, opacity: 0.75 }),
            /* @__PURE__ */ jsx2("circle", { cx: x + dx, cy: y, r: 2, fill: "#fff8e0" })
          ] }, i)),
          new Array(13).fill(0).map((_, i) => {
            const a2 = Math.PI * (1.08 + i * 0.065);
            return /* @__PURE__ */ jsx2("circle", { cx: 200 + dx + Math.cos(a2) * 80, cy: 186 + Math.sin(a2) * 92, r: 3, fill: look.oya, stroke: OUT, strokeWidth: 1 }, `o${i}`);
          })
        ] }) : null
      ] });
    default:
      return null;
  }
};

// ../../../dizi-studio/src/studio/engine/el.tsx
import React2 from "react";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var EL_TEN = "#f0c8a8";
var EL_GOLGE = "#d9a888";
var EL_TIRNAK = "#f7d6cc";
var EL_CIZGI = "#2b1d1a";
var P = (yay2, kiv) => ({ yay: yay2, kiv });
var EL_POZ = {
  // kullanıcının referans eli: avuç izleyiciye, parmaklar hafif ayrık ve hafif kıvrık, başparmak açık
  dogal: { parmak: [P(-9, 0.12), P(-2, 0.1), P(6, 0.14), P(15, 0.2)], bas: { aci: 52, kiv: 0.15, acik: 0.8 }, yuz: "avuc" },
  acik: { parmak: [P(-12, 0.06), P(-3, 0.05), P(7, 0.08), P(18, 0.12)], bas: { aci: 60, kiv: 0.05, acik: 1 }, yuz: "sirt" },
  avucIc: { parmak: [P(-4, 0.08), P(-1, 0.06), P(3, 0.08), P(7, 0.12)], bas: { aci: 30, kiv: 0.1, acik: 0.4 }, yuz: "avuc" },
  // yanda sarkan gevşek el: parmaklar bitişiğe yakın, kıvrım serçeye doğru artar, başparmak işaretin yanında
  rahat: { parmak: [P(-3, 0.3), P(0, 0.36), P(3, 0.42), P(6, 0.5)], bas: { aci: 18, kiv: 0.25, acik: 0.25 }, yuz: "sirt" },
  bitisik: { parmak: [P(-2, 0.04), P(0, 0.03), P(2, 0.04), P(4, 0.06)], bas: { aci: 14, kiv: 0.1, acik: 0.15 }, yuz: "sirt" },
  yumruk: { parmak: [P(-2, 0.95), P(0, 1), P(2, 1), P(4, 0.95)], bas: { aci: 40, kiv: 0.8, acik: 0.2 }, yuz: "sirt" },
  tut: { parmak: [P(-2, 0.8), P(0, 0.84), P(2, 0.86), P(4, 0.84)], bas: { aci: 38, kiv: 0.45, acik: 0.3 }, yuz: "sirt" },
  // telefonu arkadan saran sağ el (ekran izleyiciye): parmaklar sol kenarda kıvrılır; uçları sırayla kısalır
  telefon: { parmak: [P(-6, 0.4), P(-1, 0.44), P(4, 0.48), P(10, 0.5)], bas: { aci: 46, kiv: 0.2, acik: 0.6 }, yuz: "avuc" },
  // (B17) ekrana dokunan işaret parmağı, sırt görünüşü: işaret düz (hafif kıvrık), diğerleri avuca kıvrık, başparmak orta parmağın üstünde
  isaret: { parmak: [P(-3, 0.06), P(2, 0.86), P(4, 0.9), P(6, 0.88)], bas: { aci: 26, kiv: 0.45, acik: 0.25 }, yuz: "sirt" },
  // (B18 P2) "parmağımı takip et": yumruk, başparmak dimdik dışarıda (sırt görünüşü)
  basparmak: { parmak: [P(-2, 0.92), P(0, 0.98), P(2, 0.98), P(4, 0.94)], bas: { aci: 78, kiv: 0, acik: 1 }, yuz: "sirt" },
  // (B18 P2) "dur" işareti: avuç karşıya, parmaklar bitişik ve dik, başparmak yanda
  dur: { parmak: [P(-3, 0.02), P(0, 0.01), P(3, 0.02), P(6, 0.04)], bas: { aci: 34, kiv: 0.05, acik: 0.5 }, yuz: "avuc" },
  // (B18 P2 rev, GENEL) "parmağımı takip et" / gösteren işaret: avuç izleyiciye, işaret dimdik ve hafif dışa, öbürleri avuca kıvrık,
  // başparmak kıvrık parmakların ÜSTÜNDE (orta parmak hareketiyle karışmasın diye başparmak + kenardaki parmak okunur)
  isaretYukari: { parmak: [P(-4, 0), P(0, 1), P(2, 1), P(4, 1)], bas: { aci: 18, kiv: 0.85, acik: 0.15 }, yuz: "sirt" },
  // rev2: sırt görünüşü, öbür parmaklar tam yumruk (kullanıcı: "parmakları kapat, yalnız işaret")
  // (B18 P2) orta parmak: orta dik, diğerleri avuca kıvrık, başparmak kıvrık parmakların üstünde
  orta: { parmak: [P(-2, 0.9), P(0, 0.03), P(2, 0.92), P(4, 0.9)], bas: { aci: 24, kiv: 0.5, acik: 0.2 }, yuz: "sirt" }
};
var KOK0 = [[-0.36, 1.02], [-0.12, 1.08], [0.12, 1.05], [0.34, 0.96]];
var BOY0 = [0.85, 0.94, 0.88, 0.68];
var GEN0 = [0.225, 0.235, 0.22, 0.19];
var ORAN = [0.46, 0.3, 0.24];
var FLEKS = [55, 75, 45];
var D2R = Math.PI / 180;
var ElTip = React2.createContext({});
var KOK_E = [[-0.36, 1.05], [-0.12, 1.05], [0.12, 1.05], [0.36, 1.05]];
var BOY_E = [0.86, 0.86, 0.86, 0.86];
var GEN_E = [0.215, 0.215, 0.215, 0.215];
var parmakZincir = (kok, yay2, kiv, L, g, boy, yuz) => {
  const out = [];
  let p = kok, top = 0;
  const yon = yay2 * (1 - 0.35 * kiv) * D2R;
  const dx = Math.sin(yon), dy = Math.cos(yon);
  for (let i = 0; i < 3; i++) {
    top += (i === 0 ? FLEKS[0] + 30 * Math.max(0, (kiv - 0.85) / 0.15) : FLEKS[i]) * kiv;
    const l = L * ORAN[i] * Math.cos(top * D2R);
    const q = [p[0] + dx * l + 0.012 * kiv * (i + 1) * Math.sign(yay2 || 1), p[1] + dy * l * boy];
    const geri = top > 90;
    const w0 = g * (1 - 0.07 * i), w1 = g * (1 - 0.07 * (i + 1)) * (i === 2 ? 0.92 : 1);
    out.push({ noktalar: [p, q], gen: [w0, w1], ust: geri, tirnak: i === 2 && (yuz === "sirt" && !geri || yuz === "avuc" && geri), tirnakAci: Math.atan2(q[1] - p[1], q[0] - p[0]) });
    p = q;
  }
  return out;
};
var ik2 = (a2, t, l1, l2, yon) => {
  const dx = t[0] - a2[0], dy = t[1] - a2[1];
  const d = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.999);
  const ang = Math.atan2(dy, dx);
  const c2 = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const b2 = Math.acos(Math.max(-1, Math.min(1, c2))) * yon;
  return [a2[0] + Math.cos(ang + b2) * l1, a2[1] + Math.sin(ang + b2) * l1];
};
var kapsul = (a2, b2, w0, w1) => {
  const ang = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const r0 = w0 / 2, r1 = w1 / 2;
  const A1 = [a2[0] + nx * r0, a2[1] + ny * r0], A2 = [a2[0] - nx * r0, a2[1] - ny * r0];
  const B1 = [b2[0] + nx * r1, b2[1] + ny * r1], B2 = [b2[0] - nx * r1, b2[1] - ny * r1];
  const f = (v) => v.toFixed(4);
  return `M ${f(A1[0])} ${f(A1[1])} L ${f(B1[0])} ${f(B1[1])} A ${f(r1)} ${f(r1)} 0 0 0 ${f(B2[0])} ${f(B2[1])} L ${f(A2[0])} ${f(A2[1])} A ${f(r0)} ${f(r0)} 0 0 0 ${f(A1[0])} ${f(A1[1])} Z`;
};
var SAY = 0;
var ElAnatomik = ({ x, y, aci, u, ten = EL_TEN, golge = EL_GOLGE, tirnak = EL_TIRNAK, cizgi, cizgiRenk = EL_CIZGI, poz = "dogal", ayna = false, boy = 1, detay = 1, katman = "hepsi", basHedef, bilek = 0.5, bilekGen = 0.62, parmakKiv = 0, esit: esitP, uzun = 1, ince = 1 }) => {
  const esit = esitP ?? React2.useContext(ElTip).esit ?? false;
  const KOK = esit ? KOK_E : KOK0, BOY = esit ? BOY_E : BOY0, GEN = esit ? GEN_E : GEN0;
  const idRef = React2.useRef(`elA${SAY++}`);
  const id = idRef.current;
  const pz = typeof poz === "string" ? EL_POZ[poz] ?? EL_POZ.dogal : poz;
  const o = (cizgi ?? Math.max(2, u * 0.045)) / u;
  const bh = bilekGen / 2;
  const avuc = `M ${-bh} ${-bilek} C ${-bh} ${-bilek * 0.4} ${-0.36} ${-0.05} ${-0.37} ${0.08 * boy}
    C ${-0.46} ${0.2 * boy} ${-0.6} ${0.34 * boy} ${-0.58} ${0.56 * boy}
    C ${-0.57} ${0.7 * boy} ${-0.5} ${0.84 * boy} ${-0.47} ${1 * boy}
    L ${-0.24} ${1.08 * boy} L 0 ${1.12 * boy} L ${0.24} ${1.08 * boy} L ${0.45} ${0.97 * boy}
    C ${0.51} ${0.78 * boy} ${0.53} ${0.5 * boy} ${0.48} ${0.28 * boy}
    C ${0.44} ${0.14 * boy} ${0.38} ${0.04 * boy} ${0.37} ${0}
    C ${bh} ${-bilek * 0.4} ${bh} ${-bilek * 0.4} ${bh} ${-bilek} Z`;
  const avucKenar = `M ${-bh} ${-bilek} C ${-bh} ${-bilek * 0.4} ${-0.36} ${-0.05} ${-0.37} ${0.08 * boy}
    C ${-0.46} ${0.2 * boy} ${-0.6} ${0.34 * boy} ${-0.58} ${0.56 * boy}
    C ${-0.57} ${0.7 * boy} ${-0.5} ${0.84 * boy} ${-0.47} ${1 * boy}
    L ${-0.24} ${1.08 * boy} L 0 ${1.12 * boy} L ${0.24} ${1.08 * boy} L ${0.45} ${0.97 * boy}
    C ${0.51} ${0.78 * boy} ${0.53} ${0.5 * boy} ${0.48} ${0.28 * boy}
    C ${0.44} ${0.14 * boy} ${0.38} ${0.04 * boy} ${0.37} ${0}
    C ${bh} ${-bilek * 0.4} ${bh} ${-bilek * 0.4} ${bh} ${-bilek}`;
  const parmaklar = pz.parmak.map((pa, i) => {
    const k = [KOK[i][0], KOK[i][1] * boy];
    return parmakZincir(k, pa.yay, Math.min(1, pa.kiv + parmakKiv), BOY[i] * uzun, GEN[i] * ince, boy, pz.yuz);
  });
  const perde = [];
  for (let i = 0; i < 3; i++) {
    const a2 = parmaklar[i][0], b2 = parmaklar[i + 1][0];
    const ha = 0.3, hb = 0.3;
    const A = [a2.noktalar[0][0] + (a2.noktalar[1][0] - a2.noktalar[0][0]) * ha + a2.gen[0] * 0.45, a2.noktalar[0][1] + (a2.noktalar[1][1] - a2.noktalar[0][1]) * ha];
    const B = [b2.noktalar[0][0] + (b2.noktalar[1][0] - b2.noktalar[0][0]) * hb - b2.gen[0] * 0.45, b2.noktalar[0][1] + (b2.noktalar[1][1] - b2.noktalar[0][1]) * hb];
    const C = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 0.05 * boy];
    perde.push(`M ${a2.noktalar[0][0]} ${a2.noktalar[0][1] - 0.04} L ${A[0]} ${A[1]} Q ${C[0]} ${C[1]} ${B[0]} ${B[1]} L ${b2.noktalar[0][0]} ${b2.noktalar[0][1] - 0.04} Z`);
  }
  const T0 = [-0.26, 0.2 * boy];
  const bA = (pz.bas.aci + 10) * D2R, acik = pz.bas.acik ?? 0.6;
  const T1 = [T0[0] - Math.sin(bA) * (0.34 + 0.1 * acik), T0[1] + Math.cos(bA) * (0.34 + 0.1 * acik) * boy];
  let T2, T3;
  const L1 = esit ? 0.44 : 0.33, L2 = esit ? 0.4 : 0.28;
  if (basHedef) {
    T2 = ik2(T1, basHedef, L1, L2, 1);
    const d = Math.hypot(basHedef[0] - T2[0], basHedef[1] - T2[1]) || 1;
    T3 = [T2[0] + (basHedef[0] - T2[0]) / d * L2, T2[1] + (basHedef[1] - T2[1]) / d * L2];
  } else {
    const a1 = bA - 8 * D2R, k1 = pz.bas.kiv * 40, k2 = pz.bas.kiv * 50;
    const c1 = Math.cos(k1 * D2R), c2 = Math.cos((k1 + k2) * D2R);
    T2 = [T1[0] - Math.sin(a1) * L1 * c1, T1[1] + Math.cos(a1) * L1 * c1 * boy];
    const a2 = a1 - 14 * D2R - pz.bas.kiv * 25 * D2R;
    T3 = [T2[0] - Math.sin(a2) * L2 * c2, T2[1] + Math.cos(a2) * L2 * c2 * boy];
  }
  const basMeta = kapsul(T0, T1, 0.36, 0.27);
  const basParca = [{ noktalar: [T1, T2], gen: [0.265, 0.25] }, { noktalar: [T2, T3], gen: [0.25, 0.225], tirnak: !esit && (pz.yuz === "sirt" || !!basHedef), tirnakAci: Math.atan2(T3[1] - T2[1], T3[0] - T2[0]) }];
  const parmakYol = parmaklar.flat().filter((p) => !p.ust).map((p) => kapsul(p.noktalar[0], p.noktalar[1], p.gen[0], p.gen[1]));
  const ustYol = parmaklar.flat().filter((p) => p.ust).map((p) => kapsul(p.noktalar[0], p.noktalar[1], p.gen[0], p.gen[1]));
  const basYol = basParca.map((p) => kapsul(p.noktalar[0], p.noktalar[1], p.gen[0], p.gen[1]));
  const govdeYol = [...perde, ...parmakYol, basMeta];
  const tr = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(aci - 90).toFixed(2)}) scale(${ayna ? -u : u} ${u})`;
  const arka = katman !== "bas", on = katman !== "arka";
  const siluet = (yollar, kenarli, avucVar) => /* @__PURE__ */ jsxs3("g", { children: [
    avucVar ? /* @__PURE__ */ jsx3("path", { d: avucKenar, fill: "none", stroke: cizgiRenk, strokeWidth: o * 2, strokeLinejoin: "round" }) : null,
    avucVar ? /* @__PURE__ */ jsx3("path", { d: avuc, fill: cizgiRenk }) : null,
    [...yollar, ...kenarli].map((d, i) => /* @__PURE__ */ jsx3("path", { d, fill: cizgiRenk, stroke: cizgiRenk, strokeWidth: o * 2, strokeLinejoin: "round" }, i)),
    avucVar ? /* @__PURE__ */ jsx3("path", { d: avuc, fill: ten }) : null,
    [...yollar, ...kenarli].map((d, i) => /* @__PURE__ */ jsx3("path", { d, fill: ten, stroke: ten, strokeWidth: 4e-3 }, `f${i}`))
  ] });
  const kiris = (p, yer, k = 1) => {
    const [a2, b2] = p.noktalar, ang = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]);
    const nx = -Math.sin(ang), ny = Math.cos(ang), w = p.gen[0] * 0.36 * k;
    const c2 = [a2[0] + (b2[0] - a2[0]) * yer, a2[1] + (b2[1] - a2[1]) * yer];
    return `M ${c2[0] - nx * w} ${c2[1] - ny * w} Q ${c2[0] + Math.cos(ang) * 0.012} ${c2[1] + Math.sin(ang) * 0.012} ${c2[0] + nx * w} ${c2[1] + ny * w}`;
  };
  const tirnakCiz = (p, i) => {
    const [a2, b2] = p.noktalar, L = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]);
    if (L < 0.03) return null;
    const ang = p.tirnakAci ?? 0, w = p.gen[1] * 0.56, l = Math.min(L * 0.55, p.gen[1] * 0.72);
    const c2 = [b2[0] - Math.cos(ang) * (l * 0.5 + p.gen[1] * 0.08), b2[1] - Math.sin(ang) * (l * 0.5 + p.gen[1] * 0.08)];
    return /* @__PURE__ */ jsxs3("g", { transform: `translate(${c2[0]} ${c2[1]}) rotate(${ang * 180 / Math.PI})`, children: [
      /* @__PURE__ */ jsx3("rect", { x: -l / 2, y: -w / 2, width: l, height: w, rx: w * 0.45, fill: tirnak, stroke: golge, strokeWidth: o * 0.6 }),
      /* @__PURE__ */ jsx3("rect", { x: l * 0.05, y: -w * 0.3, width: l * 0.35, height: w * 0.6, rx: w * 0.3, fill: "#fff", opacity: 0.35 })
    ] }, `t${i}`);
  };
  const avucYuz = pz.yuz === "avuc";
  const tumParca = parmaklar.flat();
  const ayrinti = detay ? /* @__PURE__ */ jsxs3("g", { children: [
    /* @__PURE__ */ jsxs3("defs", { children: [
      /* @__PURE__ */ jsx3("filter", { id: `${id}b`, x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ jsx3("feGaussianBlur", { stdDeviation: 0.045 }) }),
      /* @__PURE__ */ jsx3("filter", { id: `${id}c`, x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ jsx3("feGaussianBlur", { stdDeviation: 0.012 }) }),
      /* @__PURE__ */ jsxs3("mask", { id: `${id}m`, maskUnits: "userSpaceOnUse", x: -3, y: -3, width: 6, height: 6, children: [
        arka ? /* @__PURE__ */ jsx3("path", { d: avuc, fill: "#fff" }) : null,
        (arka ? govdeYol : []).concat(on ? basYol : []).map((d, i) => /* @__PURE__ */ jsx3("path", { d, fill: "#fff" }, i))
      ] })
    ] }),
    /* @__PURE__ */ jsxs3("g", { mask: `url(#${id}m)`, children: [
      /* @__PURE__ */ jsxs3("g", { filter: `url(#${id}b)`, opacity: 0.55, children: [
        arka ? /* @__PURE__ */ jsx3("path", { d: avucKenar, fill: "none", stroke: golge, strokeWidth: 0.12 }) : null,
        (arka ? [...perde.slice(0, 0), ...parmakYol, basMeta] : []).concat(on ? basYol : []).map((d, i) => /* @__PURE__ */ jsx3("path", { d, fill: "none", stroke: golge, strokeWidth: 0.07 }, i))
      ] }),
      arka && avucYuz ? /* @__PURE__ */ jsxs3("g", { children: [
        /* @__PURE__ */ jsx3("ellipse", { cx: 0.02, cy: 0.6 * boy, rx: 0.22, ry: 0.2 * boy, fill: golge, opacity: 0.28, filter: `url(#${id}b)` }),
        /* @__PURE__ */ jsx3("ellipse", { cx: -0.36, cy: 0.34 * boy, rx: 0.17, ry: 0.24 * boy, fill: "#fff4ea", opacity: 0.3, filter: `url(#${id}b)` }),
        /* @__PURE__ */ jsx3("ellipse", { cx: 0.34, cy: 0.42 * boy, rx: 0.12, ry: 0.26 * boy, fill: "#fff4ea", opacity: 0.22, filter: `url(#${id}b)` }),
        /* @__PURE__ */ jsxs3("g", { fill: "none", stroke: golge, strokeWidth: 0.014, strokeLinecap: "round", opacity: esit ? 0 : 0.85, filter: `url(#${id}c)`, children: [
          /* @__PURE__ */ jsx3("path", { d: `M 0.47 ${0.8 * boy} C 0.3 ${0.86 * boy} 0.08 ${0.9 * boy} -0.2 ${0.95 * boy}` }),
          /* @__PURE__ */ jsx3("path", { d: `M -0.5 ${0.76 * boy} C -0.25 ${0.7 * boy} 0.02 ${0.66 * boy} 0.32 ${0.56 * boy}` }),
          /* @__PURE__ */ jsx3("path", { d: `M -0.48 ${0.74 * boy} C -0.3 ${0.6 * boy} -0.2 ${0.4 * boy} -0.16 ${0.08 * boy}` }),
          /* @__PURE__ */ jsx3("path", { d: `M 0.02 ${0.12 * boy} C 0.03 ${0.35 * boy} 0.02 ${0.5 * boy} -0.02 ${0.66 * boy}`, opacity: 0.5 })
        ] }),
        /* @__PURE__ */ jsx3("g", { fill: "none", stroke: golge, strokeWidth: 0.013, strokeLinecap: "round", opacity: 0.8, children: tumParca.filter((_, i) => i % 3 === 0).map((p, i) => /* @__PURE__ */ jsx3("path", { d: kiris(p, 0.36) }, i)) })
      ] }) : null,
      arka && !avucYuz ? /* @__PURE__ */ jsxs3("g", { children: [
        parmaklar.map((pp, i) => /* @__PURE__ */ jsx3("ellipse", { cx: pp[0].noktalar[0][0], cy: pp[0].noktalar[0][1] - 0.03, rx: 0.05, ry: 0.035, fill: "#fff4ea", opacity: 0.18, filter: `url(#${id}c)` }, i)),
        /* @__PURE__ */ jsx3("g", { fill: "none", stroke: golge, strokeWidth: 0.012, opacity: 0.4, filter: `url(#${id}c)`, children: KOK.map((k, i) => /* @__PURE__ */ jsx3("path", { d: `M ${k[0] * 0.55} ${0.2 * boy} Q ${k[0] * 0.8} ${0.6 * boy} ${k[0]} ${(k[1] - 0.12) * boy}` }, i)) })
      ] }) : null,
      /* @__PURE__ */ jsxs3("g", { fill: "none", stroke: golge, strokeWidth: 0.012, strokeLinecap: "round", opacity: avucYuz ? 0.85 : 0.55, children: [
        arka ? parmaklar.map((pp, i) => /* @__PURE__ */ jsxs3("g", { children: [
          /* @__PURE__ */ jsx3("path", { d: kiris(pp[1], 0) }),
          /* @__PURE__ */ jsx3("path", { d: kiris(pp[2], 0) })
        ] }, i)) : null,
        on ? /* @__PURE__ */ jsx3("path", { d: kiris(basParca[1], 0) }) : null
      ] }),
      arka ? tumParca.filter((_, i) => i % 3 === 2).map((p, i) => /* @__PURE__ */ jsx3("circle", { cx: p.noktalar[1][0], cy: p.noktalar[1][1], r: p.gen[1] * 0.32, fill: "#fff6ee", opacity: 0.25, filter: `url(#${id}c)` }, i)) : null
    ] })
  ] }) : (
    // orta plan: yalnız boğum izleri (parmaklar okunur, pençe değil)
    /* @__PURE__ */ jsx3("g", { fill: "none", stroke: golge, strokeWidth: 0.03, strokeLinecap: "round", opacity: 0.7, children: arka ? parmaklar.map((pp, i) => /* @__PURE__ */ jsx3("path", { d: kiris(pp[1], 0, 0.8) }, i)) : null })
  );
  return /* @__PURE__ */ jsxs3("g", { transform: tr, children: [
    arka ? siluet(govdeYol, [], true) : null,
    arka && ustYol.length && pz.yuz === "avuc" ? siluet(ustYol, [], false) : null,
    on ? /* @__PURE__ */ jsxs3("g", { children: [
      basYol.map((d, i) => /* @__PURE__ */ jsx3("path", { d, fill: cizgiRenk, stroke: cizgiRenk, strokeWidth: o * 2, strokeLinejoin: "round" }, i)),
      katman === "hepsi" ? /* @__PURE__ */ jsx3("path", { d: kapsul(T0, T1, 0.36 - o * 2, 0.27 - o * 2), fill: ten }) : null,
      basYol.map((d, i) => /* @__PURE__ */ jsx3("path", { d, fill: ten, stroke: ten, strokeWidth: 4e-3 }, `f${i}`)),
      katman === "hepsi" ? /* @__PURE__ */ jsx3("circle", { cx: T1[0], cy: T1[1], r: 0.265 / 2 - o * 0.6, fill: ten }) : null
    ] }) : null,
    ayrinti,
    detay && arka && !esit ? tumParca.map((p, i) => p.tirnak ? tirnakCiz(p, i) : null) : null,
    !detay && arka && !avucYuz && !esit ? tumParca.map((p, i) => p.tirnak ? /* @__PURE__ */ jsx3("circle", { cx: p.noktalar[1][0] - Math.cos(p.tirnakAci ?? 0) * p.gen[1] * 0.25, cy: p.noktalar[1][1] - Math.sin(p.tirnakAci ?? 0) * p.gen[1] * 0.25, r: p.gen[1] * 0.22, fill: tirnak, opacity: 0.9 }, `n${i}`) : null) : null,
    on ? basParca.map((p, i) => p.tirnak && detay ? tirnakCiz(p, 100 + i) : null) : null
  ] });
};

// ../../../dizi-studio/src/studio/engine/bocek.tsx
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var D2R2 = Math.PI / 180;

// ../../../dizi-studio/src/studio/engine/esyaKasa.tsx
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/kuyukiz2d.tsx
import { Fragment as Fragment3, jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
var P2 = (yay2, kiv) => ({ yay: yay2, kiv });
var KAVRA = { parmak: [P2(-5, 0.42), P2(-1, 0.46), P2(3, 0.5), P2(8, 0.56)], bas: { aci: 34, kiv: 0.3, acik: 0.35 }, yuz: "sirt" };
var YAT_EL = { parmak: [P2(-6, 0.2), P2(-2, 0.18), P2(3, 0.22), P2(9, 0.28)], bas: { aci: 40, kiv: 0.15, acik: 0.55 }, yuz: "sirt" };

// ../../../dizi-studio/src/studio/engine/halka2d.tsx
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/sets/market724yan.tsx
import { Fragment as Fragment4, jsx as jsx8, jsxs as jsxs8 } from "react/jsx-runtime";
var VARS = { x: 1.9, y: 1.45, z: -3.4, hx: 1, hy: 1.45, hz: 1, f: 1600, vx: 540, vy: 900, roll: 0 };
var CAM = { x: VARS.x, y: VARS.y, z: VARS.z };
var F = VARS.f;
var VX = VARS.vx;
var VY = VARS.vy;
var SN = 0;
var CS = 1;
var PS = 0;
var PC = 1;
var RS = 0;
var RC = 1;
var kur = (k) => {
  CAM = { x: k.x, y: k.y, z: k.z };
  F = k.f;
  VX = k.vx;
  VY = k.vy;
  const th = Math.atan2(k.hx - k.x, k.hz - k.z);
  SN = Math.sin(th);
  CS = Math.cos(th);
  const ph = Math.atan2(k.hy - k.y, Math.hypot(k.hx - k.x, k.hz - k.z));
  PS = Math.sin(ph);
  PC = Math.cos(ph);
  RS = Math.sin(k.roll * Math.PI / 180);
  RC = Math.cos(k.roll * Math.PI / 180);
};
kur(VARS);
var kamU = (X, Y, Z) => {
  const dx = X - CAM.x, dy = Y - CAM.y, dz = Z - CAM.z;
  const fw = dx * SN + dz * CS;
  const r = dx * CS - dz * SN;
  return [r, dy * PC - fw * PS, fw * PC + dy * PS];
};
var yanP = (X, Y, Z) => {
  const [r, u, d0] = kamU(X, Y, Z);
  const d = Math.max(0.12, d0);
  const sx = F * r / d, sy = F * u / d;
  return [VX + sx * RC - sy * RS, VY - (sx * RS + sy * RC)];
};
var WZ = 1.9;
var DX1 = 1.05;
var DX2 = 1.9;
var KANAT = DX2 - DX1;
var YAN_KOL = yanP(DX1 + 0.1, 1, WZ);
var YAN_KAPI = yanP((DX1 + DX2) / 2, 1.05, WZ);

// ../../../dizi-studio/src/studio/engine/urun2d.tsx
import { jsx as jsx9, jsxs as jsxs9 } from "react/jsx-runtime";
var O = "#1c1a1e";
var URUN_BOY = { cips: [14, 20], kola: [8.5, 30], cikolata: [16, 4.6], enerji: [5.6, 15], biskuvi: [6.5, 19], su: [6.5, 21], sakiz: [8, 3], cay: [6.4, 10] };
var URUNLER = Object.keys(URUN_BOY);
var CIPS = [["#e8302a", "#ffd23a"], ["#2a6ad8", "#ffe08a"], ["#2a9a4a", "#f4f0d0"], ["#f08a1a", "#5a2a10"], ["#7a3ac8", "#ffd23a"], ["#d8c22a", "#c8302a"]];
var PAKET = ["#c8302a", "#2a5ac8", "#e8a628", "#2f9e5a", "#e86a9a", "#7a4ad0"];
var Urun = ({ tur, v = 0, x, y, s, a: a2 = 0, golge = false }) => {
  const [w, h] = URUN_BOY[tur] ?? [8, 10];
  const sw = Math.max(0.12, 1.1 / Math.max(0.3, s));
  const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a2.toFixed(1)}) scale(${s.toFixed(3)})`;
  const k = Math.abs(Math.round(v)) % 6;
  let g = null;
  if (tur === "cips") {
    const [c1, c2] = CIPS[k];
    const z = (y0, yon, ters) => new Array(8).fill(0).map((_, i) => {
      const xa = -w / 2 + (i + 0.5) * (w / 8), xb = -w / 2 + (i + 1) * (w / 8);
      return ters ? `L ${(-xa).toFixed(2)} ${(y0 + yon * 0.7).toFixed(2)} L ${(-xb).toFixed(2)} ${y0}` : `L ${xa.toFixed(2)} ${(y0 + yon * 0.7).toFixed(2)} L ${xb.toFixed(2)} ${y0}`;
    }).join(" ");
    g = /* @__PURE__ */ jsxs9("g", { children: [
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} ${-h} ${z(-h, -1, false)} L ${w / 2} ${-h + 1.6} Q ${w / 2 + 0.8} ${-h / 2} ${w / 2} -1.6 L ${w / 2} 0 ${z(0, 1, true)} L ${-w / 2} -1.6 Q ${-w / 2 - 0.8} ${-h / 2} ${-w / 2} ${-h + 1.6} Z`, fill: c1, stroke: O, strokeWidth: sw, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h + 0.2, width: w, height: 1.4, fill: "#e8e8ec", opacity: 0.8 }),
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -1.6, width: w, height: 1.4, fill: "#e8e8ec", opacity: 0.8 }),
      /* @__PURE__ */ jsx9("ellipse", { cx: 0, cy: -h * 0.4, rx: w * 0.3, ry: h * 0.17, fill: c2, stroke: O, strokeWidth: sw * 0.6 }),
      [[-1.6, -h * 0.44], [1.2, -h * 0.36], [0, -h * 0.47]].map(([cx, cy], i) => /* @__PURE__ */ jsx9("ellipse", { cx, cy, rx: 1.6, ry: 1.1, fill: "#f2c860", stroke: "#b8862a", strokeWidth: sw * 0.5, transform: `rotate(${i * 40 - 20} ${cx} ${cy})` }, i)),
      /* @__PURE__ */ jsx9("rect", { x: -w * 0.34, y: -h * 0.8, width: w * 0.68, height: h * 0.14, rx: 1, fill: c2 }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w * 0.36} ${-h * 0.95} Q ${-w * 0.42} ${-h * 0.5} ${-w * 0.3} ${-h * 0.08}`, stroke: "#ffffff", strokeWidth: 1.1, opacity: 0.5, fill: "none" })
    ] });
  } else if (tur === "kola" || tur === "su") {
    const kola = tur === "kola";
    const sivi = kola ? "#3a1a12" : "#cfe6f4";
    g = /* @__PURE__ */ jsxs9("g", { children: [
      /* @__PURE__ */ jsx9("path", { d: `M -1.5 ${-h} L 1.5 ${-h} L 1.6 ${-h + 2.2} L -1.6 ${-h + 2.2} Z`, fill: kola ? "#d8302a" : "#2a6ad8", stroke: O, strokeWidth: sw }),
      /* @__PURE__ */ jsx9("path", { d: `M -1.4 ${-h + 2.2} L 1.4 ${-h + 2.2} L 1.6 ${-h + 5} Q ${w / 2} ${-h + 9} ${w / 2} ${-h + 12} L ${w / 2} -1.2 Q ${w / 2} 0 ${w / 2 - 1.2} 0 L ${-w / 2 + 1.2} 0 Q ${-w / 2} 0 ${-w / 2} -1.2 L ${-w / 2} ${-h + 12} Q ${-w / 2} ${-h + 9} -1.6 ${-h + 5} Z`, fill: sivi, opacity: kola ? 0.95 : 0.55, stroke: O, strokeWidth: sw, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h * 0.58, width: w, height: h * 0.22, fill: kola ? "#d8302a" : "#3a8ad8" }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} ${-h * 0.46} Q 0 ${-h * 0.53} ${w / 2} ${-h * 0.44}`, stroke: "#ffffff", strokeWidth: 0.9, fill: "none" }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w * 0.28} ${-h + 7} L ${-w * 0.3} -2`, stroke: "#ffffff", strokeWidth: 0.9, opacity: 0.5 }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} -2 L ${w / 2} -2`, stroke: O, strokeWidth: sw * 0.6, opacity: 0.4 })
    ] });
  } else if (tur === "cay") {
    g = /* @__PURE__ */ jsxs9("g", { children: [
      /* @__PURE__ */ jsx9("ellipse", { cx: 0, cy: -0.3, rx: w * 0.85, ry: 0.9, fill: "#e8e4dc", stroke: O, strokeWidth: sw }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} ${-h} Q ${-w * 0.22} ${-h * 0.55} ${-w * 0.36} ${-h * 0.3} Q ${-w / 2} -1.2 ${-w * 0.3} -0.9 L ${w * 0.3} -0.9 Q ${w / 2} -1.2 ${w * 0.36} ${-h * 0.3} Q ${w * 0.22} ${-h * 0.55} ${w / 2} ${-h} Z`, fill: "#a8360e", opacity: 0.92, stroke: O, strokeWidth: sw, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w * 0.47} ${-h + 1.1} L ${-w * 0.47} ${-h + 1.1} Z`, fill: "#f2efe8", opacity: 0.7 }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w * 0.3} ${-h + 2} Q ${-w * 0.16} ${-h * 0.5} ${-w * 0.24} ${-h * 0.3}`, stroke: "#ffffff", strokeWidth: 0.8, opacity: 0.55, fill: "none" })
    ] });
  } else if (tur === "cikolata") {
    const c2 = ["#5a2a8a", "#8a2a2a", "#2a4a8a", "#c88a2a", "#3a2418", "#c83a6a"][k];
    g = /* @__PURE__ */ jsxs9("g", { children: [
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 0.4, fill: c2, stroke: O, strokeWidth: sw }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} ${-h} L ${-w / 2 + 1.6} ${-h} L ${-w / 2 + 1.6} 0 L ${-w / 2} 0 Z M ${w / 2 - 1.6} ${-h} L ${w / 2} ${-h} L ${w / 2} 0 L ${w / 2 - 1.6} 0 Z`, fill: "#d8d8e0", opacity: 0.85 }),
      /* @__PURE__ */ jsx9("rect", { x: -w * 0.25, y: -h * 0.7, width: w * 0.5, height: h * 0.4, rx: 0.6, fill: "#f4e8c8" }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2 + 2} ${-h + 0.6} L ${w / 2 - 2} ${-h + 0.6}`, stroke: "#ffffff", strokeWidth: 0.5, opacity: 0.5 })
    ] });
  } else if (tur === "enerji") {
    const c2 = ["#1a1a1e", "#2a6ad8", "#e8302a", "#2a9a4a", "#e8c42a", "#e8e8ec"][k];
    g = /* @__PURE__ */ jsxs9("g", { children: [
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h + 0.8, width: w, height: h - 1.4, fill: c2, stroke: O, strokeWidth: sw }),
      /* @__PURE__ */ jsx9("ellipse", { cx: 0, cy: -h + 0.8, rx: w / 2 - 0.3, ry: 0.6, fill: "#c8ccd0", stroke: O, strokeWidth: sw * 0.6 }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} -0.6 Q 0 0.4 ${w / 2} -0.6`, fill: "#a8acb0", stroke: O, strokeWidth: sw * 0.6 }),
      /* @__PURE__ */ jsx9("path", { d: `M ${-w / 2} ${-h * 0.35} L ${w / 2} ${-h * 0.62}`, stroke: k === 4 ? "#1a1a1e" : "#7affc0", strokeWidth: 1.4 }),
      /* @__PURE__ */ jsx9("rect", { x: -w * 0.32, y: -h + 2, width: 0.8, height: h - 3.5, fill: "#ffffff", opacity: 0.35 })
    ] });
  } else if (tur === "biskuvi") {
    const c2 = PAKET[k];
    g = /* @__PURE__ */ jsxs9("g", { children: [
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 0.5, fill: c2, stroke: O, strokeWidth: sw }),
      /* @__PURE__ */ jsx9("circle", { cx: 0, cy: -h * 0.45, r: w * 0.3, fill: "#d8a060", stroke: "#8a5a28", strokeWidth: sw * 0.6 }),
      [[-0.8, -h * 0.47], [0.9, -h * 0.42], [0, -h * 0.5]].map(([cx, cy], i) => /* @__PURE__ */ jsx9("circle", { cx, cy, r: 0.35, fill: "#5a3418" }, i)),
      /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h * 0.92, width: w, height: h * 0.12, fill: "#ffffff", opacity: 0.75 })
    ] });
  } else {
    g = /* @__PURE__ */ jsx9("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 0.6, fill: PAKET[k], stroke: O, strokeWidth: sw });
  }
  return /* @__PURE__ */ jsxs9("g", { transform: tr, children: [
    golge ? /* @__PURE__ */ jsx9("ellipse", { cx: 0, cy: 0, rx: w * 0.55, ry: Math.max(0.6, w * 0.12), fill: "#000", opacity: 0.22 }) : null,
    g
  ] });
};

// ../../../dizi-studio/src/studio/rig/rakun.tsx
import { Fragment as Fragment5, jsx as jsx10, jsxs as jsxs10 } from "react/jsx-runtime";
var OUT2 = "#1f1a17";
var KURK = "#8d867e";
var KURK_K = "#6c655e";
var KARIN = "#c2bbb1";
var MASKE = "#1e1b19";
var BEYAZ = "#f1eee8";
var PATI = "#3b3633";
var HALKA_K = "#2c2826";
var lerp = (a2, b2, k) => [a2[0] + (b2[0] - a2[0]) * k, a2[1] + (b2[1] - a2[1]) * k];
var rotP = (p, c2, deg) => {
  const r = deg * Math.PI / 180, dx = p[0] - c2[0], dy = p[1] - c2[1];
  return [c2[0] + dx * Math.cos(r) - dy * Math.sin(r), c2[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};
var Kol = ({ a: a2, b: b2, w0 = 10, w1 = 7, kavra = false, aci }) => {
  const dx = b2[0] - a2[0], dy = b2[1] - a2[1], L = Math.max(1, Math.hypot(dx, dy)), nx = -dy / L, ny = dx / L;
  const p = (pt, w) => `${(pt[0] + nx * w).toFixed(1)} ${(pt[1] + ny * w).toFixed(1)}`;
  const m = [(a2[0] + b2[0]) / 2 + nx * 1.5, (a2[1] + b2[1]) / 2 + ny * 1.5];
  const ang = aci ?? Math.atan2(dy, dx) * 180 / Math.PI;
  return /* @__PURE__ */ jsxs10("g", { children: [
    /* @__PURE__ */ jsx10("path", { d: `M ${p(a2, w0 / 2)} Q ${p(m, (w0 + w1) / 4 + 1)} ${p(b2, w1 / 2)} L ${p(b2, -w1 / 2)} Q ${p(m, -(w0 + w1) / 4 - 1)} ${p(a2, -w0 / 2)} Z`, fill: KURK, stroke: OUT2, strokeWidth: 2.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsxs10("g", { transform: `translate(${b2[0].toFixed(1)} ${b2[1].toFixed(1)}) rotate(${(ang - 90).toFixed(1)})`, children: [
      /* @__PURE__ */ jsx10("path", { d: kavra ? "M -6 -2 Q -7 6 -3 8 Q 0 10 3 8 Q 7 6 6 -2 Z" : "M -6 -2 Q -8 8 -4 11 Q -2 13 0 11 Q 2 13 4 11 Q 8 8 6 -2 Z", fill: PATI, stroke: OUT2, strokeWidth: 2, strokeLinejoin: "round" }),
      kavra ? null : /* @__PURE__ */ jsx10("path", { d: "M -2 6 L -2 10 M 2 6 L 2 10", stroke: "#57504b", strokeWidth: 1 })
    ] })
  ] });
};
var RakunYan = ({ t, adim, kirp, kuyruk, uid, agiz, kucak }) => {
  const nefes = Math.sin(t * 2.4) * 0.8;
  const ph = adim * Math.PI * 2;
  const bob = Math.abs(Math.sin(ph)) * 2.2;
  const bacak = (hx, faz, on, uzak) => {
    const a2 = Math.sin(ph + faz * Math.PI * 2) * (adim ? 20 : 0);
    const kalk = adim ? Math.max(0, Math.cos(ph + faz * Math.PI * 2)) * 7 : 0;
    const hy = -42, L = 40;
    const r = a2 * Math.PI / 180;
    const fx = hx + Math.sin(r) * L, fy = hy + Math.cos(r) * L - kalk;
    const diz = [hx + Math.sin(r) * L * 0.5 + (on ? 4 : -4), hy + Math.cos(r) * L * 0.5];
    return /* @__PURE__ */ jsxs10("g", { opacity: uzak ? 1 : 1, children: [
      /* @__PURE__ */ jsx10("path", { d: `M ${hx - 9} ${hy - 6} Q ${diz[0] - 6} ${diz[1]} ${fx - 4} ${fy - 3} L ${fx + 5} ${fy - 3} Q ${diz[0] + 6} ${diz[1]} ${hx + 9} ${hy - 6} Z`, fill: uzak ? KURK_K : KURK, stroke: OUT2, strokeWidth: 2.5, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx10("path", { d: `M ${fx - 6} ${fy - 4} Q ${fx - 7} ${fy + 1} ${fx - 2} ${fy + 1} L ${fx + 9} ${fy + 1} Q ${fx + 10} ${fy - 3} ${fx + 5} ${fy - 5} Z`, fill: PATI, stroke: OUT2, strokeWidth: 2, strokeLinejoin: "round" })
    ] }, `${hx}${faz}`);
  };
  const kid = `rkyk-${uid}`;
  const kuyrukD = "M -78 -74 C -110 -82 -150 -76 -178 -58 C -194 -48 -196 -36 -186 -34 C -160 -40 -126 -52 -96 -54 C -88 -56 -80 -60 -76 -64 Z";
  return /* @__PURE__ */ jsxs10("g", { transform: `translate(0 ${-bob})`, children: [
    /* @__PURE__ */ jsx10("defs", { children: /* @__PURE__ */ jsx10("clipPath", { id: kid, children: /* @__PURE__ */ jsx10("path", { d: kuyrukD }) }) }),
    bacak(48, 0.75, true, true),
    bacak(-46, 0.25, false, true),
    /* @__PURE__ */ jsxs10("g", { transform: `rotate(${kuyruk * 0.8} -78 -70)`, children: [
      /* @__PURE__ */ jsx10("path", { d: kuyrukD, fill: KURK }),
      /* @__PURE__ */ jsxs10("g", { clipPath: `url(#${kid})`, children: [
        [-100, -122, -144, -166].map((x, i) => /* @__PURE__ */ jsx10("path", { d: `M ${x} -100 L ${x + 10} -100 L ${x + 4} -20 L ${x - 6} -20 Z`, fill: HALKA_K }, i)),
        /* @__PURE__ */ jsx10("path", { d: "M -200 -100 L -178 -100 L -184 -20 L -206 -20 Z", fill: HALKA_K })
      ] }),
      /* @__PURE__ */ jsx10("path", { d: kuyrukD, fill: "none", stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" })
    ] }),
    /* @__PURE__ */ jsx10("path", { d: `M -84 -58 C -92 -86 -60 ${-110 - nefes} -18 ${-108 - nefes} C 20 -106 52 -94 70 -78 C 82 -66 80 -50 66 -42 C 40 -32 0 -34 -40 -36 C -66 -38 -82 -44 -84 -58 Z`, fill: KURK, stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx10("path", { d: "M -40 -40 C 0 -38 40 -36 62 -46 C 50 -40 20 -36 -10 -37 Z", fill: KARIN, opacity: 0.8 }),
    /* @__PURE__ */ jsx10("g", { stroke: KURK_K, strokeWidth: 2, strokeLinecap: "round", opacity: 0.7, children: /* @__PURE__ */ jsx10("path", { d: "M -50 -96 l -3 -4 M -20 -104 l 0 -5 M 14 -100 l 2 -5 M 44 -88 l 3 -4" }) }),
    bacak(-46, 0.75, false, false),
    bacak(48, 0.25, true, false),
    kucak && kucak.length ? /* @__PURE__ */ jsx10("g", { transform: "translate(128 -50) rotate(-8)", children: /* @__PURE__ */ jsx10(Urun, { tur: kucak[0], x: 0, y: 14, s: 2.2 }) }) : null,
    /* @__PURE__ */ jsxs10("g", { transform: `translate(0 ${nefes * 0.4})`, children: [
      /* @__PURE__ */ jsx10("path", { d: "M 72 -96 Q 76 -116 88 -112 Q 92 -100 86 -92 Z", fill: BEYAZ, stroke: OUT2, strokeWidth: 2.5, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx10("path", { d: "M 77 -98 Q 80 -110 86 -107 Q 87 -100 84 -95 Z", fill: MASKE }),
      /* @__PURE__ */ jsx10("path", { d: `M 62 -86 Q 66 -104 90 -100 Q 112 -96 124 -80 L 136 ${-72 + agiz * 2} Q 138 -66 132 -64 L 112 ${-58 + agiz * 4} Q 86 -50 70 -58 Q 58 -66 62 -86 Z`, fill: KURK, stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx10("path", { d: "M 90 -94 Q 104 -92 112 -82 Q 106 -86 92 -88 Z", fill: BEYAZ }),
      /* @__PURE__ */ jsx10("path", { d: "M 86 -86 Q 100 -90 114 -78 Q 116 -70 108 -70 Q 96 -72 84 -74 Q 78 -80 86 -86 Z", fill: MASKE }),
      /* @__PURE__ */ jsx10("ellipse", { cx: 103, cy: -80, rx: 3.8, ry: 3.8 * (1 - kirp), fill: "#0b0908" }),
      kirp < 0.5 ? /* @__PURE__ */ jsx10("circle", { cx: 104.5, cy: -81.5, r: 1.3, fill: "#ffffff" }) : null,
      /* @__PURE__ */ jsx10("path", { d: "M 112 -70 Q 124 -70 134 -66 Q 126 -60 112 -62 Z", fill: BEYAZ }),
      /* @__PURE__ */ jsx10("ellipse", { cx: 135, cy: -70, rx: 4.5, ry: 3.5, fill: MASKE }),
      agiz > 0.05 ? /* @__PURE__ */ jsx10("path", { d: `M 116 -61 Q 126 ${-58 + agiz * 6} 132 -62`, stroke: "#2a1010", strokeWidth: 2 + agiz * 3, fill: "none", strokeLinecap: "round" }) : null,
      /* @__PURE__ */ jsx10("g", { stroke: "#ece8e2", strokeWidth: 1, opacity: 0.7, children: /* @__PURE__ */ jsx10("path", { d: "M 128 -68 L 148 -74 M 128 -66 L 148 -64" }) })
    ] })
  ] });
};
var Rakun = ({ x, y, s = 1, frame, durus = "otur", bak = 0, ayna = false, uid = "rk", poz = {} }) => {
  const t = frame / 30;
  const kirp0 = (() => {
    const p = (t + 0.7) % 3.7;
    return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0;
  })();
  const el = Math.max(0, Math.min(1, poz.el ?? 0)), fp = Math.max(0, Math.min(1, poz.facepalm ?? 0)), uz = Math.max(0, Math.min(1, poz.uzan ?? 0));
  const agiz = Math.max(0, Math.min(1, poz.agiz ?? 0));
  const kucak = poz.kucak && poz.kucak.length ? poz.kucak : null;
  const kirp = Math.max(kirp0, poz.gozKapa ?? 0, fp > 0.6 ? 1 : 0);
  const nefes = Math.sin(t * 2.4) * 1.2;
  const kulak = Math.max(0, Math.sin(t * 0.9 + 1.3) - 0.92) * 60;
  const kuyruk = Math.sin(t * 1.3) * 7;
  const kokla = agiz > 0.05 ? 0 : Math.max(0, Math.sin(t * 5.2)) * (Math.sin(t * 0.7) > 0.6 ? 1.6 : 0);
  if (durus === "dort") {
    return /* @__PURE__ */ jsx10("g", { transform: `translate(${x} ${y}) scale(${ayna ? -s : s} ${s})`, children: /* @__PURE__ */ jsx10(RakunYan, { t, adim: poz.adim ?? 0, kirp, kuyruk, uid, agiz, kucak: kucak ?? void 0 }) });
  }
  const omuz = durus === "omuz";
  const ayakta = durus === "ayakta";
  const lift = ayakta ? 34 : 0;
  const bx = bak * 6;
  const clipK = `rkq-${uid}`;
  const govA = omuz ? -7 : 0;
  const tB = (p) => {
    const q = rotP(p, [0, 0], govA);
    return [q[0], q[1] - nefes * 0.5 - lift];
  };
  const basA = bak * 6 + (poz.kafa ?? 0) + 7 * fp;
  const tH = (p) => {
    const q = rotP(p, [0, -118], basA);
    return [q[0] + bx, q[1] - nefes * 0.7 - lift];
  };
  const omzL = tB([-22, -82]), omzR = tB([22, -82]);
  let patiL = tB(omuz ? [-24, -8] : [-10, -58]), patiR = tB(omuz ? [14, -8] : [10, -58]);
  if (kucak) {
    patiL = lerp(patiL, tB([-17, -64]), 1);
    patiR = lerp(patiR, tB([17, -66]), 1);
  }
  if (uz > 0) {
    patiL = lerp(patiL, tB([-30, -172]), uz);
    patiR = lerp(patiR, tB([30, -172]), uz);
  }
  if (el > 0) {
    const sal = Math.sin(t * 9) * 9 * el;
    patiR = lerp(patiR, [44 + sal, -150 - lift], el);
  }
  if (fp > 0) patiL = lerp(patiL, tH([-6, -146]), fp);
  const orta = Math.max(0, Math.min(1, poz.orta ?? 0));
  if (orta > 0) patiR = lerp(patiR, [40, -150 - lift], orta);
  const kollarOnde = el > 0.3 || fp > 0.3 || uz > 0.3 || orta > 0.3;
  const kollar = /* @__PURE__ */ jsxs10("g", { children: [
    /* @__PURE__ */ jsx10(Kol, { a: omzL, b: patiL, kavra: !!kucak && fp < 0.3, aci: fp > 0.5 ? -40 : void 0 }),
    /* @__PURE__ */ jsx10(Kol, { a: omzR, b: patiR, kavra: !!kucak && el < 0.3, aci: el > 0.5 ? -100 + Math.sin(t * 9) * 12 : void 0 })
  ] });
  const yigin = [[-12, -50, -14], [12, -52, 12], [0, -60, -4], [-4, -46, 6], [-15, -68, 18], [14, -72, -16]];
  const kucakN = kucak ? /* @__PURE__ */ jsx10("g", { children: kucak.slice(0, 6).map((u, i) => {
    const [px, py, a2] = yigin[i];
    const q = tB([px, py]);
    return /* @__PURE__ */ jsx10(Urun, { tur: u, v: i + 1, x: q[0], y: q[1], s: u === "kola" || u === "su" ? 2.4 : 3.2, a: a2 }, i);
  }) }) : null;
  return /* @__PURE__ */ jsxs10("g", { transform: `translate(${x} ${y}) scale(${ayna ? -s : s} ${s})`, children: [
    /* @__PURE__ */ jsx10("defs", { children: /* @__PURE__ */ jsx10("clipPath", { id: clipK, children: /* @__PURE__ */ jsx10("path", { d: omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z` }) }) }),
    ayakta ? /* @__PURE__ */ jsx10("g", { children: [-1, 1].map((k) => /* @__PURE__ */ jsxs10("g", { children: [
      /* @__PURE__ */ jsx10("path", { d: `M ${k * 6} ${-30 - lift + 14} Q ${k * 26} ${-18} ${k * 18} -6 L ${k * 8} -6 Q ${k * 6} -20 ${k * 2} ${-26 - lift + 14} Z`, fill: KURK_K, stroke: OUT2, strokeWidth: 2.5, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx10("path", { d: `M ${k * 6} -8 Q ${k * 4} 1 ${k * 12} 1 L ${k * 26} 1 Q ${k * 28} -5 ${k * 20} -8 Z`, fill: PATI, stroke: OUT2, strokeWidth: 2, strokeLinejoin: "round" })
    ] }, k)) }) : null,
    /* @__PURE__ */ jsxs10("g", { transform: `translate(0 ${-lift * 0.6}) rotate(${kuyruk} 18 -24)`, children: [
      /* @__PURE__ */ jsx10("path", { d: omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`, fill: KURK }),
      /* @__PURE__ */ jsxs10("g", { clipPath: `url(#${clipK})`, children: [
        (omuz ? [0, 20, 40, 60, 80, 100] : [-30, -50, -70, -90, -110]).map(
          (k, i) => omuz ? /* @__PURE__ */ jsx10("path", { d: `M 0 ${k} Q 40 ${k + 14} 90 ${k + 4} L 90 ${k + 10} Q 40 ${k + 22} 0 ${k + 9} Z`, fill: HALKA_K }, i) : /* @__PURE__ */ jsx10("path", { d: `M 10 ${k + 30} Q 50 ${k + 10} 100 ${k - 20} L 100 ${k - 11} Q 50 ${k + 18} 10 ${k + 39} Z`, fill: HALKA_K }, i)
        ),
        omuz ? /* @__PURE__ */ jsx10("path", { d: "M 10 108 L 60 108 L 60 130 L 10 130 Z", fill: HALKA_K }) : /* @__PURE__ */ jsx10("path", { d: "M 56 -112 L 96 -112 L 96 -130 L 56 -130 Z", fill: HALKA_K })
      ] }),
      /* @__PURE__ */ jsx10("path", { d: omuz ? `M 22 -26 C 46 -18 56 14 52 56 C 50 90 40 116 30 124 C 18 116 22 88 24 58 C 26 26 18 2 8 -10 Z` : `M 22 -16 C 54 -22 84 -46 86 -84 C 88 -104 80 -118 70 -122 C 60 -108 64 -84 56 -64 C 46 -44 28 -36 14 -34 Z`, fill: "none", stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" })
    ] }),
    /* @__PURE__ */ jsxs10("g", { transform: `translate(0 ${-nefes * 0.5 - lift})${omuz ? " rotate(-7 0 0)" : ""}`, children: [
      ayakta ? null : /* @__PURE__ */ jsxs10(Fragment5, { children: [
        /* @__PURE__ */ jsx10("ellipse", { cx: -22, cy: -16, rx: 18, ry: 16, fill: KURK_K, stroke: OUT2, strokeWidth: 3 }),
        /* @__PURE__ */ jsx10("ellipse", { cx: 22, cy: -16, rx: 18, ry: 16, fill: KURK_K, stroke: OUT2, strokeWidth: 3 })
      ] }),
      /* @__PURE__ */ jsx10("path", { d: `M ${-34 - nefes * 0.4} -4 C ${-44 - nefes} -44 -34 -84 -18 -98 L 18 -98 C 34 -84 ${44 + nefes} -44 ${34 + nefes * 0.4} -4 Q 0 6 ${-34 - nefes * 0.4} -4 Z`, fill: KURK, stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx10("path", { d: "M -18 -12 C -24 -40 -18 -72 0 -82 C 18 -72 24 -40 18 -12 Q 0 -4 -18 -12 Z", fill: KARIN, opacity: 0.85 }),
      /* @__PURE__ */ jsx10("g", { stroke: KURK_K, strokeWidth: 2, strokeLinecap: "round", opacity: 0.7, children: /* @__PURE__ */ jsx10("path", { d: "M -34 -40 l -4 3 M -36 -58 l -4 2 M 34 -40 l 4 3 M 36 -58 l 4 2 M -28 -76 l -3 3 M 28 -76 l 3 3" }) }),
      omuz ? /* @__PURE__ */ jsxs10("g", { fill: PATI, stroke: OUT2, strokeWidth: 2.5, strokeLinejoin: "round", children: [
        /* @__PURE__ */ jsx10("path", { d: "M -36 -6 q -6 12 0 20 q 4 2 6 -2 q 3 4 7 1 q 3 -2 2 -6 q 4 -2 2 -8 Z" }),
        /* @__PURE__ */ jsx10("path", { d: "M 34 -6 q 6 12 0 20 q -4 2 -6 -2 q -3 4 -7 1 q -3 -2 -2 -6 q -4 -2 -2 -8 Z" })
      ] }) : ayakta ? null : /* @__PURE__ */ jsx10("path", { d: "M -38 -2 q -4 8 2 10 l 24 0 q 4 -6 -2 -10 Z M 38 -2 q 4 8 -2 10 l -24 0 q -4 -6 2 -10 Z", fill: PATI, stroke: OUT2, strokeWidth: 2.5, strokeLinejoin: "round" })
    ] }),
    kucakN,
    kollarOnde ? null : kollar,
    /* @__PURE__ */ jsxs10("g", { transform: `translate(${bx} ${-nefes * 0.7 - lift}) rotate(${basA} 0 -118)`, children: [
      [-1, 1].map((k) => /* @__PURE__ */ jsxs10("g", { transform: `rotate(${k > 0 ? kulak : -kulak * 0.4} ${k * 24} -146)`, children: [
        /* @__PURE__ */ jsx10("path", { d: `M ${k * 14} -150 Q ${k * 22} -176 ${k * 34} -170 Q ${k * 42} -156 ${k * 36} -140 Z`, fill: BEYAZ, stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx10("path", { d: `M ${k * 19} -150 Q ${k * 25} -166 ${k * 32} -163 Q ${k * 36} -154 ${k * 33} -145 Z`, fill: MASKE })
      ] }, k)),
      /* @__PURE__ */ jsx10("path", { d: "M -42 -116 Q -46 -144 -24 -156 Q 0 -164 24 -156 Q 46 -144 42 -116 L 48 -104 L 36 -104 L 40 -96 Q 22 -88 0 -86 Q -22 -88 -40 -96 L -36 -104 L -48 -104 Z", fill: KURK, stroke: OUT2, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx10("path", { d: "M -38 -104 Q -24 -92 0 -90 Q 24 -92 38 -104 Q 22 -98 0 -98 Q -22 -98 -38 -104 Z", fill: BEYAZ, opacity: 0.8 }),
      /* @__PURE__ */ jsx10("path", { d: "M -30 -136 Q -16 -148 -4 -138 Q -16 -136 -30 -130 Z M 30 -136 Q 16 -148 4 -138 Q 16 -136 30 -130 Z", fill: BEYAZ }),
      /* @__PURE__ */ jsx10("path", { d: "M -5 -156 Q 0 -158 5 -156 L 4 -122 L -4 -122 Z", fill: KURK_K }),
      /* @__PURE__ */ jsx10("path", { d: "M -40 -120 Q -36 -136 -20 -134 Q -8 -132 -4 -122 Q -6 -112 -16 -110 Q -30 -108 -40 -120 Z M 40 -120 Q 36 -136 20 -134 Q 8 -132 4 -122 Q 6 -112 16 -110 Q 30 -108 40 -120 Z", fill: MASKE }),
      [-1, 1].map((k) => /* @__PURE__ */ jsxs10("g", { children: [
        /* @__PURE__ */ jsx10("ellipse", { cx: k * 18 + bx * 0.3, cy: -122, rx: 5.5, ry: 5.5 * (1 - kirp), fill: "#0b0908" }),
        kirp < 0.5 ? /* @__PURE__ */ jsx10("circle", { cx: k * 18 + bx * 0.3 + 1.8, cy: -124, r: 1.8, fill: "#ffffff" }) : null,
        kirp > 0.3 ? /* @__PURE__ */ jsx10("path", { d: fp > 0.6 ? `M ${k * 18 - 6} -124 Q ${k * 18} -119 ${k * 18 + 6} -124` : `M ${k * 18 - 6} -122 Q ${k * 18} -119 ${k * 18 + 6} -122`, stroke: "#8a8078", strokeWidth: fp > 0.6 ? 2.6 : 2, fill: "none" }) : null
      ] }, `g${k}`)),
      /* @__PURE__ */ jsx10("path", { d: "M -14 -116 Q -10 -102 0 -98 Q 10 -102 14 -116 Q 6 -122 0 -122 Q -6 -122 -14 -116 Z", fill: BEYAZ, stroke: OUT2, strokeWidth: 2 }),
      /* @__PURE__ */ jsxs10("g", { transform: `translate(0 ${-kokla})`, children: [
        /* @__PURE__ */ jsx10("ellipse", { cx: 0, cy: -108, rx: 6, ry: 4.5, fill: MASKE }),
        /* @__PURE__ */ jsx10("circle", { cx: -2, cy: -110, r: 1.4, fill: "#ffffff", opacity: 0.6 })
      ] }),
      agiz > 0.05 ? /* @__PURE__ */ jsxs10("g", { children: [
        /* @__PURE__ */ jsx10("path", { d: `M -7 -100 Q 0 ${-99 + 10 * agiz} 7 -100 Q 0 -97 -7 -100 Z`, fill: "#2a1010", stroke: OUT2, strokeWidth: 1.6, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx10("path", { d: `M -4 ${-99 + 6 * agiz} Q 0 ${-97 + 8.5 * agiz} 4 ${-99 + 6 * agiz}`, stroke: "#d87a86", strokeWidth: 2 + 2 * agiz, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx10("path", { d: `M -3 -100.5 L -2.4 -98.6 M 3 -100.5 L 2.4 -98.6`, stroke: "#f4f0e8", strokeWidth: 1.2 })
      ] }) : /* @__PURE__ */ jsx10("path", { d: "M 0 -104 L 0 -100 M -4 -98 Q 0 -96 4 -98", stroke: OUT2, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx10("g", { stroke: "#ece8e2", strokeWidth: 1, opacity: 0.7, children: /* @__PURE__ */ jsx10("path", { d: "M -8 -104 L -30 -108 M -8 -102 L -28 -100 M 8 -104 L 30 -108 M 8 -102 L 28 -100" }) })
    ] }),
    kollarOnde ? kollar : null,
    orta > 0.6 ? /* @__PURE__ */ jsx10(ElAnatomik, { x: patiR[0], y: patiR[1] + 14, aci: -90, u: 30, poz: "orta", ten: "#5c5862", golge: "#45414c", tirnak: "#3a3640", cizgiRenk: "#1c1a20", detay: 1 }) : null
  ] });
};

// ../../../dizi-studio/src/studio/rig/koruyucu.tsx
import { jsx as jsx11, jsxs as jsxs11 } from "react/jsx-runtime";
var SW2 = 4;
var KoruyucuBas = ({ look, dx, uid, pose }) => {
  const k = look.koruyucu;
  if (!k) return null;
  const sx = dx * 0.4;
  const f = k.filtre ?? 1;
  const sirt = !!pose.sirt;
  const kap = `M ${200 + sx} 48 C ${306 + sx} 48 ${330 + sx} 124 ${328 + sx} 204 C ${327 + sx} 262 ${318 + sx} 300 ${300 + sx * 0.5} 330
    Q 318 352 312 366 Q 200 384 88 366 Q 82 352 ${100 + sx * 0.5} 330 C ${82 + sx} 300 ${73 + sx} 262 ${72 + sx} 204 C ${70 + sx} 124 ${94 + sx} 48 ${200 + sx} 48 Z`;
  const viz = `M ${128 + dx} 152 C ${130 + dx} 124 ${166 + dx} 116 ${200 + dx} 116 C ${234 + dx} 116 ${270 + dx} 124 ${272 + dx} 152
    L ${275 + dx} 250 C ${275 + dx} 286 ${244 + dx} 302 ${200 + dx} 302 C ${156 + dx} 302 ${125 + dx} 286 ${125 + dx} 250 Z`;
  const fx = 200 + f * 76 + dx * 1.15, fy = 286;
  const filtreArkada = sirt || f * dx < -14;
  const Filtre = () => /* @__PURE__ */ jsxs11("g", { children: [
    /* @__PURE__ */ jsx11("ellipse", { cx: fx - f * 10, cy: fy - 4, rx: 22, ry: 26, fill: "#24272b", stroke: OUT, strokeWidth: 3 }),
    /* @__PURE__ */ jsx11("circle", { cx: fx, cy: fy, r: 31, fill: "#2c3035", stroke: OUT, strokeWidth: SW2 }),
    /* @__PURE__ */ jsx11("circle", { cx: fx, cy: fy, r: 24, fill: "#383c42", stroke: "#1a1c1f", strokeWidth: 2.5 }),
    [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsx11("circle", { cx: fx + 13 * Math.cos(i * 1.047), cy: fy + 13 * Math.sin(i * 1.047), r: 3, fill: "#15171a" }, i)),
    /* @__PURE__ */ jsx11("circle", { cx: fx, cy: fy, r: 4, fill: "#15171a" }),
    /* @__PURE__ */ jsx11("path", { d: `M ${fx - 22} ${fy - 14} A 26 26 0 0 1 ${fx + 6} ${fy - 25}`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.22, fill: "none", strokeLinecap: "round" })
  ] });
  const bug = Math.max(0, Math.min(1, pose.maskeBugu ?? 0));
  const yan = Math.max(0, Math.min(1, pose.vizorYansima ?? 0));
  const ki = pose.vizorKisi;
  return /* @__PURE__ */ jsxs11("g", { children: [
    /* @__PURE__ */ jsxs11("defs", { children: [
      /* @__PURE__ */ jsx11("clipPath", { id: `kv-${uid}`, children: /* @__PURE__ */ jsx11("path", { d: viz }) }),
      /* @__PURE__ */ jsxs11("linearGradient", { id: `kvg-${uid}`, x1: "0", y1: "116", x2: "0", y2: "302", gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx11("stop", { offset: "0", stopColor: k.vizor ?? "#15191d" }),
        /* @__PURE__ */ jsx11("stop", { offset: "0.55", stopColor: "#1d2227" }),
        /* @__PURE__ */ jsx11("stop", { offset: "1", stopColor: "#2a3036" })
      ] }),
      /* @__PURE__ */ jsxs11("radialGradient", { id: `kb-${uid}`, cx: 200 + dx, cy: 300, r: 120, gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx11("stop", { offset: "0", stopColor: "#e8ecee", stopOpacity: 0.62 }),
        /* @__PURE__ */ jsx11("stop", { offset: "0.55", stopColor: "#d8dde0", stopOpacity: 0.3 }),
        /* @__PURE__ */ jsx11("stop", { offset: "1", stopColor: "#d8dde0", stopOpacity: 0 })
      ] })
    ] }),
    filtreArkada ? /* @__PURE__ */ jsx11("g", { transform: `translate(${f * (sirt ? 8 : 18)} 0)`, children: /* @__PURE__ */ jsx11(Filtre, {}) }) : null,
    /* @__PURE__ */ jsx11("path", { d: kap, fill: k.renk, stroke: OUT, strokeWidth: SW2, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx11("path", { d: `M ${290 + sx} 80 C ${338 + sx} 150 ${330 + sx} 290 ${296 + sx * 0.5} 334 Q 318 352 312 366 L 340 366 L 340 60 Z`, fill: k.golge, opacity: 0.55 }),
    /* @__PURE__ */ jsx11("path", { d: `M ${104 + sx} 120 C ${84 + sx} 180 ${86 + sx} 270 ${110 + sx * 0.5} 330`, stroke: k.golge, strokeWidth: 10, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx11("ellipse", { cx: 156 + sx, cy: 84, rx: 40, ry: 16, fill: "#ffffff", opacity: 0.2, transform: `rotate(-24 ${156 + sx} 84)` }),
    /* @__PURE__ */ jsx11("path", { d: `M ${116 + sx * 0.6} 330 Q 150 346 170 358 M ${284 + sx * 0.6} 330 Q 250 346 230 358`, stroke: k.golge, strokeWidth: 4, opacity: 0.6, fill: "none", strokeLinecap: "round" }),
    sirt ? /* @__PURE__ */ jsxs11("g", { children: [
      /* @__PURE__ */ jsx11("path", { d: `M ${200 + sx} 50 Q ${204 + sx} 200 200 372`, stroke: k.bant, strokeWidth: 14, fill: "none", opacity: 0.95 }),
      /* @__PURE__ */ jsx11("path", { d: `M ${200 + sx} 50 Q ${204 + sx} 200 200 372`, stroke: OUT, strokeWidth: 1.5, fill: "none", opacity: 0.35, strokeDasharray: "2 10" }),
      [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsx11("path", { d: `M ${146 + i * 22 + sx * 0.5} 300 q 3 14 0 26`, stroke: k.golge, strokeWidth: 3, opacity: 0.6, fill: "none" }, i))
    ] }) : /* @__PURE__ */ jsxs11("g", { children: [
      /* @__PURE__ */ jsx11("path", { d: viz, fill: `url(#kvg-${uid})` }),
      /* @__PURE__ */ jsxs11("g", { clipPath: `url(#kv-${uid})`, children: [
        /* @__PURE__ */ jsx11("path", { d: `M ${150 + dx * 1.3} 124 L ${196 + dx * 1.3} 120 L ${186 + dx * 1.3} 150 L ${142 + dx * 1.3} 156 Z`, fill: "#fff4d2", opacity: 0.36 }),
        /* @__PURE__ */ jsx11("path", { d: `M ${214 + dx * 1.3} 119 L ${252 + dx * 1.3} 122 L ${246 + dx * 1.3} 146 L ${208 + dx * 1.3} 144 Z`, fill: "#fff4d2", opacity: 0.26 }),
        /* @__PURE__ */ jsx11("path", { d: `M ${124 + dx} 200 C ${170 + dx} 186 ${230 + dx} 186 ${278 + dx} 200`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.12, fill: "none" }),
        yan > 0.01 && ki ? (
          // karşıdaki kişinin yansıması: küçük, balık gözü gibi eğri (yanlara doğru genişler), soluk
          /* @__PURE__ */ jsxs11("g", { opacity: 0.6 * yan, transform: `translate(${200 + dx * 1.2 + (ki.x ?? 0)} 236) scale(1 0.86)`, children: [
            /* @__PURE__ */ jsx11("path", { d: "M -15 -8 Q -24 10 -21 34 L 21 34 Q 24 10 15 -8 Z", fill: ki.ust }),
            /* @__PURE__ */ jsx11("path", { d: "M -21 34 L -25 50 L 25 50 L 21 34 Z", fill: ki.alt }),
            /* @__PURE__ */ jsx11("ellipse", { cx: 0, cy: -22, rx: 11, ry: 13, fill: ki.ten }),
            /* @__PURE__ */ jsx11("path", { d: "M -13 -20 Q -15 -40 0 -38 Q 15 -40 13 -20 Q 16 0 18 12 L 10 6 Q 12 -14 9 -26 Q 0 -30 -9 -26 Q -12 -14 -10 6 L -18 12 Q -16 0 -13 -20 Z", fill: ki.sac })
          ] })
        ) : null,
        bug > 0.01 ? /* @__PURE__ */ jsx11("path", { d: `M ${120 + dx} 236 Q ${200 + dx} ${300 - 120 * bug} ${280 + dx} 236 L ${280 + dx} 310 L ${120 + dx} 310 Z`, fill: `url(#kb-${uid})`, opacity: 0.35 + 0.65 * bug }) : null
      ] }),
      /* @__PURE__ */ jsx11("path", { d: viz, fill: "none", stroke: "#1c1e21", strokeWidth: 11 }),
      /* @__PURE__ */ jsx11("path", { d: viz, fill: "none", stroke: OUT, strokeWidth: 3 }),
      /* @__PURE__ */ jsx11("path", { d: `M ${116 + dx} 160 C ${112 + dx} 210 ${114 + dx} 262 ${134 + dx} 298`, stroke: k.bant, strokeWidth: 8, fill: "none", opacity: 0.9 }),
      /* @__PURE__ */ jsx11("path", { d: `M ${284 + dx} 160 C ${288 + dx} 210 ${286 + dx} 262 ${266 + dx} 298`, stroke: k.bant, strokeWidth: 8, fill: "none", opacity: 0.9 }),
      !filtreArkada ? /* @__PURE__ */ jsx11(Filtre, {}) : null
    ] })
  ] });
};
var KoruyucuGovde = ({ look, sirt }) => {
  if (look.outfit.type !== "koruyucu" || !look.koruyucu) return null;
  const k = look.koruyucu;
  return /* @__PURE__ */ jsxs11("g", { children: [
    sirt ? /* @__PURE__ */ jsxs11("g", { children: [
      /* @__PURE__ */ jsx11("path", { d: "M 200 352 V 612", stroke: k.bant, strokeWidth: 14 }),
      /* @__PURE__ */ jsx11("path", { d: "M 132 404 Q 200 396 268 404", stroke: k.bant, strokeWidth: 12, fill: "none" })
    ] }) : /* @__PURE__ */ jsxs11("g", { children: [
      /* @__PURE__ */ jsx11("path", { d: "M 204 352 V 614", stroke: k.golge, strokeWidth: 6, opacity: 0.6 }),
      /* @__PURE__ */ jsx11("path", { d: "M 198 350 V 612", stroke: k.bant, strokeWidth: 15 }),
      /* @__PURE__ */ jsx11("path", { d: "M 198 350 V 612", stroke: "#ffffff", strokeWidth: 2, opacity: 0.25, strokeDasharray: "14 9" })
    ] }),
    /* @__PURE__ */ jsx11("path", { d: "M 166 352 L 120 372 M 234 352 L 280 372", stroke: k.bant, strokeWidth: 11, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx11("path", { d: "M 128 430 q 22 18 18 52 M 272 430 q -22 18 -18 52", stroke: k.golge, strokeWidth: 5, opacity: 0.55, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx11("path", { d: "M 140 560 q 26 -10 44 6 M 260 560 q -26 -10 -44 6 M 150 590 q 20 -6 34 4 M 250 590 q -20 -6 -34 4", stroke: k.golge, strokeWidth: 4, opacity: 0.5, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx11("path", { d: "M 150 380 Q 140 470 150 540", stroke: "#ffffff", strokeWidth: 7, opacity: 0.14, fill: "none", strokeLinecap: "round" })
  ] });
};
var KoruyucuBacak = ({ look, side }) => {
  if (look.outfit.type !== "koruyucu" || !look.koruyucu) return null;
  const k = look.koruyucu;
  const x0 = side < 0 ? 146 : 204, x1 = side < 0 ? 196 : 256;
  const m = (x0 + x1) / 2;
  return /* @__PURE__ */ jsxs11("g", { children: [
    /* @__PURE__ */ jsx11("path", { d: `M ${x0 + 6} 760 q ${(x1 - x0) / 2 - 6} 12 ${x1 - x0 - 12} 0 M ${x0 + 8} 784 q ${(x1 - x0) / 2 - 8} 10 ${x1 - x0 - 16} 0`, stroke: k.golge, strokeWidth: 4, opacity: 0.55, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx11("path", { d: `M ${x0 - 2} 896 L ${x1 + 2} 896 L ${x1 + 2} 950 L ${x0 - 2} 950 Z`, fill: look.outfit.shoes, stroke: OUT, strokeWidth: 3 }),
    /* @__PURE__ */ jsx11("path", { d: `M ${x0 - 3} 880 L ${x1 + 3} 880 L ${x1 + 3} 900 L ${x0 - 3} 900 Z`, fill: k.bant, stroke: OUT, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx11("path", { d: `M ${m - 14} 912 v 30`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.12 })
  ] });
};

// ../../../dizi-studio/src/studio/rig/tekinsiz.tsx
import { jsx as jsx12, jsxs as jsxs12 } from "react/jsx-runtime";
var YUZ = "M 114 150 Q 112 250 140 286 Q 170 312 200 312 Q 230 312 260 286 Q 288 250 286 150 Q 280 90 200 90 Q 120 90 114 150 Z";
var KAFA = "M 113 168 Q 104 78 200 66 Q 296 78 287 168 Z";
var TekinsizBas = ({ look, dx, uid, pose }) => {
  const k = look.tekinsiz;
  if (!k) return null;
  const skin = look.skin, shade = look.skinShade;
  const gk = k.gozKapak ?? 0.12, gb = k.gozBuyuk ?? 1.32, bb = k.bebek ?? 0.14, gf = k.gozFark ?? 4, ag = k.agizGen ?? 90, ky = k.kasY ?? 36;
  const lx = Math.max(-1, Math.min(1, pose.lookX ?? 0)), ly = Math.max(-1, Math.min(1, pose.lookY ?? 0));
  const cene = Math.max(0, Math.min(1, pose.cene ?? 0));
  const yut = Math.max(0, Math.min(1, pose.yutkun ?? 0));
  const AY = 248;
  const ac = cene * 54;
  const gozR = 22 * gb;
  const Goz = ({ cx, cy, sag }) => {
    const ix = cx + lx * gozR * 0.36, iy = cy + ly * gozR * 0.3;
    const ir = gozR * 0.46;
    const kap = cy - gozR + gozR * 2 * gk;
    return /* @__PURE__ */ jsxs12("g", { children: [
      /* @__PURE__ */ jsx12("defs", { children: /* @__PURE__ */ jsx12("clipPath", { id: `tg${sag ? "r" : "l"}-${uid}`, children: /* @__PURE__ */ jsx12("ellipse", { cx, cy, rx: gozR, ry: gozR * 0.98 }) }) }),
      /* @__PURE__ */ jsx12("ellipse", { cx, cy: cy + 1.5, rx: gozR + 5, ry: gozR + 4, fill: shade, opacity: 0.32 }),
      /* @__PURE__ */ jsx12("ellipse", { cx, cy, rx: gozR, ry: gozR * 0.98, fill: "#fbf8f2", stroke: OUT, strokeWidth: 3.2 }),
      /* @__PURE__ */ jsxs12("g", { clipPath: `url(#tg${sag ? "r" : "l"}-${uid})`, children: [
        /* @__PURE__ */ jsx12("ellipse", { cx: cx + 3, cy: cy + gozR * 0.55, rx: gozR * 1.1, ry: gozR * 0.6, fill: "#dcd8d0", opacity: 0.55 }),
        /* @__PURE__ */ jsx12("circle", { cx: ix, cy: iy, r: ir, fill: look.iris }),
        /* @__PURE__ */ jsx12("circle", { cx: ix, cy: iy, r: ir, fill: "none", stroke: "#1a120c", strokeWidth: 2.4, opacity: 0.8 }),
        /* @__PURE__ */ jsx12("circle", { cx: ix, cy: iy, r: ir * 0.72, fill: "none", stroke: "#ffffff", strokeWidth: 1.2, opacity: 0.12 }),
        /* @__PURE__ */ jsx12("circle", { cx: ix, cy: iy, r: Math.max(1.2, ir * bb), fill: "#060404" }),
        /* @__PURE__ */ jsx12("circle", { cx: ix - ir * 0.38, cy: iy - ir * 0.4, r: ir * 0.13, fill: "#ffffff", opacity: 0.85 }),
        /* @__PURE__ */ jsx12("path", { d: `M ${cx - gozR - 4} ${cy - gozR - 4} L ${cx + gozR + 4} ${cy - gozR - 4} L ${cx + gozR + 4} ${kap} Q ${cx} ${kap - gozR * 0.34} ${cx - gozR - 4} ${kap} Z`, fill: skin })
      ] }),
      /* @__PURE__ */ jsx12("path", { d: `M ${cx - gozR * 0.98} ${kap + 2} Q ${cx} ${kap - gozR * 0.34} ${cx + gozR * 0.98} ${kap + 2}`, stroke: OUT, strokeWidth: 3.6, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx12("path", { d: `M ${cx - gozR * 0.8} ${cy + gozR * 0.66} Q ${cx} ${cy + gozR * 1.05} ${cx + gozR * 0.8} ${cy + gozR * 0.66}`, stroke: "#c98a80", strokeWidth: 2.2, fill: "none", opacity: 0.7 })
    ] });
  };
  const x0 = 200 - ag + dx * 0.6, x1 = 200 + ag + dx * 0.6, xm = 200 + dx * 1.05;
  const ust = `M ${x0} ${AY - 8} Q ${(x0 + xm) / 2} ${AY + 3} ${xm} ${AY} Q ${(x1 + xm) / 2} ${AY + 3} ${x1} ${AY - 8}`;
  const f\u0131rca = `M ${x0} ${AY - 8} Q ${(x0 + xm) / 2} ${AY + 1.5} ${xm} ${AY - 2.2} Q ${(x1 + xm) / 2} ${AY + 1.5} ${x1} ${AY - 8} Q ${(x1 + xm) / 2} ${AY + 5.5} ${xm} ${AY + 2.6} Q ${(x0 + xm) / 2} ${AY + 5.5} ${x0} ${AY - 8} Z`;
  const alt = `M ${x0} ${AY - 8 + ac * 0.25} Q ${(x0 + xm) / 2} ${AY + 3 + ac} ${xm} ${AY + ac} Q ${(x1 + xm) / 2} ${AY + 3 + ac} ${x1} ${AY - 8 + ac * 0.25}`;
  const dis = k.dis ?? "kare";
  const DN = 13, DW = (x1 - x0) * 0.84 / DN;
  const egriY = (x, a2) => {
    const u = (x - x0) / (x1 - x0);
    return AY - 8 + a2 * 0.25 + (11 + 0.75 * a2) * Math.sin(Math.PI * u);
  };
  return /* @__PURE__ */ jsxs12("g", { children: [
    /* @__PURE__ */ jsxs12("defs", { children: [
      /* @__PURE__ */ jsx12("clipPath", { id: `tkalt-${uid}`, children: /* @__PURE__ */ jsx12("rect", { x: 60, y: AY - 4, width: 280, height: 200 }) }),
      /* @__PURE__ */ jsx12("clipPath", { id: `tkust-${uid}`, children: /* @__PURE__ */ jsx12("rect", { x: 60, y: -40, width: 280, height: AY - 4 + 40 }) }),
      /* @__PURE__ */ jsxs12("radialGradient", { id: `tkg-${uid}`, cx: "0.5", cy: "0.42", r: "0.62", children: [
        /* @__PURE__ */ jsx12("stop", { offset: "0.55", stopColor: skin, stopOpacity: 0 }),
        /* @__PURE__ */ jsx12("stop", { offset: "1", stopColor: shade, stopOpacity: 0.5 })
      ] })
    ] }),
    /* @__PURE__ */ jsx12("path", { d: KAFA, fill: skin, stroke: OUT, strokeWidth: 4 }),
    /* @__PURE__ */ jsxs12("g", { clipPath: `url(#tkust-${uid})`, children: [
      /* @__PURE__ */ jsx12("path", { d: YUZ, fill: skin, stroke: OUT, strokeWidth: 4 }),
      /* @__PURE__ */ jsx12("path", { d: YUZ, fill: `url(#tkg-${uid})` })
    ] }),
    /* @__PURE__ */ jsx12("path", { d: KAFA, fill: `url(#tkg-${uid})` }),
    /* @__PURE__ */ jsx12("path", { d: `M 116 166 Q 200 160 284 166`, stroke: skin, strokeWidth: 10 }),
    ac > 0.5 ? /* @__PURE__ */ jsxs12("g", { children: [
      /* @__PURE__ */ jsx12("path", { d: `M ${x0} ${AY - 8} Q ${(x0 + xm) / 2} ${AY + 3} ${xm} ${AY} Q ${(x1 + xm) / 2} ${AY + 3} ${x1} ${AY - 8} L ${x1} ${AY - 8 + ac * 0.25} Q ${(x1 + xm) / 2} ${AY + 3 + ac} ${xm} ${AY + ac} Q ${(x0 + xm) / 2} ${AY + 3 + ac} ${x0} ${AY - 8 + ac * 0.25} Z`, fill: "#2a0e0c", stroke: OUT, strokeWidth: 3 }),
      dis === "kare" ? /* @__PURE__ */ jsx12("g", { children: Array.from({ length: DN }, (_, i) => {
        const x = x0 + (x1 - x0) * 0.08 + i * DW;
        const yu = egriY(x + DW / 2, 0) - 1.5, ya = egriY(x + DW / 2, ac) + 1.5;
        const h = Math.min(DW * 0.92, Math.max(2, ac * 0.36));
        return /* @__PURE__ */ jsxs12("g", { children: [
          /* @__PURE__ */ jsx12("rect", { x: x + 0.8, y: yu, width: DW - 1.6, height: h, fill: "#f4f2ea", stroke: "#6a625a", strokeWidth: 1.2 }),
          /* @__PURE__ */ jsx12("rect", { x: x + 0.8, y: ya - h, width: DW - 1.6, height: h, fill: "#ecebe2", stroke: "#6a625a", strokeWidth: 1.2 })
        ] }, i);
      }) }) : null,
      /* @__PURE__ */ jsx12("ellipse", { cx: xm, cy: AY + ac * 0.62, rx: ag * 0.5, ry: ac * 0.18, fill: "#120404", opacity: 0.6 })
    ] }) : null,
    /* @__PURE__ */ jsxs12("g", { transform: `translate(0 ${ac})`, clipPath: `url(#tkalt-${uid})`, children: [
      /* @__PURE__ */ jsx12("path", { d: YUZ, fill: skin, stroke: OUT, strokeWidth: 4 }),
      /* @__PURE__ */ jsx12("path", { d: YUZ, fill: `url(#tkg-${uid})` })
    ] }),
    ac > 0.5 ? /* @__PURE__ */ jsx12("path", { d: alt, stroke: OUT, strokeWidth: 3.4, fill: "none", strokeLinecap: "round" }) : null,
    [160, 240].map((cx, i) => /* @__PURE__ */ jsx12("path", { d: `M ${cx + dx - 24} ${160 - ky + 6 - (i ? gf : 0)} Q ${cx + dx} ${160 - ky - 10 - (i ? gf : 0)} ${cx + dx + 24} ${160 - ky + 6 - (i ? gf : 0)}`, stroke: "#3a2a22", strokeWidth: 5.5, fill: "none", strokeLinecap: "round" }, i)),
    /* @__PURE__ */ jsx12(Goz, { cx: 160 + dx, cy: 198, sag: false }),
    /* @__PURE__ */ jsx12(Goz, { cx: 240 + dx, cy: 198 - gf, sag: true }),
    /* @__PURE__ */ jsx12("path", { d: `M ${200 + dx * 1.15} 206 Q ${206 + dx * 1.2} 226 ${210 + dx * 1.2} 232 Q ${200 + dx * 1.2} 238 ${190 + dx * 1.2} 232`, stroke: OUT, strokeWidth: 3, fill: "none", strokeLinecap: "round", opacity: 0.75 }),
    /* @__PURE__ */ jsx12("ellipse", { cx: 194 + dx * 1.2, cy: 233, rx: 2.6, ry: 1.8, fill: OUT, opacity: 0.5 }),
    /* @__PURE__ */ jsx12("ellipse", { cx: 207 + dx * 1.2, cy: 233, rx: 2.6, ry: 1.8, fill: OUT, opacity: 0.5 }),
    k.filtrum === false ? /* @__PURE__ */ jsx12("ellipse", { cx: 200 + dx * 1.1, cy: 241, rx: 18, ry: 4, fill: "#ffffff", opacity: 0.07 }) : null,
    ac <= 0.5 ? /* @__PURE__ */ jsx12("path", { d: f\u0131rca, fill: OUT }) : /* @__PURE__ */ jsx12("path", { d: ust, stroke: OUT, strokeWidth: 3.4, fill: "none", strokeLinecap: "round" }),
    yut > 0.01 ? /* @__PURE__ */ jsx12("path", { d: `M ${186 + dx * 0.5} ${318 + 8 * yut} q 14 ${6 + 4 * yut} 28 0`, stroke: shade, strokeWidth: 4, fill: "none", opacity: 0.7 * yut }) : null
  ] });
};
var TekinsizGovde = ({ look }) => {
  const k = look.tekinsiz;
  if (!k) return null;
  const out = look.outfit;
  return /* @__PURE__ */ jsxs12("g", { children: [
    k.kayikDugme ? /* @__PURE__ */ jsxs12("g", { children: [
      /* @__PURE__ */ jsx12("path", { d: "M 176 326 L 200 348 L 166 356 Z", fill: out.topShade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx12("path", { d: "M 200 600 L 200 646 L 252 626 L 252 608 Z", fill: out.top, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx12("path", { d: "M 200 600 L 200 646", stroke: OUT, strokeWidth: 2.5, opacity: 0.6 }),
      [372, 432, 492, 552, 612].map((y, i) => /* @__PURE__ */ jsxs12("g", { children: [
        /* @__PURE__ */ jsx12("circle", { cx: 207, cy: y + 30, r: 4.2, fill: "#f2f4f6", stroke: OUT, strokeWidth: 1.6 }),
        /* @__PURE__ */ jsx12("path", { d: `M 196 ${y + 4} l 10 0`, stroke: OUT, strokeWidth: 1.4, opacity: 0.5 }),
        i < 4 ? /* @__PURE__ */ jsx12("path", { d: `M 206 ${y + 34} q 18 10 34 4`, stroke: out.topShade, strokeWidth: 3, fill: "none", opacity: 0.7 }) : null
      ] }, y))
    ] }) : null,
    k.kapaliCep ? /* @__PURE__ */ jsxs12("g", { children: [
      /* @__PURE__ */ jsx12("rect", { x: 232, y: 392, width: 40, height: 46, rx: 3, fill: out.top, stroke: OUT, strokeWidth: 2.4 }),
      /* @__PURE__ */ jsx12("rect", { x: 235, y: 395, width: 34, height: 40, rx: 2, fill: "none", stroke: out.topShade, strokeWidth: 1.4, strokeDasharray: "3 3" })
    ] }) : null
  ] });
};

// ../../../dizi-studio/src/studio/rig/donem80.tsx
import { jsx as jsx13, jsxs as jsxs13 } from "react/jsx-runtime";
var SW3 = 4;
var GOVDE = "M 128 340 Q 200 320 272 340 Q 290 360 282 470 L 268 628 Q 200 644 132 628 L 118 470 Q 110 360 128 340 Z";
var Pestamal = ({ look }) => {
  const o = look.outfit, sh = look.skinShade, kil = look.hair.color;
  const zemin = o.bottom ?? "#c8433a", cizgi = o.accent ?? "#f2ece0";
  const kumas = "M 112 600 Q 200 616 288 600 L 298 792 Q 200 810 102 792 Z";
  return /* @__PURE__ */ jsxs13("g", { children: [
    /* @__PURE__ */ jsx13("path", { d: "M 150 352 Q 176 362 194 356 M 206 356 Q 224 362 250 352", stroke: sh, strokeWidth: 3.5, fill: "none", opacity: 0.6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx13("path", { d: "M 136 420 Q 158 462 196 446 M 204 446 Q 242 462 264 420", stroke: sh, strokeWidth: 5, fill: "none", opacity: 0.75, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx13("path", { d: "M 140 448 Q 168 468 196 452 L 196 446 Q 158 462 136 420 Z M 260 448 Q 232 468 204 452 L 204 446 Q 242 462 264 420 Z", fill: sh, opacity: 0.35 }),
    /* @__PURE__ */ jsx13("circle", { cx: 170, cy: 438, r: 5, fill: sh, opacity: 0.85 }),
    /* @__PURE__ */ jsx13("circle", { cx: 230, cy: 438, r: 5, fill: sh, opacity: 0.85 }),
    look.kil ? /* @__PURE__ */ jsxs13("g", { stroke: kil, strokeWidth: 2.4, fill: "none", strokeLinecap: "round", opacity: 0.62, children: [
      [[186, 382], [198, 372], [210, 384], [192, 398], [206, 402], [180, 414], [214, 418], [198, 426], [160, 404], [238, 404], [150, 392], [248, 390]].map(([x, y], i) => /* @__PURE__ */ jsx13("path", { d: `M ${x} ${y} q ${i % 2 ? 4 : -4} -6 ${i % 2 ? 8 : -2} -2` }, i)),
      /* @__PURE__ */ jsx13("path", { d: "M 134 346 l -3 -8 M 144 342 l -1 -9 M 256 342 l 1 -9 M 266 346 l 3 -8" })
    ] }) : null,
    /* @__PURE__ */ jsx13("path", { d: kumas, fill: zemin, stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx13("clipPath", { id: "pestKlip", children: /* @__PURE__ */ jsx13("path", { d: kumas }) }),
    /* @__PURE__ */ jsxs13("g", { clipPath: "url(#pestKlip)", children: [
      [124, 150, 176, 224, 250, 276].map((x, i) => /* @__PURE__ */ jsx13("path", { d: `M ${x} 596 L ${x + (x - 200) * 0.06} 812`, stroke: cizgi, strokeWidth: i % 3 === 1 ? 10 : 5, opacity: 0.85 }, i)),
      [640, 700, 760].map((y) => /* @__PURE__ */ jsx13("path", { d: `M 96 ${y} Q 200 ${y + 14} 304 ${y}`, stroke: cizgi, strokeWidth: 3, opacity: 0.5, fill: "none" }, y)),
      /* @__PURE__ */ jsx13("path", { d: "M 96 590 H 310 V 640 Q 200 660 96 640 Z", fill: "#000", opacity: 0.18 }),
      /* @__PURE__ */ jsx13("path", { d: "M 160 630 Q 150 700 168 792 M 232 640 Q 244 710 236 794", stroke: "#000", strokeWidth: 7, opacity: 0.14, fill: "none" })
    ] }),
    /* @__PURE__ */ jsx13("path", { d: "M 110 598 Q 200 616 290 598 L 291 616 Q 200 634 109 616 Z", fill: zemin, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx13("path", { d: "M 116 606 Q 200 622 284 606", stroke: cizgi, strokeWidth: 3, fill: "none", opacity: 0.7 }),
    /* @__PURE__ */ jsx13("path", { d: "M 246 612 Q 258 700 266 798", stroke: OUT, strokeWidth: 3, fill: "none", opacity: 0.55 }),
    /* @__PURE__ */ jsx13("path", { d: "M 238 606 q 12 10 22 4 q -4 14 -16 14 Z", fill: zemin, stroke: OUT, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx13("g", { stroke: cizgi, strokeWidth: 3, strokeLinecap: "round", opacity: 0.9, children: new Array(17).fill(0).map((_, i) => {
      const x = 108 + i * 11.5;
      const y = 792 + 9 * Math.sin((x - 102) / 196 * Math.PI);
      return /* @__PURE__ */ jsx13("path", { d: `M ${x} ${y} l ${i % 2 ? 1 : -1} 12` }, i);
    }) })
  ] });
};
var GobekKil = ({ look, g }) => /* @__PURE__ */ jsxs13("g", { children: [
  look.kil ? /* @__PURE__ */ jsxs13("g", { stroke: look.hair.color, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", opacity: 0.55, children: [
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => /* @__PURE__ */ jsx13("path", { d: `M ${200 + (i % 2 ? 3 : -3)} ${634 - i * 18} l ${i % 2 ? 3 : -3} -7` }, i)),
    /* @__PURE__ */ jsx13("path", { d: "M 176 520 q -3 -6 2 -9 M 224 522 q 3 -6 -2 -9 M 160 560 q -3 -6 2 -9 M 240 566 q 3 -6 -2 -9" })
  ] }) : null,
  /* @__PURE__ */ jsx13("path", { d: "M 196 646 q 4 6 8 0", stroke: OUT, strokeWidth: 3, fill: "none", strokeLinecap: "round" }),
  look.islakTen ? /* @__PURE__ */ jsxs13("g", { fill: "#ffffff", children: [
    /* @__PURE__ */ jsx13("ellipse", { cx: 156 - 6 * g, cy: 520, rx: 10, ry: 30, opacity: 0.32, transform: `rotate(16 ${156 - 6 * g} 520)` }),
    /* @__PURE__ */ jsx13("ellipse", { cx: 238, cy: 398, rx: 14, ry: 6, opacity: 0.28 }),
    /* @__PURE__ */ jsx13("ellipse", { cx: 150, cy: 360, rx: 12, ry: 5, opacity: 0.3 }),
    /* @__PURE__ */ jsx13("circle", { cx: 214, cy: 560, r: 3, opacity: 0.6 }),
    /* @__PURE__ */ jsx13("circle", { cx: 176, cy: 600, r: 2.5, opacity: 0.55 })
  ] }) : null
] });
var CeketDesen = ({ look }) => {
  const o = look.outfit;
  return /* @__PURE__ */ jsxs13("g", { clipPath: "url(#ceketDesenK)", children: [
    /* @__PURE__ */ jsx13("clipPath", { id: "ceketDesenK", children: /* @__PURE__ */ jsx13("path", { d: GOVDE }) }),
    look.desen === "kareli" ? /* @__PURE__ */ jsxs13("g", { children: [
      new Array(9).fill(0).map((_, i) => /* @__PURE__ */ jsx13("path", { d: `M ${116 + i * 22} 330 V 650`, stroke: o.accent ?? "#d8c8a0", strokeWidth: i % 2 ? 2.5 : 5, opacity: 0.42 }, `v${i}`)),
      new Array(15).fill(0).map((_, i) => /* @__PURE__ */ jsx13("path", { d: `M 100 ${344 + i * 22} H 300`, stroke: o.accent ?? "#d8c8a0", strokeWidth: i % 2 ? 2.5 : 5, opacity: 0.36 }, `h${i}`))
    ] }) : new Array(26).fill(0).map((_, i) => /* @__PURE__ */ jsx13("path", { d: `M ${114 + i * 7} 330 V 650`, stroke: o.topShade, strokeWidth: 2.5, opacity: 0.45 }, i))
  ] });
};
var Sapka = ({ look, dx }) => {
  const s = look.sapka;
  if (!s) return null;
  return /* @__PURE__ */ jsxs13("g", { transform: `translate(${dx * 0.8} 0)`, children: [
    /* @__PURE__ */ jsx13("path", { d: "M 134 112 Q 132 58 168 50 Q 200 62 232 50 Q 268 58 266 112 Z", fill: s.renk, stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx13("path", { d: "M 170 54 Q 200 72 230 54", stroke: "#000", strokeWidth: 3, opacity: 0.3, fill: "none" }),
    /* @__PURE__ */ jsx13("path", { d: "M 135 94 Q 200 104 265 94 L 266 112 Q 200 122 134 112 Z", fill: s.bant ?? "#2a2420" }),
    /* @__PURE__ */ jsx13("path", { d: "M 82 120 Q 200 96 318 120 Q 300 136 200 134 Q 100 136 82 120 Z", fill: s.renk, stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx13("path", { d: "M 150 64 Q 144 84 146 100", stroke: "#ffffff", strokeWidth: 4, opacity: 0.18, fill: "none" })
  ] });
};
var SirtBas = ({ look, skin }) => {
  const st = look.hair.style, hc = look.hair.color, hs = look.hair.shade;
  const uzun = ["longWavy", "longStraight", "braids", "perma", "kabarik", "curly", "ponytail", "bun", "hijab"].includes(st);
  return /* @__PURE__ */ jsxs13("g", { children: [
    /* @__PURE__ */ jsx13("rect", { x: 168, y: 290, width: 64, height: 60, fill: skin, stroke: OUT, strokeWidth: SW3 }),
    /* @__PURE__ */ jsx13("ellipse", { cx: 110, cy: 212, rx: 14, ry: 22, fill: skin, stroke: OUT, strokeWidth: SW3 }),
    /* @__PURE__ */ jsx13("ellipse", { cx: 290, cy: 212, rx: 14, ry: 22, fill: skin, stroke: OUT, strokeWidth: SW3 }),
    /* @__PURE__ */ jsx13("ellipse", { cx: 200, cy: 200, rx: 88, ry: 108, fill: skin, stroke: OUT, strokeWidth: SW3 }),
    /* @__PURE__ */ jsx13("path", { d: "M 108 220 Q 112 330 200 336 Q 288 330 292 220 Z", fill: skin }),
    /* @__PURE__ */ jsx13("path", { d: "M 128 250 Q 150 300 160 352 L 240 352 Q 250 300 272 250 Z", fill: skin }),
    /* @__PURE__ */ jsx13("path", { d: "M 132 262 Q 152 304 160 352 M 268 262 Q 248 304 240 352", stroke: OUT, strokeWidth: SW3, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx13("path", { d: "M 186 300 Q 200 306 214 300", stroke: "#00000022", strokeWidth: 4, fill: "none" }),
    st === "bald" ? /* @__PURE__ */ jsx13("ellipse", { cx: 176, cy: 150, rx: 30, ry: 18, fill: "#ffffff", opacity: 0.22 }) : null,
    st === "balding" && !look.sapka ? /* @__PURE__ */ jsxs13("g", { children: [
      /* @__PURE__ */ jsx13("path", { d: "M 112 176 Q 200 196 288 176 L 290 232 Q 200 256 110 232 Z", fill: hc, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx13("g", { stroke: hs, strokeWidth: 3, opacity: 0.5, children: [130, 152, 174, 196, 218, 240, 262].map((x) => /* @__PURE__ */ jsx13("path", { d: `M ${x} ${188 + Math.abs(x - 200) * -0.05} l 2 30` }, x)) }),
      /* @__PURE__ */ jsx13("ellipse", { cx: 186, cy: 140, rx: 34, ry: 20, fill: "#ffffff", opacity: 0.2 })
    ] }) : null,
    st !== "bald" && st !== "balding" && !uzun || st === "balding" && look.sapka ? /* @__PURE__ */ jsxs13("g", { children: [
      /* @__PURE__ */ jsx13("path", { d: look.sapka ? "M 112 196 Q 104 92 200 90 Q 296 92 288 196 Q 290 228 268 240 Q 200 252 132 240 Q 110 228 112 196 Z" : "M 112 196 Q 104 92 200 90 Q 296 92 288 196 Q 286 262 236 286 Q 200 276 164 286 Q 114 262 112 196 Z", fill: hc, stroke: OUT, strokeWidth: SW3 }),
      /* @__PURE__ */ jsx13("path", { d: "M 150 120 Q 200 104 250 120", stroke: hs, strokeWidth: 5, fill: "none", opacity: 0.6 }),
      /* @__PURE__ */ jsx13("g", { stroke: hs, strokeWidth: 4, fill: "none", opacity: 0.9, strokeLinecap: "round", children: [128, 150, 172, 194, 216, 238, 260].map((x, n) => /* @__PURE__ */ jsx13("path", { d: `M ${x + (x - 200) * 0.1} ${150 + n % 2 * 14} Q ${x} ${look.sapka ? 205 : 215} ${x + (200 - x) * 0.12} ${(look.sapka ? 238 : 268) - Math.abs(x - 200) * 0.2}` }, x)) }),
      /* @__PURE__ */ jsx13("path", { d: "M 120 236 Q 200 300 280 236", stroke: OUT, strokeWidth: 3, fill: "none", opacity: 0.25 })
    ] }) : null,
    uzun ? /* @__PURE__ */ jsxs13("g", { children: [
      st === "bun" ? /* @__PURE__ */ jsx13("circle", { cx: 200, cy: 118, r: 44, fill: hc, stroke: OUT, strokeWidth: SW3 }) : null,
      /* @__PURE__ */ jsx13("path", { d: st === "bun" || st === "ponytail" ? "M 110 200 Q 104 92 200 88 Q 296 92 290 200 Q 284 280 230 300 Q 200 292 170 300 Q 116 280 110 200 Z" : "M 108 200 Q 100 86 200 84 Q 300 86 292 200 Q 304 330 322 450 Q 262 478 200 470 Q 138 478 78 450 Q 96 330 108 200 Z", fill: hc, stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }),
      st === "ponytail" ? /* @__PURE__ */ jsx13("path", { d: "M 186 230 Q 170 330 196 420 Q 214 330 214 230 Z", fill: hc, stroke: OUT, strokeWidth: 3 }) : null,
      /* @__PURE__ */ jsx13("g", { stroke: hs, strokeWidth: 4, fill: "none", opacity: 0.55, children: /* @__PURE__ */ jsx13("path", { d: "M 150 120 Q 132 260 120 430 M 200 100 Q 196 280 200 460 M 250 120 Q 268 260 282 430" }) })
    ] }) : null,
    look.sapka ? /* @__PURE__ */ jsx13(Sapka, { look, dx: 0 }) : null
  ] });
};
var SirtGovde = ({ look, skin }) => {
  const o = look.outfit, sh = look.skinShade;
  const ciplak = o.type === "pestamal" || o.type === "atlet" || o.type === "badi" || o.type === "crop";
  const g = look.gobek ?? 0, w = 16 * g, d = 20 * g;
  return /* @__PURE__ */ jsxs13("g", { children: [
    /* @__PURE__ */ jsx13("path", { d: GOVDE, fill: ciplak ? skin : o.top, stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }),
    g > 0 ? /* @__PURE__ */ jsx13("path", { d: `M 122 466 C ${104 - w} 512 ${100 - w} 592 142 ${630 + d * 0.3} Q 200 ${650 + d * 0.4} 258 ${630 + d * 0.3} C ${300 + w} 592 ${296 + w} 512 278 466 Z`, fill: ciplak ? skin : o.top, stroke: OUT, strokeWidth: SW3 }) : null,
    g > 0 ? /* @__PURE__ */ jsx13("path", { d: `M 126 476 Q 200 500 274 476`, fill: "none" }) : null,
    ciplak ? /* @__PURE__ */ jsxs13("g", { stroke: sh, fill: "none", strokeLinecap: "round", children: [
      /* @__PURE__ */ jsx13("path", { d: "M 200 350 Q 196 470 200 600", strokeWidth: 4, opacity: 0.6 }),
      /* @__PURE__ */ jsx13("path", { d: "M 146 380 Q 160 440 186 432 M 254 380 Q 240 440 214 432", strokeWidth: 4, opacity: 0.55 }),
      g > 0 ? /* @__PURE__ */ jsx13("path", { d: `M ${116 - w * 0.6} 560 Q 136 580 150 566 M ${284 + w * 0.6} 560 Q 264 580 250 566`, strokeWidth: 4, opacity: 0.6 }) : null,
      look.kil ? /* @__PURE__ */ jsx13("path", { d: "M 140 360 l -2 -7 M 150 356 l -1 -7 M 250 356 l 1 -7 M 260 360 l 2 -7", stroke: look.hair.color, strokeWidth: 2.2, opacity: 0.6 }) : null,
      look.islakTen ? /* @__PURE__ */ jsx13("path", { d: "M 160 400 Q 170 470 166 540", stroke: "#ffffff", strokeWidth: 6, opacity: 0.22 }) : null
    ] }) : /* @__PURE__ */ jsx13("path", { d: "M 200 344 V 626", stroke: o.topShade, strokeWidth: 4, opacity: 0.6 }),
    o.type === "crop" ? /* @__PURE__ */ jsx13("path", { d: "M 132 340 Q 200 322 268 340 Q 290 372 280 462 Q 200 478 120 462 Q 110 372 132 340 Z", fill: o.top, stroke: OUT, strokeWidth: SW3 }) : null,
    o.type === "crop" && o.alt !== "sort" ? /* @__PURE__ */ jsx13("path", { d: "M 148 522 Q 200 532 252 522 Q 288 590 300 690 Q 200 712 100 690 Q 112 590 148 522 Z", fill: o.bottom ?? "#1e1c24", stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }) : null,
    o.type === "pestamal" ? /* @__PURE__ */ jsxs13("g", { children: [
      /* @__PURE__ */ jsx13("path", { d: "M 112 600 Q 200 616 288 600 L 298 792 Q 200 810 102 792 Z", fill: o.bottom ?? "#c8433a", stroke: OUT, strokeWidth: SW3, strokeLinejoin: "round" }),
      [124, 150, 176, 224, 250, 276].map((x, i) => /* @__PURE__ */ jsx13("path", { d: `M ${x} 604 L ${x + (x - 200) * 0.06} 800`, stroke: o.accent ?? "#f2ece0", strokeWidth: i % 3 === 1 ? 10 : 5, opacity: 0.85 }, i)),
      /* @__PURE__ */ jsx13("path", { d: "M 110 598 Q 200 616 290 598 L 291 616 Q 200 634 109 616 Z", fill: o.bottom ?? "#c8433a", stroke: OUT, strokeWidth: 3 }),
      /* @__PURE__ */ jsx13("path", { d: "M 96 590 H 310 V 640 Q 200 660 96 640 Z", fill: "#000", opacity: 0.15 })
    ] }) : null
  ] });
};

// ../../../dizi-studio/src/studio/rig/dugme.tsx
import { jsx as jsx14, jsxs as jsxs14 } from "react/jsx-runtime";
var SW4 = 4;
var SirtCanta = ({ look }) => {
  const c2 = look.sirtCanta;
  if (!c2) return null;
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("rect", { x: 84, y: 232, width: 232, height: 380, rx: 22, fill: c2.renk, stroke: OUT, strokeWidth: SW4 }),
    /* @__PURE__ */ jsx14("path", { d: "M 84 274 H 316", stroke: c2.kenar, strokeWidth: 10 }),
    /* @__PURE__ */ jsx14("rect", { x: 96, y: 244, width: 208, height: 22, rx: 8, fill: "#ffffff", opacity: 0.22 })
  ] });
};
var RIB = (x0, x1, y0, y1, c2, step = 12, op = 0.5) => new Array(Math.floor((x1 - x0) / step) + 1).fill(0).map((_, i) => /* @__PURE__ */ jsx14("path", { d: `M ${x0 + i * step} ${y0} V ${y1}`, stroke: c2, strokeWidth: 2, opacity: op }, i));
var TorsoDugme = ({ look, skin }) => {
  const o = look.outfit;
  const t = o.type;
  return /* @__PURE__ */ jsxs14("g", { children: [
    t === "pestamal" ? /* @__PURE__ */ jsx14(Pestamal, { look }) : null,
    look.desen ? /* @__PURE__ */ jsx14(CeketDesen, { look }) : null,
    t === "atlet" ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 150 334 L 174 336 Q 200 404 226 336 L 250 334 Q 252 404 284 446 L 268 628 Q 200 644 132 628 L 116 446 Q 148 404 150 334 Z", fill: o.top, stroke: OUT, strokeWidth: SW4, strokeLinejoin: "round" }),
      RIB(136, 264, 440, 620, o.topShade, 12, 0.55),
      /* @__PURE__ */ jsx14("path", { d: "M 252 352 Q 262 420 282 448", stroke: o.topShade, strokeWidth: 8, fill: "none", opacity: 0.6 }),
      /* @__PURE__ */ jsx14("path", { d: "M 192 366 q 4 -6 8 0 M 202 374 q 4 -6 8 0", stroke: look.hair.color, strokeWidth: 2.5, fill: "none", strokeLinecap: "round", opacity: 0.7 })
    ] }) : null,
    t === "kurye" ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 128 340 Q 200 322 272 340 Q 282 356 284 392 L 116 392 Q 118 356 128 340 Z", fill: o.accent ?? "#20262b", stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M 200 350 V 626", stroke: OUT, strokeWidth: 3, opacity: 0.7 }),
      /* @__PURE__ */ jsx14("path", { d: "M 205 352 V 624", stroke: "#cfd6da", strokeWidth: 2, strokeDasharray: "4 4", opacity: 0.7 }),
      /* @__PURE__ */ jsx14("path", { d: "M 120 500 L 280 500 L 278 524 L 122 524 Z", fill: "#e4eaee", stroke: OUT, strokeWidth: 3 }),
      /* @__PURE__ */ jsx14("path", { d: "M 124 506 L 276 506", stroke: "#ffffff", strokeWidth: 3, opacity: 0.9 }),
      /* @__PURE__ */ jsx14("path", { d: "M 140 572 h 40 M 220 572 h 40", stroke: OUT, strokeWidth: 3, opacity: 0.5 })
    ] }) : null,
    t === "tulum" ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 200 344 V 622", stroke: "#aeb4b6", strokeWidth: 3 }),
      /* @__PURE__ */ jsx14("rect", { x: 196, y: 366, width: 10, height: 22, rx: 4, fill: "#e0262e", stroke: OUT, strokeWidth: 2 }),
      /* @__PURE__ */ jsx14("rect", { x: 222, y: 404, width: 38, height: 44, rx: 4, fill: "none", stroke: "#b8bec0", strokeWidth: 3 }),
      /* @__PURE__ */ jsx14("path", { d: "M 220 404 H 262 L 260 418 H 222 Z", fill: o.topShade, stroke: "#b8bec0", strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx14("path", { d: "M 122 592 Q 200 604 278 592", stroke: "#b8bec0", strokeWidth: 3, fill: "none" }),
      new Array(14).fill(0).map((_, i) => /* @__PURE__ */ jsx14("path", { d: `M ${132 + i * 10} ${592 + Math.sin(i / 13 * Math.PI) * 6} v 12`, stroke: "#c4c9cb", strokeWidth: 2 }, i))
    ] }) : null,
    t === "oversize" ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 164 332 Q 200 360 236 332", stroke: o.topShade, strokeWidth: 11, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M 164 332 Q 200 360 236 332", stroke: OUT, strokeWidth: 2.5, fill: "none", opacity: 0.5, transform: "translate(0 7)" }),
      /* @__PURE__ */ jsx14("path", { d: "M 134 598 Q 200 612 266 598 L 268 628 Q 200 644 132 628 Z", fill: o.topShade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      RIB(142, 258, 604, 628, o.top, 10, 0.6),
      /* @__PURE__ */ jsx14("path", { d: "M 132 470 q 16 40 4 90 M 268 470 q -16 40 -4 90", stroke: o.topShade, strokeWidth: 5, fill: "none", strokeLinecap: "round" })
    ] }) : null,
    look.baski === "kedi" ? /* @__PURE__ */ jsxs14("g", { transform: "translate(200 478)", children: [
      [[-48, -62, 10], [52, -48, -14], [-56, 70, -8], [58, 78, 12]].map(([x, y, a2], i) => /* @__PURE__ */ jsxs14("g", { transform: `translate(${x} ${y}) rotate(${a2}) scale(0.9)`, opacity: 0.85, children: [
        /* @__PURE__ */ jsx14("ellipse", { cx: 0, cy: 4, rx: 7, ry: 6, fill: "#ffffff" }),
        [-7, -2.5, 2.5, 7].map((px, j) => /* @__PURE__ */ jsx14("circle", { cx: px, cy: -5 - (j === 1 || j === 2 ? 2 : 0), r: 2.6, fill: "#ffffff" }, j))
      ] }, i)),
      /* @__PURE__ */ jsx14("path", { d: "M -30 -8 L -26 -36 L -10 -20 Z M 30 -8 L 26 -36 L 10 -20 Z", fill: "#f2a25a", stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M -24 -14 L -23 -28 L -15 -20 Z M 24 -14 L 23 -28 L 15 -20 Z", fill: "#f7c6c0" }),
      /* @__PURE__ */ jsx14("ellipse", { cx: 0, cy: 4, rx: 34, ry: 28, fill: "#f2a25a", stroke: OUT, strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx14("path", { d: "M -8 -22 l 3 9 M 0 -24 v 10 M 8 -22 l -3 9", stroke: "#c8733a", strokeWidth: 3, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("ellipse", { cx: 0, cy: 14, rx: 16, ry: 11, fill: "#fff4e8" }),
      /* @__PURE__ */ jsx14("path", { d: "M -17 0 q 5 -5 10 0 M 7 0 q 5 -5 10 0", stroke: OUT, strokeWidth: 2.5, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M -3 8 L 3 8 L 0 12 Z", fill: "#e87a90" }),
      /* @__PURE__ */ jsx14("path", { d: "M 0 12 q -4 5 -8 2 M 0 12 q 4 5 8 2", stroke: OUT, strokeWidth: 1.8, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M -20 10 h -14 M -20 14 l -13 4 M 20 10 h 14 M 20 14 l 13 4", stroke: OUT, strokeWidth: 1.4, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("circle", { cx: -19, cy: 8, r: 3.5, fill: "#f08a8a", opacity: 0.6 }),
      /* @__PURE__ */ jsx14("circle", { cx: 19, cy: 8, r: 3.5, fill: "#f08a8a", opacity: 0.6 })
    ] }) : null,
    look.baski === "blob" ? /* @__PURE__ */ jsxs14("g", { transform: "translate(200 470)", children: [
      /* @__PURE__ */ jsx14("path", { d: "M -40 10 C -44 -30 -18 -52 0 -52 C 20 -52 44 -30 40 10 C 38 30 26 30 24 44 C 22 56 10 56 10 44 C 10 34 -2 34 -6 40 C -10 50 -24 48 -22 36 C -20 26 -38 32 -40 10 Z", fill: "#ff8fc4", stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx14("ellipse", { cx: -16, cy: -30, rx: 10, ry: 6, fill: "#ffffff", opacity: 0.6, transform: "rotate(-30 -16 -30)" }),
      /* @__PURE__ */ jsx14("circle", { cx: -12, cy: -6, r: 4.5, fill: OUT }),
      /* @__PURE__ */ jsx14("circle", { cx: 12, cy: -6, r: 4.5, fill: OUT }),
      /* @__PURE__ */ jsx14("path", { d: "M -9 8 Q 0 16 9 8", stroke: OUT, strokeWidth: 3, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M 54 -40 l 3 8 l 8 3 l -8 3 l -3 8 l -3 -8 l -8 -3 l 8 -3 Z M -58 -18 l 2 6 l 6 2 l -6 2 l -2 6 l -2 -6 l -6 -2 l 6 -2 Z", fill: "#fff5a8", stroke: OUT, strokeWidth: 1.5 })
    ] }) : null,
    look.baski === "vinn" ? /* @__PURE__ */ jsx14(VinnLogo, { x: 182, y: 440, s: 0.5 }) : null,
    look.baski === "cep" ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 222 400 H 258 V 440 Q 240 446 222 440 Z", fill: "none", stroke: OUT, strokeWidth: 2.5, opacity: 0.55 }),
      /* @__PURE__ */ jsx14("rect", { x: 236, y: 384, width: 7, height: 30, rx: 2, fill: "#2a4a8a", stroke: OUT, strokeWidth: 2 }),
      /* @__PURE__ */ jsx14("rect", { x: 235, y: 384, width: 9, height: 6, fill: "#c8ccd0" })
    ] }) : null,
    t === "pijama" ? /* @__PURE__ */ jsxs14("g", { children: [
      new Array(16).fill(0).map((_, i) => {
        const x = 140 + i % 4 * 40 + Math.floor(i / 4) % 2 * 20, y = 400 + Math.floor(i / 4) * 52;
        return i % 2 ? /* @__PURE__ */ jsx14("path", { d: `M ${x} ${y} a 7 7 0 1 0 8 -9 a 5 5 0 1 1 -8 9 Z`, fill: o.topShade, opacity: 0.8 }, i) : /* @__PURE__ */ jsx14("path", { d: `M ${x - 8} ${y} q 0 -8 8 -8 q 4 -6 10 0 q 7 0 6 8 Z`, fill: "#ffffff", opacity: 0.75 }, i);
      }),
      /* @__PURE__ */ jsx14("path", { d: "M 200 352 V 624", stroke: o.topShade, strokeWidth: 3 }),
      [400, 460, 520, 580].map((y, i) => /* @__PURE__ */ jsx14("circle", { cx: 206, cy: y, r: 6, fill: i === 2 && look.dugmeRenk ? look.dugmeRenk : "#ffffff", stroke: OUT, strokeWidth: 2 }, y)),
      /* @__PURE__ */ jsx14("path", { d: "M 222 410 H 258 V 446 Q 240 452 222 446 Z", fill: "none", stroke: o.topShade, strokeWidth: 3 })
    ] }) : null,
    look.belCantasi ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 136 348 L 262 560", stroke: "#1e1e22", strokeWidth: 14 }),
      /* @__PURE__ */ jsx14("rect", { x: 186, y: 420, width: 92, height: 56, rx: 22, fill: look.belCantasi, stroke: OUT, strokeWidth: 4, transform: "rotate(-28 232 448)" }),
      /* @__PURE__ */ jsx14("path", { d: "M 196 440 L 268 402", stroke: "#d8d8d8", strokeWidth: 3, strokeDasharray: "5 4", transform: "rotate(0)" })
    ] }) : null,
    look.leke ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 156 452 q 14 -10 26 2 q 8 14 -6 20 q -18 4 -20 -22 Z", fill: "#cdb07a", opacity: 0.55 }),
      /* @__PURE__ */ jsx14("path", { d: "M 228 404 q 10 -6 16 4 q 2 10 -10 10 q -10 -2 -6 -14 Z", fill: "#b8925a", opacity: 0.45 }),
      /* @__PURE__ */ jsx14("circle", { cx: 214, cy: 560, r: 6, fill: "#c8503a", opacity: 0.5 })
    ] }) : null,
    look.kil && t === "atlet" ? /* @__PURE__ */ jsxs14("g", { stroke: look.hair.color, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", opacity: 0.7, children: [
      /* @__PURE__ */ jsx14("path", { d: "M 134 344 l -3 -7 M 142 340 l -1 -8 M 258 340 l 1 -8 M 266 344 l 3 -7" }),
      /* @__PURE__ */ jsx14("path", { d: "M 184 360 q 4 -6 8 0 M 196 350 q 4 -6 8 0 M 208 360 q 4 -6 8 0 M 190 372 q 4 -6 8 0 M 204 372 q 4 -6 8 0" })
    ] }) : null,
    look.rozet ? /* @__PURE__ */ jsx14(Rozet, { x: 244, y: 396, r: 22, simge: look.rozet.simge, renk: look.rozet.renk }) : null,
    look.kirisik ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 146 400 q 14 20 6 44 M 236 430 q -10 24 4 46 M 160 540 q 22 -10 40 6 M 214 586 q 14 -16 34 -8", stroke: OUT, strokeWidth: 2.5, fill: "none", opacity: 0.28, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("ellipse", { cx: 170, cy: 496, rx: 22, ry: 12, fill: "#8a8274", opacity: 0.22 }),
      /* @__PURE__ */ jsx14("ellipse", { cx: 244, cy: 566, rx: 16, ry: 10, fill: "#8a8274", opacity: 0.2 })
    ] }) : null
  ] });
};
var Gobek = ({ look, skin, uid }) => {
  const g = look.gobek ?? 0;
  if (g <= 0) return null;
  const o = look.outfit;
  const w = 16 * g, d = 20 * g;
  const Po = `M 122 466 C ${104 - w} 512 ${100 - w} 592 ${142} ${630 + d * 0.3} Q 200 ${650 + d * 0.4} 258 ${630 + d * 0.3} C ${300 + w} 592 ${296 + w} 512 278 466`;
  const P3 = `${Po} Z`;
  const pest = o.type === "pestamal";
  const acik = look.gobekAcik && !pest;
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("defs", { children: /* @__PURE__ */ jsx14("clipPath", { id: `gb-${uid}`, children: /* @__PURE__ */ jsx14("path", { d: `M 40 300 H 360 V ${610 - 14 * (look.kilo ?? 0)} Q 200 ${642 - 14 * (look.kilo ?? 0)} 40 ${610 - 14 * (look.kilo ?? 0)} Z` }) }) }),
    /* @__PURE__ */ jsx14("path", { d: P3, fill: acik || pest ? skin : o.top }),
    /* @__PURE__ */ jsx14("path", { d: Po, fill: "none", stroke: OUT, strokeWidth: SW4, strokeLinejoin: "round" }),
    acik ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsxs14("g", { clipPath: `url(#gb-${uid})`, children: [
        /* @__PURE__ */ jsx14("path", { d: P3, fill: o.top }),
        /* @__PURE__ */ jsx14("path", { d: Po, fill: "none", stroke: OUT, strokeWidth: SW4 }),
        o.type === "atlet" ? RIB(116, 284, 450, 640, o.topShade, 12, 0.55) : null
      ] }),
      /* @__PURE__ */ jsx14("path", { d: `M 64 ${609.5 - 14 * (look.kilo ?? 0)} Q 200 ${641 - 14 * (look.kilo ?? 0)} 336 ${609.5 - 14 * (look.kilo ?? 0)}`, stroke: OUT, strokeWidth: 3.5, fill: "none", clipPath: `url(#gbs-${uid})` }),
      /* @__PURE__ */ jsx14("defs", { children: /* @__PURE__ */ jsx14("clipPath", { id: `gbs-${uid}`, children: /* @__PURE__ */ jsx14("path", { d: P3 }) }) }),
      /* @__PURE__ */ jsx14("path", { d: "M 196 646 q 4 6 8 0", stroke: OUT, strokeWidth: 3, fill: "none", strokeLinecap: "round" })
    ] }) : null,
    pest ? /* @__PURE__ */ jsx14(GobekKil, { look, g }) : null,
    /* @__PURE__ */ jsx14("path", { d: `M ${268 + w * 0.5} 490 C ${292 + w} 540 ${286 + w} 600 ${250} ${636} C ${274 + w * 0.5} 596 ${280 + w * 0.5} 540 ${268 + w * 0.5} 490 Z`, fill: pest ? look.skinShade : o.topShade, opacity: pest ? 0.45 : 0.55 }),
    /* @__PURE__ */ jsx14("ellipse", { cx: 164 - w * 0.4, cy: 540, rx: 20, ry: 34, fill: "#ffffff", opacity: 0.25, transform: `rotate(18 ${164 - w * 0.4} 540)` }),
    look.kilo ? /* @__PURE__ */ jsx14("g", { stroke: OUT, strokeWidth: 2, fill: "none", opacity: 0.28, strokeLinecap: "round", children: /* @__PURE__ */ jsx14("path", { d: "M 132 486 Q 160 476 184 488 M 216 488 Q 244 476 268 486 M 150 530 Q 200 518 250 530" }) }) : null,
    look.leke ? /* @__PURE__ */ jsx14("path", { d: "M 230 566 q 16 -8 24 6 q 4 14 -12 16 q -16 0 -12 -22 Z", fill: "#cdb07a", opacity: 0.55 }) : null,
    look.kirinti ? /* @__PURE__ */ jsx14("g", { children: [[168, 470], [182, 506], [236, 520], [214, 582], [150, 560], [256, 590], [196, 548]].map(([x, y], i) => /* @__PURE__ */ jsx14("path", { d: `M ${x} ${y} l 6 -3 l 3 6 l -6 3 Z`, fill: i % 2 ? "#f2c45a" : "#e89a3a", stroke: "#9a6a2a", strokeWidth: 1, transform: `rotate(${i * 37} ${x} ${y})` }, i)) }) : null
  ] });
};
var OnBoyun = ({ look }) => {
  const t = look.outfit.type;
  if (t === "kurye")
    return /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: "M 170 300 Q 200 314 230 300 L 234 346 Q 200 358 166 346 Z", fill: look.outfit.accent ?? "#20262b", stroke: OUT, strokeWidth: SW4, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx14("path", { d: "M 200 312 V 352", stroke: "#cfd6da", strokeWidth: 3 })
    ] });
  if (t === "tulum")
    return /* @__PURE__ */ jsx14("g", { children: /* @__PURE__ */ jsx14("path", { d: "M 176 326 L 200 352 L 164 372 L 160 334 Z M 224 326 L 200 352 L 236 372 L 240 334 Z", fill: look.outfit.top, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }) });
  return null;
};
var VinnLogo = ({ x, y, s = 1, dark }) => /* @__PURE__ */ jsxs14("g", { transform: `translate(${x} ${y}) scale(${s})`, children: [
  /* @__PURE__ */ jsx14("rect", { x: -62, y: -22, width: 124, height: 44, rx: 22, fill: dark ? "#1b2226" : "#f4f22e", stroke: OUT, strokeWidth: 4 }),
  /* @__PURE__ */ jsx14("path", { d: "M -54 -6 h 10 M -56 4 h 12", stroke: dark ? "#f4f22e" : OUT, strokeWidth: 4, strokeLinecap: "round" }),
  /* @__PURE__ */ jsx14("text", { x: 8, y: 9, textAnchor: "middle", fontFamily: "DiziSans, Arial", fontWeight: 900, fontStyle: "italic", fontSize: 25, fill: dark ? "#f4f22e" : "#14323a", children: "VINN!" })
] });
var Kask = ({ look, dx, uid, yansima = 0 }) => {
  const k = look.kask;
  if (!k) return null;
  const sx = dx * 0.35;
  const win = `M ${122 + dx} 150 C ${124 + dx} 126 ${162 + dx} 120 ${200 + dx} 120 C ${238 + dx} 120 ${276 + dx} 126 ${278 + dx} 150 L ${280 + dx} 258 C ${280 + dx} 288 ${248 + dx} 302 ${200 + dx} 302 C ${152 + dx} 302 ${120 + dx} 288 ${120 + dx} 258 Z`;
  const shell = `M ${200 + sx} 46 C ${292 + sx} 46 ${320 + sx} 112 ${318 + sx} 192 C ${317 + sx} 262 ${306 + sx} 308 ${280 + sx} 336 Q ${200 + sx} 354 ${120 + sx} 336 C ${94 + sx} 308 ${83 + sx} 262 ${82 + sx} 192 C ${80 + sx} 112 ${108 + sx} 46 ${200 + sx} 46 Z`;
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsxs14("defs", { children: [
      /* @__PURE__ */ jsx14("clipPath", { id: `kw-${uid}`, children: /* @__PURE__ */ jsx14("path", { d: win }) }),
      /* @__PURE__ */ jsx14("clipPath", { id: `ks-${uid}`, children: /* @__PURE__ */ jsx14("path", { d: shell }) }),
      /* @__PURE__ */ jsxs14("linearGradient", { id: `kv-${uid}`, x1: "0", y1: "116", x2: "0", y2: "306", gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx14("stop", { offset: "0", stopColor: "#16222c", stopOpacity: 0.62 }),
        /* @__PURE__ */ jsx14("stop", { offset: "0.3", stopColor: "#3a6a8a", stopOpacity: 0.22 }),
        /* @__PURE__ */ jsx14("stop", { offset: "1", stopColor: "#9fd0ee", stopOpacity: 0.12 })
      ] })
    ] }),
    /* @__PURE__ */ jsx14("path", { d: `${shell} ${win}`, fill: k.renk, fillRule: "evenodd", stroke: OUT, strokeWidth: SW4, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsxs14("g", { clipPath: `url(#ks-${uid})`, children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${268 + sx} 60 C ${330 + sx} 130 ${322 + sx} 290 ${266 + sx} 350 L ${360 + sx} 350 L ${360 + sx} 40 Z`, fill: "#000", opacity: 0.22 }),
      k.serit ? /* @__PURE__ */ jsx14("path", { d: `M ${189 + sx} 40 L ${211 + sx} 40 L ${208 + dx} 122 L ${192 + dx} 122 Z`, fill: k.serit, stroke: OUT, strokeWidth: 2.5 }) : null,
      /* @__PURE__ */ jsx14("ellipse", { cx: 146 + sx, cy: 92, rx: 30, ry: 15, fill: "#ffffff", opacity: 0.3, transform: `rotate(-30 ${146 + sx} 92)` }),
      [0, 1, 2].map((i) => /* @__PURE__ */ jsx14("path", { d: `M ${186 + dx * 0.8} ${314 + i * 7} h 28`, stroke: "#0c0e10", strokeWidth: 3.5, strokeLinecap: "round", opacity: 0.7 }, i))
    ] }),
    /* @__PURE__ */ jsx14("path", { d: win, fill: "none", stroke: "#2a2e33", strokeWidth: 9, clipPath: `url(#kw-${uid})` }),
    /* @__PURE__ */ jsx14("path", { d: win, fill: "none", stroke: OUT, strokeWidth: 3 }),
    !k.vizorAcik ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: win, fill: `url(#kv-${uid})` }),
      /* @__PURE__ */ jsxs14("g", { clipPath: `url(#kw-${uid})`, children: [
        /* @__PURE__ */ jsx14("path", { d: `M ${120 + dx + yansima} 300 L ${170 + dx + yansima} 116 L ${196 + dx + yansima} 116 L ${146 + dx + yansima} 300 Z`, fill: "#ffffff", opacity: 0.26 }),
        /* @__PURE__ */ jsx14("path", { d: `M ${204 + dx + yansima} 300 L ${248 + dx + yansima} 116 L ${258 + dx + yansima} 116 L ${214 + dx + yansima} 300 Z`, fill: "#ffffff", opacity: 0.18 })
      ] }),
      /* @__PURE__ */ jsx14("path", { d: `M ${114 + dx} 150 C ${116 + dx} 116 ${284 + dx} 116 ${286 + dx} 150`, fill: "none", stroke: OUT, strokeWidth: 3 }),
      /* @__PURE__ */ jsx14("circle", { cx: 104 + sx, cy: 196, r: 7, fill: "#3a3f44", stroke: OUT, strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx14("circle", { cx: 296 + sx, cy: 196, r: 7, fill: "#3a3f44", stroke: OUT, strokeWidth: 2.5 })
    ] }) : /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${116 + dx} 150 C ${120 + dx} 100 ${280 + dx} 100 ${284 + dx} 150 L ${280 + dx} 158 C ${252 + dx} 132 ${148 + dx} 132 ${120 + dx} 158 Z`, fill: "#2a4a62", opacity: 0.92, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx14("circle", { cx: 104 + sx, cy: 158, r: 7, fill: "#3a3f44", stroke: OUT, strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx14("circle", { cx: 296 + sx, cy: 158, r: 7, fill: "#3a3f44", stroke: OUT, strokeWidth: 2.5 })
    ] })
  ] });
};
var KarMaske = ({ look, dx, uid }) => {
  const c2 = look.karMaske;
  if (!c2) return null;
  const sx = dx * 0.4;
  const outer = `M ${200 + sx} 66 C ${296 + sx} 66 ${304 + sx} 140 ${302 + sx} 200 C ${300 + sx} 262 ${288 + sx} 302 ${260 + sx} 320 L 266 352 Q 200 366 134 352 L ${140 + sx} 320 C ${112 + sx} 302 ${100 + sx} 262 ${98 + sx} 200 C ${96 + sx} 140 ${104 + sx} 66 ${200 + sx} 66 Z`;
  const eye = `M ${126 + dx} 174 C ${126 + dx} 156 ${160 + dx} 154 ${200 + dx} 156 C ${240 + dx} 154 ${274 + dx} 156 ${274 + dx} 174 L ${274 + dx} 212 C ${274 + dx} 228 ${240 + dx} 232 ${200 + dx} 230 C ${160 + dx} 232 ${126 + dx} 228 ${126 + dx} 212 Z`;
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("defs", { children: /* @__PURE__ */ jsx14("clipPath", { id: `km-${uid}`, children: /* @__PURE__ */ jsx14("path", { d: `${outer} ${eye}`, clipRule: "evenodd" }) }) }),
    /* @__PURE__ */ jsx14("path", { d: `${outer} ${eye}`, fill: c2, fillRule: "evenodd", stroke: OUT, strokeWidth: SW4, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsxs14("g", { clipPath: `url(#km-${uid})`, children: [
      new Array(14).fill(0).map((_, i) => /* @__PURE__ */ jsx14("path", { d: `M 90 ${74 + i * 20} Q ${200 + sx} ${82 + i * 20} 310 ${74 + i * 20}`, stroke: "#ffffff", strokeWidth: 2, opacity: 0.08, fill: "none" }, i)),
      /* @__PURE__ */ jsx14("path", { d: eye, fill: "none", stroke: "#4a4a52", strokeWidth: 10 }),
      /* @__PURE__ */ jsx14("path", { d: `M ${190 + dx * 1.2} 246 Q ${200 + dx * 1.3} 254 ${212 + dx * 1.2} 246`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.18, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: `M ${178 + dx * 1.1} 282 Q ${200 + dx * 1.1} 290 ${222 + dx * 1.1} 282`, stroke: "#000000", strokeWidth: 4, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: `M ${262 + sx} 90 C ${320 + sx} 160 ${300 + sx} 300 ${250 + sx} 340 L 330 340 L 330 60 Z`, fill: "#000", opacity: 0.3 }),
      /* @__PURE__ */ jsx14("ellipse", { cx: 150 + sx, cy: 104, rx: 42, ry: 18, fill: "#ffffff", opacity: 0.16, transform: `rotate(-24 ${150 + sx} 104)` }),
      /* @__PURE__ */ jsx14("ellipse", { cx: 164 + sx, cy: 268, rx: 26, ry: 12, fill: "#ffffff", opacity: 0.07 })
    ] }),
    /* @__PURE__ */ jsx14("path", { d: eye, fill: "none", stroke: OUT, strokeWidth: 3 })
  ] });
};
var MakyajAlt = ({ look, dx }) => {
  const m = look.makyaj;
  if (!m?.far) return null;
  return /* @__PURE__ */ jsxs14("g", { opacity: 0.55, children: [
    /* @__PURE__ */ jsx14("ellipse", { cx: 156 + dx, cy: 184, rx: 28, ry: 13, fill: m.far }),
    /* @__PURE__ */ jsx14("ellipse", { cx: 244 + dx, cy: 184, rx: 28, ry: 13, fill: m.far })
  ] });
};
var MakyajUst = ({ look, dx, mouthX, mouthY, konusuyor, restMouth }) => {
  const m = look.makyaj;
  if (!m) return null;
  const lipOk = !konusuyor && ["line", "smile", "flat", "smirk", "tight", "isir", "wavy", "frown"].includes(restMouth);
  const lowY = restMouth === "smile" || restMouth === "isir" ? 5 : restMouth === "frown" ? -1 : 3;
  return /* @__PURE__ */ jsxs14("g", { children: [
    m.eyeliner ? /* @__PURE__ */ jsx14("path", { d: `M ${137 + dx} 198 L ${121 + dx} 188 M ${263 + dx} 196 L ${279 + dx} 186`, stroke: OUT, strokeWidth: 5, strokeLinecap: "round" }) : null,
    m.ruj && lipOk ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${mouthX - 11} ${mouthY + lowY} Q ${mouthX} ${mouthY + lowY + 12} ${mouthX + 11} ${mouthY + lowY} Q ${mouthX} ${mouthY + lowY + 4} ${mouthX - 11} ${mouthY + lowY} Z`, fill: m.ruj, opacity: 0.85 }),
      /* @__PURE__ */ jsx14("ellipse", { cx: mouthX - 3, cy: mouthY + lowY + 6, rx: 3, ry: 1.6, fill: "#ffffff", opacity: 0.75 })
    ] }) : null,
    m.isilti ? /* @__PURE__ */ jsx14("g", { fill: "#ffffff", stroke: "#ff9cc8", strokeWidth: 1, children: [[132, 226, 5], [144, 236, 3], [268, 224, 5], [256, 236, 3]].map(([x, y, r], i) => /* @__PURE__ */ jsx14("path", { d: `M ${x + dx} ${y - r} L ${x + dx + r * 0.3} ${y - r * 0.3} L ${x + dx + r} ${y} L ${x + dx + r * 0.3} ${y + r * 0.3} L ${x + dx} ${y + r} L ${x + dx - r * 0.3} ${y + r * 0.3} L ${x + dx - r} ${y} L ${x + dx - r * 0.3} ${y - r * 0.3} Z` }, i)) }) : null
  ] });
};
var KulakEk = ({ look, dx }) => /* @__PURE__ */ jsxs14("g", { children: [
  look.halka ? /* @__PURE__ */ jsxs14("g", { fill: "none", stroke: look.halka, strokeWidth: 4.5, children: [
    /* @__PURE__ */ jsx14("circle", { cx: 110 - dx * 0.4, cy: 250, r: 12 }),
    /* @__PURE__ */ jsx14("circle", { cx: 290 - dx * 0.4, cy: 250, r: 12 })
  ] }) : null,
  look.kulaklikKablo ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("circle", { cx: 114 - dx * 0.4, cy: 214, r: 7, fill: "#f4f4f2", stroke: OUT, strokeWidth: 2 }),
    /* @__PURE__ */ jsx14("circle", { cx: 286 - dx * 0.4, cy: 214, r: 7, fill: "#f4f4f2", stroke: OUT, strokeWidth: 2 })
  ] }) : null,
  look.kulaklik ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("ellipse", { cx: 116 - dx * 0.4, cy: 212, rx: 6, ry: 7, fill: look.kulaklik, stroke: OUT, strokeWidth: 2 }),
    /* @__PURE__ */ jsx14("circle", { cx: 114 - dx * 0.4, cy: 210, r: 1.6, fill: "#ffffff", opacity: 0.7 })
  ] }) : null
] });
var BilekEk = ({ look, side, sx, hy }) => /* @__PURE__ */ jsxs14("g", { children: [
  look.outfit.type === "koruyucu" && look.koruyucu ? /* @__PURE__ */ jsx14("rect", { x: sx - 22, y: hy - 24, width: 44, height: 17, rx: 4, fill: look.koruyucu.bant, stroke: OUT, strokeWidth: 2.5 }) : null,
  side === "l" && look.saat ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("rect", { x: sx - 19, y: hy - 16, width: 38, height: 13, rx: 4, fill: look.saat, stroke: OUT, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx14("circle", { cx: sx, cy: hy - 9.5, r: 10.5, fill: "#eef0ea", stroke: OUT, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx14("path", { d: `M ${sx} ${hy - 9.5} v -6 M ${sx} ${hy - 9.5} h 4.5`, stroke: OUT, strokeWidth: 1.8, strokeLinecap: "round" })
  ] }) : null,
  side === "r" && look.toka ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("ellipse", { cx: sx, cy: hy - 8, rx: 24, ry: 10, fill: look.toka, stroke: OUT, strokeWidth: 2.5 }),
    [-14, -4, 6, 16].map((x) => /* @__PURE__ */ jsx14("path", { d: `M ${sx + x} ${hy - 16} q 3 8 0 16`, stroke: "#00000030", strokeWidth: 2, fill: "none" }, x))
  ] }) : null
] });
var SlimeProp = ({ x, y }) => {
  const frame = useCurrentFrame();
  const w = Math.sin(frame / 6) * 4;
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("path", { d: `M ${x - 44} ${y - 18} C ${x - 50} ${y - 52} ${x - 14} ${y - 64 - w} ${x + 6} ${y - 58} C ${x + 40} ${y - 56} ${x + 54} ${y - 30} ${x + 46} ${y - 6} C ${x + 40} ${y + 12} ${x + 26} ${y + 10} ${x + 24} ${y + 30 + w} C ${x + 22} ${y + 44 + w} ${x + 12} ${y + 44 + w} ${x + 12} ${y + 28} C ${x + 10} ${y + 14} ${x - 30} ${y + 14} ${x - 44} ${y - 18} Z`, fill: "#c7a6ff", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx14("ellipse", { cx: x - 16, cy: y - 40, rx: 14, ry: 7, fill: "#ffffff", opacity: 0.6, transform: `rotate(-20 ${x - 16} ${y - 40})` }),
    [[-24, -16], [2, -30], [20, -14], [-6, 2], [30, -36]].map(([a2, b2], i) => /* @__PURE__ */ jsx14("circle", { cx: x + a2, cy: y + b2, r: 2.2, fill: i % 2 ? "#fff6a8" : "#ffffff" }, i))
  ] });
};
var TelefonYatay = ({ l, r, el }) => {
  const cx = (l[0] + r[0]) / 2, cy = (l[1] + r[1]) / 2 - 10;
  const a2 = Math.atan2(r[1] - l[1], r[0] - l[0]) * 180 / Math.PI;
  const w = Math.max(120, Math.hypot(r[0] - l[0], r[1] - l[1]) + 24);
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("defs", { children: /* @__PURE__ */ jsxs14("radialGradient", { id: "tfYatayHale", cx: "0.5", cy: "0.7", r: "0.6", children: [
      /* @__PURE__ */ jsx14("stop", { offset: "0", stopColor: "#cfe6ff", stopOpacity: 0.5 }),
      /* @__PURE__ */ jsx14("stop", { offset: "1", stopColor: "#cfe6ff", stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ jsx14("ellipse", { cx, cy: cy - 70, rx: 110, ry: 90, fill: "url(#tfYatayHale)" }),
    /* @__PURE__ */ jsxs14("g", { transform: `rotate(${a2} ${cx} ${cy})`, children: [
      /* @__PURE__ */ jsx14("rect", { x: cx - w / 2, y: cy - 34, width: w, height: 68, rx: 12, fill: "#3a3f48", stroke: OUT, strokeWidth: 3.5 }),
      /* @__PURE__ */ jsx14("rect", { x: cx - w / 2 + 8, y: cy - 28, width: 26, height: 22, rx: 6, fill: "#22262c", stroke: OUT, strokeWidth: 2 }),
      /* @__PURE__ */ jsx14("circle", { cx: cx - w / 2 + 16, cy: cy - 17, r: 3.6, fill: "#0e1014", stroke: "#6a7080", strokeWidth: 1 }),
      /* @__PURE__ */ jsx14("circle", { cx: cx - w / 2 + 27, cy: cy - 17, r: 3.6, fill: "#0e1014", stroke: "#6a7080", strokeWidth: 1 }),
      /* @__PURE__ */ jsx14("path", { d: `M ${cx - w / 2 + 10} ${cy - 34} H ${cx + w / 2 - 10}`, stroke: "#cfe6ff", strokeWidth: 3, opacity: 0.85 })
    ] }),
    [l, r].map(([x, y], i) => /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("circle", { cx: x, cy: y, r: 21, fill: el, stroke: OUT, strokeWidth: SW4 }),
      /* @__PURE__ */ jsx14("path", { d: `M ${x + (i ? -6 : 6)} ${y - 14} q ${i ? -12 : 12} -4 ${i ? -16 : 16} 6`, stroke: OUT, strokeWidth: 3, fill: "none", strokeLinecap: "round" })
    ] }, i))
  ] });
};
var YuzEk = ({ look, dx, kilo }) => {
  const n = look.sakalNokta ?? 0;
  return /* @__PURE__ */ jsxs14("g", { children: [
    kilo > 0 ? /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${160 + dx} 318 Q ${200 + dx} 336 ${240 + dx} 318`, stroke: OUT, strokeWidth: 3, fill: "none", opacity: 0.55, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: `M ${146 + dx} 258 Q ${150 + dx} 282 ${170 + dx} 292 M ${254 + dx} 258 Q ${250 + dx} 282 ${230 + dx} 292`, stroke: OUT, strokeWidth: 2.6, fill: "none", opacity: 0.35, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx14("path", { d: `M ${174 + dx} 120 Q ${200 + dx} 114 ${226 + dx} 120`, stroke: OUT, strokeWidth: 2.2, fill: "none", opacity: 0.25 })
    ] }) : null,
    n > 0 ? /* @__PURE__ */ jsxs14("g", { fill: look.hair.color, opacity: 0.55, children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${130 + dx} 250 Q ${136 + dx} ${kilo ? 330 : 300} ${200 + dx} ${kilo ? 348 : 314} Q ${264 + dx} ${kilo ? 330 : 300} ${270 + dx} 250 Q ${250 + dx} 286 ${200 + dx} 292 Q ${150 + dx} 286 ${130 + dx} 250 Z`, opacity: 0.12 }),
      new Array(Math.round(230 * n)).fill(0).map((_, i) => {
        const u = random2(`sk-u${i}`), v = random2(`sk-v${i}`);
        const a2 = Math.PI * (0.06 + 0.88 * u);
        const jaw = kilo ? 62 : 52;
        const x = 200 + Math.cos(a2) * (jaw + 20 * (u > 0.5 ? 1 : 1)) * (0.62 + 0.38 * v) * (Math.cos(a2) > 0 ? 1.05 : 1.05);
        const y = 268 + Math.sin(a2) * (kilo ? 70 : 44) * (0.45 + 0.55 * v);
        if (Math.abs(x - 200) < 26 && y < 296 && y > 266) return null;
        return /* @__PURE__ */ jsx14("circle", { cx: x + dx, cy: y, r: 1.1 + random2(`sk-r${i}`) * 0.9, opacity: 0.55 + 0.45 * v }, i);
      }),
      new Array(Math.round(30 * n)).fill(0).map((_, i) => /* @__PURE__ */ jsx14("circle", { cx: 176 + random2(`sku${i}`) * 48 + dx, cy: 258 + random2(`skv${i}`) * 9, r: 1.2 }, `u${i}`))
    ] }) : null,
    look.yanakIsaret === "yastik" ? /* @__PURE__ */ jsx14("g", { stroke: "#e8a0a0", strokeWidth: 2.6, strokeLinecap: "round", fill: "none", opacity: 0.75, children: /* @__PURE__ */ jsx14("path", { d: `M ${244 + dx} 238 q 14 -4 24 4 M ${240 + dx} 250 q 16 -2 26 8` }) }) : null,
    look.yanakIsaret === "kalp" ? /* @__PURE__ */ jsx14("g", { fill: "#ff6a9a", children: [[140, 236, 5], [154, 246, 4], [134, 250, 3.5]].map(([x, y, r], i) => /* @__PURE__ */ jsx14("path", { d: `M ${x + dx} ${y + r} C ${x - r * 1.6 + dx} ${y - r * 0.2} ${x - r * 0.6 + dx} ${y - r * 1.4} ${x + dx} ${y - r * 0.5} C ${x + r * 0.6 + dx} ${y - r * 1.4} ${x + r * 1.6 + dx} ${y - r * 0.2} ${x + dx} ${y + r} Z` }, i)) }) : null,
    look.gozAlti ? /* @__PURE__ */ jsx14("g", { children: [160, 240].map((x) => /* @__PURE__ */ jsxs14("g", { children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${x - 22 + dx} 214 Q ${x + dx} 236 ${x + 22 + dx} 214 Q ${x + dx} 226 ${x - 22 + dx} 214 Z`, fill: "#9a7a9a", opacity: 0.35 }),
      /* @__PURE__ */ jsx14("path", { d: `M ${x - 18 + dx} 226 Q ${x + dx} 238 ${x + 18 + dx} 224`, stroke: OUT, strokeWidth: 2, fill: "none", opacity: 0.35 })
    ] }, x)) }) : null
  ] });
};
var SacEk = ({ look, dx }) => /* @__PURE__ */ jsxs14("g", { children: [
  look.kaskIzi ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("path", { d: `M ${116 + dx} 158 Q ${200 + dx} 118 ${284 + dx} 158`, stroke: "#00000055", strokeWidth: 7, fill: "none" }),
    /* @__PURE__ */ jsx14("path", { d: `M ${120 + dx} 150 Q ${200 + dx} 112 ${280 + dx} 150`, stroke: "#ffffff", strokeWidth: 2, fill: "none", opacity: 0.25 }),
    /* @__PURE__ */ jsx14("ellipse", { cx: 176 + dx, cy: 150, rx: 14, ry: 5, fill: "#ffffff", opacity: 0.35 })
  ] }) : null,
  look.uykuMaskesi ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("path", { d: `M ${108 + dx} 132 Q ${200 + dx} 106 ${292 + dx} 132`, stroke: look.uykuMaskesi, strokeWidth: 8, fill: "none" }),
    /* @__PURE__ */ jsx14("path", { d: `M ${132 + dx} 118 Q ${200 + dx} 92 ${268 + dx} 118 Q ${272 + dx} 150 ${236 + dx} 152 Q ${212 + dx} 150 ${200 + dx} 140 Q ${188 + dx} 150 ${164 + dx} 152 Q ${128 + dx} 150 ${132 + dx} 118 Z`, fill: look.uykuMaskesi, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
    [164, 236].map((x) => /* @__PURE__ */ jsxs14("g", { stroke: OUT, strokeWidth: 2.5, fill: "none", strokeLinecap: "round", children: [
      /* @__PURE__ */ jsx14("path", { d: `M ${x - 16 + dx} 128 Q ${x + dx} 140 ${x + 16 + dx} 128` }),
      /* @__PURE__ */ jsx14("path", { d: `M ${x - 10 + dx} 134 l -3 5 M ${x + dx} 137 l 0 6 M ${x + 10 + dx} 134 l 3 5` })
    ] }, x)),
    /* @__PURE__ */ jsx14("text", { x: 274 + dx, y: 104, fontFamily: "DiziSans, Arial", fontWeight: 900, fontSize: 20, fill: "#e2202e", children: "z" }),
    /* @__PURE__ */ jsx14("text", { x: 286 + dx, y: 88, fontFamily: "DiziSans, Arial", fontWeight: 900, fontSize: 14, fill: "#e2202e", children: "z" })
  ] }) : null,
  look.terBandi ? /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("path", { d: `M ${110 + dx} 150 Q ${200 + dx} 118 ${290 + dx} 150 L ${290 + dx} 172 Q ${200 + dx} 140 ${110 + dx} 172 Z`, fill: look.terBandi, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx14("path", { d: `M ${112 + dx} 160 Q ${200 + dx} 129 ${288 + dx} 160`, stroke: "#ffffff", strokeWidth: 3, fill: "none", opacity: 0.7 })
  ] }) : null
] });
var KulaklikKablo = ({ look }) => look.kulaklikKablo ? /* @__PURE__ */ jsxs14("g", { children: [
  /* @__PURE__ */ jsx14("path", { d: "M 116 226 Q 112 280 150 320 Q 176 350 168 420 Q 164 470 196 500", stroke: "#f4f4f2", strokeWidth: 4, fill: "none", strokeLinecap: "round" }),
  /* @__PURE__ */ jsx14("path", { d: "M 116 226 Q 112 280 150 320 Q 176 350 168 420 Q 164 470 196 500", stroke: OUT, strokeWidth: 1, fill: "none", opacity: 0.5 }),
  /* @__PURE__ */ jsx14("path", { d: "M 288 226 Q 300 300 240 330 Q 196 352 182 400", stroke: "#f4f4f2", strokeWidth: 4, fill: "none", strokeLinecap: "round" }),
  /* @__PURE__ */ jsx14("rect", { x: 176, y: 396, width: 12, height: 22, rx: 4, fill: "#f4f4f2", stroke: OUT, strokeWidth: 1.5 })
] }) : null;
var PijamaBacak = ({ side, renk }) => /* @__PURE__ */ jsx14("g", { children: new Array(7).fill(0).map((_, i) => {
  const x = (side < 0 ? 160 : 216) + i % 2 * 18, y = 640 + i * 44;
  return i % 2 ? /* @__PURE__ */ jsx14("path", { d: `M ${x} ${y} a 7 7 0 1 0 8 -9 a 5 5 0 1 1 -8 9 Z`, fill: renk, opacity: 0.8 }, i) : /* @__PURE__ */ jsx14("path", { d: `M ${x - 8} ${y} q 0 -8 8 -8 q 4 -6 10 0 q 7 0 6 8 Z`, fill: "#ffffff", opacity: 0.75 }, i);
}) });
var Rozet = ({ x, y, r, simge, renk }) => {
  const hex = new Array(6).fill(0).map((_, i) => `${i ? "L" : "M"} ${x + Math.cos(i / 6 * Math.PI * 2 + Math.PI / 6) * r} ${y + Math.sin(i / 6 * Math.PI * 2 + Math.PI / 6) * r}`).join(" ") + " Z";
  const k = r / 22;
  return /* @__PURE__ */ jsxs14("g", { children: [
    /* @__PURE__ */ jsx14("path", { d: hex, fill: "#ffffff", stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsxs14("g", { transform: `translate(${x} ${y}) scale(${k})`, fill: renk, stroke: OUT, strokeWidth: 2, children: [
      simge === "cips" ? /* @__PURE__ */ jsx14("path", { d: "M -11 6 Q -12 -10 2 -12 Q 13 -10 11 4 Q 0 12 -11 6 Z" }) : null,
      simge === "kalp" ? /* @__PURE__ */ jsx14("path", { d: "M 0 10 C -16 0 -10 -14 0 -6 C 10 -14 16 0 0 10 Z" }) : null,
      simge === "simsek" ? /* @__PURE__ */ jsx14("path", { d: "M 3 -13 L -8 2 L -1 2 L -4 13 L 8 -3 L 1 -3 Z" }) : null,
      simge === "damla" ? /* @__PURE__ */ jsx14("path", { d: "M 0 -13 Q 10 0 8 6 Q 6 12 0 12 Q -6 12 -8 6 Q -10 0 0 -13 Z" }) : null,
      simge === "ay" ? /* @__PURE__ */ jsx14("path", { d: "M 4 -12 A 12 12 0 1 0 10 8 A 9 9 0 1 1 4 -12 Z" }) : null,
      simge === "dambil" ? /* @__PURE__ */ jsx14("path", { d: "M -12 -6 h 5 v 12 h -5 Z M 7 -6 h 5 v 12 h -5 Z M -7 -2 h 14 v 4 h -14 Z" }) : null
    ] })
  ] });
};

// ../../../dizi-studio/src/studio/rig/Character.tsx
import { Fragment as Fragment6, jsx as jsx15, jsxs as jsxs15 } from "react/jsx-runtime";
var SW5 = 4;
var UzunBoyun = ({ b: b2, skin, shade }) => {
  const s = b2.s ?? 1, kv = b2.kiv ?? 0;
  const P0 = [200, 334], P3 = [200 + b2.dx, 300 + b2.dy - 4 * s];
  const L = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]) || 1;
  const nx = -(P3[1] - P0[1]) / L, ny = (P3[0] - P0[0]) / L;
  const P1 = [P0[0] + (P3[0] - P0[0]) * 0.3 + nx * kv, P0[1] - 60 + (P3[1] - P0[1]) * 0.3 + ny * kv];
  const P22 = [P0[0] + (P3[0] - P0[0]) * 0.7 - nx * kv, P0[1] + (P3[1] - P0[1]) * 0.7 - ny * kv + 40 * s];
  const N = 22;
  const pts = new Array(N + 1).fill(0).map((_, i) => {
    const u = i / N, a2 = (1 - u) ** 3, c1 = 3 * (1 - u) ** 2 * u, c2 = 3 * (1 - u) * u * u, d = u ** 3;
    return [a2 * P0[0] + c1 * P1[0] + c2 * P22[0] + d * P3[0], a2 * P0[1] + c1 * P1[1] + c2 * P22[1] + d * P3[1], 38 * (1 + (s - 1) * u)];
  });
  const seg = (w, c2, op = 1, dx = 0) => pts.slice(1).map((p, i) => /* @__PURE__ */ jsx15("path", { d: `M ${(pts[i][0] + dx * pts[i][2]).toFixed(1)} ${pts[i][1].toFixed(1)} L ${(p[0] + dx * p[2]).toFixed(1)} ${p[1].toFixed(1)}`, stroke: c2, strokeWidth: w(p[2]), strokeLinecap: "round", opacity: op, fill: "none" }, i));
  return /* @__PURE__ */ jsxs15("g", { children: [
    seg((k) => k + 2 * SW5, OUT),
    seg((k) => k, skin),
    seg((k) => k * 0.22, shade, 0.55, 0.22),
    seg((k) => k * 0.1, shade, 0.4, -0.25),
    [0, 1, 2].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${186 + i * 2} ${318 - i * 12} q 14 6 28 0`, stroke: shade, strokeWidth: 3, fill: "none", opacity: 0.6 }, i))
  ] });
};
var AHIZE_DX = 34;
var AHIZE_ROT = 22;
var AGE = {
  child: { sx: 0.8, sy: 0.6, head: 0.94 },
  teen: { sx: 0.9, sy: 0.86, head: 0.97 },
  adult: { sx: 1, sy: 1, head: 1 },
  old: { sx: 1, sy: 0.97, head: 1 }
};
var BUILD = { slim: 0.9, normal: 1, heavy: 1.24 };
var SHORT_SLEEVES = /* @__PURE__ */ new Set(["tshirt", "dress", "police", "yerli", "atlet", "badi", "elbiseSik", "crop", "pestamal"]);
var LONG_COATS = /* @__PURE__ */ new Set(["coat", "labcoat"]);
var useBlink = (seed) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const period = Math.round(fps * (3.7 + random2(`blink-${seed}`) * 0.6));
  const offset = Math.round(random2(`blink-o-${seed}`) * period);
  const t = (frame + offset) % period;
  return interpolate2(t, [0, 1.5, 2.5, 4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
var currentViseme = (cues, time) => {
  if (!cues.length || time < cues[0].t - 0.02) return null;
  const last = cues[cues.length - 1];
  if (time > last.t + 0.15) return null;
  let v = "X";
  for (const c2 of cues) {
    if (c2.t <= time + 0.02) v = c2.v;
    else break;
  }
  return v;
};
var sleeveColor = (look) => {
  const t = look.outfit.type;
  if (t === "labcoat") return "#f2f2ee";
  if (t === "school") return "#f6f5f0";
  return look.outfit.top;
};
var Badi = ({ look }) => {
  const skin = look.skin, sh = look.skinShade;
  const govde = "M 132 340 Q 200 322 268 340 Q 290 372 278 446 Q 258 500 252 520 Q 276 570 278 632 Q 200 648 122 632 Q 124 570 148 520 Q 142 500 122 446 Q 110 372 132 340 Z";
  const siyah = "#1b1820", parlak = "#4a4458";
  return /* @__PURE__ */ jsxs15("g", { children: [
    /* @__PURE__ */ jsx15("path", { d: govde, fill: siyah, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 131 341 Q 200 322 269 341 Q 278 352 272 366 L 252 356 Q 226 410 200 412 Q 174 410 148 356 L 128 366 Q 122 352 131 341 Z", fill: skin }),
    /* @__PURE__ */ jsx15("path", { d: "M 148 356 Q 174 410 200 412 Q 226 410 252 356", fill: "none", stroke: OUT, strokeWidth: 3.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M 160 352 Q 200 372 240 352", stroke: sh, strokeWidth: 4, fill: "none", opacity: 0.55 }),
    /* @__PURE__ */ jsx15("path", { d: "M 150 357 L 156 331 M 250 357 L 244 331", stroke: siyah, strokeWidth: 7, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 150 452 Q 174 472 197 456 M 203 456 Q 226 472 250 452", stroke: "#000", strokeWidth: 3.5, fill: "none", opacity: 0.55 }),
    /* @__PURE__ */ jsx15("path", { d: "M 160 418 Q 172 410 186 418 M 214 418 Q 228 410 240 418", stroke: parlak, strokeWidth: 5, fill: "none", opacity: 0.7, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 252 380 Q 266 450 252 510 Q 248 560 262 610", stroke: parlak, strokeWidth: 7, fill: "none", opacity: 0.6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 150 520 Q 200 532 250 520", stroke: "#000", strokeWidth: 2.5, fill: "none", opacity: 0.3 }),
    /* @__PURE__ */ jsx15("path", { d: "M 124 590 Q 200 602 276 590 L 284 650 Q 246 664 204 654 L 200 640 L 196 654 Q 154 664 116 650 Z", fill: "#f4a6c0", stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 129 592 Q 200 604 271 592 L 272 606 Q 200 618 128 606 Z", fill: "#e888a8", stroke: OUT, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M 238 610 Q 262 630 268 652", stroke: "#ffffff", strokeWidth: 6, opacity: 0.45, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 200 618 L 200 640", stroke: OUT, strokeWidth: 2.5, opacity: 0.5 }),
    [[116, 650, 196, 654], [204, 654, 284, 650]].map(([x1, y1, x2, y2], i) => /* @__PURE__ */ jsx15("g", { children: new Array(7).fill(0).map((_, j) => {
      const u = (j + 0.5) / 7;
      const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + 4 * Math.sin(u * Math.PI);
      return /* @__PURE__ */ jsx15("circle", { cx: x, cy: y + 3, r: 6, fill: "#fff6fa", stroke: "#e0a0b8", strokeWidth: 1.5 }, j);
    }) }, i)),
    /* @__PURE__ */ jsx15("path", { d: "M 190 600 q -12 -8 -12 2 q 0 10 12 2 Z M 210 600 q 12 -8 12 2 q 0 10 -12 2 Z", fill: "#ff6f9a", stroke: OUT, strokeWidth: 2 }),
    /* @__PURE__ */ jsx15("circle", { cx: 200, cy: 601, r: 4, fill: "#ff6f9a", stroke: OUT, strokeWidth: 2 })
  ] });
};
var ElbiseSik = ({ look }) => {
  const skin = look.skin, sh = look.skinShade, out = look.outfit;
  const ana = out.top, golge = out.topShade, kemer = out.accent ?? "#d8b060";
  const korsaj = "M 132 340 Q 200 322 268 340 Q 290 372 278 446 Q 258 500 252 522 L 148 522 Q 142 500 122 446 Q 110 372 132 340 Z";
  const mini = !!out.mini;
  const etek = mini ? "M 148 520 Q 200 528 252 520 Q 284 570 290 648 Q 276 662 256 656 Q 238 666 220 658 Q 200 668 180 658 Q 162 666 144 656 Q 124 662 110 648 Q 116 570 148 520 Z" : "M 148 520 Q 200 528 252 520 Q 290 600 314 724 Q 296 744 272 734 Q 250 748 226 738 Q 200 750 174 738 Q 150 748 128 734 Q 104 744 86 724 Q 110 600 148 520 Z";
  return /* @__PURE__ */ jsxs15("g", { children: [
    /* @__PURE__ */ jsx15("path", { d: etek, fill: ana, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
    (mini ? [[172, 540, 152, 650], [200, 542, 200, 656], [228, 540, 248, 650]] : [[170, 540, 140, 736], [200, 542, 200, 744], [230, 540, 260, 736]]).map(([x1, y1, x2, y2], i) => /* @__PURE__ */ jsx15("path", { d: `M ${x1} ${y1} Q ${(x1 + x2) / 2 + (i - 1) * 6} ${(y1 + y2) / 2} ${x2} ${y2}`, stroke: golge, strokeWidth: 6, fill: "none", opacity: 0.8, strokeLinecap: "round" }, i)),
    /* @__PURE__ */ jsx15("path", { d: mini ? "M 252 524 Q 280 572 286 644 Q 274 656 262 652 Q 262 590 244 530 Z" : "M 252 524 Q 288 600 310 720 Q 296 736 276 730 Q 268 620 244 530 Z", fill: golge, opacity: 0.55 }),
    /* @__PURE__ */ jsx15("path", { d: mini ? "M 156 556 Q 146 600 140 636" : "M 156 560 Q 140 630 130 700", stroke: "#ffffff", strokeWidth: 7, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: mini ? "M 214 556 Q 216 600 214 636" : "M 214 560 Q 218 630 214 700", stroke: "#ffffff", strokeWidth: 5, opacity: 0.22, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: korsaj, fill: ana, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 131 341 Q 200 322 269 341 Q 278 352 272 366 L 254 372 Q 244 396 224 394 Q 210 392 200 404 Q 190 392 176 394 Q 156 396 146 372 L 128 366 Q 122 352 131 341 Z", fill: skin }),
    /* @__PURE__ */ jsx15("path", { d: "M 146 372 Q 156 396 176 394 Q 190 392 200 404 Q 210 392 224 394 Q 244 396 254 372", fill: "none", stroke: OUT, strokeWidth: 3.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M 164 360 Q 200 378 236 360", stroke: sh, strokeWidth: 4, fill: "none", opacity: 0.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M 150 372 L 158 332 M 250 372 L 242 332", stroke: ana, strokeWidth: 6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 176 404 Q 178 470 174 520 M 224 404 Q 222 470 226 520", stroke: golge, strokeWidth: 4, fill: "none", opacity: 0.8 }),
    /* @__PURE__ */ jsx15("path", { d: "M 252 380 Q 266 450 252 516", stroke: golge, strokeWidth: 9, fill: "none", opacity: 0.6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 160 420 Q 170 412 184 420", stroke: "#ffffff", strokeWidth: 5, fill: "none", opacity: 0.4, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 148 516 Q 200 528 252 516 L 252 530 Q 200 542 148 530 Z", fill: kemer, stroke: OUT, strokeWidth: 2.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M 222 526 q -14 -12 -16 0 q 2 12 16 0 Z M 238 526 q 14 -12 16 0 q -2 12 -16 0 Z", fill: kemer, stroke: OUT, strokeWidth: 2 }),
    /* @__PURE__ */ jsx15("circle", { cx: 230, cy: 527, r: 4.5, fill: kemer, stroke: OUT, strokeWidth: 2 })
  ] });
};
var Crop = ({ look }) => {
  const skin = look.skin, sh = look.skinShade, out = look.outfit;
  const alt = out.alt ?? "etek";
  const ust = out.top, ustG = out.topShade, altR = out.bottom ?? "#2a2a34", ac = out.accent ?? "#d8b060";
  const govde = "M 132 340 Q 200 322 268 340 Q 290 372 278 446 Q 258 500 252 520 Q 272 560 274 600 Q 200 610 126 600 Q 128 560 148 520 Q 142 500 122 446 Q 110 372 132 340 Z";
  const altKoyu = alt === "sort" ? "#3e5a86" : "#000";
  return /* @__PURE__ */ jsxs15("g", { children: [
    /* @__PURE__ */ jsx15("path", { d: govde, fill: skin, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 196 500 Q 200 512 204 500", stroke: sh, strokeWidth: 3.5, fill: "none" }),
    /* @__PURE__ */ jsx15("path", { d: "M 150 470 Q 160 500 152 530 M 250 470 Q 240 500 248 530", stroke: sh, strokeWidth: 4, fill: "none", opacity: 0.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M 132 340 Q 200 322 268 340 Q 290 372 280 462 Q 262 478 200 482 Q 138 478 120 462 Q 110 372 132 340 Z", fill: ust, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 131 341 Q 200 322 269 341 Q 278 352 272 366 L 256 374 Q 250 406 228 410 Q 210 412 200 426 Q 190 412 172 410 Q 150 406 144 374 L 128 366 Q 122 352 131 341 Z", fill: skin }),
    /* @__PURE__ */ jsx15("path", { d: "M 144 374 Q 150 406 172 410 Q 190 412 200 426 Q 210 412 228 410 Q 250 406 256 374", fill: "none", stroke: OUT, strokeWidth: 3.5 }),
    look.temizGovde ? null : /* @__PURE__ */ jsx15("path", { d: "M 200 398 Q 197 410 200 424", stroke: sh, strokeWidth: 4, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 178 396 Q 188 404 196 400 M 222 396 Q 212 404 204 400", stroke: sh, strokeWidth: 3.5, fill: "none", opacity: look.temizGovde ? 0.3 : 0.7, strokeLinecap: "round" }),
    look.temizGovde ? null : /* @__PURE__ */ jsx15("path", { d: "M 164 360 Q 200 376 236 360", stroke: sh, strokeWidth: 4, fill: "none", opacity: 0.45 }),
    /* @__PURE__ */ jsx15("path", { d: "M 146 374 L 158 332 M 254 374 L 242 332", stroke: ust, strokeWidth: 6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 124 458 Q 200 474 276 458", stroke: ustG, strokeWidth: 5, fill: "none" }),
    /* @__PURE__ */ jsx15("path", { d: "M 254 384 Q 272 430 264 466", stroke: ustG, strokeWidth: 8, fill: "none", opacity: 0.6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 146 438 Q 170 456 196 442 M 204 442 Q 230 456 254 438", stroke: "#000", strokeWidth: 3.5, fill: "none", opacity: 0.28, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 158 424 Q 166 414 180 418 M 220 418 Q 234 414 242 424", stroke: "#ffffff", strokeWidth: 5, fill: "none", opacity: 0.55, strokeLinecap: "round" }),
    alt === "sort" ? /* @__PURE__ */ jsxs15("g", { children: [
      /* @__PURE__ */ jsx15("path", { d: "M 146 524 Q 200 534 254 524 Q 276 570 284 640 Q 248 652 206 646 L 200 628 L 194 646 Q 152 652 116 640 Q 124 570 146 524 Z", fill: altR, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx15("path", { d: "M 147 526 Q 200 536 253 526 L 256 542 Q 200 552 144 542 Z", fill: altKoyu, opacity: 0.35, stroke: OUT, strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx15("circle", { cx: 200, cy: 540, r: 5, fill: ac, stroke: OUT, strokeWidth: 2 }),
      /* @__PURE__ */ jsx15("path", { d: "M 200 548 V 600 M 160 560 Q 172 580 186 572 M 240 560 Q 228 580 214 572", stroke: altKoyu, strokeWidth: 3, fill: "none", opacity: 0.6 }),
      [[118, 640, 196, 646], [204, 646, 282, 640]].map(([x1, y1, x2, y2], i) => /* @__PURE__ */ jsx15("g", { children: new Array(9).fill(0).map((_, j) => {
        const u = (j + 0.5) / 9;
        const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
        return /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y} l ${j % 2 ? 2 : -2} 9`, stroke: "#e8eef6", strokeWidth: 3, strokeLinecap: "round" }, j);
      }) }, i)),
      /* @__PURE__ */ jsx15("path", { d: "M 252 560 Q 268 600 270 634", stroke: "#ffffff", strokeWidth: 6, opacity: 0.25, fill: "none", strokeLinecap: "round" })
    ] }) : /* @__PURE__ */ jsxs15("g", { children: [
      /* @__PURE__ */ jsx15("path", { d: "M 148 522 Q 200 532 252 522 Q 288 590 300 690 Q 200 712 100 690 Q 112 590 148 522 Z", fill: altR, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
      [118, 144, 172, 200, 228, 256, 282].map((x, i) => /* @__PURE__ */ jsx15("path", { d: `M ${200 + (x - 200) * 0.5} 536 L ${x} 696`, stroke: altKoyu, strokeWidth: 3, opacity: 0.35 }, i)),
      /* @__PURE__ */ jsx15("path", { d: "M 148 522 Q 200 532 252 522 L 254 538 Q 200 548 146 538 Z", fill: ac, stroke: OUT, strokeWidth: 2.5 }),
      /* @__PURE__ */ jsx15("path", { d: "M 250 556 Q 280 620 290 680", stroke: "#ffffff", strokeWidth: 6, opacity: 0.22, fill: "none", strokeLinecap: "round" })
    ] })
  ] });
};
var GozBandi = ({ b: b2, dx }) => {
  const u = Math.max(0, Math.min(1, b2 - 1));
  const ty = -70 * u, sc = 1 - 0.08 * u;
  const P3 = "#ffb3cc", PK = "#ff8fb3", IC = "#ffe1ec", D = "#6a2a50";
  return /* @__PURE__ */ jsxs15("g", { transform: `translate(${dx} ${ty}) translate(200 198) scale(${sc}) translate(-200 -198)`, opacity: Math.min(1, b2 * 4), children: [
    /* @__PURE__ */ jsx15("path", { d: "M 104 196 Q 112 186 126 188 M 296 196 Q 288 186 274 188", stroke: PK, strokeWidth: 9, strokeLinecap: "round", fill: "none" }),
    [-1, 1].map((s) => /* @__PURE__ */ jsxs15("g", { children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${200 + s * 38} 172 L ${200 + s * 62} 134 L ${200 + s * 76} 170 Z`, fill: P3, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx15("path", { d: `M ${200 + s * 46} 168 L ${200 + s * 61} 146 L ${200 + s * 69} 168 Z`, fill: PK })
    ] }, s)),
    /* @__PURE__ */ jsx15("path", { d: "M 124 196 Q 122 166 156 164 Q 178 160 200 170 Q 222 160 244 164 Q 278 166 276 196 Q 280 228 248 232 Q 226 236 210 222 Q 200 214 190 222 Q 174 236 152 232 Q 120 228 124 196 Z", fill: P3, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M 134 196 Q 134 174 158 172 Q 178 170 198 180 Q 222 170 242 172 Q 266 174 266 196 Q 268 220 246 222 Q 226 226 212 214 Q 200 206 188 214 Q 174 226 154 222 Q 132 220 134 196 Z", fill: "none", stroke: IC, strokeWidth: 3, strokeDasharray: "5 5" }),
    /* @__PURE__ */ jsx15("ellipse", { cx: 168, cy: 180, rx: 16, ry: 6, fill: "#ffffff", opacity: 0.5 }),
    [-1, 1].map((s) => /* @__PURE__ */ jsxs15("g", { children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${200 + s * 26} 198 Q ${200 + s * 46} 212 ${200 + s * 66} 198`, stroke: D, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" }),
      [0.15, 0.5, 0.85].map((q) => {
        const x = 200 + s * (26 + 40 * q), y = 198 + 14 * Math.sin(q * Math.PI) * 0.72;
        return /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y} l ${s * (q - 0.5) * 6} 8`, stroke: D, strokeWidth: 3, strokeLinecap: "round" }, q);
      }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 200 + s * 50, cy: 219, rx: 11, ry: 6, fill: "#ff6f9a", opacity: 0.6 })
    ] }, `g${s}`)),
    /* @__PURE__ */ jsx15("path", { d: "M 200 192 q -6 -7 -10 -2 q -3 5 10 13 q 13 -8 10 -13 q -4 -5 -10 2 Z", fill: "#ff5f8f", stroke: D, strokeWidth: 1.6 }),
    /* @__PURE__ */ jsxs15("g", { transform: "translate(262 170) rotate(18)", children: [
      /* @__PURE__ */ jsx15("path", { d: "M 0 0 q -22 -16 -24 2 q 2 16 24 -2 Z M 0 0 q 22 -16 24 2 q -2 16 -24 -2 Z", fill: "#ff6f9a", stroke: OUT, strokeWidth: 2.5 }),
      [[-14, -2], [12, 2], [-8, 5], [16, -4]].map(([x, y], i) => /* @__PURE__ */ jsx15("circle", { cx: x, cy: y, r: 2, fill: "#ffffff" }, i)),
      /* @__PURE__ */ jsx15("circle", { cx: 0, cy: 0, r: 5.5, fill: "#ff4f86", stroke: OUT, strokeWidth: 2 })
    ] })
  ] });
};
var HandProp = ({ prop, x, y }) => {
  switch (prop) {
    case "telefon":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 16, y: y - 70, width: 32, height: 62, rx: 7, fill: "#222630", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 11, y: y - 64, width: 22, height: 46, rx: 3, fill: "#5d7fb0" })
      ] });
    case "poset":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 44} ${y + 18} L ${x + 40} ${y + 18} L ${x + 52} ${y + 158} Q ${x} ${y + 178} ${x - 54} ${y + 158} Z`, fill: "#f3f1ea", stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 30} ${y + 28} Q ${x - 34} ${y - 52} ${x - 10} ${y - 56} Q ${x + 6} ${y - 52} ${x + 2} ${y + 28} Z`, fill: "#d79a4e", stroke: OUT, strokeWidth: SW5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 26} ${y - 22} L ${x - 8} ${y - 28} M ${x - 28} ${y - 2} L ${x - 6} ${y - 8}`, stroke: "#8a5523", strokeWidth: 3 })
      ] });
    case "fincan":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 22} ${y - 40} L ${x + 22} ${y - 40} L ${x + 18} ${y - 4} Q ${x} ${y + 4} ${x - 18} ${y - 4} Z`, fill: "#f4eee4", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 20} ${y - 32} q 16 4 2 20`, fill: "none", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 6} ${y - 52} q 6 -10 0 -20 M ${x + 6} ${y - 50} q 6 -10 0 -20`, stroke: "#fff", strokeOpacity: 0.6, strokeWidth: 3, fill: "none" })
      ] });
    case "tablet":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("defs", { children: /* @__PURE__ */ jsxs15("radialGradient", { id: "tbHale", children: [
          /* @__PURE__ */ jsx15("stop", { offset: "0", stopColor: "#9fc4ff", stopOpacity: 0.22 }),
          /* @__PURE__ */ jsx15("stop", { offset: "1", stopColor: "#9fc4ff", stopOpacity: 0 })
        ] }) }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x + 30, cy: y - 76, rx: 150, ry: 140, fill: "url(#tbHale)" }),
        /* @__PURE__ */ jsx15("rect", { x: x - 46, y: y - 150, width: 92, height: 136, rx: 12, fill: "#16181c", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 40, y: y - 144, width: 80, height: 124, rx: 8, fill: "#2a3446" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 40} ${y - 140} v 116`, stroke: "#9fc4ff", strokeWidth: 4, opacity: 0.8 }),
        /* @__PURE__ */ jsx15("circle", { cx: x, cy: y - 60, r: 5, fill: "#3a3e44" })
      ] });
    case "hindistan":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 40} ${y - 40} Q ${x - 44} ${y + 10} ${x} ${y + 14} Q ${x + 44} ${y + 10} ${x + 40} ${y - 40} Z`, fill: "#6a4a2c", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: y - 40, rx: 40, ry: 11, fill: "#f4ecd8", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: y - 39, rx: 32, ry: 7, fill: "#cfe4e8" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 30} ${y - 24} q 10 6 20 0 M ${x + 4} ${y - 12} q 10 6 20 0`, stroke: "#4a321c", strokeWidth: 2, fill: "none" })
      ] });
    case "kasik":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y} L ${x - 6} ${y - 70}`, stroke: "#c8ccd0", strokeWidth: 7, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x - 7, cy: y - 82, rx: 11, ry: 16, fill: "#d8dce0", stroke: OUT, strokeWidth: 2.5 })
      ] });
    case "kagit":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-6 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 46, y: y - 128, width: 92, height: 128, rx: 3, fill: "#fbfaf4", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 26, y: y - 118, width: 52, height: 9, fill: "#b81818" }),
        [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${x - 36} ${y - 96 + i * 22} h 10 M ${x - 22} ${y - 96 + i * 22} H ${x + 36} M ${x - 22} ${y - 88 + i * 22} H ${x + 20}`, stroke: "#6a6a6a", strokeWidth: 2.5 }, i))
      ] });
    case "koli":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-4 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 110, y: y - 120, width: 170, height: 130, rx: 5, fill: "#c89a62", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 110} ${y - 120} l 18 -22 h 134 l 18 22`, fill: "#b8884e", stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("rect", { x: x - 36, y: y - 120, width: 22, height: 130, fill: "#d8c8a0", opacity: 0.85 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 96} ${y - 40} h 40`, stroke: "#5a4028", strokeWidth: 4 })
      ] });
    case "havluYigin":
      return /* @__PURE__ */ jsx15("g", { transform: `rotate(-3 ${x} ${y})`, children: ["#f4f2ea", "#c8d8e4", "#f4f2ea", "#e8e0cc"].map((r, i) => /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 96, y: y - 30 - i * 26, width: 150, height: 28, rx: 9, fill: r, stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 86} ${y - 18 - i * 26} h 128`, stroke: "#00000018", strokeWidth: 3 })
      ] }, i)) });
    case "cikolata":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-12 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 16, y: y - 70, width: 32, height: 84, rx: 4, fill: "#5a2a8a", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 16, y: y - 40, width: 32, height: 22, fill: "#f2c21a" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 16} ${y - 70} l 4 -8 l 8 6 l 8 -6 l 8 6 l 4 -6 L ${x + 16} ${y - 70}`, fill: "#c0c4cc", stroke: OUT, strokeWidth: 2 })
      ] });
    case "onluk_top":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 40} ${y - 6} Q ${x - 46} ${y - 44} ${x - 14} ${y - 52} Q ${x + 18} ${y - 64} ${x + 40} ${y - 36} Q ${x + 52} ${y - 4} ${x + 30} ${y + 22} Q ${x} ${y + 36} ${x - 28} ${y + 22} Z`, fill: "#e8701a", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 26} ${y - 30} q 14 10 30 -4 M ${x - 8} ${y + 6} q 16 -14 32 -2 M ${x + 6} ${y - 44} q -2 16 10 24`, stroke: "#b8520e", strokeWidth: 3, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 30} ${y + 18} q 18 26 6 52`, stroke: "#e8701a", strokeWidth: 7, fill: "none", strokeLinecap: "round" })
      ] });
    case "ambalaj":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-18 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 22} ${y - 96} L ${x + 22} ${y - 92} L ${x + 20} ${y + 6} L ${x - 20} ${y + 4} Z`, fill: "#5a2a8a", stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("rect", { x: x - 21, y: y - 56, width: 42, height: 24, fill: "#f2c21a", transform: `rotate(2 ${x} ${y - 44})` }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 22} ${y - 96} l 6 -10 l 7 8 l 8 -12 l 7 10 l 6 -6 L ${x + 22} ${y - 92}`, fill: "#c8ccd4", stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 14} ${y - 80} q 10 6 24 -2 M ${x - 12} ${y - 20} q 12 -6 22 4`, stroke: "#3a1a5a", strokeWidth: 2.5, fill: "none" })
      ] });
    case "para":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-20 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 40, y: y - 46, width: 80, height: 40, rx: 3, fill: "#7ab88a", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("circle", { cx: x, cy: y - 26, r: 10, fill: "none", stroke: "#3a7a4a", strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("text", { x: x - 30, y: y - 12, fontFamily: "Arial", fontSize: 10, fontWeight: 800, fill: "#2a5a3a", children: "50" })
      ] });
    case "kagit_top":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 30} ${y - 4} L ${x - 20} ${y - 34} L ${x + 4} ${y - 40} L ${x + 28} ${y - 26} L ${x + 34} ${y + 2} L ${x + 22} ${y + 28} L ${x - 6} ${y + 34} L ${x - 28} ${y + 20} Z`, fill: "#e8e2d0", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 18} ${y - 20} L ${x + 2} ${y - 4} L ${x + 22} ${y - 14} M ${x + 2} ${y - 4} L ${x - 4} ${y + 22} M ${x - 22} ${y + 8} L ${x - 4} ${y + 2}`, stroke: "#b8b0a0", strokeWidth: 2.5, fill: "none" })
      ] });
    case "sozlesme":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-6 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 46, y: y - 128, width: 92, height: 128, rx: 3, fill: "#f8f5ee", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("circle", { cx: x, cy: y - 108, r: 9, fill: "none", stroke: "#1d2a44", strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("circle", { cx: x + 7, cy: y - 115, r: 2, fill: "#c9a24a" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 26} ${y - 90} H ${x + 26}`, stroke: "#1d2a44", strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 30} ${y - 70} H ${x + 30}`, stroke: "#1d2a44", strokeWidth: 6 }),
        [0, 1, 2].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${x - 32} ${y - 50 + i * 12} H ${x + (i === 2 ? 8 : 32)}`, stroke: "#9aa0b0", strokeWidth: 2 }, i)),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 34} ${y - 12} H ${x - 6} M ${x + 6} ${y - 12} H ${x + 34}`, stroke: "#1d2a44", strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 40} ${y - 30} q 20 10 40 0`, stroke: "#c8b890", strokeWidth: 6, opacity: 0.5, fill: "none" })
      ] });
    case "mektup":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 34, y: y - 52, width: 68, height: 46, fill: "#f3ead6", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 34} ${y - 52} L ${x} ${y - 26} L ${x + 34} ${y - 52}`, fill: "none", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("circle", { cx: x, cy: y - 26, r: 6, fill: "#b33" })
      ] });
    case "canta":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 18} ${y + 6} Q ${x} ${y - 30} ${x + 18} ${y + 6}`, fill: "none", stroke: OUT, strokeWidth: 5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 46, y: y + 6, width: 92, height: 74, rx: 12, fill: "#8a3b3b", stroke: OUT, strokeWidth: SW5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 8, y: y + 24, width: 16, height: 10, fill: "#d9b45a" })
      ] });
    case "cicek":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y} L ${x - 20} ${y - 80} M ${x} ${y} L ${x + 4} ${y - 90} M ${x} ${y} L ${x + 24} ${y - 76}`, stroke: "#3f7a3a", strokeWidth: 5 }),
        [
          [-20, -86, "#e2506a"],
          [4, -96, "#f2c14e"],
          [24, -82, "#e2506a"]
        ].map(([dx, dy, c2], i) => /* @__PURE__ */ jsx15("circle", { cx: x + dx, cy: y + dy, r: 14, fill: c2, stroke: OUT, strokeWidth: 3 }, i)),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 20} ${y - 10} L ${x + 20} ${y - 10} L ${x + 6} ${y + 24} L ${x - 6} ${y + 24} Z`, fill: "#d8c7a8", stroke: OUT, strokeWidth: 3 })
      ] });
    case "bicak":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 6, y: y - 20, width: 12, height: 34, rx: 3, fill: "#3a2a22", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 6} ${y - 20} L ${x - 4} ${y - 100} Q ${x + 10} ${y - 60} ${x + 6} ${y - 20} Z`, fill: "#d7dde3", stroke: OUT, strokeWidth: 3 })
      ] });
    case "anahtar":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("circle", { cx: x, cy: y - 30, r: 12, fill: "none", stroke: "#c9a75a", strokeWidth: 6 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y - 18} L ${x} ${y + 30} M ${x} ${y + 18} l 10 0 M ${x} ${y + 28} l 8 0`, stroke: "#c9a75a", strokeWidth: 6 })
      ] });
    case "kitap":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 40, y: y - 56, width: 80, height: 60, rx: 4, fill: "#3b5d8a", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 30} ${y - 46} H ${x + 30}`, stroke: "#d9c38a", strokeWidth: 4 })
      ] });
    case "tepsi":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 95, y: y - 24, width: 190, height: 16, rx: 6, fill: "#c4ccd2", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 60} ${y - 24} L ${x - 54} ${y - 52} L ${x - 26} ${y - 52} L ${x - 20} ${y - 24} Z`, fill: "#f6f2e8", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("circle", { cx: x - 46, cy: y - 56, r: 5, fill: "#e85a5a", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("circle", { cx: x - 34, cy: y - 57, r: 5, fill: "#f4f4f0", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 20} ${y - 24} L ${x + 26} ${y - 74} L ${x + 62} ${y - 74} L ${x + 68} ${y - 24} Z`, fill: "#dff0ff", fillOpacity: 0.75, stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 24} ${y - 50} H ${x + 64}`, stroke: "#9cc8ec", strokeWidth: 3 })
      ] });
    case "ilac":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: y - 24, rx: 11, ry: 6, fill: "#e85a5a", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y - 30} V ${y - 18}`, stroke: "#ffffff", strokeWidth: 2 })
      ] });
    case "pano":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 46, y: y - 120, width: 92, height: 124, rx: 6, fill: "#b98a5a", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 38, y: y - 108, width: 76, height: 104, fill: "#f6f4ee" }),
        /* @__PURE__ */ jsx15("rect", { x: x - 18, y: y - 126, width: 36, height: 16, rx: 4, fill: "#9aa4aa", stroke: OUT, strokeWidth: 3 }),
        [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${x - 28} ${y - 88 + i * 20} H ${x + 26}`, stroke: "#9aa0a6", strokeWidth: 3 }, i))
      ] });
    case "bardak":
      return /* @__PURE__ */ jsx15("path", { d: `M ${x - 22} ${y - 6} L ${x - 18} ${y - 74} L ${x + 18} ${y - 74} L ${x + 22} ${y - 6} Z`, fill: "#dff0ff", fillOpacity: 0.8, stroke: OUT, strokeWidth: 3 });
    case "sise":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 9} ${y - 30} L ${x - 9} ${y + 6} Q ${x - 24} ${y + 16} ${x - 24} ${y + 34} L ${x - 24} ${y + 118} Q ${x} ${y + 126} ${x + 24} ${y + 118} L ${x + 24} ${y + 34} Q ${x + 24} ${y + 16} ${x + 9} ${y + 6} L ${x + 9} ${y - 30} Z`, fill: "#2f5a2a", fillOpacity: 0.88, stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 22} ${y + 92} L ${x - 22} ${y + 117} Q ${x} ${y + 124} ${x + 22} ${y + 117} L ${x + 22} ${y + 92} Z`, fill: "#6a4a14", opacity: 0.55 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 14} ${y + 36} L ${x - 14} ${y + 100}`, stroke: "#ffffff", strokeOpacity: 0.3, strokeWidth: 4, strokeLinecap: "round" })
      ] });
    case "ahize":
      return /* @__PURE__ */ jsxs15("g", { transform: `translate(${AHIZE_DX} 0) rotate(${AHIZE_ROT} ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 6} ${y - 70} Q ${x - 16} ${y - 5} ${x - 6} ${y + 62}`, stroke: OUT, strokeWidth: 30, strokeLinecap: "round", fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 6} ${y - 70} Q ${x - 16} ${y - 5} ${x - 6} ${y + 62}`, stroke: "#d8d4c8", strokeWidth: 22, strokeLinecap: "round", fill: "none" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x - 2, cy: y - 78, rx: 22, ry: 15, fill: "#c8c2b2", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x - 2, cy: y + 70, rx: 22, ry: 15, fill: "#c8c2b2", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 2} ${y + 84} q 12 18 0 30 q -12 12 0 26 q 12 14 0 28 q -12 14 0 30`, stroke: "#5a564c", strokeWidth: 4, fill: "none" })
      ] });
    case "fener":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 10} ${y - 20} L ${x + 420} ${y - 220} L ${x + 420} ${y + 200} Z`, fill: "#fff6d0", opacity: 0.16 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 12, y: y - 30, width: 44, height: 22, rx: 6, fill: "#2a2a2e", stroke: OUT, strokeWidth: 3, transform: `rotate(-8 ${x} ${y})` }),
        /* @__PURE__ */ jsx15("rect", { x: x + 30, y: y - 34, width: 10, height: 30, rx: 3, fill: "#fff6d0", transform: `rotate(-8 ${x} ${y})` })
      ] });
    case "telsiz":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 16, y: y - 78, width: 32, height: 74, rx: 6, fill: "#1c1c1e", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 10, y: y - 70, width: 20, height: 14, fill: "#5a8a5a" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 8} ${y - 78} l 0 -40`, stroke: "#1c1c1e", strokeWidth: 6, strokeLinecap: "round" })
      ] });
    case "sopa":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-12 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 6} ${y - 260} L ${x + 6} ${y - 258} L ${x + 10} ${y + 300} L ${x - 2} ${y + 302} Z`, fill: "#7a5530", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 2} ${y - 120} l -16 -24 M ${x + 4} ${y + 80} l 14 -20`, stroke: "#7a5530", strokeWidth: 5 })
      ] });
    case "slime":
      return /* @__PURE__ */ jsx15(SlimeProp, { x, y });
    case "tesbih":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 8} ${y + 6} Q ${x - 30} ${y + 90} ${x} ${y + 120} Q ${x + 30} ${y + 90} ${x + 8} ${y + 6}`, stroke: "#3a2a20", strokeWidth: 1.5, fill: "none" }),
        new Array(13).fill(0).map((_, i) => {
          const u = i / 12;
          const px = i < 7 ? x - 8 - 22 * Math.sin(u * Math.PI * 1.08) : x + 8 + 22 * Math.sin((1 - u) * Math.PI * 1.08);
          const py = y + 10 + 108 * Math.sin(Math.min(1, (i < 7 ? u : 1 - u) * 1.85) * Math.PI / 2);
          return /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("ellipse", { cx: px, cy: py + 2, rx: 6.5, ry: 3.5, fill: "#f2f2ee", stroke: OUT, strokeWidth: 1.2 }),
            /* @__PURE__ */ jsx15("ellipse", { cx: px, cy: py - 1, rx: 5, ry: 4, fill: "#e2202e", stroke: OUT, strokeWidth: 1.2 })
          ] }, i);
        }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} ${y + 120} l 0 14 M ${x - 4} ${y + 134} l -2 22 M ${x} ${y + 134} l 0 24 M ${x + 4} ${y + 134} l 2 22`, stroke: "#c9a24a", strokeWidth: 3, strokeLinecap: "round" })
      ] });
    case "kolonya":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 16} ${y - 4} L ${x - 16} ${y - 62} Q ${x - 16} ${y - 74} ${x - 6} ${y - 78} L ${x - 6} ${y - 90} L ${x + 6} ${y - 90} L ${x + 6} ${y - 78} Q ${x + 16} ${y - 74} ${x + 16} ${y - 62} L ${x + 16} ${y - 4} Z`, fill: "#fff6b0", fillOpacity: 0.85, stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 8, y: y - 104, width: 16, height: 16, rx: 4, fill: "#e2202e", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 10} ${y - 50} H ${x + 10}`, stroke: "#e8d070", strokeWidth: 6 })
      ] });
    case "telefon_arka":
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("defs", { children: /* @__PURE__ */ jsxs15("radialGradient", { id: "tfArkaHale", children: [
          /* @__PURE__ */ jsx15("stop", { offset: "0", stopColor: "#cfe6ff", stopOpacity: 0.45 }),
          /* @__PURE__ */ jsx15("stop", { offset: "1", stopColor: "#cfe6ff", stopOpacity: 0 })
        ] }) }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: y - 50, rx: 70, ry: 80, fill: "url(#tfArkaHale)" }),
        /* @__PURE__ */ jsx15("rect", { x: x - 22, y: y - 92, width: 44, height: 86, rx: 9, fill: "#3a3f48", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 17, y: y - 86, width: 18, height: 24, rx: 6, fill: "#22262c", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("circle", { cx: x - 8, cy: y - 80, r: 3.4, fill: "#0e1014", stroke: "#6a7080", strokeWidth: 1 }),
        /* @__PURE__ */ jsx15("circle", { cx: x - 8, cy: y - 68, r: 3.4, fill: "#0e1014", stroke: "#6a7080", strokeWidth: 1 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 22} ${y - 86} V ${y - 12}`, stroke: "#cfe6ff", strokeWidth: 2.5, opacity: 0.8 })
      ] });
    case "kalem":
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(-35 ${x} ${y})`, children: [
        /* @__PURE__ */ jsx15("rect", { x: x - 5, y: y - 78, width: 10, height: 80, rx: 3, fill: "#1e2430", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("rect", { x: x - 5, y: y - 78, width: 10, height: 14, fill: "#c9a75a" })
      ] });
    default:
      return null;
  }
};
var AgizKapaEller = ({ look, k, dx, titre, tek }) => {
  const kk = Math.max(0, Math.min(1, k));
  const e = kk * kk * (3 - 2 * kk);
  const yOff = (1 - e) * 60;
  const sleeve = sleeveColor(look);
  const hand = (side, x, y, rot) => /* @__PURE__ */ jsxs15("g", { transform: `translate(${x} ${y + yOff}) rotate(${rot + titre * 1.6 * side}) scale(0.92)`, children: [
    /* @__PURE__ */ jsx15("path", { d: "M -22 26 L -26 96 L 26 96 L 22 26 Z", fill: look.skin, stroke: OUT, strokeWidth: 3.5 }),
    /* @__PURE__ */ jsx15("path", { d: "M -30 58 Q 0 66 30 58 L 34 120 L -34 120 Z", fill: sleeve, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M -28 66 Q 0 74 28 66", stroke: "#000", strokeOpacity: 0.18, strokeWidth: 4, fill: "none" }),
    /* @__PURE__ */ jsx15("path", { d: "M -31 32 L -32 -4 Q -33 -40 -24 -44 Q -16 -47 -12 -36 Q -9 -52 0 -52 Q 9 -52 11 -40 Q 16 -50 23 -46 Q 31 -41 32 -22 L 31 32 Q 0 42 -31 32 Z", fill: look.skin, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M -12 -34 L -12 -6 M 11 -38 L 10 -8 M -1 -48 L -1 -10", stroke: OUT, strokeWidth: 2.4, strokeOpacity: 0.55, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: "M -26 10 Q 0 18 26 8", stroke: look.skinShade, strokeWidth: 5, fill: "none", opacity: 0.6 }),
    /* @__PURE__ */ jsx15("path", { d: `M ${30 * side} 14 Q ${46 * side} 0 ${40 * side} -18 Q ${34 * side} -26 ${28 * side} -14 Z`, fill: look.skin, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" })
  ] });
  return /* @__PURE__ */ jsx15("g", { opacity: kk < 0.5 ? 0 : 1, children: tek === "sag" ? hand(-1, 212 + dx * 1.05, 290, -18) : tek === "sol" ? hand(1, 188 + dx * 1.05, 286, 18) : /* @__PURE__ */ jsxs15(Fragment6, { children: [
    hand(1, 172 + dx * 1.05, 282, 30),
    hand(-1, 228 + dx * 1.05, 292, -30)
  ] }) });
};
var AglaAgiz = ({ o, cx, cy, frame, titre }) => {
  const tr = Math.sin(frame * 2.6) * 1.8 * titre + Math.sin(frame * 4.1) * 0.9 * titre;
  const w = 17 + 6 * o;
  const kY = cy + 8 + 3 * o;
  const ust = cy - 3 - 2 * o;
  const alt = cy + 10 + 30 * o + tr;
  const lip = "#c4605f";
  if (o < 0.1) {
    return /* @__PURE__ */ jsxs15("g", { children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${cx - w} ${kY} Q ${cx - w * 0.45} ${cy - 3 + tr * 0.5} ${cx} ${cy + 1} Q ${cx + w * 0.45} ${cy - 3 - tr * 0.5} ${cx + w} ${kY}`, fill: "none", stroke: OUT, strokeWidth: 4.5, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx15("path", { d: `M ${cx - 8} ${cy + 26} Q ${cx} ${cy + 30} ${cx + 8} ${cy + 26}`, fill: "none", stroke: OUT, strokeWidth: 2.2, opacity: 0.35, strokeLinecap: "round" })
    ] });
  }
  return /* @__PURE__ */ jsxs15("g", { children: [
    /* @__PURE__ */ jsx15("path", { d: `M ${cx - w} ${kY} Q ${cx - w * 0.55} ${ust - 2} ${cx} ${ust} Q ${cx + w * 0.55} ${ust - 2} ${cx + w} ${kY} Q ${cx + w * 0.8} ${alt - 2} ${cx} ${alt} Q ${cx - w * 0.8} ${alt - 2} ${cx - w} ${kY} Z`, fill: "#5e2324", stroke: OUT, strokeWidth: 4, strokeLinejoin: "round" }),
    o > 0.22 ? /* @__PURE__ */ jsx15("path", { d: `M ${cx - w * 0.72} ${kY - 4} Q ${cx} ${ust - 1} ${cx + w * 0.72} ${kY - 4} L ${cx + w * 0.62} ${kY - 1} Q ${cx} ${ust + 6} ${cx - w * 0.62} ${kY - 1} Z`, fill: "#fffaf2" }) : null,
    o > 0.35 ? /* @__PURE__ */ jsx15("path", { d: `M ${cx - w * 0.5} ${alt - 2} Q ${cx} ${alt - 12 * o} ${cx + w * 0.5} ${alt - 2} Z`, fill: "#d9777a" }) : null,
    /* @__PURE__ */ jsx15("path", { d: `M ${cx - w * 0.7} ${alt + 2} Q ${cx} ${alt + 7} ${cx + w * 0.7} ${alt + 2}`, fill: "none", stroke: lip, strokeWidth: 3.2, strokeLinecap: "round", opacity: 0.75 }),
    /* @__PURE__ */ jsx15("path", { d: `M ${cx - 9} ${alt + 14} Q ${cx} ${alt + 19} ${cx + 9} ${alt + 14}`, fill: "none", stroke: OUT, strokeWidth: 2.2, opacity: 0.3, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx15("path", { d: `M ${cx - w - 2} ${kY + 2} q -4 8 -2 16 M ${cx + w + 2} ${kY + 2} q 4 8 2 16`, fill: "none", stroke: OUT, strokeWidth: 2.2, opacity: 0.28, strokeLinecap: "round" })
  ] });
};
var hickirDurum = (frame, fps, seed, k, faz = 0) => {
  if (k <= 0) return { spaz: 0, ver: 0, omzY: 0 };
  const P3 = 1.75;
  const tt = frame / fps + faz + seed * 0.37;
  const c2 = Math.floor(tt / P3);
  const u = tt - c2 * P3;
  const n = random2(`hc${seed}-${c2}`) < 0.45 ? 2 : 3;
  let spaz = 0;
  for (let i = 0; i < n; i++) {
    const d = u - i * 0.17;
    if (d >= 0) spaz = Math.max(spaz, Math.exp(-d * 15) * Math.min(1, d / 0.035));
  }
  const v0 = n * 0.17 + 0.06;
  const ver = (u > v0 ? Math.sin(Math.min(1, (u - v0) / (P3 - v0)) ** 0.7 * Math.PI) : 0) * k;
  spaz *= k;
  return { spaz, ver, omzY: 15 * spaz + 2.6 * ver * Math.sin(frame * 2.3) };
};
var HayaletYuz = ({ ten, dx, facePath, uid }) => {
  const c2 = Math.max(0, Math.min(1, (ten - 0.35) / 0.65));
  return /* @__PURE__ */ jsxs15("g", { children: [
    /* @__PURE__ */ jsxs15("defs", { children: [
      /* @__PURE__ */ jsx15("clipPath", { id: `${uid}hy`, children: /* @__PURE__ */ jsx15("path", { d: facePath }) }),
      /* @__PURE__ */ jsx15("filter", { id: `${uid}hyb`, children: /* @__PURE__ */ jsx15("feGaussianBlur", { stdDeviation: "4" }) })
    ] }),
    /* @__PURE__ */ jsxs15("g", { clipPath: `url(#${uid}hy)`, children: [
      /* @__PURE__ */ jsx15("path", { d: facePath, fill: "#e6ecef", opacity: 0.35 * ten }),
      [160, 240].map((x) => /* @__PURE__ */ jsx15("ellipse", { cx: x + dx, cy: 202, rx: 38, ry: 30, fill: "#2c2a3e", opacity: 0.42 * ten, filter: `url(#${uid}hyb)` }, x)),
      /* @__PURE__ */ jsxs15("g", { filter: `url(#${uid}hyb)`, opacity: c2, children: [
        /* @__PURE__ */ jsx15("ellipse", { cx: 142 + dx, cy: 268, rx: 26, ry: 18, fill: "#7d8f7a", opacity: 0.55 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 262 + dx, cy: 128, rx: 20, ry: 14, fill: "#7a6a88", opacity: 0.45 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 252 + dx, cy: 276, rx: 16, ry: 22, fill: "#6f7f6c", opacity: 0.5 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 176 + dx, cy: 116, rx: 14, ry: 9, fill: "#8a8a70", opacity: 0.4 }),
        /* @__PURE__ */ jsx15("path", { d: `M 120 250 Q 200 330 280 250 L 280 330 L 120 330 Z`, fill: "#5f6e74", opacity: 0.35 })
      ] }),
      /* @__PURE__ */ jsx15("g", { opacity: c2, stroke: "#4a4a5a", strokeWidth: 1.4, fill: "none", children: /* @__PURE__ */ jsx15("path", { d: `M ${138 + dx} 258 l 6 6 l -3 7 M ${258 + dx} 120 l -5 6 l 4 5` }) })
    ] })
  ] });
};
var SacYuz = ({ look, dx, frame, k }) => /* @__PURE__ */ jsx15("g", { strokeLinecap: "round", fill: "none", children: [[104, 196, -1], [116, 140, -1], [140, 104, -1], [176, 88, -1], [214, 86, 1], [252, 100, 1], [284, 134, 1], [298, 190, 1], [90, 250, -1], [310, 250, 1]].map(([x0, y0, sd], i) => {
  const L = (130 + i % 4 * 34) * k;
  const ph = frame * 0.055 + i * 1.3;
  const x1 = x0 + dx + sd * (34 + 30 * Math.sin(ph)) * k, y1 = y0 - L * 0.4;
  const x2 = x0 + dx + sd * (20 + 46 * Math.sin(ph + 1.4)) * k, y2 = y0 - L * 0.78;
  const x3 = x0 + dx + sd * (60 + 40 * Math.sin(ph + 2.3)) * k, y3 = y0 - L * 1.05;
  const d = `M ${x0 + dx} ${y0} C ${x1} ${y1} ${x2} ${y2} ${x3} ${y3}`;
  return /* @__PURE__ */ jsxs15("g", { children: [
    /* @__PURE__ */ jsx15("path", { d, stroke: OUT, strokeWidth: 12 - i % 3 * 2 }),
    /* @__PURE__ */ jsx15("path", { d, stroke: i % 2 ? look.hair.shade : look.hair.color, strokeWidth: 7.5 - i % 3 * 1.5 })
  ] }, i);
}) });
var govdeHareket = (look, pose, frame, fps) => {
  const seed = pose.seed ?? look.name.length * 7;
  const age = AGE[look.age];
  const kilo = Math.max(0, Math.min(1, look.kilo ?? 0));
  const wx = BUILD[look.build] * (1 + 0.14 * kilo) * (look.omuzEn ?? 1);
  const hikK = pose.hik !== void 0 && pose.hik > 0 ? Math.min(1, pose.hik / 0.28) ** 0.6 * (1 - 0.45 * Math.max(0, Math.min(1, (pose.hik - 0.75) / 0.25))) : 0;
  const hcK = Math.max(0, Math.min(1, pose.hickir ?? 0));
  const { spaz: hcSpaz, ver: hcVer } = hickirDurum(frame, fps, seed, hcK, pose.hickirFaz ?? 0);
  const walking = pose.body === "walk", running = pose.body === "kos";
  const runPh = running ? pose.kosPh ?? (frame + (pose.kosFaz ?? 0)) * 2 * Math.PI / (0.6 * fps) : 0;
  const runU = Math.sin(runPh);
  const bob = walking ? Math.abs(Math.cos(frame / 4)) * -3 : running ? -18 * Math.abs(Math.cos(runPh)) + 6 : 0;
  const sk = pose.sendeleK;
  const sLean = sk !== void 0 && sk > 0 && sk < 1 ? Math.sin(Math.PI * sk) * (1 - 0.3 * sk) : 0;
  const kah = pose.kahkaha ? Math.min(1, pose.kahkaha) * Math.abs(Math.sin(frame * 0.95)) : 0;
  const omzY = 14 * hikK + 7 * kah - 12 * Math.min(1, pose.omuzDus ?? 0) + 10 * Math.max(0, Math.min(1, pose.omuzKalk ?? 0)) + 15 * hcSpaz + 2.6 * hcVer * Math.sin(frame * 2.3);
  const dizK = pose.body === "sit" || pose.body === "walk" ? 0 : Math.max(0, Math.min(1, pose.diz ?? 0));
  const diz2 = pose.body === "sit" || pose.body === "walk" ? 0 : Math.max(0, Math.min(1, (pose.diz ?? 0) - 1));
  const syB = age.sy * (look.boy ?? 1);
  const yerK = Math.max(0, Math.min(1, pose.yerOtur ?? 0));
  const groundShift = 680 * (1 - syB) + 185 * dizK + 95 * diz2 + 345 * yerK;
  const bodyT = `translate(200 300) scale(${age.sx} ${syB}) translate(-200 -300)${running ? ` rotate(${2.4 * runU} 200 600)` : ""}${sLean > 0 ? ` translate(0 ${24 * sLean}) rotate(${-13 * sLean} 200 980)` : ""}`;
  return { seed, age, kilo, wx, hikK, hcK, hcSpaz, hcVer, walking, running, runPh, runU, bob, sLean, kah, omzY, dizK, diz2, syB, yerK, groundShift, bodyT, shoulderOff: 72 * wx };
};
var Character = ({ look, pose = {}, size = 1e3, style, flip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const seed = pose.seed ?? look.name.length * 7;
  const emo = pose.emotion ?? "notr";
  const GH = govdeHareket(look, pose, frame, fps);
  const hikK = GH.hikK;
  const face00 = pose.duyguOnce && pose.duyguK !== void 0 && pose.duyguK < 1 ? yuzKaristir(EMOTION_FACE[pose.duyguOnce], EMOTION_FACE[emo], pose.duyguK) : EMOTION_FACE[emo];
  const hcK = GH.hcK, hcSpaz = GH.hcSpaz, hcVer = GH.hcVer;
  const face0 = hcK > 0 ? { ...face00, browInner: face00.browInner + 7 * hcK + 4 * hcSpaz, browOuter: face00.browOuter - 3 * hcK, browLift: face00.browLift - 2 * hcSpaz } : face00;
  const face2 = hikK > 0 ? { ...face0, eyeOpen: face0.eyeOpen + 0.28 * hikK, browLift: face0.browLift - 8 * hikK, browInner: face0.browInner + 4 * hikK } : face0;
  const blink0 = useBlink(seed);
  const blink = pose.kirpmaz ? 0 : blink0;
  const age = AGE[look.age];
  const kilo = Math.max(0, Math.min(1, look.kilo ?? 0));
  const wx = GH.wx;
  const male = look.gender === "m";
  const skin = look.skin;
  const out = look.outfit;
  const breathAmt = pose.breath ?? (emo === "korkmus" || emo === "ofkeli" || emo === "agliyor" ? 2 : 1);
  const breathSpeed = breathAmt > 1.5 ? 9 : 22;
  const nk = Math.max(0, Math.min(1, pose.nefesKesik ?? 0));
  const kesikV = (() => {
    if (nk <= 0) return 0;
    const ph = (frame + seed * 13) / fps / 1.1 % 1;
    const sst = (x) => x * x * (3 - 2 * x);
    if (ph < 0.6) {
      const i = Math.floor(ph / 0.2), f = ph % 0.2 / 0.2;
      return (i + sst(Math.min(1, f * 2.4))) / 3;
    }
    return 1 - sst((ph - 0.6) / 0.4) + 0.04 * Math.sin(frame * 2.1);
  })();
  const breathe = (1 - nk) * Math.sin((frame + seed * 13) / breathSpeed) * 0.01 * breathAmt + nk * (kesikV - 0.5) * 2 * 95e-4 * breathAmt;
  const titre = Math.max(0, Math.min(1, pose.titre ?? 0));
  const titreR = titre * (0.55 * Math.sin(frame * 2.31 + seed) + 0.35 * Math.sin(frame * 3.73 + seed * 2) + 0.2 * Math.sin(frame * 5.9));
  const sobbing = emo === "agliyor" ? Math.max(0, Math.sin(frame / 4)) * 3 : 0;
  const sway = Math.sin((frame + seed * 7) / 40) * 1.2;
  const walking = pose.body === "walk";
  const walkPhase = walking ? Math.sin(frame / 4) : 0;
  const running = pose.body === "kos";
  const runPh = running ? pose.kosPh ?? (frame + (pose.kosFaz ?? 0)) * 2 * Math.PI / (0.6 * fps) : 0;
  const runU = Math.sin(runPh);
  const bob = GH.bob;
  const yaw = pose.yaw ?? 0;
  const strong = Math.sign(yaw) * Math.max(0, Math.abs(yaw) - 0.6);
  const dx = yaw * 24 + strong * 70;
  const lookX = pose.lookX ?? yaw * 0.6;
  const tk = Math.max(0, Math.min(1, pose.taklit ?? 0));
  const tkK = Math.max(tk, Math.min(1, pose.tekKas ?? 0));
  const tek = Math.max(0, Math.min(1, pose.tekKas ?? 0));
  const lookY = (pose.lookY ?? 0) + 0.3 * (pose.yutkun !== void 0 && pose.yutkun > 0 && pose.yutkun < 1 ? Math.sin(Math.PI * pose.yutkun) : 0);
  const eyeOpenBase = (look.agirKapak ? 0.84 : 1) * face2.eyeOpen * (1 - Math.max(blink, pose.eyesClosed ?? 0, hcK > 0 ? 0.48 * hcK + 0.4 * hcSpaz + 0.14 * hcVer : 0));
  const time = pose.speech ? pose.speech.t ?? (frame - pose.speech.from) / fps : -1;
  let vis = pose.speech ? currentViseme(pose.speech.cues, time) : null;
  if (!vis && pose.talk && pose.talk.some(([a2, b2]) => frame >= a2 && frame < b2)) {
    const opts = ["A", "E", "L", "O", "M", "I", "L", "A"];
    vis = opts[Math.floor(random2(`t-${seed}-${Math.floor(frame / 3)}`) * opts.length)];
  }
  const yk = pose.yutkun !== void 0 && pose.yutkun > 0 && pose.yutkun < 1 ? Math.sin(Math.PI * pose.yutkun) : 0;
  const amp = (pose.agizAmp ?? 1) * (emo === "dehset" ? 1.45 : emo === "dehsetGercek" ? 1.3 : emo === "ofkeli" || emo === "korkmus" || emo === "sok" ? 1.25 : emo === "uzgun" || emo === "yorgun" ? 0.8 : 1);
  const browColor = look.kasRenk ? look.kasRenk : look.yakisikli ? look.hair.shade : look.age === "old" && !["hijab"].includes(look.hair.style) ? "#7d746c" : look.hair.style === "hijab" ? "#4a3428" : look.hair.color;
  const g = GESTURES[pose.gesture ?? "rest"] ?? GESTURES.rest;
  const armL = { ...g.L, ...pose.armL ?? {} };
  const armR = { ...g.R, ...pose.armR ?? {} };
  if (pose.gesture === "elSalla") armR.fore += Math.sin(frame / 3) * 18;
  if (pose.gesture === "cagir") {
    const c2 = Math.sin(frame / 3.2);
    armL.fore += 22 * c2;
    armL.upper += 4 * c2;
  }
  if (pose.gesture === "krem") {
    armR.fore += Math.sin(frame / 2.4) * 5;
    armR.upper += Math.sin(frame / 2.4 + 1.2) * 3;
  }
  if (pose.gesture === "kafaKasi") armR.fore += Math.sin(frame / 1.7) * 9;
  if (pose.gesture === "gobekKasi") {
    armL.fore += Math.sin(frame / 1.9) * 8;
    armL.upper += Math.sin(frame / 1.9 + 0.8) * 3;
  }
  if (pose.gesture === "slime") {
    const c2 = Math.sin(frame / 7);
    armL.upper += 6 * c2;
    armR.upper -= 6 * c2;
    armL.fore -= 6 * c2;
    armR.fore += 6 * c2;
  }
  if (pose.gesture === "ok\u015Fa") armL.upper += Math.sin(frame / 5) * 5;
  if (pose.gesture === "havaImzaSol") {
    const st = Math.floor(frame / 7);
    armR.fore += (random2(`hs${st}`) - 0.5) * 16;
    armR.upper += (random2(`hu${st}`) - 0.5) * 8;
  }
  if (pose.gesture === "havaImza") {
    armL.fore += Math.sin(frame / 2.2) * 9 + Math.sin(frame / 5.3) * 5;
    armL.upper += Math.cos(frame / 3.1) * 5;
  }
  if (pose.gesture === "raf") {
    armR.fore += Math.sin(frame / 4) * 12;
    armR.upper += Math.sin(frame / 6) * 6;
    armL.fore += Math.cos(frame / 5) * 9;
  }
  const oc = pose.onlukCikar;
  let takil = 0, cekis = 0;
  let onlCik;
  if (oc !== void 0) {
    const k = Math.max(0, Math.min(1, oc));
    if (k < 0.15) onlCik = 1 - 0.28 * (k / 0.15);
    else if (k < 0.3) onlCik = 0.72 - 0.16 * ((k - 0.15) / 0.15);
    else if (k < 0.75) {
      takil = Math.min(1, (k - 0.3) / 0.05);
      const j = (k - 0.3) / 0.45;
      cekis = Math.max(0, Math.sin(j * Math.PI * 2 * 2 - 0.4)) ** 2;
      onlCik = 0.56 - 0.03 * cekis;
    } else if (k < 0.85) {
      takil = 1 - (k - 0.75) / 0.1;
      onlCik = 0.53 - 0.09 * ((k - 0.75) / 0.1);
    } else onlCik = 0.44 - 0.19 * ((k - 0.85) / 0.15);
  }
  const onl = onlCik ?? pose.onluk;
  if (onl !== void 0 && onl < 1) {
    const K2 = [
      [0, { upper: 12, fore: -62, ul: 0.8 }],
      [0.26, { upper: 12, fore: -62, ul: 0.8 }],
      [0.44, { upper: 162, fore: -16, ul: 1 }],
      [0.56, { upper: 162, fore: -16, ul: 1 }],
      [0.72, { upper: 38, fore: -112, ul: 0.8 }],
      [0.86, { upper: -14, fore: 26, ul: 0.9, fl: 0.55 }],
      [1, { upper: 6, fore: 0, ul: 1 }]
    ];
    let i = 0;
    while (i < K2.length - 2 && onl > K2[i + 1][0]) i++;
    const [a0, A] = K2[i], [a1, B] = K2[i + 1];
    const u = Math.max(0, Math.min(1, (onl - a0) / Math.max(1e-6, a1 - a0)));
    const e = u * u * (3 - 2 * u);
    const mix = (x, y) => (x ?? 1) + ((y ?? 1) - (x ?? 1)) * e;
    const arm = { upper: A.upper + (B.upper - A.upper) * e, fore: A.fore + (B.fore - A.fore) * e, ul: mix(A.ul, B.ul), fl: mix(A.fl, B.fl) };
    Object.assign(armL, arm);
    Object.assign(armR, arm);
  }
  if (cekis > 0) {
    armL.upper -= 14 * cekis;
    armR.upper -= 14 * cekis;
    armL.fore -= 10 * cekis;
    armR.fore -= 10 * cekis;
  }
  const ya = pose.yereAt;
  let propGizle = false;
  if (ya !== void 0 && ya > -0.5) {
    const kf2 = [[-0.5, -4, -78], [-0.08, 150, -38], [0, 120, -20], [0.12, 12, -6], [0.5, 6, 0]];
    let i = 0;
    while (i < kf2.length - 2 && ya > kf2[i + 1][0]) i++;
    const [t0, u0, f0] = kf2[i], [t1, u1, f1] = kf2[i + 1];
    const e = Math.max(0, Math.min(1, (ya - t0) / (t1 - t0)));
    const ee = e * e * (3 - 2 * e);
    armR.upper = u0 + (u1 - u0) * ee;
    armR.fore = f0 + (f1 - f0) * ee;
    armR.ul = 1;
    armR.fl = 1;
    propGizle = ya > 0.04;
  }
  const sLean = GH.sLean;
  if (sLean > 0) {
    armL.upper += 70 * sLean;
    armL.fore -= 30 * sLean;
    armR.upper += 45 * sLean;
    armR.fore += 20 * sLean;
  }
  if (running) {
    Object.assign(armL, { upper: 15 - 5 * runU, fore: -40 - 24 * runU, ul: 0.875 - 0.085 * runU, fl: 0.74 - 0.22 * runU });
    Object.assign(armR, { upper: 15 + 5 * runU, fore: -40 + 24 * runU, ul: 0.875 + 0.085 * runU, fl: 0.74 + 0.22 * runU });
  }
  if (walking) {
    armL.upper += walkPhase * 10;
    armR.upper += walkPhase * 10;
  }
  const shoulderOff = 72 * wx;
  const sleeve = sleeveColor(look);
  const shortSleeve = SHORT_SLEEVES.has(out.type) || !!look.kisaKol;
  const longCoat = LONG_COATS.has(out.type);
  const Arm = ({ side, a: a0 }) => {
    const a2 = Math.abs(a0.upper) <= 10 && Math.abs(a0.fore) < 0.5 ? { ...a0, fore: -11 } : a0;
    const sx = side === "l" ? 200 - shoulderOff : 200 + shoulderOff;
    const dir = side === "l" ? 1 : -1;
    const ul = 140 * (a2.ul ?? 1);
    const fl = 108 * (a2.fl ?? 1);
    const ey = 355 + ul;
    const hy = ey + fl;
    const AW = 22 * (1 + 0.55 * kilo), EW = 19 * (1 + 0.55 * kilo), HW = 16 * (1 + 0.6 * kilo);
    const upperD = `M ${sx - AW} 352 A ${AW} ${AW} 0 0 1 ${sx + AW} 352 Q ${sx + AW + 2} ${355 + ul * 0.6} ${sx + EW} ${ey} A ${EW} ${EW} 0 0 1 ${sx - EW} ${ey} Q ${sx - AW - 3} ${355 + ul * 0.6} ${sx - AW} 352 Z`;
    const foreD = `M ${sx - EW} ${ey} A ${EW} ${EW} 0 0 1 ${sx + EW} ${ey} L ${sx + HW} ${hy} L ${sx - HW} ${hy} Z`;
    const armFill = shortSleeve ? skin : sleeve;
    const handFill = look.eldiven ?? skin;
    const sivali = !!look.sivali;
    return /* @__PURE__ */ jsxs15("g", { transform: `rotate(${a2.upper * dir} ${sx} 355)`, children: [
      /* @__PURE__ */ jsx15("path", { d: upperD, fill: OUT, stroke: OUT, strokeWidth: SW5 * 2, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx15("g", { transform: `rotate(${a2.fore * dir} ${sx} ${ey})`, children: /* @__PURE__ */ jsx15("path", { d: foreD, fill: OUT, stroke: OUT, strokeWidth: SW5 * 2, strokeLinejoin: "round" }) }),
      /* @__PURE__ */ jsx15("path", { d: upperD, fill: armFill }),
      look.kil && shortSleeve ? /* @__PURE__ */ jsx15("g", { stroke: look.hair.color, strokeWidth: 2, opacity: 0.5, strokeLinecap: "round", children: [0.15, 0.3, 0.45, 0.6, 0.75].map((q, i) => /* @__PURE__ */ jsx15("path", { d: `M ${sx + (i % 2 ? 6 : -8)} ${355 + ul * q} l ${i % 2 ? 4 : -4} 6` }, i)) }) : null,
      look.sargi && side === "l" ? /* @__PURE__ */ jsx15("rect", { x: sx - 27, y: 360 + ul * 0.55, width: 54, height: 30, rx: 9, fill: "#5f8a3a", stroke: OUT, strokeWidth: 3 }) : null,
      shortSleeve && out.type !== "atlet" && out.type !== "pestamal" && out.type !== "badi" && out.type !== "elbiseSik" && out.type !== "crop" ? /* @__PURE__ */ jsx15("path", { d: `M ${sx - 24} 352 A 24 24 0 0 1 ${sx + 24} 352 L ${sx + 25} ${355 + ul * 0.45} L ${sx - 25} ${355 + ul * 0.45} Z`, fill: out.top, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }) : null,
      /* @__PURE__ */ jsxs15("g", { transform: `rotate(${a2.fore * dir} ${sx} ${ey})`, children: [
        /* @__PURE__ */ jsx15("path", { d: foreD, fill: sivali ? skin : armFill }),
        look.kil && shortSleeve ? /* @__PURE__ */ jsx15("g", { stroke: look.hair.color, strokeWidth: 2, opacity: 0.55, strokeLinecap: "round", children: [0.2, 0.35, 0.5, 0.65, 0.8].map((q, i) => /* @__PURE__ */ jsx15("path", { d: `M ${sx + (i % 2 ? 5 : -7)} ${ey + (hy - ey) * q} l ${i % 2 ? 4 : -4} 6` }, i)) }) : null,
        sivali ? /* @__PURE__ */ jsx15("rect", { x: sx - 21, y: ey - 6, width: 42, height: 22, rx: 6, fill: sleeve, stroke: OUT, strokeWidth: 3 }) : null,
        out.type === "kurye" ? /* @__PURE__ */ jsx15("rect", { x: sx - 18, y: ey + fl * 0.38, width: 36, height: 14, fill: "#e4eaee", stroke: OUT, strokeWidth: 2.5 }) : null,
        !shortSleeve && out.type === "tracksuit" ? /* @__PURE__ */ jsx15("path", { d: `M ${sx + 12} ${ey} L ${sx + 10} ${hy}`, stroke: "#fff", strokeWidth: 5 }) : null,
        !shortSleeve && !sivali ? /* @__PURE__ */ jsx15("rect", { x: sx - 17, y: hy - 12, width: 34, height: 10, fill: out.topShade, stroke: OUT, strokeWidth: 3 }) : null,
        /* @__PURE__ */ jsx15(BilekEk, { look, side, sx, hy }),
        side === "r" && look.bileklik ? /* @__PURE__ */ jsx15("rect", { x: sx - 18, y: hy - 4, width: 36, height: 12, rx: 4, fill: "#f6f6f2", stroke: OUT, strokeWidth: 3 }) : null,
        (pose.agizKapa ?? 0) > 0.5 && (!pose.agizKapaEl || pose.agizKapaEl === "sag" === (side === "r")) ? null : /* @__PURE__ */ jsxs15(Fragment6, { children: [
          /* @__PURE__ */ jsx15("circle", { cx: sx, cy: hy + 12, r: 21 * (1 + 0.22 * kilo), fill: handFill, stroke: OUT, strokeWidth: SW5 }),
          look.tirnak ? [-11, -1, 9].map((dxn) => /* @__PURE__ */ jsx15("ellipse", { cx: sx + dxn, cy: hy + 30, rx: 3.6, ry: 5, fill: look.tirnak, stroke: OUT, strokeWidth: 1.5 }, dxn)) : null,
          look.kil ? /* @__PURE__ */ jsx15("path", { d: `M ${sx - 8} ${hy + 4} l 3 -5 M ${sx + 2} ${hy + 2} l 3 -5 M ${sx + 10} ${hy + 6} l 3 -5`, stroke: look.hair.color, strokeWidth: 1.8, opacity: 0.6 }) : null,
          /* @__PURE__ */ jsx15("path", { d: `M ${sx + 12 * dir * -1} ${hy + 2} q ${-10 * dir} 6 ${-4 * dir} 16`, fill: "none", stroke: OUT, strokeWidth: 3, strokeLinecap: "round", opacity: 0.7 })
        ] }),
        side === "l" && pose.murekkep ? /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("circle", { cx: sx - 6, cy: hy + 24, r: 7, fill: "#10204a", opacity: 0.9 }),
          /* @__PURE__ */ jsx15("path", { d: `M ${sx + 12} ${hy + 4} q 6 14 2 26`, stroke: "#10204a", strokeWidth: 5, strokeLinecap: "round", opacity: 0.6, fill: "none" })
        ] }) : null,
        side === "r" && pose.prop && pose.prop !== "none" && !propGizle ? /* @__PURE__ */ jsxs15("g", { transform: `rotate(${-(a2.upper + a2.fore) * dir} ${sx} ${hy + 12})`, children: [
          /* @__PURE__ */ jsx15(HandProp, { prop: pose.prop, x: sx, y: hy + 12, look }),
          /* @__PURE__ */ jsx15("circle", { cx: sx, cy: hy + 12, r: 21 * (1 + 0.22 * kilo), fill: handFill, stroke: OUT, strokeWidth: SW5 })
        ] }) : null
      ] })
    ] });
  };
  const AyakEk = ({ side }) => {
    const m = (d) => d;
    const ayna = side < 0 ? void 0 : "translate(400 0) scale(-1 1)";
    if (look.tavsanTerlik) {
      const c2 = look.tavsanTerlik;
      return /* @__PURE__ */ jsxs15("g", { transform: ayna, children: [
        /* @__PURE__ */ jsx15("path", { d: "M 120 972 Q 116 992 146 992 L 204 992 L 204 972 Z", fill: "#ffffff", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 122 970 Q 112 930 152 924 L 204 926 L 204 976 L 132 978 Z", fill: c2, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 138, cy: 918, rx: 8, ry: 22, fill: c2, stroke: OUT, strokeWidth: 3, transform: "rotate(-24 138 918)" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 156, cy: 914, rx: 8, ry: 22, fill: c2, stroke: OUT, strokeWidth: 3, transform: "rotate(-6 156 914)" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 138, cy: 920, rx: 3.5, ry: 13, fill: "#ffb0c8", transform: "rotate(-24 138 920)" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 156, cy: 916, rx: 3.5, ry: 13, fill: "#ffb0c8", transform: "rotate(-6 156 916)" }),
        /* @__PURE__ */ jsx15("circle", { cx: 136, cy: 950, r: 3, fill: OUT }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 126, cy: 958, rx: 4, ry: 3, fill: "#ff8aac" })
      ] });
    }
    if (look.terlik && look.tekTerlik && side === 1) {
      return /* @__PURE__ */ jsxs15("g", { transform: ayna, children: [
        /* @__PURE__ */ jsx15("path", { d: "M 134 948 Q 124 980 158 980 L 200 980 L 200 944 Z", fill: "#e6e2d8", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 140, cy: 964, rx: 6, ry: 5, fill: skin, stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("path", { d: "M 160 956 q 10 4 20 0", stroke: "#bdb6a6", strokeWidth: 2.5, fill: "none" })
      ] });
    }
    if (look.terlik) {
      return /* @__PURE__ */ jsxs15("g", { transform: ayna, children: [
        /* @__PURE__ */ jsx15("path", { d: m("M 126 968 Q 124 986 150 986 L 202 986 L 202 968 Z"), fill: "#2b2f36", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: m("M 136 950 Q 128 974 160 972 L 198 972 L 198 946 Z"), fill: skin, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: m("M 148 952 L 198 950 L 198 966 L 144 968 Z"), fill: look.terlik, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: m("M 134 962 q 2 -8 8 -6 M 136 970 q 3 -6 8 -4"), stroke: OUT, strokeWidth: 2.2, fill: "none", strokeLinecap: "round", opacity: 0.7 })
      ] });
    }
    if (look.bagcik) {
      return /* @__PURE__ */ jsxs15("g", { stroke: look.bagcik, strokeWidth: 3.2, strokeLinecap: "round", fill: "none", transform: ayna, children: [
        /* @__PURE__ */ jsx15("path", { d: m("M 172 951 L 192 959 M 172 959 L 192 951") }),
        /* @__PURE__ */ jsx15("path", { d: m("M 182 950 q -12 -12 -14 -2 q 4 6 14 2 q 12 -12 14 -2 q -4 6 -14 2") })
      ] });
    }
    return null;
  };
  const YerBacak = ({ k }) => {
    const ciplakBacak = ["badi", "elbiseSik", "crop", "pestamal", "dress", "hostes", "yerli"].includes(out.type);
    const pants = ciplakBacak ? skin : out.bottom;
    const F2 = 985 - 345 * k;
    const shoe = out.shoes === "skin" ? skin : out.shoes;
    const parts = [-1, 1].map((side) => {
      const kx = (side < 0 ? 172 : 228) + side * 18 * k;
      const ky = 790 - 315 * k;
      const fx = (side < 0 ? 170 : 230) + side * 26 * k;
      const fy = F2 - 36 + 52 * k;
      const w = 28 + 3 * k;
      const h0 = side < 0 ? 146 : 200, h1 = side < 0 ? 200 : 254;
      return { side, kx, ky, fx, fy, w, h0, h1 };
    });
    return /* @__PURE__ */ jsxs15("g", { children: [
      parts.map(({ side, kx, ky, w, h0, h1 }) => (
        // uyluk: kalçadan dize; dış yanı kaslı kavis (kalçada geniş, dize doğru incelir), baldırın arkasından taşar
        /* @__PURE__ */ jsx15(
          "path",
          {
            d: side < 0 ? `M ${h1} 600 L ${h0} 600 Q ${h0 - 14} ${(600 + ky) / 2} ${kx - w - 4} ${ky + 18} L ${kx + w - 6} ${ky + 18} Z` : `M ${h0} 600 L ${h1} 600 Q ${h1 + 14} ${(600 + ky) / 2} ${kx + w + 4} ${ky + 18} L ${kx - w + 6} ${ky + 18} Z`,
            fill: pants,
            stroke: OUT,
            strokeWidth: SW5,
            strokeLinejoin: "round"
          },
          `u${side}`
        )
      )),
      out.type === "pestamal" ? (() => {
        const L = parts[0], R2 = parts[1];
        const d = `M 108 600 Q 200 616 292 600 L ${R2.kx + R2.w + 8} ${R2.ky + 14} Q 200 ${R2.ky + 40} ${L.kx - L.w - 8} ${L.ky + 14} Z`;
        return /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d, fill: out.bottom ?? "#c8433a", stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
          [0.2, 0.4, 0.6, 0.8].map((u, n) => /* @__PURE__ */ jsx15("path", { d: `M ${108 + 184 * u} 606 L ${L.kx - L.w + (R2.kx + R2.w - L.kx + L.w) * u} ${L.ky + 22}`, stroke: out.accent ?? "#f2ece0", strokeWidth: n % 2 ? 9 : 5, opacity: 0.8 }, n))
        ] });
      })() : null,
      parts.map(({ side, kx, ky, fx, fy, w }) => /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${kx - w} ${ky + 14} Q ${kx - w} ${ky - 18} ${kx} ${ky - 20} Q ${kx + w} ${ky - 18} ${kx + w} ${ky + 14} Q ${kx + w + (side > 0 ? 6 : 1)} ${ky + (fy - ky) * 0.4} ${fx + w * 0.62} ${fy - 4} L ${fx - w * 0.62} ${fy - 4} Q ${kx - w - (side < 0 ? 6 : 1)} ${ky + (fy - ky) * 0.4} ${kx - w} ${ky + 14} Z`, fill: pants, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${kx + side * w * 0.5} ${ky + 26} Q ${kx + side * w * 0.62} ${ky + (fy - ky) * 0.45} ${fx + side * w * 0.35} ${fy - 10}`, stroke: "#00000026", strokeWidth: 6, fill: "none", strokeLinecap: "round" })
      ] }, `s${side}`)),
      parts.map(({ side, kx, ky, w }) => /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, k * 3), children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${kx - w * 0.5} ${ky - 6} Q ${kx} ${ky - 16} ${kx + w * 0.5} ${ky - 6}`, stroke: "#ffffff", strokeWidth: 5, opacity: 0.22, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${kx - w * 0.45} ${ky + 16} Q ${kx} ${ky + 22} ${kx + w * 0.45} ${ky + 16}`, stroke: "#00000022", strokeWidth: 4, fill: "none", strokeLinecap: "round" })
      ] }, `d${side}`)),
      parts.map(({ side, fx, fy }) => /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${fx - 30} ${fy - 4} Q ${fx - 36} ${fy + 30 + 6 * k} ${fx} ${fy + 32 + 6 * k} Q ${fx + 36} ${fy + 30 + 6 * k} ${fx + 30} ${fy - 4} Z`, fill: shoe, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${fx - 31} ${fy + 18 + 4 * k} Q ${fx} ${fy + 26 + 6 * k} ${fx + 31} ${fy + 18 + 4 * k}`, stroke: "#b8b8b8", strokeWidth: 6, fill: "none", opacity: 0.8 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${fx - 12} ${fy + 2} L ${fx + 12} ${fy + 2} M ${fx - 10} ${fy + 9} L ${fx + 10} ${fy + 9}`, stroke: "#9a9a9a", strokeWidth: 2.5, opacity: 0.7 * k })
      ] }, `a${side}`))
    ] });
  };
  const Legs = () => {
    const pants = out.bottom;
    const skirt = out.type === "maksiEtek" || out.type === "badi" || out.type === "elbiseSik" || out.type === "crop" || out.type === "pestamal" || out.type === "dress" || out.type === "hostes" || out.type === "yerli" || out.type === "school" && !male;
    const legFill = skirt ? skin : pants;
    if (pose.body === "sit" && pose.bacakUst) {
      const shoe = out.shoes === "skin" ? skin : out.shoes;
      return /* @__PURE__ */ jsxs15("g", { transform: pose.bacakUst < 0 ? "translate(400 0) scale(-1 1)" : void 0, children: [
        /* @__PURE__ */ jsx15("path", { d: "M 140 600 L 122 690 Q 160 676 196 692 L 200 640 L 204 692 Q 240 676 278 690 L 260 600 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 124 716 Q 122 668 159 664 Q 196 668 194 716 Q 190 770 186 800 Q 184 842 178 878 L 138 878 Q 132 842 132 800 Q 128 770 124 716 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        look.terlik || look.tavsanTerlik ? null : /* @__PURE__ */ jsx15("path", { d: "M 124 876 Q 120 908 156 908 L 190 908 L 190 876 Z", fill: shoe, stroke: OUT, strokeWidth: SW5 }),
        /* @__PURE__ */ jsx15("path", { d: "M 138 706 Q 150 690 178 692 Q 214 744 252 806 Q 258 822 244 830 Q 230 834 222 822 Q 176 770 138 706 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 170 712 Q 200 752 228 796", stroke: "#00000022", strokeWidth: 5, fill: "none" }),
        look.terlik || look.tavsanTerlik ? null : /* @__PURE__ */ jsx15("path", { d: "M 226 816 Q 236 846 262 862 Q 276 866 274 852 Q 266 826 250 806 Z", fill: shoe, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 262 606 Q 272 652 240 680 Q 200 708 150 714 Q 118 714 116 690 Q 116 666 146 660 Q 190 650 214 612 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 134 672 Q 148 664 162 670", stroke: "#ffffff", strokeWidth: 5, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 150 706 Q 196 700 236 676", stroke: "#00000024", strokeWidth: 5, fill: "none" })
      ] });
    }
    if (pose.body === "sit") {
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 140 600 L 122 690 Q 160 676 196 692 L 200 640 L 204 692 Q 240 676 278 690 L 260 600 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        [-1, 1].map((sd) => /* @__PURE__ */ jsxs15("g", { transform: sd > 0 ? "translate(400 0) scale(-1 1)" : void 0, children: [
          /* @__PURE__ */ jsx15("path", { d: "M 124 716 Q 122 668 159 664 Q 196 668 194 716 Q 190 770 186 800 Q 184 842 178 878 L 138 878 Q 132 842 132 800 Q 128 770 124 716 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 140 690 Q 159 676 178 690", stroke: "#ffffff", strokeWidth: 5, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 134 742 Q 136 790 140 840", stroke: "#00000022", strokeWidth: 5, fill: "none" })
        ] }, sd)),
        look.terlik || look.tavsanTerlik ? null : /* @__PURE__ */ jsx15("path", { d: "M 124 876 Q 120 908 156 908 L 190 908 L 190 876 Z", fill: out.shoes === "skin" ? skin : out.shoes, stroke: OUT, strokeWidth: SW5 }),
        look.terlik || look.tavsanTerlik ? null : /* @__PURE__ */ jsx15("path", { d: "M 210 876 L 210 908 L 244 908 Q 280 908 276 876 Z", fill: out.shoes === "skin" ? skin : out.shoes, stroke: OUT, strokeWidth: SW5 }),
        look.serit ? /* @__PURE__ */ jsx15("path", { d: "M 133 704 L 138 874 M 267 704 L 262 874", stroke: look.serit, strokeWidth: 6 }) : null,
        /* @__PURE__ */ jsx15("g", { transform: "translate(-14 -70)", children: /* @__PURE__ */ jsx15(AyakEk, { side: -1 }) }),
        /* @__PURE__ */ jsx15("g", { transform: "translate(12 -70)", children: /* @__PURE__ */ jsx15(AyakEk, { side: 1 }) })
      ] });
    }
    if (diz2 > 0.01) {
      const zemin = 985 - groundShift;
      const kz = zemin - 4;
      const shoe = out.shoes === "skin" ? skin : out.shoes;
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("ellipse", { cx: 200, cy: zemin + 2, rx: 120, ry: 16, fill: "#000", opacity: 0.3 }),
        [[146, 200, -1], [200, 254, 1]].map(([a2, b2, sd]) => /* @__PURE__ */ jsx15("path", { d: `M ${sd < 0 ? a2 - 10 : b2 + 10} ${kz - 2} q ${sd * 22} 2 ${sd * 30} -14 l ${-sd * 4} -12 q ${-sd * 16} -4 ${-sd * 30} 6 Z`, fill: shoe, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }, `t${sd}`)),
        [[146, 200, -1], [200, 254, 1]].map(([a2, b2, sd]) => {
          const ka = a2 + sd * 8 - 6, kb = b2 + sd * 8 + 6;
          return /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: `M ${a2 - 2} 585 L ${b2 + 2} 585 Q ${kb + 4} ${kz - 40} ${kb} ${kz - 16} Q ${(ka + kb) / 2} ${kz + 8} ${ka} ${kz - 16} Q ${ka - 4} ${kz - 40} ${a2 - 2} 585 Z`, fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
            /* @__PURE__ */ jsx15("path", { d: `M ${ka + 10} ${kz - 22} Q ${(ka + kb) / 2} ${kz - 6} ${kb - 10} ${kz - 22}`, stroke: "#00000030", strokeWidth: 5, fill: "none" })
          ] }, sd);
        }),
        /* @__PURE__ */ jsx15("path", { d: `M 200 600 L 200 ${kz - 30}`, stroke: "#00000035", strokeWidth: 5 })
      ] });
    }
    if (dizK > 0) {
      const k = dizK;
      const lf = out.type === "badi" || out.type === "elbiseSik" || out.type === "crop" ? skin : legFill;
      const sol = 175 * (1 - k);
      const sagUy = 600 + 175 * (1 - 0.8 * k);
      const zemin = 985 - 185 * k - 28;
      const ayak = (x, y, key) => /* @__PURE__ */ jsx15("path", { d: `M ${x - 26} ${y} Q ${x - 28} ${y + 32} ${x + 6} ${y + 32} L ${x + 30} ${y + 32} L ${x + 30} ${y} Z`, fill: out.shoes === "skin" ? skin : out.shoes, stroke: OUT, strokeWidth: SW5 }, key);
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M 146 600 L 144 775 L 196 775 L 200 600 Z`, fill: lf, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        sol > 4 ? /* @__PURE__ */ jsx15("path", { d: `M 146 772 L 146 ${775 + sol} L 194 ${775 + sol} L 196 772 Z`, fill: lf, stroke: OUT, strokeWidth: SW5 }) : null,
        k < 0.6 ? ayak(170, 775 + sol - 2, "al") : null,
        /* @__PURE__ */ jsx15("ellipse", { cx: 170, cy: 786, rx: 30, ry: 18 + 6 * k, fill: lf, stroke: OUT, strokeWidth: SW5 }),
        /* @__PURE__ */ jsx15("path", { d: `M 202 600 L 256 600 L ${258 + 6 * k} ${sagUy} L ${198 - 4 * k} ${sagUy} Z`, fill: lf, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${204 - 2 * k} ${sagUy - 6} L ${204} ${zemin} L ${256} ${zemin} L ${256 + 4 * k} ${sagUy - 6} Z`, fill: lf, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 230 + k, cy: sagUy - 4, rx: 31 + 4 * k, ry: 22 + 8 * k, fill: lf, stroke: OUT, strokeWidth: SW5 }),
        ayak(230, zemin, "ar")
      ] });
    }
    const leg = (side) => {
      const hx = side < 0 ? 172 : 228;
      const rot = walking ? walkPhase * 9.5 * side : running ? runU * 28 * side : pose.legRot ? pose.legRot[side < 0 ? 0 : 1] : 0;
      return /* @__PURE__ */ jsxs15("g", { transform: `rotate(${rot} ${hx} 600)`, children: [
        out.type === "badi" || out.type === "elbiseSik" || out.type === "crop" ? (
          // B11: şekilli çıplak bacak: dolgun uyluk, diz, baldır kavisi, ince bilek
          /* @__PURE__ */ jsxs15("g", { transform: side > 0 ? "translate(400 0) scale(-1 1)" : void 0, children: [
            /* @__PURE__ */ jsx15("path", { d: "M 128 600 Q 120 690 146 792 Q 136 850 156 948 L 188 948 Q 196 862 188 796 Q 200 720 200 600 Z", fill: skin, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
            /* @__PURE__ */ jsx15("path", { d: "M 158 786 Q 168 796 180 788", stroke: look.skinShade, strokeWidth: 4, fill: "none" }),
            /* @__PURE__ */ jsx15("path", { d: "M 142 640 Q 138 700 150 760", stroke: "#ffffff", strokeWidth: 5, opacity: 0.3, fill: "none", strokeLinecap: "round" }),
            /* @__PURE__ */ jsx15("path", { d: "M 150 830 Q 146 870 156 910", stroke: look.skinShade, strokeWidth: 4, opacity: 0.7, fill: "none" })
          ] })
        ) : /* @__PURE__ */ jsx15("path", { d: side < 0 ? "M 146 600 L 144 950 L 196 950 L 200 600 Z" : "M 200 600 L 204 950 L 256 950 L 254 600 Z", fill: legFill, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        look.serit ? /* @__PURE__ */ jsx15("path", { d: side < 0 ? "M 151 606 L 150 944" : "M 249 606 L 250 944", stroke: look.serit, strokeWidth: 7 }) : null,
        out.type === "pijama" ? /* @__PURE__ */ jsx15(PijamaBacak, { side, renk: out.topShade }) : null,
        /* @__PURE__ */ jsx15(KoruyucuBacak, { look, side }),
        out.type === "tulum" ? /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d: side < 0 ? "M 144 926 L 196 926 L 196 948 L 144 948 Z" : "M 204 926 L 256 926 L 256 948 L 204 948 Z", fill: out.topShade, stroke: OUT, strokeWidth: 3 }),
          [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${(side < 0 ? 150 : 210) + i * 10} 928 v 18`, stroke: "#b8bec0", strokeWidth: 2 }, i))
        ] }) : null,
        look.terlik || look.tavsanTerlik ? null : /* @__PURE__ */ jsx15("path", { d: side < 0 ? "M 138 946 Q 136 978 170 978 L 198 978 L 198 946 Z" : "M 202 946 L 202 978 L 230 978 Q 264 978 262 946 Z", fill: out.shoes === "skin" ? skin : out.shoes, stroke: OUT, strokeWidth: SW5 }),
        /* @__PURE__ */ jsx15(AyakEk, { side })
      ] }, side);
    };
    return /* @__PURE__ */ jsxs15("g", { transform: kilo ? `translate(200 0) scale(${1 + 0.32 * kilo} 1) translate(-200 0)` : void 0, children: [
      leg(-1),
      leg(1)
    ] });
  };
  const torsoEnd = longCoat ? 740 : 628;
  const Torso = () => {
    const t = out.type;
    const body = `M 128 340 Q 200 320 272 340 Q 290 360 282 470 L ${longCoat ? 292 : 268} ${torsoEnd} Q 200 ${torsoEnd + 16} ${longCoat ? 108 : 132} ${torsoEnd} L 118 470 Q 110 360 128 340 Z`;
    const skirtGirl = t === "dress" || t === "school" && !male;
    return /* @__PURE__ */ jsxs15("g", { children: [
      t === "yerli" && male ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 130 590 L 122 770 Q 200 784 278 770 L 270 590 Z", fill: out.bottom, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 150 600 L 236 772", stroke: "#00000033", strokeWidth: 5 }),
        /* @__PURE__ */ jsx15("path", { d: "M 126 760 Q 200 774 274 760", stroke: out.topShade, strokeWidth: 6, fill: "none", strokeDasharray: "12 8" })
      ] }) : null,
      t === "yerli" && !male ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M 132 590 L 112 800 Q 170 812 ${210 + 6 * dizK} ${800 - 26 * dizK} Q ${250 + 4 * dizK} ${800 - 96 * dizK} ${288 + 12 * dizK} ${800 - 120 * dizK} L 268 590 Z`, fill: out.bottom, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        dizK > 0.05 ? /* @__PURE__ */ jsx15("path", { d: `M 214 ${612} Q ${246 + 10 * dizK} ${610 + 20 * dizK} ${272 + 12 * dizK} ${640 + 10 * dizK}`, stroke: "#00000035", strokeWidth: 5, fill: "none", opacity: dizK }) : null,
        new Array(12).fill(0).map((_, i) => {
          const x = 118 + i * 15;
          const yk2 = x < 200 ? 800 + (x - 118) * 0.05 : 800 - dizK * Math.min(120, (x - 200) * 1.3);
          return /* @__PURE__ */ jsx15("path", { d: `M ${x} ${yk2} l -2 26`, stroke: out.bottom, strokeWidth: 6, strokeLinecap: "round" }, i);
        }),
        /* @__PURE__ */ jsx15("path", { d: "M 150 660 Q 200 676 250 660", stroke: "#00000030", strokeWidth: 4, fill: "none" })
      ] }) : null,
      t === "hostes" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 136 590 L 140 790 Q 200 800 260 790 L 264 590 Z", fill: out.bottom, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 200 700 L 200 796", stroke: OUT, strokeWidth: 3, opacity: 0.6 })
      ] }) : null,
      t === "hoodie" ? /* @__PURE__ */ jsx15("path", { d: "M 140 330 Q 200 390 260 330 Q 250 300 200 296 Q 150 300 140 330 Z", fill: out.topShade, stroke: OUT, strokeWidth: SW5 }) : null,
      skirtGirl && t === "dress" && !look.mini && GH.dizK > 0 ? (() => {
        const k = GH.dizK, zK = 830 + (985 - 185 * k - 18 - 830) * k, yay2 = 46 * k, dz = 600 + 175 * (1 - 0.8 * k);
        return /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15(
            "path",
            {
              d: `M 136 590 Q ${118 - yay2 * 0.3} ${zK - 120} ${96 - yay2} ${zK - 4} Q ${150} ${zK + 14} 200 ${zK + 8} Q ${252} ${zK + 14} ${304 + yay2} ${zK - 4} Q ${300 + yay2 * 0.2} ${dz + 40} ${266 + 8 * k} ${dz - 10} L 264 590 Z`,
              fill: out.top,
              stroke: OUT,
              strokeWidth: SW5,
              strokeLinejoin: "round"
            }
          ),
          /* @__PURE__ */ jsx15("path", { d: `M ${236} ${dz + 14} Q ${240} ${dz + 60} ${236} ${zK + 6} M ${166} 612 Q ${150} ${zK - 90} ${132 - yay2 * 0.6} ${zK} M ${284 + 6 * k} ${dz + 24} Q ${298 + yay2 * 0.4} ${zK - 40} ${290 + yay2} ${zK - 2}`, stroke: out.topShade, strokeWidth: 4, fill: "none" }),
          /* @__PURE__ */ jsx15("ellipse", { cx: 238 + 4 * k, cy: dz - 4, rx: 36, ry: 20, fill: "#ffffff", opacity: 0.12 * k })
        ] });
      })() : skirtGirl && pose.body === "sit" && (look.mini || t !== "dress") ? (
        // B20 (genel): oturunca kısa etek kucağa yayılır: etek ucu yatay ve geniş (uyluklar kameraya doğru), altında uyluklara düşen gölge
        /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d: "M 136 590 L 98 634 Q 200 656 302 634 L 264 590 Z", fill: t === "dress" ? out.top : out.bottom, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 156 604 Q 140 624 130 640 M 244 604 Q 260 624 270 640", stroke: t === "dress" ? out.topShade : "#00000033", strokeWidth: 4, fill: "none" }),
          /* @__PURE__ */ jsx15("path", { d: "M 104 640 Q 200 662 296 640 Q 200 680 104 640 Z", fill: "#000", opacity: 0.3 })
        ] })
      ) : skirtGirl ? /* @__PURE__ */ jsx15(
        "path",
        {
          d: `M 136 590 L ${t === "dress" ? 96 : 110} ${t === "dress" ? look.mini ? 690 : 830 : 760} Q 200 ${t === "dress" ? look.mini ? 706 : 850 : 776} ${t === "dress" ? 304 : 290} ${t === "dress" ? look.mini ? 690 : 830 : 760} L 264 590 Z`,
          fill: t === "dress" ? out.top : out.bottom,
          stroke: OUT,
          strokeWidth: SW5,
          strokeLinejoin: "round"
        }
      ) : null,
      skirtGirl && !(t === "dress" && !look.mini && GH.dizK > 0) && !(pose.body === "sit" && (look.mini || t !== "dress")) ? /* @__PURE__ */ jsx15("path", { d: `M 170 610 L 150 ${t === "dress" ? look.mini ? 690 : 830 : 760} M 230 610 L 250 ${t === "dress" ? look.mini ? 690 : 830 : 760} M 200 612 L 200 ${t === "dress" ? look.mini ? 698 : 840 : 768}`, stroke: t === "dress" ? out.topShade : "#00000033", strokeWidth: 4 }) : null,
      t === "badi" ? /* @__PURE__ */ jsx15(Badi, { look }) : t === "elbiseSik" ? /* @__PURE__ */ jsx15(ElbiseSik, { look }) : t === "crop" ? /* @__PURE__ */ jsx15(Crop, { look }) : /* @__PURE__ */ jsx15("path", { d: t === "maksiEtek" ? "M 130 340 Q 200 324 270 340 Q 288 362 280 420 Q 272 468 262 508 L 138 508 Q 128 468 120 420 Q 112 362 130 340 Z" : body, fill: t === "atlet" || t === "pestamal" ? skin : out.top, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
      look.hastaOnlugu ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: pose.body === "sit" ? "M 132 336 Q 200 318 268 336 Q 292 360 286 470 L 300 668 Q 200 690 100 668 L 114 470 Q 108 360 132 336 Z" : "M 132 336 Q 200 318 268 336 Q 292 360 286 470 L 296 760 Q 200 780 104 760 L 114 470 Q 108 360 132 336 Z", fill: look.hastaOnlugu, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        new Array(pose.body === "sit" ? 24 : 30).fill(0).map((_, i) => /* @__PURE__ */ jsx15("circle", { cx: 128 + i % 6 * 30 + Math.floor(i / 6) % 2 * 15, cy: 380 + Math.floor(i / 6) * 76, r: 3.2, fill: "#4a6a8a", opacity: 0.55 }, i)),
        /* @__PURE__ */ jsx15("path", { d: "M 168 334 L 200 392 L 232 334", fill: "#dfe8f0", stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: pose.body === "sit" ? "M 150 520 Q 200 540 250 520 M 130 612 Q 200 640 270 612" : "M 150 520 Q 200 540 250 520 M 142 640 Q 200 664 258 640", stroke: "#000", strokeWidth: 4, opacity: 0.12, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: "M 214 346 q 18 -4 26 8 M 214 346 q 14 10 20 22", stroke: "#e8eef2", strokeWidth: 4, fill: "none", strokeLinecap: "round" })
      ] }) : null,
      look.yelek ? /* @__PURE__ */ jsxs15("g", { children: [
        [1, -1].map((k) => /* @__PURE__ */ jsxs15("g", { transform: k === -1 ? "translate(400 0) scale(-1 1)" : void 0, children: [
          /* @__PURE__ */ jsx15("path", { d: "M 134 336 Q 152 328 172 331 Q 180 380 194 424 L 192 634 L 114 630 Q 110 540 112 460 Q 112 372 134 336 Z", fill: look.yelek, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 114 540 L 192 543 L 192 560 L 113 557 Z M 114 586 L 192 589 L 192 606 L 114 603 Z", fill: "#d2d6da", stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 172 331 Q 180 380 194 424 L 192 634", fill: "none", stroke: "#00000030", strokeWidth: 6 }),
          /* @__PURE__ */ jsx15("path", { d: "M 128 470 Q 150 476 170 470", fill: "none", stroke: "#00000026", strokeWidth: 3 })
        ] }, k)),
        look.yelekEski ? /* @__PURE__ */ jsx15("path", { d: "M 120 610 l 8 14 l 6 -10 l 7 12 M 270 600 q 6 10 12 4", stroke: OUT, strokeWidth: 2.5, fill: "none", opacity: 0.6 }) : null
      ] }) : null,
      t === "badi" || t === "elbiseSik" || t === "crop" ? null : /* @__PURE__ */ jsx15("path", { d: `M 250 360 Q 268 470 ${longCoat ? 266 : 252} ${torsoEnd - 8} L ${longCoat ? 284 : 268} ${torsoEnd - 8} Q 286 470 268 350 Z`, fill: out.topShade, opacity: 0.7 }),
      t === "tshirt" || t === "sweater" || t === "dress" || t === "tracksuit" ? /* @__PURE__ */ jsx15("path", { d: "M 172 330 Q 200 362 228 330", fill: "none", stroke: OUT, strokeWidth: SW5 }) : null,
      look.zincirKalin ? /* @__PURE__ */ jsxs15("g", { fill: "none", strokeLinecap: "round", children: [
        /* @__PURE__ */ jsx15("path", { d: "M 168 334 Q 176 400 200 418 Q 224 400 232 334", stroke: OUT, strokeWidth: 9 }),
        /* @__PURE__ */ jsx15("path", { d: "M 168 334 Q 176 400 200 418 Q 224 400 232 334", stroke: look.zincirKalin, strokeWidth: 6.5 }),
        /* @__PURE__ */ jsx15("path", { d: "M 168 334 Q 176 400 200 418 Q 224 400 232 334", stroke: "#7a5a18", strokeWidth: 6.5, strokeDasharray: "2.5 3.5", opacity: 0.55 }),
        /* @__PURE__ */ jsx15("path", { d: "M 170 336 Q 178 398 200 414", stroke: "#fff6d0", strokeWidth: 1.6, opacity: 0.7, strokeDasharray: "3 4" })
      ] }) : null,
      t === "sweater" ? /* @__PURE__ */ jsx15("path", { d: "M 136 612 Q 200 626 264 612", fill: "none", stroke: out.topShade, strokeWidth: 6 }) : null,
      t === "maksiEtek" ? (() => {
        const hem = pose.body === "sit" ? 892 : 954;
        const sw = sway * 6;
        const n = 22;
        const hemX = (i) => 34 + sw + i / n * 332;
        const waistX = (i) => 142 + i / n * 116;
        const etek = `M 142 500 Q 200 508 258 500 C 300 640 ${352 + sw} 820 ${366 + sw} ${hem - 8} ` + new Array(n).fill(0).map((_, i) => {
          const x0 = hemX(n - i), x1 = hemX(n - i - 1);
          return `Q ${(x0 + x1) / 2} ${hem + (i % 2 ? 10 : -2)} ${x1} ${hem - 4 + i % 3 * 3}`;
        }).join(" ") + ` C ${48 + sw} 820 100 640 142 500 Z`;
        return /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d: "M 150 356 Q 200 400 262 430 M 134 400 Q 190 446 248 496 M 136 452 Q 170 480 190 504", stroke: out.topShade, strokeWidth: 4, fill: "none", strokeLinecap: "round", opacity: 0.75 }),
          /* @__PURE__ */ jsx15("path", { d: etek, fill: out.bottom, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
          new Array(n - 1).fill(0).map((_, i) => /* @__PURE__ */ jsx15("path", { d: `M ${waistX(i + 1)} 506 Q ${(waistX(i + 1) + hemX(i + 1)) / 2 + sw * 0.3} 740 ${hemX(i + 1)} ${hem - 2}`, stroke: i % 2 ? "#ffffff" : "#000000", strokeOpacity: i % 2 ? 0.28 : 0.1, strokeWidth: i % 2 ? 3 : 2.4, fill: "none" }, i)),
          /* @__PURE__ */ jsx15("path", { d: "M 142 500 Q 200 508 258 500 L 259 514 Q 200 522 141 514 Z", fill: out.bottom, stroke: OUT, strokeWidth: 2.5 })
        ] });
      })() : null,
      t === "tracksuit" ? /* @__PURE__ */ jsx15("path", { d: `M 200 ${look.dikYaka ? 300 : 336} L 200 620`, stroke: "#d8d8d8", strokeWidth: 4 }) : null,
      look.dikYaka ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 166 296 L 162 352 Q 200 368 238 352 L 234 296 Q 200 306 166 296 Z", fill: out.top, stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 170 330 Q 200 340 230 330", stroke: out.topShade, strokeWidth: 4, fill: "none", opacity: 0.8 }),
        /* @__PURE__ */ jsx15("path", { d: "M 200 302 L 200 362", stroke: "#d8d8d8", strokeWidth: 4 }),
        /* @__PURE__ */ jsx15("rect", { x: 195, y: 318, width: 10, height: 20, rx: 3, fill: "#e4e6ea", stroke: OUT, strokeWidth: 2 })
      ] }) : null,
      t === "shirt" || t === "school" || t === "police" ? /* @__PURE__ */ jsxs15("g", { children: [
        t === "school" ? /* @__PURE__ */ jsx15("path", { d: "M 150 340 L 150 610 Q 200 622 250 610 L 250 340 L 220 330 L 200 420 L 180 330 Z", fill: out.top, stroke: OUT, strokeWidth: 3 }) : null,
        t === "school" ? /* @__PURE__ */ jsx15("path", { d: "M 180 330 L 200 420 L 220 330 Z", fill: "#f6f5f0", stroke: OUT, strokeWidth: 3 }) : null,
        /* @__PURE__ */ jsx15("path", { d: "M 176 326 L 200 356 L 168 368 Z M 224 326 L 200 356 L 232 368 Z", fill: t === "school" ? "#f6f5f0" : out.topShade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        t !== "school" ? /* @__PURE__ */ jsx15("path", { d: "M 200 356 L 200 620", stroke: OUT, strokeWidth: 2.5, strokeOpacity: 0.6 }) : null,
        [400, 460, 520, 580].map((y) => t !== "school" ? /* @__PURE__ */ jsx15("circle", { cx: 206, cy: y, r: 3.5, fill: OUT, opacity: 0.7 }, y) : null)
      ] }) : null,
      (t === "shirt" || t === "suit" || t === "school") && out.accent ? /* @__PURE__ */ jsx15("path", { d: "M 194 356 L 206 356 L 212 372 L 204 470 L 200 482 L 196 470 L 188 372 Z", fill: out.accent, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }) : null,
      look.refleks ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 140 536 Q 200 544 260 536 L 261 556 Q 200 564 139 556 Z", fill: "#c8ccd0", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("path", { d: "M 140 546 Q 200 554 260 546", stroke: "#f4f6f0", strokeWidth: 4, fill: "none", opacity: 0.9 }),
        /* @__PURE__ */ jsx15("path", { d: "M 139 572 Q 200 580 261 572", stroke: "#e8e030", strokeWidth: 7, fill: "none" }),
        /* @__PURE__ */ jsx15("rect", { x: 214, y: 384, width: 34, height: 24, rx: 4, fill: "#f4f4f0", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("text", { x: 231, y: 402, textAnchor: "middle", fontFamily: "Arial", fontWeight: 900, fontSize: 14, fill: "#d8282a", children: "112" })
      ] }) : null,
      t === "suit" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 172 330 L 200 420 L 228 330 Z", fill: look.icGomlek ?? "#f4f2ec", stroke: OUT, strokeWidth: 3 }),
        look.icGomlek ? /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d: "M 178 330 L 192 366 L 184 372 L 170 336 Z M 222 330 L 208 366 L 216 372 L 230 336 Z", fill: look.icGomlek, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 186 334 L 200 380 L 214 334", fill: "none", stroke: "#f0c8a8", strokeWidth: 0 })
        ] }) : null,
        look.zincir ? /* @__PURE__ */ jsx15("path", { d: "M 182 336 Q 200 372 218 336", stroke: look.zincir, strokeWidth: 2.6, fill: "none", strokeDasharray: "3 2" }) : null,
        look.cepMendil ? /* @__PURE__ */ jsx15("path", { d: "M 226 420 L 252 418 L 248 408 L 240 412 L 234 404 Z", fill: look.cepMendil, stroke: OUT, strokeWidth: 2 }) : null,
        out.accent ? /* @__PURE__ */ jsx15("path", { d: "M 194 340 L 206 340 L 210 352 L 204 418 L 200 426 L 196 418 L 190 352 Z", fill: out.accent, stroke: OUT, strokeWidth: 3 }) : null,
        /* @__PURE__ */ jsx15("path", { d: "M 160 334 L 200 450 L 186 360 Z M 240 334 L 200 450 L 214 360 Z", fill: out.topShade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("circle", { cx: 206, cy: 500, r: 5, fill: OUT }),
        /* @__PURE__ */ jsx15("circle", { cx: 206, cy: 560, r: 5, fill: OUT }),
        /* @__PURE__ */ jsx15("path", { d: "M 236 420 L 262 418", stroke: OUT, strokeWidth: 3 })
      ] }) : null,
      t === "yerli" ? /* @__PURE__ */ jsxs15("g", { children: [
        [380, 430, 480, 530, 580].map((y) => /* @__PURE__ */ jsx15("path", { d: `M 128 ${y} L 272 ${y}`, stroke: out.topShade, strokeWidth: 4, strokeDasharray: "10 8", opacity: 0.8 }, y)),
        /* @__PURE__ */ jsx15("path", { d: "M 176 330 Q 200 372 224 330", fill: "none", stroke: OUT, strokeWidth: SW5 }),
        out.accent ? /* @__PURE__ */ jsx15("path", { d: "M 150 332 Q 200 360 272 470 L 270 520 Q 210 410 136 350 Z", fill: out.accent, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }) : null,
        out.accent ? /* @__PURE__ */ jsx15("path", { d: "M 160 346 Q 210 380 266 476", stroke: "#f2e6cf", strokeWidth: 4, fill: "none", strokeDasharray: "10 8", opacity: 0.7 }) : null,
        /* @__PURE__ */ jsx15("path", { d: "M 132 590 Q 200 606 268 590", stroke: "#a57a44", strokeWidth: 9, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: "M 238 598 l 6 40 M 248 596 l 10 36", stroke: "#a57a44", strokeWidth: 5 })
      ] }) : null,
      t === "hostes" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 170 330 L 200 440 L 230 330 Z", fill: "#f7f6f2", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 158 334 L 200 470 L 184 360 Z M 242 334 L 200 470 L 216 360 Z", fill: out.topShade, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 172 334 Q 200 352 228 334 L 226 348 Q 200 366 174 348 Z", fill: out.accent ?? "#c9312f", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 226 340 L 254 372 L 238 384 L 220 350 Z M 230 344 L 246 398 L 230 402 L 222 352 Z", fill: out.accent ?? "#c9312f", stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("circle", { cx: 226, cy: 344, r: 8, fill: out.accent ?? "#c9312f", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 180 342 Q 200 352 220 342", stroke: "#f2e3b0", strokeWidth: 3, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: "M 140 410 q 12 -10 24 -2 q 12 -8 24 2 q -12 6 -24 4 q -12 2 -24 -4 Z", fill: "#d9b45a", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("circle", { cx: 164, cy: 410, r: 4, fill: "#f6e6a6", stroke: OUT, strokeWidth: 1.5 }),
        /* @__PURE__ */ jsx15("rect", { x: 222, y: 420, width: 36, height: 14, rx: 3, fill: "#f2f2ee", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("circle", { cx: 206, cy: 500, r: 5, fill: "#d9b45a", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("circle", { cx: 206, cy: 555, r: 5, fill: "#d9b45a", stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("path", { d: "M 236 470 L 262 468", stroke: OUT, strokeWidth: 3 })
      ] }) : null,
      t === "kotCeket" ? (() => {
        const ic = out.accent ?? "#f2f0ea", dk = "#a8c6de", koyu = out.topShade;
        return /* @__PURE__ */ jsxs15("g", { children: [
          [[150, 470, 22, 50], [250, 470, 22, 50], [146, 560, 18, 40], [254, 560, 18, 40]].map(([x, y, rx, ry], i) => /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: y, rx, ry, fill: "#ffffff", opacity: 0.08 }, i)),
          /* @__PURE__ */ jsx15("path", { d: "M 178 334 Q 200 352 222 334 L 230 600 L 170 600 Z", fill: ic, stroke: OUT, strokeWidth: 2.5 }),
          [184, 191, 198, 205, 212].map((x) => /* @__PURE__ */ jsx15("path", { d: `M ${x} 352 L ${x + (x - 200) * 0.06} 598`, stroke: "#d4d0c6", strokeWidth: 1.6 }, x)),
          /* @__PURE__ */ jsx15("rect", { x: 166, y: 596, width: 68, height: 17, fill: "#18181a", stroke: OUT, strokeWidth: 2 }),
          /* @__PURE__ */ jsx15("rect", { x: 191, y: 594, width: 20, height: 21, rx: 2, fill: "#c4c9ce", stroke: OUT, strokeWidth: 2 }),
          /* @__PURE__ */ jsx15("rect", { x: 196, y: 599, width: 10, height: 11, fill: "#18181a" }),
          /* @__PURE__ */ jsx15("path", { d: "M 176 336 L 168 640", stroke: OUT, strokeWidth: 3.2, fill: "none" }),
          /* @__PURE__ */ jsx15("path", { d: "M 224 336 L 232 640", stroke: OUT, strokeWidth: 3.2, fill: "none" }),
          /* @__PURE__ */ jsx15("path", { d: "M 170 352 L 162 636 M 230 352 L 238 636", stroke: dk, strokeWidth: 1.8, strokeDasharray: "5 4", fill: "none" }),
          /* @__PURE__ */ jsx15("path", { d: "M 178 333 L 150 328 L 138 374 L 170 362 Z", fill: out.top, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 222 333 L 250 328 L 262 374 L 230 362 Z", fill: out.top, stroke: OUT, strokeWidth: 3, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 156 336 L 146 368 M 244 336 L 254 368", stroke: dk, strokeWidth: 1.6, strokeDasharray: "4 3" }),
          /* @__PURE__ */ jsx15("path", { d: "M 130 402 Q 150 408 166 406 M 234 406 Q 250 408 270 402", stroke: koyu, strokeWidth: 3, fill: "none" }),
          /* @__PURE__ */ jsx15("path", { d: "M 130 410 Q 150 416 166 414 M 234 414 Q 250 416 270 410", stroke: dk, strokeWidth: 1.6, strokeDasharray: "4 3", fill: "none" }),
          [[136, 168], [232, 264]].map(([a2, b2], i) => /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: `M ${a2} 438 L ${b2} 438 L ${b2} 486 Q ${(a2 + b2) / 2} 492 ${a2} 486 Z`, fill: "none", stroke: koyu, strokeWidth: 2.6 }),
            /* @__PURE__ */ jsx15("path", { d: `M ${a2 - 2} 420 L ${b2 + 2} 420 L ${b2 + 2} 438 L ${(a2 + b2) / 2} 448 L ${a2 - 2} 438 Z`, fill: out.top, stroke: OUT, strokeWidth: 2.6, strokeLinejoin: "round" }),
            /* @__PURE__ */ jsx15("path", { d: `M ${a2 + 2} 424 L ${b2 - 2} 424`, stroke: dk, strokeWidth: 1.5, strokeDasharray: "4 3" }),
            /* @__PURE__ */ jsx15("circle", { cx: (a2 + b2) / 2, cy: 441, r: 4, fill: "#c4c9ce", stroke: OUT, strokeWidth: 1.8 })
          ] }, i)),
          [506, 562].map((y) => /* @__PURE__ */ jsx15("circle", { cx: 164, cy: y, r: 4.5, fill: "#c4c9ce", stroke: OUT, strokeWidth: 1.8 }, y)),
          look.zincir ? /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: "M 180 338 Q 200 376 220 338", stroke: OUT, strokeWidth: 7.5, fill: "none", strokeLinecap: "round" }),
            /* @__PURE__ */ jsx15("path", { d: "M 180 338 Q 200 376 220 338", stroke: look.zincir, strokeWidth: 5, fill: "none", strokeDasharray: "5 2.5", strokeLinecap: "round" }),
            /* @__PURE__ */ jsx15("path", { d: "M 182 340 Q 200 372 218 340", stroke: "#ffffff", strokeWidth: 1.4, fill: "none", strokeDasharray: "2 6", opacity: 0.8 })
          ] }) : null
        ] });
      })() : null,
      t === "cardigan" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 176 332 Q 200 350 224 332 L 214 624 Q 200 628 186 624 Z", fill: out.accent ?? "#f2ece0", stroke: OUT, strokeWidth: 3 }),
        [420, 490, 560].map((y) => /* @__PURE__ */ jsx15("circle", { cx: 176, cy: y, r: look.dugmeRenk ? 7 : 5, fill: look.dugmeRenk ?? out.topShade, stroke: OUT, strokeWidth: 2 }, y))
      ] }) : null,
      t === "coat" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 200 330 L 200 740", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 168 330 L 200 420 L 232 330", fill: out.accent ?? "#e9e2d6", stroke: OUT, strokeWidth: SW5, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx15("path", { d: "M 150 336 L 200 440 L 180 350 Z M 250 336 L 200 440 L 220 350 Z", fill: out.topShade, stroke: OUT, strokeWidth: 3 }),
        [480, 560, 640].map((y) => /* @__PURE__ */ jsx15("circle", { cx: 214, cy: y, r: 5, fill: OUT }, y))
      ] }) : null,
      t === "labcoat" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 176 330 L 200 380 L 224 330 L 216 740 L 184 740 Z", fill: out.accent ?? "#7fa7c9", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 156 336 L 196 460 L 180 350 Z M 244 336 L 204 460 L 220 350 Z", fill: "#dcdcd6", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("rect", { x: 226, y: 470, width: 36, height: 40, fill: "none", stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 236 470 L 236 452", stroke: "#2b5fa8", strokeWidth: 5 }),
        /* @__PURE__ */ jsx15("path", { d: "M 160 350 Q 150 460 190 470 Q 230 474 240 440", fill: "none", stroke: "#333", strokeWidth: 5 }),
        /* @__PURE__ */ jsx15("circle", { cx: 240, cy: 440, r: 10, fill: "#bbb", stroke: OUT, strokeWidth: 3 })
      ] }) : null,
      t === "police" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 222 420 l 10 -12 l 10 12 l -4 16 l -12 0 z", fill: "#d9b45a", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("rect", { x: 128, y: 598, width: 144, height: 22, fill: "#222" }),
        /* @__PURE__ */ jsx15("rect", { x: 190, y: 598, width: 22, height: 22, fill: "#c9a75a" }),
        /* @__PURE__ */ jsx15("rect", { x: 130, y: 338, width: 40, height: 10, fill: out.topShade, transform: "rotate(8 150 343)" }),
        /* @__PURE__ */ jsx15("rect", { x: 230, y: 338, width: 40, height: 10, fill: out.topShade, transform: "rotate(-8 250 343)" })
      ] }) : null,
      t === "hoodie" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 150 520 L 250 520 L 262 600 L 138 600 Z", fill: out.topShade, stroke: OUT, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: "M 186 350 L 182 420 M 214 350 L 218 420", stroke: "#eee", strokeWidth: 4, strokeLinecap: "round" })
      ] }) : null,
      t === "apron" ? /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: "M 160 400 L 240 400 L 262 700 L 138 700 Z", fill: out.accent ?? "#f3efe6", stroke: OUT, strokeWidth: 3.5 }),
        /* @__PURE__ */ jsx15("path", { d: "M 160 400 L 182 332 M 240 400 L 218 332", stroke: out.accent ?? "#f3efe6", strokeWidth: 8 }),
        /* @__PURE__ */ jsx15("rect", { x: 172, y: 520, width: 56, height: 40, fill: "none", stroke: OUT, strokeWidth: 3 })
      ] }) : null,
      /* @__PURE__ */ jsx15(TorsoDugme, { look, skin }),
      /* @__PURE__ */ jsx15(KoruyucuGovde, { look, sirt: !!pose.sirt }),
      /* @__PURE__ */ jsx15(TekinsizGovde, { look }),
      look.earrings && look.hair.style !== "hijab" ? null : null
    ] });
  };
  const old = look.age === "old";
  const facePath = look.yuzSekli === "net" ? "M 112 150 Q 111 230 126 264 Q 150 304 188 320 Q 200 324 212 320 Q 250 304 274 264 Q 289 230 288 150 Q 282 89 200 89 Q 118 89 112 150 Z" : look.yuzSekli === "dolgun" ? "M 110 150 Q 106 238 120 276 Q 140 316 182 328 Q 200 332 218 328 Q 260 316 280 276 Q 294 238 290 150 Q 284 88 200 88 Q 116 88 110 150 Z" : kilo > 0 ? "M 106 150 Q 98 250 122 294 Q 138 324 166 338 Q 200 354 234 338 Q 262 324 278 294 Q 302 250 294 150 Q 286 86 200 86 Q 114 86 106 150 Z" : look.yakisikli ? "M 114 150 Q 112 236 126 266 Q 146 304 184 314 Q 200 318 216 314 Q 254 304 274 266 Q 288 236 286 150 Q 280 90 200 90 Q 120 90 114 150 Z" : male ? "M 114 150 Q 112 250 140 286 Q 170 312 200 312 Q 230 312 260 286 Q 288 250 286 150 Q 280 90 200 90 Q 120 90 114 150 Z" : "M 116 150 Q 112 246 146 284 Q 174 310 200 310 Q 226 310 254 284 Q 288 246 284 150 Q 278 92 200 92 Q 122 92 116 150 Z";
  const squeezeL = 1 - Math.max(0, -yaw) * 0.3 - Math.max(0, -strong) * 0.5;
  const squeezeR = 1 - Math.max(0, yaw) * 0.3 - Math.max(0, strong) * 0.5;
  const tears = pose.tears ?? (emo === "agliyor" ? 0.8 : 0);
  const pale = pose.pale ?? (emo === "sok" ? 0.6 : 0);
  const blushAmt = (look.blush === false ? 0 : 1) * face2.blush * (1 - pale);
  const kapali = !!(look.kask || look.karMaske || look.koruyucu);
  const Head = () => /* @__PURE__ */ jsxs15("g", { children: [
    look.hair.style !== "hijab" && !kapali ? /* @__PURE__ */ jsxs15(Fragment6, { children: [
      /* @__PURE__ */ jsx15("ellipse", { cx: 110 - 6 * kilo - dx * 0.4, cy: 210, rx: 14, ry: 22, fill: skin, stroke: OUT, strokeWidth: SW5 }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 290 + 6 * kilo - dx * 0.4, cy: 210, rx: 14, ry: 22, fill: skin, stroke: OUT, strokeWidth: SW5 }),
      look.earrings ? /* @__PURE__ */ jsxs15(Fragment6, { children: [
        /* @__PURE__ */ jsx15("circle", { cx: 110 - dx * 0.4, cy: 238, r: 6, fill: look.earrings, stroke: OUT, strokeWidth: 2 }),
        /* @__PURE__ */ jsx15("circle", { cx: 290 - dx * 0.4, cy: 238, r: 6, fill: look.earrings, stroke: OUT, strokeWidth: 2 })
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ jsx15("path", { d: facePath, fill: skin, stroke: OUT, strokeWidth: SW5 }),
    /* @__PURE__ */ jsx15("path", { d: facePath, fill: "#c9d6e0", opacity: pale * 0.45 }),
    pose.hayalet && pose.hayalet.ten > 0.01 ? /* @__PURE__ */ jsx15(HayaletYuz, { ten: pose.hayalet.ten, dx, facePath, uid }) : null,
    pose.isirik && pose.isirik > 0.01 ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.isirik), stroke: "#2a2c3a", fill: "none", strokeLinecap: "round", children: [
      [[118, 300, 150, 250, 146, 210], [282, 300, 252, 252, 260, 214], [140, 300, 170, 270, 176, 236], [260, 296, 236, 268, 232, 244]].map(([x0, y0, x1, y1, x2, y2], i) => {
        const k = Math.min(1, pose.isirik * 1.4 - i * 0.12);
        if (k <= 0) return null;
        return /* @__PURE__ */ jsx15("path", { d: `M ${x0 + dx * 0.5} ${y0} Q ${x1 + dx} ${y1 + (1 - k) * 40} ${x0 + (x2 - x0) * k + dx} ${y0 + (y2 - y0) * k}`, strokeWidth: 2.6 }, i);
      }),
      /* @__PURE__ */ jsx15("path", { d: facePath, fill: "#7a8290", stroke: "none", opacity: 0.22 * pose.isirik })
    ] }) : null,
    /* @__PURE__ */ jsx15(YuzEk, { look, dx, kilo }),
    pose.mumParlak ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.mumParlak), children: [
      /* @__PURE__ */ jsx15("path", { d: facePath, fill: "#f4e6d4", opacity: 0.16 }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 196 + dx, cy: 128, rx: 46, ry: 13, fill: "#ffffff", opacity: 0.5, transform: `rotate(-6 ${196 + dx} 128)` }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 150 + dx, cy: 232, rx: 13, ry: 7, fill: "#ffffff", opacity: 0.42 }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 252 + dx, cy: 230, rx: 11, ry: 6, fill: "#ffffff", opacity: 0.36 }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 206 + dx, cy: 236, rx: 5, ry: 7, fill: "#ffffff", opacity: 0.5 })
    ] }) : null,
    /* @__PURE__ */ jsx15("path", { d: `M ${262 - Math.min(0, dx)} 180 Q 276 240 248 282 Q 270 270 280 230 Q 286 190 278 160 Z`, fill: look.skinShade, opacity: 0.55 }),
    old ? /* @__PURE__ */ jsxs15("g", { stroke: OUT, strokeOpacity: 0.3, strokeWidth: 2.5, fill: "none", children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${160 + dx} 126 Q ${200 + dx} 118 ${240 + dx} 126` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${170 + dx} 138 Q ${200 + dx} 132 ${230 + dx} 138` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${150 + dx} 250 Q ${156 + dx} 268 ${166 + dx} 278` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${250 + dx} 250 Q ${244 + dx} 268 ${234 + dx} 278` })
    ] }) : null,
    look.facialHair === "dolgunSakal" ? (() => {
      const c2 = look.sakalRenk ?? look.hair.color;
      const yg = look.sakalYogun ?? 1;
      const bolge = `M ${100 + dx} 214 L ${116 + dx} 214 Q ${120 + dx} 256 ${136 + dx} 280 Q ${150 + dx} 296 ${164 + dx} 298 L ${170 + dx} 281 Q ${184 + dx} 268 ${200 + dx} 271 Q ${216 + dx} 268 ${230 + dx} 281 L ${236 + dx} 298 Q ${250 + dx} 296 ${264 + dx} 280 Q ${280 + dx} 256 ${284 + dx} 214 L ${300 + dx} 214 L 330 420 L 70 420 Z`;
      const yumusak = `M ${100 + dx} 206 L ${114 + dx} 206 Q ${116 + dx} 250 ${132 + dx} 274 Q ${148 + dx} 290 ${164 + dx} 292 L ${170 + dx} 276 Q ${184 + dx} 264 ${200 + dx} 267 Q ${216 + dx} 264 ${230 + dx} 276 L ${236 + dx} 292 Q ${252 + dx} 290 ${268 + dx} 274 Q ${284 + dx} 250 ${286 + dx} 206 L ${300 + dx} 206 L 330 420 L 70 420 Z`;
      const tel = [];
      for (let i = 0; i < 90; i++) {
        const u = i * 0.6180339 % 1, v = i * 0.7548776 % 1;
        const x = 116 + u * 168, y = 250 + v * 100;
        if (Math.abs(x - 200) < 30 && y < 292 && y > 262) continue;
        tel.push(/* @__PURE__ */ jsx15("path", { d: `M ${x + dx} ${y} l ${(x - 200) * 0.02} 3.5`, stroke: "#000", strokeWidth: 1.2, opacity: 0.25, strokeLinecap: "round" }, i));
      }
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsxs15("defs", { children: [
          /* @__PURE__ */ jsx15("clipPath", { id: `ds-${uid}`, children: /* @__PURE__ */ jsx15("path", { d: facePath, transform: "translate(200 220) scale(1.035) translate(-200 -220)" }) }),
          /* @__PURE__ */ jsx15("clipPath", { id: `dsb-${uid}`, children: /* @__PURE__ */ jsx15("path", { d: bolge }) }),
          /* @__PURE__ */ jsxs15("linearGradient", { id: `bg-${uid}`, x1: 166 + dx, y1: "0", x2: 234 + dx, y2: "0", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ jsx15("stop", { offset: "0", stopColor: c2, stopOpacity: 0.75 * yg }),
            /* @__PURE__ */ jsx15("stop", { offset: "0.25", stopColor: c2, stopOpacity: 0.45 * yg }),
            /* @__PURE__ */ jsx15("stop", { offset: "0.42", stopColor: c2, stopOpacity: 0.06 }),
            /* @__PURE__ */ jsx15("stop", { offset: "0.58", stopColor: c2, stopOpacity: 0.06 }),
            /* @__PURE__ */ jsx15("stop", { offset: "0.75", stopColor: c2, stopOpacity: 0.45 * yg }),
            /* @__PURE__ */ jsx15("stop", { offset: "1", stopColor: c2, stopOpacity: 0.75 * yg })
          ] })
        ] }),
        /* @__PURE__ */ jsxs15("g", { clipPath: `url(#ds-${uid})`, children: [
          /* @__PURE__ */ jsx15("path", { d: yumusak, fill: c2, opacity: 0.16 * yg }),
          /* @__PURE__ */ jsx15("path", { d: bolge, fill: c2, opacity: 0.5 * yg }),
          /* @__PURE__ */ jsxs15("g", { clipPath: `url(#dsb-${uid})`, children: [
            tel,
            /* @__PURE__ */ jsx15("ellipse", { cx: 200 + dx, cy: 322, rx: 26, ry: 20, fill: c2, opacity: 0.18 * yg })
          ] }),
          /* @__PURE__ */ jsx15("path", { d: `M ${166 + dx} 284 Q ${170 + dx} 266 ${186 + dx} 260 Q ${194 + dx} 258 ${198 + dx} 262 L ${202 + dx} 262 Q ${206 + dx} 258 ${214 + dx} 260 Q ${230 + dx} 266 ${234 + dx} 284 Q ${228 + dx} 272 ${214 + dx} 269 Q ${200 + dx} 270 ${186 + dx} 269 Q ${172 + dx} 272 ${166 + dx} 284 Z`, fill: `url(#bg-${uid})` }),
          new Array(14).fill(0).map((_, i) => {
            const x = 172 + i * 4.2;
            if (Math.abs(x - 200) < 12) return null;
            return /* @__PURE__ */ jsx15("path", { d: `M ${x + dx} ${263 + Math.abs(x - 200) * 0.12} l ${(x - 200) * 0.04} 5`, stroke: "#000", strokeWidth: 1.2, opacity: 0.3, strokeLinecap: "round" }, `b${i}`);
          })
        ] }),
        /* @__PURE__ */ jsx15("g", { clipPath: `url(#dsb-${uid})`, children: /* @__PURE__ */ jsx15("path", { d: facePath, transform: "translate(200 220) scale(1.035) translate(-200 -220)", fill: "none", stroke: OUT, strokeWidth: SW5 }) })
      ] });
    })() : null,
    look.facialHair === "kisaSakal" ? (() => {
      const yg = look.sakalYogun ?? 0.75;
      const c2 = look.sakalRenk ?? look.hair.color;
      const dis = look.yuzSekli === "net" ? `M ${114 + dx} 211 Q ${115 + dx} 248 ${130 + dx} 270 Q ${156 + dx} 308 ${200 + dx} 322 Q ${244 + dx} 308 ${270 + dx} 270 Q ${285 + dx} 248 ${286 + dx} 211` : `M ${113 + dx} 214 Q ${113 + dx} 266 ${132 + dx} 292 Q ${156 + dx} 322 ${200 + dx} 330 Q ${244 + dx} 322 ${268 + dx} 292 Q ${288 + dx} 262 ${288 + dx} 196`;
      const ic = `Q ${288 + dx} 214 ${282 + dx} 214 Q ${272 + dx} 246 ${252 + dx} 268 Q ${240 + dx} 278 ${234 + dx} 286 Q ${220 + dx} 287 ${200 + dx} 287 Q ${180 + dx} 287 ${166 + dx} 286 Q ${160 + dx} 278 ${148 + dx} 268 Q ${128 + dx} 246 ${118 + dx} 214 Z`;
      const tel = [];
      for (let i = 0; i < 70; i++) {
        const u = i * 0.6180339 % 1, v = i * 0.7548776 % 1;
        const ang = Math.PI * (0.06 + 0.88 * u);
        const r1 = 0.82 + 0.16 * v;
        const x = 200 - Math.cos(ang) * 84 * r1;
        const yy = 226 + Math.sin(ang) * 98 * r1;
        const yariGen = look.yuzSekli === "net" ? 88 - Math.max(0, yy - 246) * 0.95 : 90 - Math.max(0, yy - 270) * 0.9;
        if (Math.abs(x - 200) > yariGen - 5 || yy > 318) continue;
        if (yy < 226 || Math.abs(x - 200) < 64 && yy < 300 || Math.abs(x - 200) < 34 + (yy - 226) * 0.6 && yy < 298) continue;
        tel.push(/* @__PURE__ */ jsx15("path", { d: `M ${x + dx} ${yy} l ${(x - 200) * 0.03} 5`, stroke: OUT, strokeWidth: 1.6, opacity: 0.35 * yg, strokeLinecap: "round" }, i));
      }
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: dis + ic, fill: c2, opacity: 0.5 * yg }),
        tel,
        /* @__PURE__ */ jsx15("path", { d: `M ${170 + dx} 271 Q ${186 + dx} 260 ${200 + dx} 262 Q ${214 + dx} 260 ${230 + dx} 271 L ${227 + dx} 274 Q ${200 + dx} 268 ${173 + dx} 274 Z`, fill: c2, opacity: 0.7 * yg })
      ] });
    })() : null,
    look.facialHair === "stubble" || look.facialHair === "beard" ? /* @__PURE__ */ jsx15("path", { d: look.facialHair === "beard" ? `M 128 236 Q 132 300 200 314 Q 268 300 272 236 Q 250 262 200 268 Q 150 262 128 236 Z` : `M 128 236 Q 132 300 200 314 Q 268 300 272 236 Q 250 276 200 282 Q 150 276 128 236 Z`, fill: look.facialHair === "beard" ? look.hair.color : "#5a4a44", opacity: look.facialHair === "beard" ? 1 : 0.22, stroke: look.facialHair === "beard" ? OUT : "none", strokeWidth: 3 }) : null,
    look.allikK !== void 0 ? /* @__PURE__ */ jsxs15("g", { opacity: blushAmt * 0.7, filter: "blur(3px)", children: [
      /* @__PURE__ */ jsx15("ellipse", { cx: 150 + dx, cy: 240, rx: 19 * look.allikK, ry: 10 * look.allikK, fill: "#f2a09a" }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 250 + dx, cy: 240, rx: 19 * look.allikK, ry: 10 * look.allikK, fill: "#f2a09a" })
    ] }) : /* @__PURE__ */ jsxs15("g", { opacity: blushAmt, children: [
      /* @__PURE__ */ jsx15("ellipse", { cx: 148 + dx, cy: 238, rx: 19, ry: 10, fill: "#ef8f8a" }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 252 + dx, cy: 238, rx: 19, ry: 10, fill: "#ef8f8a" })
    ] }),
    look.cil ? /* @__PURE__ */ jsx15("g", { fill: look.cil, children: new Array(look.zarif ? 20 : 30).fill(0).map((_, i) => {
      const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1, r3 = Math.abs(Math.sin(i * 39.425) * 9631.77) % 1;
      const yan = i % 3 === 0 ? 0 : i % 3 === 1 ? -1 : 1;
      const x = yan === 0 ? 200 + (r1 - 0.5) * 44 : 200 + yan * (30 + r1 * 44);
      const y = yan === 0 ? 214 + r2 * 22 : 216 + r2 * 30 - Math.abs(x - 200) * 0.04;
      return /* @__PURE__ */ jsx15("circle", { cx: x + dx, cy: y, r: 0.9 + r3 * 1.2, opacity: 0.22 + r3 * 0.3 }, i);
    }) }) : null,
    /* @__PURE__ */ jsx15(MakyajAlt, { look, dx }),
    (pose.mk?.[2] ?? 0) > 0.01 ? [160, 240].map((ex, i) => {
      const k = pose.mk[2];
      const x = ex + dx;
      return /* @__PURE__ */ jsx15("path", { d: `M ${x - 31} ${190} Q ${x} ${164} ${x + 31} ${190} Q ${x} ${181} ${x - 31} ${190} Z`, fill: "#c88a90", opacity: 0.3 * k }, `far${i}`);
    }) : null,
    /* @__PURE__ */ jsx15(Eye, { cx: 160 + dx, cy: 198, look, lookX: lookX + (0.95 - lookX) * tk, lookY: lookY + 0.25 * tk, open: eyeOpenBase * (1 - 0.3 * tk) * (1 - 0.55 * (pose.gozKis?.[0] ?? 0)), smile: face2.eyeSmile && tk < 0.5, pupil: look.korkunc ? 0.38 : face2.pupil, squeeze: squeezeL, uid: `${uid}l`, sok: pose.gozSok ?? 0, parilti: pose.parilti?.[0] ?? 0, bos: pose.bosGoz ?? 0, kara: pose.hayalet?.goz ?? 0, sklera: face2.sklera ?? 0 }),
    /* @__PURE__ */ jsx15(Eye, { cx: 240 + dx, cy: 198, look, lookX: lookX + (-0.95 - lookX) * tk, lookY: lookY - 0.1 * tk, open: eyeOpenBase * (1 + 0.22 * tk) * (1 - 0.55 * (pose.gozKis?.[1] ?? 0)), smile: face2.eyeSmile && tk < 0.5, pupil: look.korkunc ? 0.38 : face2.pupil, squeeze: squeezeR, flip: true, uid: `${uid}r`, sok: pose.gozSok ?? 0, parilti: pose.parilti?.[1] ?? 0, bos: pose.bosGoz ?? 0, kara: pose.hayalet?.goz ?? 0, sklera: face2.sklera ?? 0 }),
    /* @__PURE__ */ jsx15(Brow, { cx: 160 + dx, cy: 160, inner: face2.browInner + (-12 - face2.browInner) * tkK, outer: face2.browOuter + (-4 - face2.browOuter) * tkK, lift: face2.browLift + (8 - face2.browLift) * tkK + 5 * tek, color: browColor, thick: look.kalinKas ? 12 : look.yakisikli ? 9.5 : male ? 8 : 6.5, squeeze: squeezeL, duz: face2.kasDuz, ic: face2.kasIc }),
    /* @__PURE__ */ jsx15(Brow, { cx: 240 + dx, cy: 160, inner: face2.browInner + (14 - face2.browInner) * tkK, outer: face2.browOuter + (12 - face2.browOuter) * tkK, lift: face2.browLift + (-16 - face2.browLift) * tkK - 12 * tek, color: browColor, thick: look.kalinKas ? 12 : look.yakisikli ? 9.5 : male ? 8 : 6.5, squeeze: squeezeR, flip: true, duz: face2.kasDuz, ic: face2.kasIc }),
    (face2.alin ?? 0) > 0.05 ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, face2.alin ?? 0) * 0.42, fill: "none", stroke: look.skinShade, strokeLinecap: "round", children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${178 + dx} 128 Q ${200 + dx} 122 ${222 + dx} 128`, strokeWidth: 3 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${183 + dx} 116 Q ${200 + dx} 111 ${217 + dx} 116`, strokeWidth: 2.6 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${195 + dx} 150 l -1.5 10 M ${205 + dx} 150 l 1.5 10`, stroke: OUT, strokeWidth: 1.8, opacity: 0.6 })
    ] }) : null,
    (pose.mk?.[1] ?? 0) > 0.01 ? /* @__PURE__ */ jsxs15("g", { opacity: pose.mk[1], children: [
      /* @__PURE__ */ jsx15(Brow, { cx: 160 + dx, cy: 160, inner: face2.browInner, outer: face2.browOuter, lift: face2.browLift, color: "#2a1810", thick: 8.5, squeeze: squeezeL }),
      /* @__PURE__ */ jsx15(Brow, { cx: 240 + dx, cy: 160, inner: face2.browInner, outer: face2.browOuter, lift: face2.browLift, color: "#2a1810", thick: 8.5, squeeze: squeezeR, flip: true })
    ] }) : null,
    (pose.mk?.[3] ?? 0) > 0.01 ? [-1, 1].map((sd) => {
      const k = pose.mk[3], x = (sd < 0 ? 160 : 240) + dx, ac = Math.max(0.25, eyeOpenBase);
      const y = 198 - 14 * ac;
      const d = `M ${x - sd * 18} ${y + 2} Q ${x} ${y - 6} ${x + sd * 24} ${y + 1} L ${x + sd * 31} ${y - 3}`;
      return /* @__PURE__ */ jsx15("path", { d, stroke: "#2a1418", strokeWidth: 2.8, fill: "none", strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1, strokeDasharray: `${k} 1` }, `ln${sd}`);
    }) : null,
    (pose.mk?.[4] ?? 0) > 0.01 ? [-1, 1].map((sd) => {
      const k = pose.mk[4], x = (sd < 0 ? 160 : 240) + dx, ac = Math.max(0.25, eyeOpenBase);
      const y = 198 - 14 * ac;
      return /* @__PURE__ */ jsx15("g", { opacity: Math.min(1, k * 1.5), children: [0.1, 0.35, 0.6, 0.85].map((q, i) => {
        const px = x - sd * 22 + sd * 44 * q, py = y + 1 - 7 * Math.sin(q * Math.PI);
        const L = 5 + 9 * k * (0.6 + q * 0.6);
        return /* @__PURE__ */ jsx15("path", { d: `M ${px} ${py} q ${sd * 3} ${-L * 0.6} ${sd * L * 0.55} ${-L}`, stroke: "#140c10", strokeWidth: 2.6, fill: "none", strokeLinecap: "round" }, i);
      }) }, `rm${sd}`);
    }) : null,
    /* @__PURE__ */ jsx15("path", { d: `M ${202 + dx * 1.3} ${214 - 6 * tk} Q ${196 + dx * 1.5 - Math.abs(yaw) * 6 * Math.sign(yaw || 1) - 8 * tk} ${236 - 8 * tk} ${204 + dx * 1.3 + 6 * tk} ${244 - 9 * tk}`, fill: "none", stroke: OUT, strokeWidth: 3.5, strokeLinecap: "round" }),
    tk > 0.05 ? (
      // taklit: burun kıvrık (sırt kırışıkları, kalkık burun kanatları)
      /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, tk * 1.4), stroke: OUT, strokeLinecap: "round", fill: "none", children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${190 + dx} 196 Q ${200 + dx} 191 ${212 + dx} 197`, strokeWidth: 2.6 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${188 + dx} 205 Q ${201 + dx} 199 ${214 + dx} 206`, strokeWidth: 2.6 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${186 + dx} 231 Q ${180 + dx} 222 ${192 + dx} 219`, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${220 + dx} 230 Q ${227 + dx} 220 ${214 + dx} 217`, strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 194 + dx, cy: 232, rx: 4, ry: 2.6, fill: OUT, stroke: "none" }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 214 + dx, cy: 231, rx: 4, ry: 2.6, fill: OUT, stroke: "none" })
      ] })
    ) : null,
    look.mole ? /* @__PURE__ */ jsx15("circle", { cx: 236 + dx, cy: 262, r: 3, fill: "#5a3a2a" }) : null,
    look.gercekci ? /* @__PURE__ */ jsxs15("g", { pointerEvents: "none", children: [
      /* @__PURE__ */ jsx15("ellipse", { cx: 136 + dx, cy: 238, rx: 10, ry: 24, fill: "#7a4a30", opacity: 0.06, transform: `rotate(-18 ${136 + dx} 238)` }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 264 + dx, cy: 238, rx: 10, ry: 24, fill: "#7a4a30", opacity: 0.06, transform: `rotate(18 ${264 + dx} 238)` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${192 + dx * 1.3} 206 Q ${188 + dx * 1.3} 222 ${190 + dx * 1.3} 236`, stroke: "#8a5a40", strokeWidth: 5, opacity: 0.12, fill: "none", strokeLinecap: "round" }),
      [160, 240].map((x, i) => /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x + dx - 22} ${183} Q ${x + dx} ${175} ${x + dx + 22} ${183}`, stroke: OUT, strokeWidth: 1.6, opacity: 0.22, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + dx - (i ? 6 : 16)} ${214} Q ${x + dx} ${219} ${x + dx + (i ? 16 : 6)} ${214}`, stroke: "#8a5a40", strokeWidth: 1.8, opacity: 0.35, fill: "none", strokeLinecap: "round" })
      ] }, x)),
      /* @__PURE__ */ jsx15("ellipse", { cx: 186 + dx, cy: 118, rx: 30, ry: 10, fill: "#ffffff", opacity: 0.12 }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 204 + dx * 1.3, cy: 232, rx: 6, ry: 4, fill: "#ffffff", opacity: 0.2 })
    ] }) : null,
    look.keskinCene ? /* @__PURE__ */ jsxs15("g", { pointerEvents: "none", fill: "none", strokeLinecap: "round", children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${262 + dx} 262 Q ${258 + dx} 296 ${226 + dx} 320`, stroke: "#7a4a30", strokeWidth: 7, opacity: 0.1 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${138 + dx} 262 Q ${142 + dx} 296 ${174 + dx} 320`, stroke: "#7a4a30", strokeWidth: 5, opacity: 0.06 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${190 + dx * 1.2} 316 Q ${200 + dx * 1.2} 320 ${210 + dx * 1.2} 316`, stroke: "#7a4a30", strokeWidth: 3, opacity: 0.22 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${201 + dx * 1.3} 196 L ${202 + dx * 1.3} 228`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.16 })
    ] }) : null,
    look.dudakYay ? /* @__PURE__ */ jsxs15("g", { pointerEvents: "none", fill: "none", strokeLinecap: "round", children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${190 + dx * 1.1} 268 Q ${195 + dx * 1.1} 263 ${200 + dx * 1.1} 267 Q ${205 + dx * 1.1} 263 ${210 + dx * 1.1} 268`, stroke: "#a0605a", strokeWidth: 1.8, opacity: 0.55 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${194 + dx * 1.1} 286 Q ${200 + dx * 1.1} 289 ${206 + dx * 1.1} 286`, stroke: "#ffffff", strokeWidth: 2.2, opacity: 0.3 })
    ] }) : null,
    look.alinBen ? /* @__PURE__ */ jsx15("circle", { cx: 246 + dx, cy: 133, r: 1.8, fill: "#9a6450", opacity: 0.9 }) : null,
    look.genisBurun ? /* @__PURE__ */ jsxs15("g", { stroke: OUT, strokeWidth: 2.6, fill: "none", strokeLinecap: "round", opacity: 0.75, children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${186 + dx * 1.3} 226 Q ${180 + dx * 1.3} 238 ${190 + dx * 1.3} 244` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${218 + dx * 1.3} 226 Q ${224 + dx * 1.3} 238 ${214 + dx * 1.3} 244` }),
      /* @__PURE__ */ jsx15("ellipse", { cx: 202 + dx * 1.3, cy: 236, rx: 9, ry: 6, fill: "#ffffff", stroke: "none", opacity: 0.18 })
    ] }) : null,
    pose.yaprak ? /* @__PURE__ */ jsxs15("g", { transform: `rotate(-8 ${200 + dx} 140)`, children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${120 + dx} 150 Q ${200 + dx} 96 ${290 + dx} 140 Q ${206 + dx} 176 ${120 + dx} 150 Z`, fill: "#5f8a3a", stroke: "#2e4a1e", strokeWidth: 3 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${126 + dx} 150 Q ${206 + dx} 136 ${286 + dx} 141`, stroke: "#9cc46a", strokeWidth: 3, fill: "none" }),
      [150, 180, 210, 240, 265].map((x2) => /* @__PURE__ */ jsx15("path", { d: `M ${x2 + dx} ${148 - (x2 - 150) * 0.06} l 10 -16 M ${x2 + dx} ${148 - (x2 - 150) * 0.06} l 12 12`, stroke: "#9cc46a", strokeWidth: 2 }, x2)),
      /* @__PURE__ */ jsx15("circle", { cx: 230 + dx, cy: 136, r: 3.5, fill: "#e8f6ff", opacity: 0.9 })
    ] }) : null,
    look.sivilce && (pose.mk?.[0] ?? 0) < 0.995 ? /* @__PURE__ */ jsxs15("g", { opacity: 1 - (pose.mk?.[0] ?? 0), children: [
      (() => {
        const sik = pose.sivSik ?? 0, bey = pose.sivBeyaz ?? 0, bit = pose.sivBitti ?? 0;
        const sx = 252 + dx, sy = 240;
        const ger = 1 + 0.35 * sik;
        if (bit > 1.5) return /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("ellipse", { cx: sx, cy: sy, rx: 9, ry: 7, fill: "#e8a092", opacity: 0.28 }),
          /* @__PURE__ */ jsx15("circle", { cx: sx + 1, cy: sy + 1, r: 2.4, fill: "#c98478", opacity: 0.45 })
        ] });
        return bit > 0.5 ? /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("ellipse", { cx: sx, cy: sy, rx: 19, ry: 15, fill: "#e85a54", opacity: 0.6 }),
          /* @__PURE__ */ jsx15("circle", { cx: sx, cy: sy, r: 6, fill: "#c83a34", stroke: "#8a2420", strokeWidth: 1.2 }),
          /* @__PURE__ */ jsx15("circle", { cx: sx, cy: sy, r: 2.5, fill: "#7a1a18" })
        ] }) : /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("ellipse", { cx: sx, cy: sy, rx: 17 + 6 * sik, ry: 14 + 3 * sik, fill: "#e8706a", opacity: 0.45 + 0.3 * sik }),
          sik > 0.05 ? [-1, 1].map((k) => /* @__PURE__ */ jsx15("path", { d: `M ${sx + k * (30 - 14 * sik)} ${sy - 14} Q ${sx + k * (22 - 10 * sik)} ${sy} ${sx + k * (30 - 14 * sik)} ${sy + 14}`, stroke: "#c88a70", strokeWidth: 2, fill: "none", opacity: sik }, k)) : null,
          /* @__PURE__ */ jsx15("ellipse", { cx: sx, cy: sy - 2 * sik, rx: 9, ry: 9 * ger, fill: "#d8524a", stroke: "#9a2e28", strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx15("ellipse", { cx: sx - 1, cy: sy - 2 - 4 * sik, rx: 4 + 3.5 * bey, ry: (4 + 3.5 * bey) * (1 + 0.3 * sik), fill: "#fbf2d8", stroke: bey > 0.3 ? "#e8d8a0" : "none", strokeWidth: 1 }),
          /* @__PURE__ */ jsx15("circle", { cx: sx - 3, cy: sy - 5 - 4 * sik, r: 1.6 + bey, fill: "#ffffff" })
        ] });
      })(),
      (pose.basParmak ?? 0) > 0.01 ? [-1, 1].map((k) => {
        const sik = pose.sivSik ?? 0, g2 = pose.basParmak ?? 0;
        const tx = 252 + dx + k * (46 - 14 * sik), ty = 250 + 120 * (1 - g2);
        return /* @__PURE__ */ jsxs15("g", { transform: `translate(${tx} ${ty}) rotate(${k * -28})`, children: [
          /* @__PURE__ */ jsx15("path", { d: `M ${-k * 6 - 34} 70 Q ${-k * 6 - 40} 40 ${-k * 4 - 14} 34 Q ${k * 10} 30 ${k * 14 + 28} 46 Q ${k * 16 + 40} 80 ${k * 10 + 30} 110 L ${-k * 6 - 30} 112 Z`, fill: skin, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
          [0, 1, 2].map((j) => /* @__PURE__ */ jsx15("path", { d: `M ${-k * 6 - 26 + j * 18} 62 q 6 -6 12 0`, stroke: look.skinShade, strokeWidth: 2, fill: "none" }, j)),
          /* @__PURE__ */ jsx15("path", { d: "M -14 -10 Q -15 -30 0 -32 Q 15 -30 14 -10 L 16 42 Q 0 50 -16 42 Z", fill: skin, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M -8 -22 Q 0 -30 8 -22 Q 8 -10 0 -8 Q -8 -10 -8 -22 Z", fill: "#ff8fb3", stroke: OUT, strokeWidth: 1.5 }),
          /* @__PURE__ */ jsx15("path", { d: "M -10 14 Q 0 19 10 14", stroke: look.skinShade, strokeWidth: 2, fill: "none" })
        ] }, `bp${k}`);
      }) : null,
      pose.krem ? /* @__PURE__ */ jsx15("path", { d: `M ${236 + dx} 236 Q ${246 + dx} 224 ${264 + dx} 232 Q ${272 + dx} 246 ${256 + dx} 252 Q ${238 + dx} 252 ${236 + dx} 236 Z`, fill: "#f8f6f0", opacity: 0.92, stroke: "#d8d4c8", strokeWidth: 1.5 }) : null
    ] }) : null,
    (pose.mk?.[5] ?? 0) > 0.01 ? [148, 252].map((x, i) => /* @__PURE__ */ jsx15("ellipse", { cx: x + dx, cy: 246, rx: 27, ry: 14, fill: "#ff6f8f", opacity: 0.42 * pose.mk[5] }, `al${i}`)) : null,
    (pose.mk?.[6] ?? 0) > 0.01 ? /* @__PURE__ */ jsxs15("g", { opacity: pose.mk[6], children: [
      [[134, 226, -1], [266, 228, 1]].map(([x, y, sd], i) => /* @__PURE__ */ jsx15("path", { d: `M ${x + dx} ${y} q ${sd * 10} -8 ${sd * 24} -6`, stroke: "#ffffff", strokeWidth: 4, fill: "none", opacity: 0.75, strokeLinecap: "round" }, `is${i}`)),
      /* @__PURE__ */ jsx15("path", { d: `M ${200 + dx} ${210} l 0 26`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.55, strokeLinecap: "round" })
    ] }) : null,
    (pose.oksijen ?? 0) > 0.01 ? (() => {
      const k = pose.oksijen, ph = pose.maskeBugu ?? Math.max(0, Math.sin(frame * 0.085)), bug = 0.1 + 0.42 * ph * ph;
      const x = 200 + dx;
      return /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, k * 1.5), children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 48} 250 Q ${x - 80} 236 108 222 M ${x + 48} 250 Q ${x + 80} 236 292 222`, stroke: "#eef2f0", strokeWidth: 6, opacity: 0.95, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 48} 250 Q ${x - 80} 236 108 222 M ${x + 48} 250 Q ${x + 80} 236 292 222`, stroke: "#9aa8a4", strokeWidth: 1.6, opacity: 0.8, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} 214 Q ${x + 42} 218 ${x + 51} 258 Q ${x + 49} 302 ${x} 316 Q ${x - 49} 302 ${x - 51} 258 Q ${x - 42} 218 ${x} 214 Z`, fill: "#bfe6d6", fillOpacity: 0.42, stroke: "#3e7a6a", strokeWidth: 4.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} 222 Q ${x + 36} 226 ${x + 43} 258 Q ${x + 41} 296 ${x} 306 Q ${x - 41} 296 ${x - 43} 258 Q ${x - 36} 226 ${x} 222 Z`, fill: "none", stroke: "#e8fff6", strokeWidth: 2.5, opacity: 0.7 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: 276 - 6 * ph, rx: 30 + 8 * ph, ry: 22 + 10 * ph, fill: "#ffffff", opacity: bug }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 14} 216 Q ${x} 210 ${x + 14} 216`, stroke: "#b8c4c8", strokeWidth: 5, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x - 26} 232 Q ${x - 34} 254 ${x - 22} 280`, stroke: "#ffffff", strokeWidth: 5, opacity: 0.75, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x + 30} 240 Q ${x + 34} 256 ${x + 30} 270`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.45, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("rect", { x: x - 13, y: 306, width: 26, height: 18, rx: 5, fill: "#8fc4b0", stroke: "#3e7a6a", strokeWidth: 3 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} 324 Q ${x + 12} 384 ${x - 6} 470`, stroke: "#3e7a6a", strokeWidth: 14, fill: "none", opacity: 0.9, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} 324 Q ${x + 12} 384 ${x - 6} 470`, stroke: "#d4eee4", strokeWidth: 10, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${x} 324 Q ${x + 12} 384 ${x - 6} 470`, stroke: "#9cc8b8", strokeWidth: 10, fill: "none", strokeDasharray: "2.5 6" })
      ] });
    })() : null,
    look.facialHair === "mustache" || look.facialHair === "beard" ? look.biyikTip === "ince" ? /* @__PURE__ */ jsx15("path", { d: `M ${167 + dx} 251 Q ${183 + dx} 249 ${200 + dx} 255 Q ${217 + dx} 249 ${233 + dx} 251 Q ${226 + dx} 258 ${214 + dx} 258 Q ${206 + dx} 257 ${200 + dx} 259 Q ${194 + dx} 257 ${186 + dx} 258 Q ${174 + dx} 258 ${167 + dx} 251 Z`, fill: look.hair.color, stroke: OUT, strokeWidth: 1.8 }) : look.biyikTip === "duz" ? /* @__PURE__ */ jsx15("path", { d: `M ${154 + dx} 262 Q ${176 + dx} 250 ${200 + dx} 254 Q ${224 + dx} 250 ${246 + dx} 262 Q ${238 + dx} 272 ${222 + dx} 270 Q ${210 + dx} 268 ${200 + dx} 271 Q ${190 + dx} 268 ${178 + dx} 270 Q ${162 + dx} 272 ${154 + dx} 262 Z`, fill: look.hair.color, stroke: OUT, strokeWidth: 3 }) : /* @__PURE__ */ jsx15("path", { d: `M ${160 + dx} 274 Q ${200 + dx} 246 ${240 + dx} 274 Q ${224 + dx} 268 ${200 + dx} 264 Q ${176 + dx} 268 ${160 + dx} 274 Z`, fill: look.hair.color, stroke: OUT, strokeWidth: 3 }) : null,
    look.facialHair === "goatee" ? /* @__PURE__ */ jsx15("path", { d: `M ${186 + dx} 292 Q ${200 + dx} 312 ${214 + dx} 292 L ${210 + dx} 302 Q ${200 + dx} 306 ${190 + dx} 302 Z`, fill: look.hair.color, stroke: OUT, strokeWidth: 3 }) : null,
    look.korkunc ? /* @__PURE__ */ jsxs15("g", { children: [
      [160, 240].map((x) => /* @__PURE__ */ jsx15("ellipse", { cx: x + dx, cy: 204, rx: 36, ry: 28, fill: "#1e1018", opacity: 0.3 }, x)),
      [160, 240].map((x) => /* @__PURE__ */ jsx15("path", { d: `M ${x - 30 + dx} 228 Q ${x + dx} 246 ${x + 30 + dx} 228`, stroke: "#3a1e2a", strokeWidth: 6, fill: "none", opacity: 0.6 }, `k${x}`)),
      [160, 240].map((x) => /* @__PURE__ */ jsx15("path", { d: `M ${x - 22 + dx} 196 l 8 2 l 4 -3 M ${x + 22 + dx} 200 l -9 -1 l -3 4 M ${x - 18 + dx} 206 l 7 -1`, stroke: "#c0282a", strokeWidth: 1.6, fill: "none", opacity: 0.85 }, `d${x}`)),
      /* @__PURE__ */ jsx15("path", { d: `M ${126 + dx} 140 Q ${158 + dx} 210 ${196 + dx} 300`, stroke: "#6a2a2a", strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx15("path", { d: `M ${126 + dx} 140 Q ${158 + dx} 210 ${196 + dx} 300`, stroke: "#b86a6a", strokeWidth: 2.5, fill: "none", strokeLinecap: "round" }),
      [0.15, 0.32, 0.5, 0.68, 0.85].map((q, i) => {
        const x = 126 + (196 - 126) * q + dx, y = 140 + (300 - 140) * q;
        return /* @__PURE__ */ jsx15("path", { d: `M ${x - 9} ${y - 3} L ${x + 9} ${y + 3}`, stroke: "#2a1414", strokeWidth: 2.5 }, i);
      }),
      /* @__PURE__ */ jsx15("path", { d: `M ${128 + dx} 236 Q ${138 + dx} 262 ${150 + dx} 270 M ${272 + dx} 236 Q ${262 + dx} 262 ${250 + dx} 270`, stroke: "#4a3a3a", strokeWidth: 4, fill: "none", opacity: 0.45 })
    ] }) : null,
    (() => {
      const agiz = /* @__PURE__ */ jsxs15(Fragment6, { children: [
        /* @__PURE__ */ jsx15("g", { transform: look.agizOlcek ? `translate(${200 + dx * 1.1} ${274 + 2 * yk}) scale(${look.agizOlcek}) translate(${-(200 + dx * 1.1)} ${-(274 + 2 * yk)})` : void 0, children: !vis && (pose.aglaAgiz !== void 0 || hcK > 0) ? /* @__PURE__ */ jsx15(AglaAgiz, { o: Math.max(0, Math.min(1, (pose.aglaAgiz ?? 0.45 * hcK) + 0.5 * hcVer - 0.45 * hcSpaz)), cx: 200 + dx * 1.1, cy: 274 + 2 * yk, frame, titre: 0.6 + hcK }) : /* @__PURE__ */ jsx15(Fragment6, { children: look.dolgunDudak && !vis && ["line", "flat", "tight"].includes(face2.mouth) && !((pose.opucuk ?? 0) > 0.5) && hikK <= 0.1 ? (
          // kapalı, dolgun, doğal dudaklar (yakışıklı erkek): ince üst dudak, dolgun alt dudak, ortada yumuşak çizgi
          /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: `M ${181 + dx * 1.1} ${276 + 2 * yk} Q ${191 + dx * 1.1} ${268 + 2 * yk} ${200 + dx * 1.1} ${271 + 2 * yk} Q ${209 + dx * 1.1} ${268 + 2 * yk} ${219 + dx * 1.1} ${276 + 2 * yk} Q ${200 + dx * 1.1} ${278 + 2 * yk} ${181 + dx * 1.1} ${276 + 2 * yk} Z`, fill: look.dudakRenk?.[0] ?? "#c4887c" }),
            /* @__PURE__ */ jsx15("path", { d: `M ${182 + dx * 1.1} ${277 + 2 * yk} Q ${200 + dx * 1.1} ${292 + 2 * yk} ${218 + dx * 1.1} ${277 + 2 * yk} Q ${200 + dx * 1.1} ${280 + 2 * yk} ${182 + dx * 1.1} ${277 + 2 * yk} Z`, fill: look.dudakRenk?.[1] ?? "#d79a8e" }),
            /* @__PURE__ */ jsx15("path", { d: `M ${180 + dx * 1.1} ${276.5 + 2 * yk} Q ${200 + dx * 1.1} ${280 + 2 * yk} ${220 + dx * 1.1} ${276.5 + 2 * yk}`, stroke: OUT, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" }),
            /* @__PURE__ */ jsx15("ellipse", { cx: 197 + dx * 1.1, cy: 284 + 2 * yk, rx: 6, ry: 1.8, fill: "#f2d0c4", opacity: 0.6 })
          ] })
        ) : /* @__PURE__ */ jsx15(Mouth, { viseme: vis, rest: (hikK > 0.1 || (pose.opucuk ?? 0) > 0.5) && !vis ? "o" : yk > 0.15 ? "tight" : face2.mouth, cx: 200 + dx * 1.1, cy: 274 + 2 * yk, amp, scream: emo === "dehset", ruj: pose.mk?.[7], parlak: pose.mk?.[8], opucuk: (pose.opucuk ?? 0) > 0.5 && !vis }) }) }),
        /* @__PURE__ */ jsx15(MakyajUst, { look, dx, mouthX: 200 + dx * 1.1, mouthY: 274 + 2 * yk, konusuyor: !!vis && vis !== "X", restMouth: face2.mouth }),
        pose.hayalet && pose.hayalet.dudak > 0.3 ? /* @__PURE__ */ jsx15("g", { opacity: Math.min(1, (pose.hayalet.dudak - 0.3) / 0.6), stroke: "#3e3c44", strokeWidth: 1.7, fill: "none", strokeLinecap: "round", children: [-20, -9, 2, 12, 21].map((ox, i) => /* @__PURE__ */ jsx15("path", { d: `M ${200 + dx * 1.1 + ox} ${274 + 2 * yk - 7 + i % 2 * 3} l ${i % 2 ? 2 : -1.5} 5 l ${i % 2 ? -1.5 : 2} 5` }, i)) }) : null
      ] });
      if (pose.cigne !== void 0) {
        const mx = 200 + dx * 1.1, my = 274 + 2 * yk;
        const c2 = Math.sin(pose.cigne * 2 * Math.PI * 2.1), yk2 = pose.yanak ?? 0;
        return /* @__PURE__ */ jsx15("g", { transform: `translate(${mx + 3 * yk2 * Math.sin(pose.cigne * 6.6)} ${my + 5 * yk2 * Math.max(0, c2)}) scale(${1 + 0.1 * yk2 * c2} ${1 - 0.25 * yk2 * Math.max(0, c2)}) translate(${-mx} ${-my})`, children: agiz });
      }
      if (tk > 0.01) {
        const mx = 200 + dx * 1.1, my = 274 + 2 * yk;
        return /* @__PURE__ */ jsx15("g", { transform: `translate(${mx + 16 * tk} ${my - 4 * tk}) rotate(${-15 * tk}) skewX(${-12 * tk}) scale(${1 + 0.12 * tk} ${1 - 0.08 * tk}) translate(${-mx} ${-my})`, children: agiz });
      }
      return pose.dudakTitre ? /* @__PURE__ */ jsx15("g", { transform: `translate(${200 + dx * 1.1} ${274 + 2 * yk + 1.6 * pose.dudakTitre * Math.sin(frame * 2.3)}) scale(${1 + 0.07 * pose.dudakTitre * Math.sin(frame * 3.1)} ${1 + 0.12 * pose.dudakTitre * Math.sin(frame * 2.7 + 1)}) translate(${-(200 + dx * 1.1)} ${-(274 + 2 * yk)})`, children: agiz }) : agiz;
    })(),
    pose.yanak && pose.yanak > 0.01 ? (() => {
      const ph = pose.cigne ?? 0, a2 = pose.yanak;
      const l = a2 * (0.75 + 0.25 * Math.sin(ph * 6.6)), r = a2 * (0.75 + 0.25 * Math.sin(ph * 6.6 + 2.2));
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${132 + dx} ${222} Q ${118 + dx - 16 * l} ${262} ${150 + dx} ${292 + 6 * l}`, fill: look.skin, stroke: OUT, strokeWidth: 4 }),
        /* @__PURE__ */ jsx15("path", { d: `M ${268 + dx} ${222} Q ${282 + dx + 16 * r} ${262} ${250 + dx} ${292 + 6 * r}`, fill: look.skin, stroke: OUT, strokeWidth: 4 }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 146 + dx - 6 * l, cy: 256, rx: 14, ry: 9, fill: "#ef8f8a", opacity: 0.35 * l }),
        /* @__PURE__ */ jsx15("ellipse", { cx: 254 + dx + 6 * r, cy: 256, rx: 14, ry: 9, fill: "#ef8f8a", opacity: 0.35 * r })
      ] });
    })() : null,
    pose.agizPara && pose.agizPara > 0.01 ? (
      // B9: ağız kenarından sarkan yeşil banknot ucu (çiğnendikçe içeri çekilir)
      /* @__PURE__ */ jsxs15("g", { transform: `translate(${214 + dx * 1.1} ${280}) rotate(${18 + 10 * Math.sin((pose.cigne ?? 0) * 13)})`, opacity: Math.min(1, pose.agizPara * 3), children: [
        /* @__PURE__ */ jsx15("path", { d: `M 0 -6 L ${30 * pose.agizPara} -10 L ${34 * pose.agizPara} 8 L ${4} 10 Z`, fill: "#3a9058", stroke: OUT, strokeWidth: 2.5 }),
        /* @__PURE__ */ jsx15("path", { d: `M 6 -2 L ${28 * pose.agizPara} -4`, stroke: "#a8e0b8", strokeWidth: 1.5, opacity: 0.8 }),
        /* @__PURE__ */ jsx15("text", { x: 9, y: 6, fontSize: 8, fontWeight: 900, fontFamily: "Arial, sans-serif", fill: "#effff4", children: "200" })
      ] })
    ) : null,
    (pose.sakizBalon ?? 0) > 0.01 || (pose.sakizPatla ?? 0) > 0.01 ? (() => {
      const b2 = Math.min(1, pose.sakizBalon ?? 0), pp = Math.min(1, pose.sakizPatla ?? 0);
      const cx = 200 + dx * 1.1, cy = 281;
      const r = 7 + 72 * b2;
      const PEMBE = "#f58fb8", KOYU = "#c85a88";
      return /* @__PURE__ */ jsxs15("g", { children: [
        b2 > 0.01 && pp < 0.02 ? /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("ellipse", { cx, cy: cy + 1, rx: 11, ry: 7, fill: KOYU, stroke: OUT, strokeWidth: 3 }),
          /* @__PURE__ */ jsx15("circle", { cx: cx + r * 0.08, cy: cy + r * 0.12, r, fill: PEMBE, fillOpacity: 0.88, stroke: KOYU, strokeWidth: 2.4 }),
          /* @__PURE__ */ jsx15("ellipse", { cx: cx - r * 0.34, cy: cy - r * 0.3, rx: r * 0.22, ry: r * 0.13, fill: "#ffffff", opacity: 0.55, transform: `rotate(-30 ${cx - r * 0.34} ${cy - r * 0.3})` }),
          /* @__PURE__ */ jsx15("path", { d: `M ${cx + r * 0.45} ${cy + r * 0.5} Q ${cx + r * 0.62} ${cy + r * 0.2} ${cx + r * 0.6} ${cy - r * 0.1}`, stroke: "#ffffff", strokeWidth: 2, fill: "none", opacity: 0.3 })
        ] }) : null,
        pp > 0.01 ? /* @__PURE__ */ jsx15("g", { opacity: Math.max(0, 1 - Math.max(0, pp - 0.55) / 0.45), children: [[-26, -6, 15], [22, -9, 13], [-14, 12, 12], [16, 14, 14], [0, -14, 10], [-34, 8, 8], [32, 6, 9]].map(([ox, oy, rr], i) => {
          const k = 1 - pp * 0.75;
          const x = cx + ox * k, y = cy + oy * k;
          return /* @__PURE__ */ jsx15("path", { d: `M ${x - rr * k} ${y} Q ${x - rr * 0.4 * k} ${y - rr * 0.8 * k} ${x + rr * 0.2 * k} ${y - rr * 0.4 * k} Q ${x + rr * k} ${y - rr * 0.1 * k} ${x + rr * 0.5 * k} ${y + rr * 0.6 * k} Q ${x - rr * 0.3 * k} ${y + rr * 0.7 * k} ${x - rr * k} ${y} Z`, fill: PEMBE, stroke: KOYU, strokeWidth: 1.8, opacity: 0.92 }, i);
        }) }) : null
      ] });
    })() : null,
    pose.sirit && pose.sirit > 0.01 ? (
      // B9: gülümseme kulaklara uzar (ince mürekkep çizgisi + koyu yarık; yalnız 1-2 karede)
      /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.sirit * 1.4), children: [
        /* @__PURE__ */ jsx15("path", { d: `M ${174 + dx} 278 Q ${150 + dx - 6 * pose.sirit} ${268 - 4 * pose.sirit} ${122 + dx - 4 * pose.sirit} ${224 - 10 * pose.sirit}`, stroke: "#2a0c10", strokeWidth: 3.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${226 + dx} 278 Q ${250 + dx + 6 * pose.sirit} ${268 - 4 * pose.sirit} ${278 + dx + 4 * pose.sirit} ${224 - 10 * pose.sirit}`, stroke: "#2a0c10", strokeWidth: 3.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${176 + dx} 279 Q ${200 + dx} ${292 + 8 * pose.sirit} ${224 + dx} 279 Q ${200 + dx} 286 ${176 + dx} 279 Z`, fill: "#1a0608" }),
        [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${184 + i * 8 + dx} 281 l 3 ${5 + pose.sirit * 3} l 3 ${-5 - pose.sirit * 3} Z`, fill: "#f4eee0" }, i))
      ] })
    ) : null,
    look.korkunc && (face2.mouth === "smirk" || face2.mouth === "smile" || face2.mouth === "grin") && !vis ? /* @__PURE__ */ jsxs15("g", { children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${176 + dx} 278 Q ${200 + dx} 292 ${226 + dx} 276 L ${222 + dx} 286 Q ${200 + dx} 300 ${180 + dx} 288 Z`, fill: "#2a0c0c", stroke: OUT, strokeWidth: 2.5 }),
      [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${182 + i * 7 + dx} ${280 + Math.abs(i - 2.5) * 0.8} l 3.5 8 l 3.5 -8 Z`, fill: "#d8cc9a", stroke: "#6a5a3a", strokeWidth: 1 }, i)),
      /* @__PURE__ */ jsx15("path", { d: `M ${196 + dx} 274 l 2 6 l -2 4`, stroke: "#8a2a2a", strokeWidth: 1.5, fill: "none" })
    ] }) : null,
    tears > 0 && pose.yasGercek ? (
      // B17 P2 (GENEL): gerçekçi gözyaşı: alt kapakta ıslak parlak çizgi + iç köşede birikme; tears > 0,6: yanakta ince, parlak, şeffaf iz
      /* @__PURE__ */ jsx15("g", { children: [[160 + dx, 1], [240 + dx, -1]].map(([x, sd], i) => {
        const kk = Math.min(1, tears / 0.6), iz = Math.max(0, Math.min(1, (tears - 0.6) / 0.4));
        const len = 8 + 46 * iz;
        return /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d: `M ${x - 17} 213 Q ${x} 220 ${x + 17} 212`, stroke: "#ffffff", strokeWidth: 2.4, fill: "none", strokeLinecap: "round", opacity: 0.75 * kk }),
          /* @__PURE__ */ jsx15("ellipse", { cx: x + sd * 15, cy: 212, rx: 3.2, ry: 2.4, fill: "#ffffff", opacity: 0.55 * kk }),
          iz > 0.02 ? /* @__PURE__ */ jsxs15("g", { opacity: iz, children: [
            /* @__PURE__ */ jsx15("path", { d: `M ${x + sd * 13} 216 Q ${x + sd * 15} ${216 + len * 0.5} ${x + sd * 12} ${216 + len}`, stroke: look.skinShade, strokeWidth: 3.2, fill: "none", strokeLinecap: "round", opacity: 0.5 }),
            /* @__PURE__ */ jsx15("path", { d: `M ${x + sd * 12.2} 217 Q ${x + sd * 14.2} ${216 + len * 0.5} ${x + sd * 11.2} ${215 + len}`, stroke: "#ffffff", strokeWidth: 1.3, fill: "none", strokeLinecap: "round", opacity: 0.85 }),
            /* @__PURE__ */ jsx15("ellipse", { cx: x + sd * 12, cy: 217 + len, rx: 2.4, ry: 3, fill: "#ffffff", opacity: 0.6 })
          ] }) : null
        ] }, i);
      }) })
    ) : tears > 0 ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, tears * 2), children: [
      [160 + dx - 12, 240 + dx + 12].map((x, i) => {
        const len = tears * 70 + (frame + i * 9) % 30 * 0.4;
        return /* @__PURE__ */ jsx15("path", { d: `M ${x - 3} 214 Q ${x - 6} ${214 + len} ${x} ${220 + len} Q ${x + 5} ${214 + len} ${x + 3} 214 Z`, fill: "#bfe3ff", stroke: "#7fb6dd", strokeWidth: 2 }, i);
      }),
      /* @__PURE__ */ jsx15("path", { d: `M ${138 + dx} 210 Q ${160 + dx} 220 ${182 + dx} 210 M ${218 + dx} 210 Q ${240 + dx} 220 ${262 + dx} 210`, stroke: "#bfe3ff", strokeWidth: 4, fill: "none", strokeLinecap: "round" })
    ] }) : null,
    pose.sweat ? /* @__PURE__ */ jsx15("path", { d: `M ${280} 140 q -7 16 0 22 q 7 -6 0 -22 z`, fill: "#bfe3ff", stroke: "#6fa8cf", strokeWidth: 2 }) : null,
    pose.kanSicra && pose.kanSicra > 0.01 ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.kanSicra * 1.5), children: [
      [[236, 210, 7], [252, 232, 5], [228, 246, 4], [262, 208, 4], [218, 196, 3], [270, 240, 3], [244, 262, 6], [206, 226, 3], [258, 150, 4], [240, 136, 3], [190, 270, 3], [276, 196, 2.5], [230, 178, 2.5]].map(([x, y, r], i) => /* @__PURE__ */ jsx15("circle", { cx: x + dx, cy: y, r: r * (0.6 + 0.4 * Math.min(1, pose.kanSicra * 2)), fill: i % 3 ? "#8a0c14" : "#a8141c" }, i)),
      /* @__PURE__ */ jsx15("path", { d: `M ${244 + dx} ${262} q 2 ${18 * pose.kanSicra} -1 ${34 * pose.kanSicra}`, stroke: "#7a0a12", strokeWidth: 4, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx15("path", { d: `M ${236 + dx} ${212} q -1 ${14 * pose.kanSicra} 1 ${26 * pose.kanSicra}`, stroke: "#8a0c14", strokeWidth: 3, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx15("path", { d: `M ${252 + dx} 150 l 14 -6 M ${244 + dx} 140 l 10 -10`, stroke: "#8a0c14", strokeWidth: 2.5, strokeLinecap: "round" })
    ] }) : null,
    kapali ? null : /* @__PURE__ */ jsx15(HairFront, { look, dx: yaw * 10 + strong * 30 }),
    kapali ? null : /* @__PURE__ */ jsx15(KulakEk, { look, dx }),
    kapali ? null : /* @__PURE__ */ jsx15(SacEk, { look, dx }),
    kapali ? null : /* @__PURE__ */ jsx15(Sapka, { look, dx }),
    pose.sacDagin ? /* @__PURE__ */ jsxs15("g", { stroke: look.hair.color, strokeWidth: 3.5, fill: "none", strokeLinecap: "round", children: [
      /* @__PURE__ */ jsx15("path", { d: `M ${150 + dx} 90 q -16 -14 -10 -30` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${232 + dx} 84 q 12 -18 28 -18`, stroke: look.hair.shade }),
      /* @__PURE__ */ jsx15("path", { d: `M ${116 + dx * 0.4} 168 q -16 12 -12 32` }),
      /* @__PURE__ */ jsx15("path", { d: `M ${286 + dx * 0.4} 164 q 14 10 12 30`, stroke: look.hair.shade }),
      /* @__PURE__ */ jsx15("path", { d: `M ${196 + dx} 82 q -4 -16 6 -24` })
    ] }) : null,
    look.gozlukStil === "yuvarlak" ? (
      // B18 (GENEL): yuvarlak ince tel çerçeve (pantos): ince metal, anahtar deliği köprü, kulağa uzanan saplar, camda hafif yansıma
      /* @__PURE__ */ jsxs15("g", { children: [
        [160, 240].map((ex) => /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("circle", { cx: ex + dx, cy: 200, r: 31, fill: "#ffffff", opacity: 0.06 }),
          /* @__PURE__ */ jsx15("path", { d: `M ${ex - 18 + dx} 182 q 10 -6 20 -4`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
          /* @__PURE__ */ jsx15("circle", { cx: ex + dx, cy: 200, r: 31, fill: "none", stroke: look.glasses ?? "#9a8462", strokeWidth: 3.4 }),
          /* @__PURE__ */ jsx15("circle", { cx: ex + dx, cy: 200, r: 31, fill: "none", stroke: OUT, strokeWidth: 0.9, opacity: 0.5 })
        ] }, ex)),
        /* @__PURE__ */ jsx15("path", { d: `M ${191 + dx} 196 Q ${200 + dx} 186 ${209 + dx} 196 M ${129 + dx} 194 L ${108 - dx * 0.4} 190 M ${271 + dx} 194 L ${292 - dx * 0.4} 190`, stroke: look.glasses ?? "#9a8462", strokeWidth: 3, fill: "none", strokeLinecap: "round" })
      ] })
    ) : look.gozlukStil === "aviator" ? (() => {
      const cer = look.gozlukCerceve ?? "#b8964a", cam = look.gozlukCam ?? "#7a5a9a";
      const gid = `avg${pose.seed ?? 0}`;
      const lens = (cx, sg) => `M ${cx - sg * 36} ${180} C ${cx - sg * 40} ${206} ${cx - sg * 30} ${230} ${cx - sg * 4} ${232} C ${cx + sg * 18} ${232} ${cx + sg * 30} ${216} ${cx + sg * 30} ${196} C ${cx + sg * 30} ${184} ${cx + sg * 24} ${177} ${cx + sg * 10} ${177} L ${cx - sg * 26} ${176} C ${cx - sg * 32} ${176} ${cx - sg * 36} ${177} ${cx - sg * 36} ${180} Z`;
      return /* @__PURE__ */ jsxs15("g", { children: [
        /* @__PURE__ */ jsx15("defs", { children: /* @__PURE__ */ jsxs15("linearGradient", { id: gid, x1: "0", y1: "0", x2: "0", y2: "1", children: [
          /* @__PURE__ */ jsx15("stop", { offset: "0", stopColor: cam, stopOpacity: 0.88 }),
          /* @__PURE__ */ jsx15("stop", { offset: "0.55", stopColor: cam, stopOpacity: 0.55 }),
          /* @__PURE__ */ jsx15("stop", { offset: "1", stopColor: "#f0c8d8", stopOpacity: 0.25 })
        ] }) }),
        [[160, 1], [240, -1]].map(([cx, sg]) => /* @__PURE__ */ jsxs15("g", { children: [
          /* @__PURE__ */ jsx15("path", { d: lens(cx + dx, sg), fill: `url(#${gid})`, stroke: cer, strokeWidth: 3.2 }),
          /* @__PURE__ */ jsx15("path", { d: `M ${cx + dx - sg * 22} ${186} Q ${cx + dx - sg * 8} ${181} ${cx + dx + sg * 8} ${184}`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.55, fill: "none", strokeLinecap: "round" })
        ] }, cx)),
        /* @__PURE__ */ jsx15("path", { d: `M ${196 + dx} 183 Q ${200 + dx} 179 ${204 + dx} 183 M ${190 + dx} 176 L ${210 + dx} 176`, stroke: cer, strokeWidth: 3, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${124 + dx} 182 L 110 186 M ${276 + dx} 182 L 290 186`, stroke: cer, strokeWidth: 3, fill: "none" }),
        /* @__PURE__ */ jsx15("path", { d: `M ${126 + dx} 179 L ${274 + dx} 179`, stroke: cer, strokeWidth: 0 })
      ] });
    })() : look.glasses ? /* @__PURE__ */ jsxs15("g", { fill: "none", stroke: look.glasses, strokeWidth: 5, children: [
      /* @__PURE__ */ jsx15("rect", { x: 130 + dx, y: 176, width: 60, height: 44, rx: 14 }),
      /* @__PURE__ */ jsx15("rect", { x: 210 + dx, y: 176, width: 60, height: 44, rx: 14 }),
      /* @__PURE__ */ jsx15("path", { d: `M ${190 + dx} 194 Q ${200 + dx} 186 ${210 + dx} 194 M ${130 + dx} 192 L 114 186 M ${270 + dx} 192 L 286 186` })
    ] }) : null,
    look.gozlukBasta ? /* @__PURE__ */ jsxs15("g", { transform: `translate(${dx * 0.6} 0)`, children: [
      /* @__PURE__ */ jsx15("path", { d: "M 122 104 Q 140 88 160 84 M 278 104 Q 260 88 240 84", stroke: look.gozlukBasta, strokeWidth: 4.5, fill: "none" }),
      [150, 250].map((x) => /* @__PURE__ */ jsx15("ellipse", { cx: x, cy: 74, rx: 30, ry: 17, fill: "#dfeaf2", fillOpacity: 0.45, stroke: look.gozlukBasta, strokeWidth: 5 }, x)),
      /* @__PURE__ */ jsx15("path", { d: "M 180 72 Q 200 64 220 72", stroke: look.gozlukBasta, strokeWidth: 4.5, fill: "none" }),
      [136, 236].map((x) => /* @__PURE__ */ jsx15("path", { d: `M ${x} 70 l 14 -8`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.8 }, x))
    ] }) : null,
    pose.gozBandi ? /* @__PURE__ */ jsx15(GozBandi, { b: pose.gozBandi, dx }) : null,
    /* @__PURE__ */ jsx15(KarMaske, { look, dx, uid }),
    /* @__PURE__ */ jsx15(Kask, { look, dx, uid, yansima: pose.kaskYansima ?? 0 }),
    /* @__PURE__ */ jsx15(KoruyucuBas, { look, dx, uid, pose }),
    /* @__PURE__ */ jsx15(TekinsizBas, { look, dx, uid, pose, frame }),
    pose.yagmur ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.yagmur), children: [
      [[150, 112], [232, 104], [186, 96], [262, 140], [128, 150], [204, 120]].map(([x, y], i) => /* @__PURE__ */ jsx15("path", { d: `M ${x + dx * 0.5} ${y} q -4 9 0 13 q 4 -4 0 -13 z`, fill: "#d8ecff", stroke: "#6fa8cf", strokeWidth: 1.6 }, i)),
      [0, 1].map((i) => {
        const per = 38 + i * 11;
        const k = (frame + i * 17) % per / per;
        const x = i ? 284 + dx * 0.3 : 118 + dx * 0.3;
        return /* @__PURE__ */ jsx15("path", { d: `M ${x} ${170 + 70 * k} q -3 7 0 10 q 3 -3 0 -10 z`, fill: "#d8ecff", stroke: "#6fa8cf", strokeWidth: 1.4, opacity: k < 0.9 ? 1 : 0 }, `s${i}`);
      }),
      (() => {
        const per = 27;
        const k = frame % per / per;
        const y = k < 0.55 ? 314 + 6 * (k / 0.55) : 320 + 220 * ((k - 0.55) / 0.45) ** 2;
        return /* @__PURE__ */ jsx15("path", { d: `M ${200 + dx} ${y} q -4 9 0 13 q 4 -4 0 -13 z`, fill: "#d8ecff", stroke: "#6fa8cf", strokeWidth: 1.6 });
      })()
    ] }) : null,
    pose.wet ? /* @__PURE__ */ jsxs15("g", { fill: "#bfe3ff", stroke: "#6fa8cf", strokeWidth: 1.5, children: [
      /* @__PURE__ */ jsx15("path", { d: "M 130 210 q -4 10 0 14 q 4 -4 0 -14 z" }),
      /* @__PURE__ */ jsx15("path", { d: "M 274 190 q -4 10 0 14 q 4 -4 0 -14 z" }),
      /* @__PURE__ */ jsx15("path", { d: "M 210 120 q -4 10 0 14 q 4 -4 0 -14 z" })
    ] }) : null
  ] });
  const { dizK, diz2, yerK, groundShift, bodyT } = GH;
  const torsoScale = `translate(200 470) scale(${wx} ${1 + breathe}) translate(-200 -470)`;
  const runTilt = running ? 3.2 * Math.sin(runPh - 0.6) : 0;
  const yutY = 5 * yk;
  const sTilt = -8 * sLean;
  const kah = GH.kah;
  const omzY = GH.omzY;
  const okY = 10 * Math.max(0, Math.min(1, pose.omuzKalk ?? 0));
  const byn = pose.boyun && (Math.abs(pose.boyun.dx) + Math.abs(pose.boyun.dy) > 0.5 || Math.abs((pose.boyun.s ?? 1) - 1) > 0.01) ? pose.boyun : void 0;
  const headT = `${byn ? `translate(${byn.dx.toFixed(2)} ${byn.dy.toFixed(2)}) translate(200 300) scale(${(byn.s ?? 1).toFixed(4)}) translate(-200 -300) ` : ""}translate(${(titreR * 0.7).toFixed(2)} ${-(omzY - okY) * 1.35 - okY * 0.35 - breathe * 300 + sobbing + (running ? 5 * Math.abs(Math.cos(runPh - 0.5)) : 0) + yutY}) rotate(${(pose.tilt ?? 0) + sway * 0.6 + titreR * 0.9 + runTilt + sTilt + 4 * cekis - 4 * hikK - 3 * kah + (hcK > 0 ? -3 * hcSpaz + 1.6 * hcVer * Math.sin(frame * 0.7 + seed) : 0)} 200 300) translate(200 300) scale(${age.head * (look.basOlcek ?? 1)}) translate(-200 -300)`;
  const kollar = () => /* @__PURE__ */ jsx15("g", { transform: bodyT, children: /* @__PURE__ */ jsxs15("g", { transform: omzY ? `translate(0 ${-omzY})` : void 0, children: [
    pose.kolGizle === "l" || pose.kolGizle === "ikisi" ? null : /* @__PURE__ */ jsx15(Arm, { side: "l", a: armL }),
    pose.kolGizle === "r" || pose.kolGizle === "ikisi" ? null : /* @__PURE__ */ jsx15(Arm, { side: "r", a: armR }),
    pose.prop === "telefon_yatay" ? (() => {
      const fk = (side, ar) => {
        const sx0 = side === "l" ? 200 - shoulderOff : 200 + shoulderOff;
        const dir = side === "l" ? 1 : -1;
        const ul = 140 * (ar.ul ?? 1), fl = 108 * (ar.fl ?? 1) + 12;
        const u = ar.upper * dir * Math.PI / 180, t2 = (ar.upper + ar.fore) * dir * Math.PI / 180;
        return [sx0 - ul * Math.sin(u) - fl * Math.sin(t2), 355 + ul * Math.cos(u) + fl * Math.cos(t2)];
      };
      return /* @__PURE__ */ jsx15(TelefonYatay, { l: fk("l", armL), r: fk("r", armR), el: look.eldiven ?? skin });
    })() : null
  ] }) });
  return /* @__PURE__ */ jsx15(
    "svg",
    {
      viewBox: "0 0 400 1000",
      width: size * 0.4,
      height: size,
      style: { overflow: "visible", scale: flip ? "-1 1" : void 0, ...style },
      children: /* @__PURE__ */ jsxs15("g", { transform: `translate(0 ${groundShift + bob})`, children: [
        pose.hideLegs || pose.golgesiz ? null : /* @__PURE__ */ jsx15("ellipse", { cx: 200, cy: (pose.body === "sit" ? 910 : 985) - groundShift + 345 * yerK, rx: 130 * wx * (1 + 0.45 * yerK), ry: 16 + 8 * yerK, fill: "#000", opacity: 0.2, transform: `translate(0 ${-bob})` }),
        /* @__PURE__ */ jsx15("g", { transform: bodyT, children: /* @__PURE__ */ jsxs15("g", { transform: headT, children: [
          pose.hayalet && pose.hayalet.yuz > 0.01 && !kapali ? /* @__PURE__ */ jsx15(SacYuz, { look, dx: yaw * 10, frame, k: pose.hayalet.yuz }) : null,
          kapali ? null : /* @__PURE__ */ jsx15(HairBack, { look, dx: yaw * 10, sway: sway * 2 + (pose.sacEk ?? 0) + (running ? 26 * Math.sin(runPh - 1.1) : 0), dalga: pose.sacDalga ?? 0, faz: frame * 0.06 + (pose.sacEk ?? 0) * 0.04 })
        ] }) }),
        pose.sirt ? kollar() : null,
        /* @__PURE__ */ jsxs15("g", { transform: bodyT, children: [
          /* @__PURE__ */ jsx15(SirtCanta, { look }),
          pose.body === "sit" && !pose.hideLegs && !pose.golgesiz ? (
            // B20 (genel): oturma teması: kalçanın minderde bıraktığı yumuşak gölge + yanlarda minder çöküntüsü. Önden oturan
            // karakter bu ipucu olmadan koltuğun ÖNÜNDE ayakta gibi okunuyordu.
            /* @__PURE__ */ jsxs15("g", { children: [
              /* @__PURE__ */ jsx15("ellipse", { cx: 200, cy: 612, rx: 160, ry: 24, fill: "#000", opacity: 0.14 }),
              /* @__PURE__ */ jsx15("ellipse", { cx: 200, cy: 606, rx: 128, ry: 20, fill: "#000", opacity: 0.26 }),
              /* @__PURE__ */ jsx15("path", { d: "M 52 600 Q 120 590 150 612 M 348 600 Q 280 590 250 612", stroke: "#000", strokeOpacity: 0.22, strokeWidth: 6, fill: "none", strokeLinecap: "round" })
            ] })
          ) : null,
          pose.hideLegs || yerK > 1e-3 ? null : /* @__PURE__ */ jsx15(Legs, {}),
          /* @__PURE__ */ jsxs15("g", { transform: torsoScale, children: [
            /* @__PURE__ */ jsxs15("g", { transform: omzY ? `translate(0 ${-omzY * 0.6})` : void 0, children: [
              /* @__PURE__ */ jsx15(Torso, {}),
              /* @__PURE__ */ jsx15(Gobek, { look, skin, uid }),
              pose.sirt && !look.koruyucu ? /* @__PURE__ */ jsx15(SirtGovde, { look, skin }) : null,
              pose.yagmur ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.yagmur) * 0.85, children: [
                /* @__PURE__ */ jsx15("path", { d: "M 128 340 Q 200 320 272 340 Q 288 360 284 410 Q 240 396 200 420 Q 160 396 116 410 Q 112 360 128 340 Z", fill: "#0c1420", opacity: 0.32 }),
                [[150, 380], [238, 372], [206, 440], [170, 470], [252, 452]].map(([x, y], i) => /* @__PURE__ */ jsx15("circle", { cx: x, cy: y, r: 4, fill: "#0c1420", opacity: 0.35 }, i))
              ] }) : null
            ] }),
            look.isimlik ? /* @__PURE__ */ jsxs15("g", { children: [
              /* @__PURE__ */ jsx15("rect", { x: 210, y: 396, width: 66, height: 20, rx: 3, fill: "#e8e6dc", stroke: OUT, strokeWidth: 2.5 }),
              /* @__PURE__ */ jsx15("text", { x: 243, y: 411, textAnchor: "middle", fontFamily: "'Courier New', monospace", fontSize: 10.5, fontWeight: 700, fill: "#111", children: look.isimlik })
            ] }) : null,
            look.yirtik ? /* @__PURE__ */ jsxs15("g", { children: [
              /* @__PURE__ */ jsx15("path", { d: "M 150 420 L 158 408 L 166 414 L 172 400 L 176 418 L 188 412 L 184 440 L 192 452 L 180 466 L 164 470 L 156 452 Z", fill: look.skinShade, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
              /* @__PURE__ */ jsx15("path", { d: "M 160 430 Q 170 440 168 458", stroke: skin, strokeWidth: 8, fill: "none", opacity: 0.8 }),
              /* @__PURE__ */ jsx15("path", { d: "M 158 408 l -6 -8 M 176 418 l 4 -10 M 188 412 l 8 -4 M 156 452 l -8 4", stroke: "#f4f0e6", strokeWidth: 2 }),
              /* @__PURE__ */ jsx15("path", { d: "M 226 500 L 236 494 L 244 500 L 252 488 L 258 506 L 262 522 L 250 520 L 246 540 L 236 546 L 228 528 Z", fill: look.skinShade, stroke: OUT, strokeWidth: 2.5, strokeLinejoin: "round" }),
              /* @__PURE__ */ jsx15("path", { d: "M 236 494 l -4 -8 M 252 488 l 6 -6 M 246 540 l 4 8", stroke: "#f4f0e6", strokeWidth: 2 }),
              /* @__PURE__ */ jsx15("path", { d: "M 140 560 Q 170 540 200 566 Q 230 590 262 570", stroke: "#7a6a58", strokeWidth: 14, fill: "none", opacity: 0.35 }),
              /* @__PURE__ */ jsx15("ellipse", { cx: 238, cy: 420, rx: 20, ry: 12, fill: "#7a1c1c", opacity: 0.55 }),
              /* @__PURE__ */ jsx15("ellipse", { cx: 176, cy: 520, rx: 14, ry: 22, fill: "#6a5440", opacity: 0.3 }),
              look.sargi ? /* @__PURE__ */ jsx15("path", { d: "M 136 450 Q 200 430 266 470 L 262 500 Q 200 462 138 482 Z", fill: "#5f8a3a", stroke: OUT, strokeWidth: 3 }) : null,
              look.sargi ? /* @__PURE__ */ jsx15("path", { d: "M 150 462 Q 200 448 254 478", stroke: "#c9a640", strokeWidth: 3, fill: "none", opacity: 0.8 }) : null
            ] }) : null
          ] }),
          yerK > 1e-3 && !pose.hideLegs ? /* @__PURE__ */ jsx15(YerBacak, { k: yerK }) : null,
          /* @__PURE__ */ jsx15("path", { d: kilo > 0 ? "M 166 290 L 162 340 Q 200 354 238 340 L 234 290 Z" : "M 180 290 L 180 336 Q 200 346 220 336 L 220 290 Z", fill: look.hair.style === "hijab" ? out.type === "maksiEtek" ? out.top : look.hair.color : look.karMaske ?? skin, stroke: OUT, strokeWidth: SW5 }),
          /* @__PURE__ */ jsx15("path", { d: "M 182 318 Q 200 330 218 318", fill: "none", stroke: look.skinShade, strokeWidth: 6, opacity: look.hair.style === "hijab" || look.karMaske ? 0 : 1 }),
          out.type === "maksiEtek" && look.hair.style === "hijab" ? /* @__PURE__ */ jsx15("path", { d: "M 184 318 Q 200 324 216 318 M 182 332 Q 200 338 218 332", stroke: out.topShade, strokeWidth: 3, fill: "none", strokeLinecap: "round" }) : null,
          /* @__PURE__ */ jsx15(OnBoyun, { look }),
          /* @__PURE__ */ jsx15(KulaklikKablo, { look }),
          (face2.gergin ?? 0) > 0.05 ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, face2.gergin ?? 0) * 0.55, fill: "none", stroke: look.skinShade, strokeWidth: 4, strokeLinecap: "round", children: [
            /* @__PURE__ */ jsx15("path", { d: "M 186 300 Q 184 318 176 338" }),
            /* @__PURE__ */ jsx15("path", { d: "M 214 300 Q 216 318 224 338" }),
            /* @__PURE__ */ jsx15("path", { d: "M 197 312 l -1 16 M 203 312 l 1 16", strokeWidth: 2.2, opacity: 0.6 })
          ] }) : null,
          yk > 0 ? /* @__PURE__ */ jsx15("path", { d: `M 193 ${330 - 22 * yk} q 7 -7 14 0`, fill: "none", stroke: look.skinShade, strokeWidth: 5, strokeLinecap: "round", opacity: 0.9 }) : null,
          byn ? /* @__PURE__ */ jsx15(UzunBoyun, { b: byn, skin: look.karMaske ?? skin, shade: look.skinShade }) : null,
          pose.isirik && pose.isirik > 0.05 ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, pose.isirik * 1.5), children: [
            /* @__PURE__ */ jsx15("ellipse", { cx: 212, cy: 312, rx: 20, ry: 16, fill: "#6a2a3a", opacity: 0.45 }),
            [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx15("ellipse", { cx: 202 + i * 5, cy: 298 + i * 5, rx: 3.6, ry: 2.4, fill: "#3a0a12" }, `u${i}`)),
            [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx15("ellipse", { cx: 196 + i * 5, cy: 314 + i * 5, rx: 3.6, ry: 2.4, fill: "#3a0a12" }, `a${i}`)),
            /* @__PURE__ */ jsx15("path", { d: "M 186 300 q 6 14 2 30 M 214 300 q -4 16 4 32 M 200 296 q 2 10 -2 22", stroke: "#2a2c3a", strokeWidth: 2.6, fill: "none" })
          ] }) : null,
          pose.hayalet && pose.hayalet.ten > 0.2 ? /* @__PURE__ */ jsxs15("g", { stroke: "#5a6c98", strokeWidth: 2.2, fill: "none", strokeLinecap: "round", opacity: Math.min(0.85, (pose.hayalet.ten - 0.2) * 1.3), children: [
            /* @__PURE__ */ jsx15("path", { d: "M 186 292 q -4 14 2 26 q 4 8 -2 18 M 188 312 l -7 9" }),
            /* @__PURE__ */ jsx15("path", { d: "M 214 294 q 5 12 -1 24 q -4 9 3 20 M 213 318 l 8 7" })
          ] }) : null,
          look.kolye ? /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: "M 168 334 Q 200 378 232 334", stroke: (pose.hayalet?.kolye ?? 0) > 0.5 ? "#3f5a44" : "#6a4a2a", strokeWidth: 3, fill: "none" }),
            [0.15, 0.35, 0.5, 0.65, 0.85].map((k, i) => {
              const pul = pose.hayalet ? Math.min(1, Math.max(0, pose.hayalet.kolye * 1.6 - [0.1, 0.45, 0.25, 0.6, 0.35][i])) : 0;
              const bx = 168 + k * 64, by = 334 + Math.sin(Math.PI * k) * 40;
              return /* @__PURE__ */ jsxs15("g", { children: [
                /* @__PURE__ */ jsx15("ellipse", { cx: bx, cy: by, rx: 7, ry: 9, fill: pul > 0.5 ? "#5d7656" : look.kolye, stroke: OUT, strokeWidth: 2 }),
                pul > 0.05 && pul <= 0.5 ? /* @__PURE__ */ jsx15("path", { d: `M ${bx - 5} ${by - 2} l 4 -3 l 3 4 l -2 5 z`, fill: "#5d7656" }) : null,
                pul > 0.5 ? /* @__PURE__ */ jsxs15(Fragment6, { children: [
                  /* @__PURE__ */ jsx15("circle", { cx: bx - 2, cy: by - 2, r: 1.8, fill: "#2e3a2a" }),
                  /* @__PURE__ */ jsx15("circle", { cx: bx + 2, cy: by + 3, r: 1.4, fill: "#7a5a32" })
                ] }) : null
              ] }, i);
            })
          ] }) : null
        ] }),
        /* @__PURE__ */ jsx15("g", { transform: bodyT, children: /* @__PURE__ */ jsxs15("g", { transform: headT, children: [
          /* @__PURE__ */ jsx15(Head, {}),
          pose.sirt && !look.koruyucu ? /* @__PURE__ */ jsx15(SirtBas, { look, skin }) : null,
          takil > 0 ? /* @__PURE__ */ jsx15("path", { d: `M 252 124 C 284 ${100 - 30 * takil} ${268 - 6 * cekis} ${44 - 34 * takil - 10 * cekis} 238 ${34 - 30 * takil - 14 * cekis} C 234 ${54 - 20 * takil} 250 94 240 128 Z`, fill: look.hair.color, stroke: OUT, strokeWidth: 4, strokeLinejoin: "round", opacity: Math.min(1, takil * 1.5) }) : null,
          look.kan ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, look.kan), children: [
            /* @__PURE__ */ jsx15("path", { d: "M 154 128 Q 172 118 190 124 Q 176 134 156 138 Z", fill: "#7a1010", stroke: "#4a0808", strokeWidth: 2 }),
            /* @__PURE__ */ jsx15("path", { d: "M 150 134 Q 140 150 146 170 Q 152 178 156 166 Q 154 150 162 138 Z", fill: "#9a1616", opacity: 0.85 }),
            /* @__PURE__ */ jsx15("ellipse", { cx: 170, cy: 132, rx: 26, ry: 12, fill: "#a01818", opacity: 0.35 }),
            /* @__PURE__ */ jsx15("path", { d: "M 206 236 Q 210 248 206 258", stroke: "#9a1616", strokeWidth: 5, fill: "none", strokeLinecap: "round", opacity: 0.8 }),
            /* @__PURE__ */ jsx15("path", { d: "M 244 196 l 16 -6 M 246 206 l 14 -4", stroke: "#9a3a2a", strokeWidth: 3, opacity: 0.6 }),
            /* @__PURE__ */ jsx15("ellipse", { cx: 248, cy: 176, rx: 16, ry: 10, fill: "#7a5a4a", opacity: 0.3 }),
            /* @__PURE__ */ jsx15("ellipse", { cx: 142, cy: 236, rx: 12, ry: 7, fill: "#7a5a4a", opacity: 0.28 })
          ] }) : null,
          look.sargi ? /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: "M 114 128 Q 200 96 286 128 L 286 156 Q 200 126 114 156 Z", fill: "#5f8a3a", stroke: OUT, strokeWidth: 4, strokeLinejoin: "round" }),
            [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx15("path", { d: `M ${130 + i * 42} ${140 - (i === 1 || i === 2 ? 10 : 2)} q 20 -8 38 2`, stroke: "#3e6428", strokeWidth: 3, fill: "none" }, i)),
            /* @__PURE__ */ jsx15("path", { d: "M 140 132 Q 200 110 262 132", stroke: "#d9b850", strokeWidth: 3, fill: "none", opacity: 0.7 })
          ] }) : null
        ] }) }),
        onl !== void 0 ? /* @__PURE__ */ jsx15("g", { transform: bodyT, children: /* @__PURE__ */ jsx15("g", { transform: torsoScale, children: (() => {
          const OR = "#e8701a", ORK = "#b8520e";
          const onlukSekil = /* @__PURE__ */ jsxs15("g", { children: [
            /* @__PURE__ */ jsx15("path", { d: "M 166 396 L 234 396 L 238 470 L 268 486 L 262 722 Q 200 732 138 722 L 132 486 L 162 470 Z", fill: OR, stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round" }),
            /* @__PURE__ */ jsx15("path", { d: "M 170 402 L 230 402", stroke: ORK, strokeWidth: 3 }),
            /* @__PURE__ */ jsx15("rect", { x: 170, y: 560, width: 60, height: 46, rx: 6, fill: "none", stroke: ORK, strokeWidth: 3 }),
            /* @__PURE__ */ jsx15("text", { x: 200, y: 650, textAnchor: "middle", fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 16, fill: "#fff4e6", children: "CAN MARKET" })
          ] });
          if (onl < 0.26) {
            return /* @__PURE__ */ jsxs15("g", { children: [
              /* @__PURE__ */ jsx15("rect", { x: 158, y: 470, width: 84, height: 58, rx: 6, fill: OR, stroke: OUT, strokeWidth: 3.5 }),
              /* @__PURE__ */ jsx15("path", { d: "M 160 492 L 240 492 M 160 510 L 240 510", stroke: ORK, strokeWidth: 3 }),
              /* @__PURE__ */ jsx15("path", { d: "M 186 470 q 14 -18 28 0", stroke: "#3a2a1a", strokeWidth: 3, fill: "none" })
            ] });
          }
          const ust = onl < 0.44 ? 470 + (78 - 470) * ((onl - 0.26) / 0.18) : onl < 0.56 ? 78 : onl < 0.72 ? 78 + (396 - 78) * ((onl - 0.56) / 0.16) ** 1.4 : 396;
          const giyili = onl >= 0.72;
          return /* @__PURE__ */ jsxs15("g", { children: [
            giyili ? /* @__PURE__ */ jsx15("path", { d: "M 170 398 L 184 334 M 230 398 L 216 334", stroke: OR, strokeWidth: 8, strokeLinecap: "round" }) : /* @__PURE__ */ jsx15("path", { d: `M 168 ${ust + 2} Q 200 ${ust - 70} 232 ${ust + 2}`, stroke: OR, strokeWidth: 8, fill: "none" }),
            /* @__PURE__ */ jsx15("g", { transform: `translate(0 ${ust - 396})`, children: onlukSekil }),
            giyili ? /* @__PURE__ */ jsxs15("g", { opacity: Math.min(1, (onl - 0.72) / 0.1), children: [
              /* @__PURE__ */ jsx15("path", { d: `M 134 488 Q 112 ${496 + 10 * (1 - onl)} 104 ${520}`, stroke: OR, strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
              /* @__PURE__ */ jsx15("path", { d: `M 266 488 Q 288 ${496 + 10 * (1 - onl)} 296 ${520}`, stroke: OR, strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
              onl >= 0.98 ? /* @__PURE__ */ jsxs15("g", { children: [
                /* @__PURE__ */ jsx15("rect", { x: 214, y: 420, width: 36, height: 16, rx: 3, fill: "#f4f4f0", stroke: OUT, strokeWidth: 2 }),
                /* @__PURE__ */ jsx15("text", { x: 232, y: 432, textAnchor: "middle", fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 10, fill: "#222", children: "ECE" })
              ] }) : null
            ] }) : null
          ] });
        })() }) }) : null,
        pose.sirt ? null : kollar(),
        (pose.omuzRakun ?? (look.omuzRakun ? 1 : 0)) > 0.5 && !pose.sirt ? /* @__PURE__ */ jsxs15("g", { transform: bodyT, children: [
          /* @__PURE__ */ jsx15("ellipse", { cx: 298, cy: 358, rx: 34, ry: 9, fill: "#000", opacity: 0.28, filter: "blur(3px)" }),
          /* @__PURE__ */ jsx15("path", { d: "M 316 364 C 336 384 336 420 326 446", stroke: "#000", strokeWidth: 14, opacity: 0.15, fill: "none", filter: "blur(4px)", strokeLinecap: "round" }),
          /* @__PURE__ */ jsx15("path", { d: "M 264 348 Q 296 342 326 356", stroke: "#000", strokeWidth: 6, opacity: 0.12, fill: "none", filter: "blur(2px)" }),
          /* @__PURE__ */ jsx15(Rakun, { x: 298, y: 356, s: 0.72, frame, durus: "omuz", bak: pose.rakunBak ?? -0.35, uid: `${uid}rk`, poz: { orta: pose.rakunOrta, el: pose.rakunEl, facepalm: pose.rakunFace, kafa: pose.rakunKafa, agiz: pose.rakunAgiz, uzan: pose.rakunUzan, kucak: pose.rakunKucak ? pose.rakunKucak.split(",").filter(Boolean) : void 0 } })
        ] }) : null,
        pose.agizKapa ? /* @__PURE__ */ jsx15("g", { transform: bodyT, children: /* @__PURE__ */ jsx15("g", { transform: headT, children: /* @__PURE__ */ jsx15(AgizKapaEller, { look, k: pose.agizKapa, dx, titre: (pose.elTitre ?? 0) * (Math.sin(frame * 1.9) * 0.6 + Math.sin(frame * 3.3) * 0.4), tek: pose.agizKapaEl }) }) }) : null
      ] })
    }
  );
};

// ../../../dizi-studio/src/studio/cast.json
var cast_default = [
  {
    id: "zeynep",
    name: "Zeynep",
    role: "Gen\xE7 kad\u0131n, 24 \u2014 ana karakter",
    voice: "genc_kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f6cfb0",
    skinShade: "#e9b592",
    hair: {
      style: "longWavy",
      color: "#4a2c22",
      shade: "#6e4434"
    },
    iris: "#6a4a2c",
    outfit: {
      type: "sweater",
      top: "#d9a441",
      topShade: "#b9852a",
      bottom: "#3f5a7d",
      shoes: "#e9e4dc"
    }
  },
  {
    id: "kemal",
    name: "Kemal",
    role: "Baba, 58",
    voice: "yasli_erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "shortMale",
      color: "#9a958f",
      shade: "#c8c3bd"
    },
    iris: "#5a4030",
    facialHair: "mustache",
    outfit: {
      type: "coat",
      top: "#5b4636",
      topShade: "#46352a",
      bottom: "#3b3a3f",
      shoes: "#2c2622",
      accent: "#e9e2d6"
    },
    blush: false
  },
  {
    id: "nermin",
    name: "Nermin",
    role: "Anne, 52",
    voice: "yasli_kadin",
    gender: "f",
    age: "old",
    build: "normal",
    skin: "#f8d5bb",
    skinShade: "#ebb998",
    hair: {
      style: "bob",
      color: "#8c3b2a",
      shade: "#b0553f"
    },
    iris: "#4e6b3e",
    outfit: {
      type: "cardigan",
      top: "#4f7a64",
      topShade: "#3c604e",
      bottom: "#6d5a52",
      shoes: "#e0d6cc",
      accent: "#efe6d6"
    }
  },
  {
    id: "emre",
    name: "Emre",
    role: "Erkek karde\u015F, 16",
    voice: "genc_erkek2",
    gender: "m",
    age: "teen",
    build: "slim",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "spiky",
      color: "#1f1a18",
      shade: "#3a3230"
    },
    iris: "#3d2a1e",
    outfit: {
      type: "hoodie",
      top: "#c0392b",
      topShade: "#962d22",
      bottom: "#2d3a4a",
      shoes: "#f2f2f2"
    }
  },
  {
    id: "elif",
    name: "Elif",
    role: "K\xFC\xE7\xFCk k\u0131z, 7",
    voice: "cocuk_kiz",
    gender: "f",
    age: "child",
    build: "normal",
    skin: "#f8d5bb",
    skinShade: "#ebb998",
    hair: {
      style: "braids",
      color: "#c9a26a",
      shade: "#e2c08c"
    },
    iris: "#4a78a8",
    outfit: {
      type: "dress",
      top: "#f2b8c6",
      topShade: "#de97a8",
      bottom: "#f2b8c6",
      shoes: "#f6f6f6",
      accent: "#e05a6a"
    }
  },
  {
    id: "hatice",
    name: "Hatice",
    role: "Babaanne, 76",
    voice: "yasli_kadin",
    gender: "f",
    age: "old",
    build: "heavy",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "hijab",
      color: "#d8c9a8",
      shade: "#b9a985"
    },
    iris: "#4a3a2a",
    glasses: "#6b5a4a",
    outfit: {
      type: "cardigan",
      top: "#5a4a5e",
      topShade: "#463a4a",
      bottom: "#3e3a40",
      shoes: "#2c2622",
      accent: "#cdbfa8"
    }
  },
  {
    id: "riza",
    name: "R\u0131za",
    role: "Dede, 79",
    voice: "kalin_erkek",
    gender: "m",
    age: "old",
    build: "slim",
    skin: "#d9a47c",
    skinShade: "#c08860",
    hair: {
      style: "balding",
      color: "#e6e2dc",
      shade: "#ffffff"
    },
    iris: "#3a2a20",
    facialHair: "beard",
    glasses: "#3a3a3a",
    outfit: {
      type: "sweater",
      top: "#7a6a52",
      topShade: "#5e5140",
      bottom: "#4a4440",
      shoes: "#2a2420"
    },
    blush: false
  },
  {
    id: "kaan",
    name: "Kaan",
    role: "Zengin i\u015F insan\u0131, 31",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f8d5bb",
    skinShade: "#ebb998",
    hair: {
      style: "slick",
      color: "#141210",
      shade: "#3a3632"
    },
    iris: "#2e2a26",
    outfit: {
      type: "suit",
      top: "#1f2b44",
      topShade: "#151e30",
      bottom: "#1f2b44",
      shoes: "#111",
      accent: "#7a1f2b"
    },
    blush: false
  },
  {
    id: "selin",
    name: "Selin",
    role: "Kibirli rakip, 28",
    voice: "genc_kadin2",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f8d5bb",
    skinShade: "#ebb998",
    hair: {
      style: "ponytail",
      color: "#e8c26a",
      shade: "#f5dc9c"
    },
    iris: "#3a7a5a",
    earrings: "#e3c15a",
    outfit: {
      type: "dress",
      top: "#b3202e",
      topShade: "#8c1622",
      bottom: "#b3202e",
      shoes: "#1a1a1a",
      accent: "#1a1a1a"
    }
  },
  {
    id: "murat",
    name: "Murat",
    role: "Bakkal, 47",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#d9a47c",
    skinShade: "#c08860",
    hair: {
      style: "shortMale",
      color: "#2a211c",
      shade: "#4a3a30"
    },
    iris: "#3a2618",
    facialHair: "mustache",
    outfit: {
      type: "apron",
      top: "#8fa8c0",
      topShade: "#7088a0",
      bottom: "#4a4038",
      shoes: "#2a2420",
      accent: "#f0ebe0"
    },
    blush: false
  },
  {
    id: "ayse",
    name: "Ay\u015Fe",
    role: "Kom\u015Fu teyze, 54",
    voice: "kadin2",
    gender: "f",
    age: "old",
    build: "heavy",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "hijab",
      color: "#5b8a6a",
      shade: "#43705a"
    },
    iris: "#4a3624",
    outfit: {
      type: "cardigan",
      top: "#7a5a4a",
      topShade: "#5e4438",
      bottom: "#4a3e3a",
      shoes: "#2a2420",
      accent: "#e8dccb"
    }
  },
  {
    id: "deniz",
    name: "Dr. Deniz",
    role: "Doktor, 36",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "bun",
      color: "#3a2a22",
      shade: "#5a4234"
    },
    iris: "#5a3a22",
    glasses: "#2a3a5a",
    outfit: {
      type: "labcoat",
      top: "#f2f2ee",
      topShade: "#d6d6d0",
      bottom: "#3a4a5a",
      shoes: "#f2f2f2",
      accent: "#7fa7c9"
    }
  },
  {
    id: "burak",
    name: "Komiser Burak",
    role: "Polis, 41",
    voice: "kalin_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#d9a47c",
    skinShade: "#c08860",
    hair: {
      style: "buzz",
      color: "#1a1612",
      shade: "#3a3430"
    },
    iris: "#2a1e16",
    facialHair: "stubble",
    outfit: {
      type: "police",
      top: "#2f4f7f",
      topShade: "#243e66",
      bottom: "#1f2a3a",
      shoes: "#111"
    },
    blush: false
  },
  {
    id: "ozan",
    name: "Ozan",
    role: "Gen\xE7 adam, 27",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "shortMale",
      color: "#5a3a26",
      shade: "#7a553a"
    },
    iris: "#5a3a22",
    facialHair: "stubble",
    outfit: {
      type: "shirt",
      top: "#9cc0e0",
      topShade: "#7ea2c4",
      bottom: "#2f3a4a",
      shoes: "#5a4030"
    }
  },
  {
    id: "defne",
    name: "Defne",
    role: "\xDCniversiteli, 20",
    voice: "genc_kadin",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#b07a52",
    skinShade: "#946240",
    hair: {
      style: "curly",
      color: "#2a1a14",
      shade: "#4a3024"
    },
    iris: "#3a2418",
    glasses: "#7a3a8a",
    outfit: {
      type: "tracksuit",
      top: "#6a4a9a",
      topShade: "#523a7c",
      bottom: "#3a2e4e",
      shoes: "#f2f2f2"
    }
  },
  {
    id: "can",
    name: "Can",
    role: "K\xFC\xE7\xFCk erkek, 9",
    voice: "cocuk_erkek",
    gender: "m",
    age: "child",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "shortMale",
      color: "#3a2a1e",
      shade: "#5a4430"
    },
    iris: "#4a3420",
    outfit: {
      type: "school",
      top: "#2a3e6a",
      topShade: "#1f2f52",
      bottom: "#2a3e6a",
      shoes: "#1a1a1a",
      accent: "#b3202e"
    }
  },
  {
    id: "leyla",
    name: "Leyla",
    role: "Gizemli gelin, 32",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f8d5bb",
    skinShade: "#ebb998",
    hair: {
      style: "longStraight",
      color: "#141018",
      shade: "#3a3240"
    },
    iris: "#2a2030",
    mole: true,
    earrings: "#d9d9e6",
    outfit: {
      type: "cardigan",
      top: "#e8dcc6",
      topShade: "#cbbda4",
      bottom: "#3a3236",
      shoes: "#2a2226",
      accent: "#3a3236"
    }
  },
  {
    id: "huseyin",
    name: "H\xFCseyin",
    role: "Tefeci / k\xF6t\xFC adam, 52",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    hair: {
      style: "slick",
      color: "#6a6660",
      shade: "#9a958f"
    },
    iris: "#1e1a16",
    facialHair: "goatee",
    outfit: {
      type: "suit",
      top: "#1a1a1c",
      topShade: "#0e0e10",
      bottom: "#1a1a1c",
      shoes: "#0a0a0a",
      accent: "#5a5a5a"
    },
    blush: false
  },
  {
    id: "melek",
    name: "Melek",
    role: "Kafe garsonu, 23",
    voice: "genc_kadin2",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#f6cfb0",
    skinShade: "#e9b592",
    hair: {
      style: "ponytail",
      color: "#a8452a",
      shade: "#c86a44"
    },
    iris: "#3a6a4a",
    outfit: {
      type: "apron",
      top: "#f2f2f2",
      topShade: "#d8d8d8",
      bottom: "#2a2a2e",
      shoes: "#2a2a2e",
      accent: "#3a2a24"
    }
  },
  {
    id: "yusuf",
    name: "Yusuf",
    role: "\xD6\u011Frenci, 15",
    voice: "cocuk_erkek",
    gender: "m",
    age: "teen",
    build: "slim",
    skin: "#b07a52",
    skinShade: "#946240",
    hair: {
      style: "curly",
      color: "#1a120e",
      shade: "#3a2a20"
    },
    iris: "#2a1a12",
    outfit: {
      type: "school",
      top: "#2a3e6a",
      topShade: "#1f2f52",
      bottom: "#2f3440",
      shoes: "#1a1a1a",
      accent: "#b3202e"
    }
  },
  {
    id: "berkay",
    name: "Berkay",
    role: "Holding CEO'su, 34 \u2014 ana karakter",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    iris: "#3a2a20",
    hair: {
      style: "slick",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    outfit: {
      type: "suit",
      top: "#2b2f3a",
      topShade: "#1d2029",
      bottom: "#2b2f3a",
      shoes: "#111",
      accent: "#3a5a8a"
    },
    blush: false
  },
  {
    id: "berkay_hasta",
    name: "Berkay",
    role: "Berkay \u2014 6 ay sonra, hastanede",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    facialHair: "stubble",
    scar: true,
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false,
    bileklik: true
  },
  {
    id: "selim",
    name: "Selim",
    role: "Ortak, 49 \u2014 en g\xFCvenilen",
    voice: "kalin_erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#e8bd98",
    skinShade: "#d2a07c",
    iris: "#2e2a26",
    hair: {
      style: "slick",
      color: "#7a746c",
      shade: "#a29a90"
    },
    glasses: "#2a2a2a",
    facialHair: "stubble",
    outfit: {
      type: "suit",
      top: "#8a8f98",
      topShade: "#6e737c",
      bottom: "#8a8f98",
      shoes: "#2a2420",
      accent: "#6a2a2a"
    },
    blush: false
  },
  {
    id: "nalan",
    name: "Hem\u015Fire Nalan",
    role: "Hem\u015Fire, 41",
    voice: "kadin2",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#f6d3bb",
    skinShade: "#e6b89a",
    iris: "#4a9be0",
    hair: {
      style: "bun",
      color: "#f0d48c",
      shade: "#c4a058"
    },
    outfit: {
      type: "dress",
      top: "#f4f5f2",
      topShade: "#d8dedc",
      bottom: "#f4f5f2",
      shoes: "#f2f2f2"
    },
    blush: false
  },
  {
    id: "hasta1",
    name: "Hasta (12)",
    role: "Ko\u011Fu\u015F hastas\u0131, panik",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e8bd98",
    skinShade: "#d2a07c",
    iris: "#2e2a26",
    hair: {
      style: "shortMale",
      color: "#3a2e26",
      shade: "#5a4a40"
    },
    facialHair: "stubble",
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "hasta2",
    name: "Hasta (13)",
    role: "Ko\u011Fu\u015F hastas\u0131, kendini devlet b\xFCy\xFC\u011F\xFC san\u0131yor",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#e2b08c",
    skinShade: "#c99070",
    iris: "#2a1e16",
    hair: {
      style: "balding",
      color: "#6a6660",
      shade: "#9a958f"
    },
    facialHair: "stubble",
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "spiker",
    name: "Spiker",
    role: "Televizyon haber spikeri (yaln\u0131z ses)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    iris: "#2e2a26",
    hair: {
      style: "slick",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    outfit: {
      type: "suit",
      top: "#2b2f3a",
      topShade: "#1d2029",
      bottom: "#2b2f3a",
      shoes: "#111"
    },
    blush: false
  },
  {
    id: "hasta3",
    name: "Hasta",
    role: "Ortak salon: sallanan",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e8bd98",
    skinShade: "#d2a07c",
    iris: "#2e2a26",
    hair: {
      style: "spiky",
      color: "#3a2e26",
      shade: "#5a4a40"
    },
    facialHair: "stubble",
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "hasta4",
    name: "Hasta",
    role: "Ortak salon: kendi kendine konu\u015Fan",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#d9a47c",
    skinShade: "#c08a64",
    iris: "#2e2a26",
    hair: {
      style: "balding",
      color: "#8a8680",
      shade: "#aaa49c"
    },
    facialHair: "beard",
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "hasta5",
    name: "Hasta",
    role: "Ortak salon: selam veren",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    iris: "#2e2a26",
    hair: {
      style: "buzz",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "hasta6",
    name: "Hasta",
    role: "Ortak salon: volta atan",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e8bd98",
    skinShade: "#d2a07c",
    iris: "#2e2a26",
    hair: {
      style: "shortMale",
      color: "#5a3a26",
      shade: "#7a5a40"
    },
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "hasta7",
    name: "Hasta",
    role: "Ortak salon: tavana bakan",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f2c8a8",
    skinShade: "#e0ab88",
    iris: "#3a3a2a",
    hair: {
      style: "longStraight",
      color: "#3a2a20",
      shade: "#5a4434"
    },
    outfit: {
      type: "dress",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "bakici",
    name: "Hastabak\u0131c\u0131",
    role: "Hastabak\u0131c\u0131, iri yar\u0131",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#d9a47c",
    skinShade: "#c08a64",
    iris: "#2e2a26",
    hair: {
      style: "buzz",
      color: "#1e1814",
      shade: "#3a2e26"
    },
    facialHair: "stubble",
    outfit: {
      type: "tshirt",
      top: "#f4f5f2",
      topShade: "#d8dedc",
      bottom: "#f4f5f2",
      shoes: "#f2f2f2"
    },
    blush: false
  },
  {
    id: "emir",
    name: "Emir",
    role: "Emir dizisi: zengin \u015Firket sahibi, \u015F\u0131k ve kaliteli, 40",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#ecc19c",
    skinShade: "#d8a67f",
    iris: "#3a2a20",
    hair: {
      style: "slick",
      color: "#241c18",
      shade: "#4a3e36"
    },
    facialHair: "stubble",
    outfit: {
      type: "suit",
      top: "#1f2a44",
      topShade: "#151d30",
      bottom: "#1f2a44",
      shoes: "#0e0e10",
      accent: "#7a2430"
    },
    blush: false
  },
  {
    id: "hostes",
    name: "Hostes",
    role: "Emir dizisi: business s\u0131n\u0131f\u0131 hostesi",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f3cdb0",
    skinShade: "#e2b292",
    iris: "#5a3a26",
    hair: {
      style: "bun",
      color: "#4a2e1e",
      shade: "#6a4632"
    },
    earrings: "#e8d08a",
    outfit: {
      type: "hostes",
      top: "#1e4a5c",
      topShade: "#153846",
      bottom: "#1e4a5c",
      shoes: "#111114",
      accent: "#c9312f"
    },
    blush: false
  },
  {
    id: "emir_kaza",
    name: "Emir",
    role: "Emir: kazadan sonra, sahilde bayg\u0131n",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#ecc19c",
    skinShade: "#d8a67f",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#241c18",
      shade: "#4a3e36"
    },
    facialHair: "stubble",
    outfit: {
      type: "shirt",
      top: "#e6e0d4",
      topShade: "#c8c0b0",
      bottom: "#1f2a44",
      shoes: "#0e0e10",
      accent: "#7a2430"
    },
    blush: false,
    kan: 1,
    yirtik: true
  },
  {
    id: "emir_kulube",
    name: "Emir",
    role: "Emir: yerlilerin kul\xFCbesinde, sarg\u0131l\u0131",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#ecc19c",
    skinShade: "#d8a67f",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#241c18",
      shade: "#4a3e36"
    },
    facialHair: "stubble",
    outfit: {
      type: "shirt",
      top: "#e6e0d4",
      topShade: "#c8c0b0",
      bottom: "#1f2a44",
      shoes: "skin"
    },
    blush: false,
    kan: 0.35,
    yirtik: true,
    sargi: true
  },
  {
    id: "yerli_bilge",
    name: "Ya\u015Fl\u0131 adam",
    role: "Emir dizisi: ada halk\u0131n\u0131n ya\u015Fl\u0131s\u0131 (sopal\u0131)",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "slim",
    skin: "#a8714a",
    skinShade: "#8e5c3a",
    iris: "#2a1a10",
    hair: {
      style: "balding",
      color: "#d8d2c8",
      shade: "#b8b0a4"
    },
    facialHair: "beard",
    outfit: {
      type: "yerli",
      top: "#c4a878",
      topShade: "#a48a5c",
      bottom: "#7a4a30",
      shoes: "skin",
      accent: "#8a3a2a"
    },
    kolye: "#f2e6cf",
    blush: false
  },
  {
    id: "yerli_genc",
    name: "Gen\xE7 adam",
    role: "Emir dizisi: ada halk\u0131ndan gen\xE7 (sopal\u0131)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#9a6440",
    skinShade: "#7e4e30",
    iris: "#2a1a10",
    hair: {
      style: "shortMale",
      color: "#1a120c",
      shade: "#3a2a1e"
    },
    outfit: {
      type: "yerli",
      top: "#9a6a44",
      topShade: "#7a5032",
      bottom: "#3e4a6a",
      shoes: "skin"
    },
    kolye: "#e9dcc0",
    blush: false,
    facialHair: "stubble"
  },
  {
    id: "yerli_genc2",
    name: "Gen\xE7 adam",
    role: "Emir dizisi: ada halk\u0131ndan gen\xE7",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#b07a52",
    skinShade: "#94603c",
    iris: "#2a1a10",
    hair: {
      style: "spiky",
      color: "#1a120c",
      shade: "#3a2a1e"
    },
    outfit: {
      type: "yerli",
      top: "#c2a070",
      topShade: "#a0804e",
      bottom: "#8a4a2e",
      shoes: "skin"
    },
    blush: false
  },
  {
    id: "yerli_ana",
    name: "Ya\u015Fl\u0131 kad\u0131n",
    role: "Emir dizisi: ada halk\u0131ndan ya\u015Fl\u0131 kad\u0131n",
    voice: "kadin",
    gender: "f",
    age: "old",
    build: "normal",
    skin: "#a46e48",
    skinShade: "#8a5836",
    iris: "#2a1a10",
    hair: {
      style: "bun",
      color: "#c8c0b4",
      shade: "#a8a094"
    },
    outfit: {
      type: "yerli",
      top: "#b49464",
      topShade: "#94744a",
      bottom: "#5a4a6a",
      shoes: "skin",
      accent: "#3a4a7a"
    },
    kolye: "#f2e6cf",
    blush: false
  },
  {
    id: "yerli_kadin",
    name: "Gen\xE7 kad\u0131n",
    role: "Emir dizisi: Emir'i iyile\u015Ftiren gen\xE7 ada kad\u0131n\u0131",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#b8805a",
    skinShade: "#9a6644",
    iris: "#6a4220",
    hair: {
      style: "longWavy",
      color: "#1a110c",
      shade: "#3a2618"
    },
    earrings: "#f2e6cf",
    outfit: {
      type: "yerli",
      top: "#d2b484",
      topShade: "#b0925e",
      bottom: "#7a5232",
      shoes: "skin"
    },
    kolye: "#f6ecd6",
    blush: true
  },
  {
    id: "pilot",
    name: "Pilot",
    role: "Emir dizisi: kazada \xF6len pilot",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e2b48e",
    skinShade: "#cc9a74",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#5a4a3a",
      shade: "#7a6a58"
    },
    outfit: {
      type: "suit",
      top: "#1d2a44",
      topShade: "#141d30",
      bottom: "#1d2a44",
      shoes: "#0e0e10",
      accent: "#1d2a44"
    },
    blush: false
  },
  {
    id: "cemil",
    name: "Cemil",
    role: "KAT 7: gece bek\xE7isi, 54",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#e2b08a",
    skinShade: "#c8966e",
    iris: "#3a2a20",
    hair: {
      style: "balding",
      color: "#8a8680",
      shade: "#6a6660"
    },
    facialHair: "mustache",
    outfit: {
      type: "police",
      top: "#26324a",
      topShade: "#1a2336",
      bottom: "#1e2638",
      shoes: "#0e0e10"
    },
    blush: false,
    isimlik: "C.AYDIN"
  },
  {
    id: "riza98",
    name: "R\u0131za",
    role: "KAT 7: R\u0131za (1998, gen\xE7 bek\xE7i; yaln\u0131zca ses)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e8bd98",
    skinShade: "#d2a07c",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    outfit: {
      type: "police",
      top: "#26324a",
      topShade: "#1a2336",
      bottom: "#1e2638",
      shoes: "#0e0e10"
    },
    blush: false
  },
  {
    id: "ece724",
    name: "Ece",
    role: "7/24: gece vardiyas\u0131ndaki \xFCniversiteli, 21",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "ponytail",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "apron",
      top: "#2e3a48",
      topShade: "#222c38",
      bottom: "#3a4a5a",
      shoes: "#e8e8e8",
      accent: "#e8701a"
    },
    isimlik: "ECE",
    blush: true,
    sivilce: true
  },
  {
    id: "sabri",
    name: "Sabri",
    role: "7/24: d\xFCkk\xE2n sahibi, 60",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#d8a47c",
    skinShade: "#c08a64",
    iris: "#2a1a10",
    hair: {
      style: "balding",
      color: "#9a948c",
      shade: "#7a746c"
    },
    facialHair: "mustache",
    outfit: {
      type: "cardigan",
      top: "#6a6a66",
      topShade: "#525250",
      bottom: "#3a3530",
      shoes: "#2a1a10",
      accent: "#d8d0c0"
    },
    blush: false
  },
  {
    id: "sabri_sahte",
    name: "Sabri",
    role: "7/24 B5: depodaki \u015Fey, Sabri k\u0131l\u0131\u011F\u0131nda (g\xF6r\xFCn\xFC\u015F Sabri ile ayn\u0131; g\xF6z k\u0131rpmaz, mum gibi parlar)",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#d8a47c",
    skinShade: "#c08a64",
    iris: "#2a1a10",
    hair: {
      style: "balding",
      color: "#9a948c",
      shade: "#7a746c"
    },
    facialHair: "mustache",
    outfit: {
      type: "cardigan",
      top: "#6a6a66",
      topShade: "#525250",
      bottom: "#3a3530",
      shoes: "#2a1a10",
      accent: "#d8d0c0"
    },
    blush: false
  },
  {
    id: "sarhos724",
    name: "M\xFC\u015Fteri",
    role: "7/24: gece yar\u0131s\u0131 sarho\u015F m\xFC\u015Fteri",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#e8b490",
    skinShade: "#d09a74",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    facialHair: "stubble",
    outfit: {
      type: "coat",
      top: "#4a3a2a",
      topShade: "#3a2c20",
      bottom: "#2a2a30",
      shoes: "#1a1a1a"
    },
    blush: true
  },
  {
    id: "ece_ev",
    name: "Ece",
    role: "7/24: Ece evde, pijamal\u0131, sivilceli",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "bun",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "tshirt",
      top: "#e8a0b8",
      topShade: "#c8809a",
      bottom: "#b8a0d0",
      shoes: "#f0e0e8",
      accent: "#ffffff"
    },
    blush: true,
    sivilce: true,
    baski: "kedi"
  },
  {
    id: "ece_ruya20",
    name: "Ece",
    role: "7/24 B20 (final) r\xFCya: dizideki Ece (ece724 y\xFCz\xFC), pijama, at kuyru\u011Fu, yal\u0131n ayak",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "ponytail",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "tshirt",
      top: "#e8a0b8",
      topShade: "#c8809a",
      bottom: "#b8a0d0",
      shoes: "#e8b898",
      accent: "#ffffff"
    },
    blush: true,
    sivilce: false,
    baski: "kedi"
  },
  {
    id: "ece_sivil",
    name: "Ece",
    role: "7/24: Ece sivil (i\u015F g\xF6r\xFC\u015Fmesi), sivilceli",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "ponytail",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "sweater",
      top: "#c8902a",
      topShade: "#a8741a",
      bottom: "#34466a",
      shoes: "#f0f0f0",
      accent: "#f4ead0"
    },
    blush: true,
    sivilce: true
  },
  {
    id: "anne724",
    name: "Anne",
    role: "7/24: Ece'nin annesi, 50'li ya\u015Flar, tela\u015Fl\u0131 ve a\u011Fz\u0131 bozuk",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#eec4a2",
    skinShade: "#d8a884",
    iris: "#4a2e1e",
    hair: {
      style: "bob",
      color: "#4a3022",
      shade: "#6a4a36"
    },
    outfit: {
      type: "cardigan",
      top: "#8a4a5a",
      topShade: "#6a3444",
      bottom: "#5a4a48",
      shoes: "#6a4a3a",
      accent: "#e8dcc8"
    },
    earrings: "#d8b860",
    blush: false,
    mole: true
  },
  {
    id: "ahmet",
    name: "Ahmet",
    role: "Dram: ba\u015Frol, 21, \xFCniversiteli; d\u0131\u015F ses",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#f0c6a2",
    skinShade: "#dcaa86",
    iris: "#3a2618",
    hair: {
      style: "slick",
      color: "#3a2416",
      shade: "#5a3a24"
    },
    outfit: {
      type: "hoodie",
      top: "#c8502a",
      topShade: "#a83e1e",
      bottom: "#2a3242",
      shoes: "#e8e8e8",
      accent: "#f2e8d8"
    },
    blush: false
  },
  {
    id: "baba_dg",
    name: "Baba",
    role: "Dram: Ahmet'in babas\u0131, 60, emekli",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#dca882",
    skinShade: "#c48e68",
    iris: "#2e2014",
    hair: {
      style: "shortMale",
      color: "#8c8680",
      shade: "#6c6660"
    },
    facialHair: "mustache",
    outfit: {
      type: "shirt",
      top: "#6a7e94",
      topShade: "#54677c",
      bottom: "#3e3a36",
      shoes: "#2a1c12",
      accent: "#e8e2d4"
    },
    blush: false
  },
  {
    id: "anne_dg",
    name: "Anne",
    role: "Dram: Ahmet'in annesi, 56, tesett\xFCrl\xFC Anadolu kad\u0131n\u0131",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "heavy",
    skin: "#e8b896",
    skinShade: "#d09c7a",
    iris: "#3a2414",
    hair: {
      style: "hijab",
      color: "#8a2a3a",
      shade: "#6a1a2a"
    },
    oya: "#f2c84a",
    outfit: {
      type: "dress",
      top: "#5a6248",
      topShade: "#464e38",
      bottom: "#4a5038",
      shoes: "#3a2a1e",
      accent: "#d8ccb0"
    },
    blush: true
  },
  {
    id: "sila",
    name: "S\u0131la",
    role: "Dram: Ahmet'in k\u0131z karde\u015Fi, 16",
    voice: "kadin",
    gender: "f",
    age: "teen",
    build: "slim",
    skin: "#eec0a0",
    skinShade: "#d8a482",
    iris: "#3a2414",
    hair: {
      style: "longStraight",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "sweater",
      top: "#d8a0b0",
      topShade: "#b88090",
      bottom: "#4a5a7a",
      shoes: "#f0f0f0",
      accent: "#ffffff"
    },
    blush: true
  },
  {
    id: "ayla",
    name: "Ayla",
    role: "Deli De\u011Filim: Taner Holding santral g\xF6revlisi (yaln\u0131zca telefonda ses)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#3a2414",
    hair: {
      style: "bob",
      color: "#2a1a12",
      shade: "#4a3022"
    },
    outfit: {
      type: "suit",
      top: "#2a2e3a",
      topShade: "#1e222c",
      bottom: "#2a2e3a",
      shoes: "#1a1a1a",
      accent: "#e8e8f0"
    },
    blush: true
  },
  {
    id: "berkay_ofis",
    name: "?",
    role: "Deli De\u011Filim: telefonda arka plandaki ses (Berkay'\u0131n sesi)",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f1c6a0",
    skinShade: "#dda983",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    facialHair: "stubble",
    scar: true,
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#e8e8e8"
    },
    blush: false,
    bileklik: true
  },
  {
    id: "zeynep_dd",
    name: "Zeynep",
    role: "Deli De\u011Filim: Berkay'\u0131n e\u015Fi (?), 30'lar",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f2cdb0",
    skinShade: "#dcb090",
    iris: "#4a6a3a",
    hair: {
      style: "longStraight",
      color: "#8a3a1e",
      shade: "#a8502c"
    },
    outfit: {
      type: "coat",
      top: "#b8865a",
      topShade: "#9a6c44",
      bottom: "#2a2a30",
      shoes: "#3a2418",
      accent: "#f2ead8"
    },
    earrings: "#d8b860",
    blush: true
  },
  {
    id: "zenith_resepsiyon",
    name: "Resepsiyonist",
    role: "Kay\u0131p CEO: Zenith genel merkezi resepsiyonisti (s\xF6zs\xFCz)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#e8c0a0",
    skinShade: "#d0a080",
    iris: "#2a1a10",
    hair: {
      style: "bun",
      color: "#1a1210",
      shade: "#3a2a20"
    },
    outfit: {
      type: "suit",
      top: "#1e2430",
      topShade: "#141820",
      bottom: "#1e2430",
      shoes: "#0a0a0c",
      accent: "#e8e8ee"
    },
    earrings: "#e8e8e8",
    glasses: "#1a1a1a",
    blush: false
  },
  {
    id: "spiker_meridyen",
    name: "Spiker",
    role: "Kay\u0131p CEO: MER\u0130DYEN HABER spikeri (ekranda, orta ya\u015Fl\u0131, k\u0131r sa\xE7l\u0131)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e9bf98",
    skinShade: "#d4a47c",
    iris: "#2e2a26",
    hair: {
      style: "shortMale",
      color: "#9a9690",
      shade: "#c8c4bc"
    },
    facialHair: "mustache",
    glasses: "#3a3a40",
    outfit: {
      type: "suit",
      top: "#3a2a2a",
      topShade: "#2a1c1c",
      bottom: "#3a2a2a",
      shoes: "#111",
      accent: "#c8102e"
    },
    blush: false
  },
  {
    id: "kiz724",
    name: "K\xFC\xE7\xFCk k\u0131z",
    role: "7/24: gece markete gelen 7 ya\u015Flar\u0131nda sar\u0131 sa\xE7l\u0131, mavi g\xF6zl\xFC k\u0131z",
    voice: "kadin",
    gender: "f",
    age: "child",
    build: "slim",
    skin: "#f6d8c4",
    skinShade: "#e8bca4",
    iris: "#3a86d8",
    hair: {
      style: "longWavy",
      color: "#f0cc5a",
      shade: "#d8b040"
    },
    outfit: {
      type: "dress",
      top: "#f4a8c0",
      topShade: "#e088a8",
      bottom: "#f4a8c0",
      shoes: "#f8f8f8",
      accent: "#ffffff"
    },
    blush: true
  },
  {
    id: "adam724",
    name: "Baba",
    role: "7/24: k\u0131z\u0131n babas\u0131, yak\u0131\u015F\u0131kl\u0131, kasl\u0131, esrarengiz",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#c8916a",
    skinShade: "#ae7852",
    iris: "#6a8a4a",
    hair: {
      style: "buzz",
      color: "#2a1e18",
      shade: "#4a3a30"
    },
    facialHair: "beard",
    outfit: {
      type: "tshirt",
      top: "#4a5638",
      topShade: "#3a442c",
      bottom: "#2a2a2e",
      shoes: "#3a2a1e"
    },
    blush: false,
    scar: true
  },
  {
    id: "iri724",
    name: "\u0130ri adam",
    role: "7/24 B3: iri c\xFCsseli, \xE7irkin gece m\xFC\u015Fterisi",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#a8ac98",
    skinShade: "#88907a",
    iris: "#c8b860",
    hair: {
      style: "bald",
      color: "#3a3430",
      shade: "#5a524c"
    },
    facialHair: "beard",
    scar: true,
    mole: true,
    outfit: {
      type: "coat",
      top: "#2a241e",
      topShade: "#1c1814",
      bottom: "#1a1a1a",
      shoes: "#100c0a"
    },
    blush: false,
    korkunc: true
  },
  {
    id: "mert724",
    name: "Mert",
    role: "7/24: yeni gece vardiyas\u0131 \xE7al\u0131\u015Fan\u0131, \xE7ok yak\u0131\u015F\u0131kl\u0131, cool",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f0c8a4",
    skinShade: "#d8ac84",
    iris: "#3f8fd8",
    hair: {
      style: "daginik",
      color: "#7a5434",
      shade: "#5a3a22"
    },
    outfit: {
      type: "tshirt",
      top: "#1f2a3c",
      topShade: "#161e2c",
      bottom: "#3a4a66",
      shoes: "#e8e8e8"
    },
    blush: false
  },
  {
    id: "kacan724",
    name: "Ka\xE7an kad\u0131n",
    role: "7/24: sokakta yarat\u0131ktan ka\xE7\u0131p depodan f\u0131rlayan kad\u0131n; sar\u0131\u015F\u0131n, mavi g\xF6z, k\u0131rm\u0131z\u0131 mini elbise, k\u0131rm\u0131z\u0131 ruj, alt\u0131n k\xFCpe/kolye",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#d8ac8a",
    iris: "#3f8fd8",
    hair: {
      style: "longWavy",
      color: "#e8c878",
      shade: "#c8a456"
    },
    outfit: {
      type: "dress",
      top: "#c4162a",
      topShade: "#9a0e20",
      bottom: "#f0c8a8",
      shoes: "#f4f4f2"
    },
    blush: true,
    mini: true,
    makyaj: {
      ruj: "#c8102e",
      far: "#8a4a6a",
      eyeliner: true,
      isilti: true
    },
    earrings: "#f2c850",
    kolye: "#f2c850",
    bileklik: true
  },
  {
    id: "kd_gobek",
    name: "G\xF6bekli Adam",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: 1 y\u0131ld\u0131r evden \xE7\u0131kmayan g\xF6bekli adam, 38 (ge\xE7ici ad)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#ecd6c4",
    skinShade: "#d4b6a0",
    hair: {
      style: "yagli",
      color: "#2a2420",
      shade: "#7a7068"
    },
    iris: "#5a4a3a",
    outfit: {
      type: "atlet",
      top: "#f0ead6",
      topShade: "#cfc6ac",
      bottom: "#3e4452",
      shoes: "#2b2f36"
    },
    blush: false,
    gobek: 1,
    gobekAcik: true,
    terlik: "#3a8ad8",
    serit: "#c4c8ce",
    kilo: 1,
    sakalNokta: 0.9,
    gozAlti: true,
    kil: true,
    leke: true,
    kirinti: true,
    boy: 0.97
  },
  {
    id: "kd_kurye",
    name: "Motokurye",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: motokurye, 24 (ge\xE7ici ad) \xB7 kaskl\u0131",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e6b48c",
    skinShade: "#cc9870",
    hair: {
      style: "buzz",
      color: "#1e1612",
      shade: "#3a2a22"
    },
    iris: "#3e2a1c",
    outfit: {
      type: "kurye",
      top: "#18a39a",
      topShade: "#11807a",
      bottom: "#2c3036",
      shoes: "#1a1c20",
      accent: "#1f262b"
    },
    baski: "vinn",
    sirtCanta: {
      renk: "#18a39a",
      kenar: "#f4f22e"
    },
    kask: {
      renk: "#1b1f24",
      serit: "#f4f22e"
    },
    eldiven: "#25292e",
    omuzEn: 1.12
  },
  {
    id: "kd_kurye_kasksiz",
    name: "Motokurye",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: motokurye, 24 \xB7 kasks\u0131z",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e6b48c",
    skinShade: "#cc9870",
    hair: {
      style: "buzz",
      color: "#1e1612",
      shade: "#3a2a22"
    },
    iris: "#3e2a1c",
    outfit: {
      type: "kurye",
      top: "#18a39a",
      topShade: "#11807a",
      bottom: "#2c3036",
      shoes: "#1a1c20",
      accent: "#1f262b"
    },
    baski: "vinn",
    sirtCanta: {
      renk: "#18a39a",
      kenar: "#f4f22e"
    },
    kulaklikKablo: true,
    omuzEn: 1.12
  },
  {
    id: "kd_influencer",
    name: "Influencer",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: canl\u0131 yay\u0131nc\u0131, 19 (ge\xE7ici ad)",
    voice: "genc_kadin2",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f7d2b8",
    skinShade: "#ebb596",
    hair: {
      style: "perdeli",
      color: "#3a2218",
      shade: "#5e3a2a",
      uc: "#f49ac1"
    },
    iris: "#6a4a2c",
    outfit: {
      type: "oversize",
      top: "#cbb8f4",
      topShade: "#a690d8",
      bottom: "#9cbbe0",
      shoes: "#f8f8f6"
    },
    baski: "blob",
    makyaj: {
      ruj: "#ef5f80",
      far: "#d7a2ea",
      eyeliner: true,
      isilti: true
    },
    halka: "#f2c94c",
    toka: "#ff9cc8",
    blush: true,
    kalpToka: "#ff4a8a",
    tirnak: "#ff6ab0",
    boy: 0.96
  },
  {
    id: "kd_maskeli",
    name: "Maskeli",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: ka\xE7\u0131ran, kar maskeli",
    voice: "kalin_erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e2b48e",
    skinShade: "#c8996f",
    hair: {
      style: "buzz",
      color: "#1a1412",
      shade: "#2a201a"
    },
    iris: "#3a2a20",
    outfit: {
      type: "hoodie",
      top: "#1f1f24",
      topShade: "#141418",
      bottom: "#18181c",
      shoes: "#0e0e10"
    },
    karMaske: "#26262c",
    eldiven: "#141416",
    blush: false
  },
  {
    id: "kd_gobek_oda",
    name: "G\xF6bekli Adam",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: beyaz oda, kendi k\u0131yafeti (tek terlik, buru\u015Fuk)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#ecd6c4",
    skinShade: "#d4b6a0",
    hair: {
      style: "yagli",
      color: "#2a2420",
      shade: "#7a7068"
    },
    iris: "#5a4a3a",
    outfit: {
      type: "atlet",
      top: "#f0ead6",
      topShade: "#cfc6ac",
      bottom: "#3e4452",
      shoes: "#2b2f36"
    },
    blush: false,
    gobek: 1,
    gobekAcik: true,
    terlik: "#3a8ad8",
    serit: "#c4c8ce",
    kilo: 1,
    sakalNokta: 0.9,
    gozAlti: true,
    kil: true,
    leke: true,
    kirinti: true,
    kirisik: true,
    tekTerlik: true,
    boy: 0.97
  },
  {
    id: "kd_kurye_oda",
    name: "Motokurye",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: beyaz oda, kendi k\u0131yafeti (\xE7antas\u0131z, kask izi, kablolu kulakl\u0131k)",
    voice: "genc_erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e6b48c",
    skinShade: "#cc9870",
    hair: {
      style: "buzz",
      color: "#1e1612",
      shade: "#3a2a22"
    },
    iris: "#3e2a1c",
    outfit: {
      type: "kurye",
      top: "#18a39a",
      topShade: "#11807a",
      bottom: "#2c3036",
      shoes: "#1a1c20",
      accent: "#1f262b"
    },
    baski: "vinn",
    kirisik: true,
    kulaklikKablo: true,
    kaskIzi: true,
    eldiven: "#25292e",
    omuzEn: 1.12
  },
  {
    id: "kd_influencer_oda",
    name: "Influencer",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: beyaz oda, kendi k\u0131yafeti (telefonsuz, makyaj da\u011F\u0131lm\u0131\u015F)",
    voice: "genc_kadin2",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f7d2b8",
    skinShade: "#ebb596",
    hair: {
      style: "perdeli",
      color: "#3a2218",
      shade: "#5e3a2a",
      uc: "#f49ac1"
    },
    iris: "#6a4a2c",
    outfit: {
      type: "oversize",
      top: "#cbb8f4",
      topShade: "#a690d8",
      bottom: "#9cbbe0",
      shoes: "#f8f8f6"
    },
    baski: "blob",
    makyaj: {
      ruj: "#d8708a",
      far: "#c9a0d8",
      eyeliner: true
    },
    halka: "#f2c94c",
    toka: "#ff9cc8",
    blush: true,
    kirisik: true,
    kalpToka: "#ff4a8a",
    tirnak: "#ff6ab0",
    boy: 0.96
  },
  {
    id: "kd_dorduncu_teyze",
    name: "Kolonya Teyze",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: 4. ki\u015Fi se\xE7enek 1 \xB7 a\u015F\u0131r\u0131 kibar teyze, 55",
    voice: "yasli_kadin",
    gender: "f",
    age: "old",
    build: "normal",
    skin: "#f1cdb0",
    skinShade: "#dcb090",
    hair: {
      style: "perma",
      color: "#8a4a2e",
      shade: "#b8724a"
    },
    iris: "#5a4030",
    glasses: "#8a2a4a",
    gozlukZinciri: "#c9a24a",
    earrings: "#f4f0e6",
    outfit: {
      type: "cardigan",
      top: "#7a3a6a",
      topShade: "#5e2a52",
      bottom: "#4a4652",
      shoes: "#2a2224",
      accent: "#f6dfe6"
    },
    dugmeRenk: "#e2202e",
    blush: true,
    boy: 0.9,
    omuzEn: 1.06
  },
  {
    id: "kd_dorduncu_uykucu",
    name: "Uykucu",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: 4. ki\u015Fi se\xE7enek 2 \xB7 pijamal\u0131 uykucu gen\xE7, 22",
    voice: "genc_erkek2",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#f4d4b8",
    skinShade: "#e0b898",
    hair: {
      style: "daginik",
      color: "#6a4430",
      shade: "#8a5e44"
    },
    iris: "#4a6a8a",
    outfit: {
      type: "pijama",
      top: "#a8c8f0",
      topShade: "#6f98d0",
      bottom: "#a8c8f0",
      shoes: "#f4f4f0"
    },
    tavsanTerlik: "#fbf8f4",
    uykuMaskesi: "#f6a8c8",
    dugmeRenk: "#e2202e",
    blush: true,
    boy: 1.06,
    omuzEn: 0.92
  },
  {
    id: "kd_dorduncu_sporcu",
    name: "Sporcu Abi",
    role: "K\u0131rm\u0131z\u0131 D\xFC\u011Fme: 4. ki\u015Fi se\xE7enek 3 \xB7 spor tutkunu abi, 30",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#d8a47e",
    skinShade: "#bf8a64",
    hair: {
      style: "buzz",
      color: "#1a1412",
      shade: "#2a201a"
    },
    iris: "#3a2a1c",
    facialHair: "goatee",
    outfit: {
      type: "tracksuit",
      top: "#6a3ab8",
      topShade: "#4e2a8a",
      bottom: "#6a3ab8",
      shoes: "#f4f4f0"
    },
    serit: "#c8f03a",
    terBandi: "#c8f03a",
    belCantasi: "#1e1e22",
    boy: 1.04,
    omuzEn: 1.16
  },
  {
    id: "yaratik724",
    name: "Yarat\u0131k (depo)",
    role: "7/24 B8-B9: depodaki yarat\u0131k (yaln\u0131z ses kayd\u0131; \xE7izimi Inserts19 Yaratik)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#a8ac98",
    skinShade: "#88907a",
    iris: "#c8b860",
    hair: {
      style: "bald",
      color: "#3a3430",
      shade: "#5a524c"
    },
    facialHair: "beard",
    scar: true,
    mole: true,
    outfit: {
      type: "coat",
      top: "#2a241e",
      topShade: "#1c1814",
      bottom: "#1a1a1a",
      shoes: "#100c0a"
    },
    blush: false,
    korkunc: true
  },
  {
    id: "yaratik724b",
    name: "Yarat\u0131k (depo, deneme b)",
    role: "7/24 B8-B9: depodaki yarat\u0131k (yaln\u0131z ses kayd\u0131; \xE7izimi Inserts19 Yaratik)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#a8ac98",
    skinShade: "#88907a",
    iris: "#c8b860",
    hair: {
      style: "bald",
      color: "#3a3430",
      shade: "#5a524c"
    },
    facialHair: "beard",
    scar: true,
    mole: true,
    outfit: {
      type: "coat",
      top: "#2a241e",
      topShade: "#1c1814",
      bottom: "#1a1a1a",
      shoes: "#100c0a"
    },
    blush: false,
    korkunc: true
  },
  {
    id: "ece_badi",
    name: "Ece",
    role: "7/24 B11: Ece yatak odas\u0131nda, siyah ask\u0131l\u0131 badi + pembe saten \u015Fort, da\u011F\u0131n\u0131k TOPUZ, sivilceli (uyan\u0131\u015F)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "bun",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "badi",
      top: "#1b1820",
      topShade: "#4a4458",
      bottom: "#f4a6c0",
      shoes: "skin",
      accent: "#ff6f9a"
    },
    blush: true,
    sivilce: true
  },
  {
    id: "ece_badi_guzel",
    name: "Ece",
    role: "7/24 B10,5: Ece g\xFCzelle\u015Fmi\u015F: a\xE7\u0131k dalgal\u0131 DO\u011EAL sa\xE7 (kullan\u0131c\u0131 onayl\u0131 ilk hali), badi + saten \u015Fort; makyaj hafif (pose.mk)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "badi",
      top: "#1b1820",
      topShade: "#4a4458",
      bottom: "#f4a6c0",
      shoes: "skin",
      accent: "#ff6f9a"
    },
    blush: true,
    sivilce: true,
    sacToka: "#f6f4ee"
  },
  {
    id: "saglikci112",
    name: "Sa\u011Fl\u0131k\xE7\u0131",
    role: "7/24 B11: 112 sa\u011Fl\u0131k g\xF6revlisi, lacivert \xFCniforma, reflekt\xF6rl\xFC \u015Ferit",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e8bd98",
    skinShade: "#d2a07c",
    iris: "#3a2a20",
    hair: {
      style: "shortMale",
      color: "#2a1f1a",
      shade: "#4a3a30"
    },
    outfit: {
      type: "shirt",
      top: "#1f3050",
      topShade: "#16233c",
      bottom: "#1a2438",
      shoes: "#1a1a1a"
    },
    blush: false,
    refleks: true
  },
  {
    id: "doktor724",
    name: "Doktor",
    role: "7/24 B11: acil servis doktoru, ~45, kad\u0131n, n\xF6bet yorgunu, sakin; ba\u015F\u0131nda okuma g\xF6zl\xFC\u011F\xFC, ye\u015Fil forma + beyaz \xF6nl\xFCk, steteskop",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#ecc3a0",
    skinShade: "#d4a67f",
    iris: "#3e2a1e",
    hair: {
      style: "bun",
      color: "#3b2c26",
      shade: "#7c6e68"
    },
    outfit: {
      type: "labcoat",
      top: "#f4f4f0",
      topShade: "#d8dad4",
      bottom: "#3d7a64",
      shoes: "#e8ece8",
      accent: "#4a8a70"
    },
    gozAlti: true,
    gozlukBasta: "#2a2a30",
    isimlik: "DOKTOR",
    blush: false,
    earrings: "#c8c8c8"
  },
  {
    id: "hemsire724",
    name: "Hem\u015Fire",
    role: "7/24 B11: acil servis hem\u015Firesi, gen\xE7, bordo forma, k\u0131sa sa\xE7",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f2cdb0",
    skinShade: "#dcb090",
    iris: "#4a3020",
    hair: {
      style: "bob",
      color: "#2a1c16",
      shade: "#4a3428"
    },
    outfit: {
      type: "tshirt",
      top: "#7a2a3c",
      topShade: "#5a1a2a",
      bottom: "#7a2a3c",
      shoes: "#f2f2f2"
    },
    blush: false
  },
  {
    id: "mert_pov724",
    name: "Mert",
    role: "7/24 B11 P2: Ece'nin hal\xFCsinasyonu (yaln\u0131z POV): Mert'in y\xFCz\xFC ve sa\xE7\u0131, sa\u011Fl\u0131k\xE7\u0131 \xFCniformas\u0131",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f0c8a4",
    skinShade: "#d8ac84",
    iris: "#3f8fd8",
    hair: {
      style: "daginik",
      color: "#7a5434",
      shade: "#5a3a22"
    },
    outfit: {
      type: "shirt",
      top: "#1f3050",
      topShade: "#16233c",
      bottom: "#1a2438",
      shoes: "#1a1a1a"
    },
    blush: false,
    refleks: true
  },
  {
    id: "ece_hasta724",
    name: "Ece",
    role: "7/24 B11 P3: Ece g\xF6zetim odas\u0131nda: hasta \xF6nl\xFC\u011F\xFC (benekli a\xE7\u0131k mavi), bileklik, kolunda serum; a\xE7\u0131k sa\xE7",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "badi",
      top: "#1b1820",
      topShade: "#4a4458",
      bottom: "#f4a6c0",
      shoes: "skin",
      accent: "#ff6f9a"
    },
    blush: true,
    sivilce: true,
    sacToka: "#f6f4ee",
    hastaOnlugu: "#b9cfe2",
    bileklik: true
  },
  {
    id: "yasli724",
    name: "Ya\u015Fl\u0131 hasta",
    role: "7/24 B11 P4: kar\u015F\u0131 odadaki ya\u015Fl\u0131 hasta (yaln\u0131z ses)",
    voice: "yasli_kadin",
    gender: "f",
    age: "old",
    build: "normal",
    skin: "#eec4a2",
    skinShade: "#d8a884",
    iris: "#4a2e1e",
    hair: {
      style: "bob",
      color: "#4a3022",
      shade: "#6a4a36"
    },
    outfit: {
      type: "cardigan",
      top: "#8a4a5a",
      topShade: "#6a3444",
      bottom: "#5a4a48",
      shoes: "#6a4a3a",
      accent: "#e8dcc8"
    },
    earrings: "#d8b860",
    blush: false,
    mole: true
  },
  {
    id: "avukat724",
    name: "Avukat Haydar",
    role: "7/24 B12: Sabri'nin avukat\u0131 (yaln\u0131z telefonda sesi)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#c8916a",
    skinShade: "#ae7852",
    iris: "#6a8a4a",
    hair: {
      style: "buzz",
      color: "#2a1e18",
      shade: "#4a3a30"
    },
    facialHair: "beard",
    outfit: {
      type: "tshirt",
      top: "#4a5638",
      topShade: "#3a442c",
      bottom: "#2a2a2e",
      shoes: "#3a2a1e"
    },
    blush: false,
    scar: true
  },
  {
    id: "oyuncu724",
    name: "Berkay",
    role: "7/24: Berkay (kullan\u0131c\u0131n\u0131n kendisi; deve t\xFCy\xFC h\u0131rka, bej chino, kahve aviator)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#efc6a2",
    skinShade: "#d8a884",
    iris: "#4a2c1a",
    hair: {
      style: "kabarik",
      color: "#34261d",
      shade: "#22170f"
    },
    facialHair: "kisaSakal",
    sakalYogun: 1.15,
    yuzSekli: "net",
    kalinKas: true,
    agirKapak: false,
    alinBen: true,
    outfit: {
      type: "cardigan",
      top: "#b08a5e",
      topShade: "#8a6a44",
      bottom: "#c9b48c",
      shoes: "#5a3620",
      accent: "#151517"
    },
    blush: false,
    sakalRenk: "#5c4030",
    dolgunDudak: true,
    saat: "#3a2418",
    yakisikli: true,
    gercekci: true,
    gozlukStil: "aviator",
    gozlukCam: "#4a2a16",
    gozlukCerceve: "#b8964a"
  },
  {
    id: "oyuncu724_gozluksuz",
    name: "Berkay (g\xF6zl\xFCks\xFCz)",
    role: "7/24: Berkay, g\xF6zl\xFCks\xFCz",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#efc6a2",
    skinShade: "#d8a884",
    iris: "#4a2c1a",
    hair: {
      style: "kabarik",
      color: "#34261d",
      shade: "#22170f"
    },
    facialHair: "kisaSakal",
    sakalYogun: 1.15,
    yuzSekli: "net",
    kalinKas: true,
    agirKapak: false,
    alinBen: true,
    outfit: {
      type: "cardigan",
      top: "#b08a5e",
      topShade: "#8a6a44",
      bottom: "#c9b48c",
      shoes: "#5a3620",
      accent: "#151517"
    },
    blush: false,
    sakalRenk: "#5c4030",
    dolgunDudak: true,
    saat: "#3a2418",
    yakisikli: true,
    gercekci: true
  },
  {
    id: "ece_badi_b13",
    name: "Ece",
    role: "7/24 B13: ece_badi_guzel, sivilce YOK (kullan\u0131c\u0131)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "badi",
      top: "#1b1820",
      topShade: "#4a4458",
      bottom: "#f4a6c0",
      shoes: "skin",
      accent: "#ff6f9a"
    },
    blush: true,
    sacToka: "#f6f4ee"
  },
  {
    id: "ece_sik",
    name: "Ece",
    role: "7/24 B13 P2: Ece haz\u0131rlanm\u0131\u015F: pudra pembe ask\u0131l\u0131 saten elbise, alt\u0131n kemer, a\xE7\u0131k dalgal\u0131 sa\xE7, alt\u0131n k\xFCpe; sivilce YOK; makyaj mk B",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "elbiseSik",
      top: "#e6a9b6",
      topShade: "#c98898",
      bottom: "#e6a9b6",
      shoes: "#e2bfa8",
      accent: "#d8b060"
    },
    blush: true,
    earrings: "#d8b060"
  },
  {
    id: "ece_crop_etek",
    name: "Ece",
    role: "7/24 B13 aday: beyaz crop \xFCst + siyah pileli mini etek, alt\u0131n kemer",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "crop",
      alt: "etek",
      top: "#fbf7f2",
      topShade: "#e2dad0",
      bottom: "#1e1c24",
      shoes: "#1e1c24",
      accent: "#d8b060"
    },
    blush: true,
    earrings: "#d8b060"
  },
  {
    id: "ece_crop_sort",
    name: "Ece",
    role: "7/24 B13 aday: pembe crop \xFCst + y\xFCksek bel a\xE7\u0131k kot \u015Fort",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "crop",
      alt: "sort",
      top: "#f2a0b8",
      topShade: "#d8849c",
      bottom: "#8fb0d8",
      shoes: "#f6f6f6",
      accent: "#d8b060"
    },
    blush: true,
    earrings: "#d8b060"
  },
  {
    id: "ece_mini",
    name: "Ece",
    role: "7/24 B13 aday: k\u0131rm\u0131z\u0131-bordo saten mini elbise",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "longWavy",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "elbiseSik",
      mini: true,
      top: "#9a1e34",
      topShade: "#761428",
      bottom: "#9a1e34",
      shoes: "#1e1c24",
      accent: "#d8b060"
    },
    blush: true,
    earrings: "#d8b060"
  },
  {
    id: "soluk724",
    name: "Soluk adam",
    role: "7/24 B13 P5: gece m\xFC\u015Fterisi; 80'lerden kalma kahverengi tak\u0131m elbise, solgun ten, eski moda; sak\u0131za alt\u0131n lira \xF6der ('\xDCst\xFC kals\u0131n.'); P5: kal\u0131n kahverengi 80'ler g\xF6zl\xFC\u011F\xFC, solgun (solgun anahtar\u0131)",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#e6dcd2",
    skinShade: "#c8bab0",
    iris: "#2e2014",
    hair: {
      style: "shortMale",
      color: "#8c8680",
      shade: "#6c6660"
    },
    facialHair: "mustache",
    outfit: {
      type: "suit",
      top: "#6a4a32",
      topShade: "#4e3624",
      bottom: "#5e422c",
      shoes: "#2a1e16",
      accent: "#d8cfa8"
    },
    blush: false,
    glasses: "#6b5a4a"
  },
  {
    id: "uyurgezer724",
    name: "Uyurgezer",
    role: "7/24 B13 P5: gece m\xFC\u015Fterisi; \xE7izgili pijamal\u0131, g\xF6zleri kapal\u0131 uyurgezer, tezg\xE2ha deste deste para b\u0131rak\u0131r",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e8c4a4",
    skinShade: "#cca484",
    iris: "#3a2a1a",
    hair: {
      style: "shortMale",
      color: "#3a2a20",
      shade: "#4a3a2c"
    },
    facialHair: "stubble",
    outfit: {
      type: "pijama",
      top: "#c8d8b0",
      topShade: "#9ab080",
      bottom: "#c8d8b0",
      shoes: "#7a5a40"
    },
    blush: false
  },
  {
    id: "lider_cuce724",
    name: "Lider c\xFCce",
    role: "7/24 B14 P1: depodaki c\xFCce ordusunun lideri; diktat\xF6r parodisi (di\u015F f\u0131r\xE7as\u0131 b\u0131y\u0131k, yana taranm\u0131\u015F siyah per\xE7em, haki palto, gamal\u0131 ha\xE7 YOK); sand\u0131\u011F\u0131n \xFCst\xFCnden Almanca nutuk atar; FPS sahnesinde kendi \xE7izimi (Inserts19), rig kullan\u0131lmaz",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#e6dcd2",
    skinShade: "#c8bab0",
    iris: "#2e2014",
    hair: {
      style: "shortMale",
      color: "#8c8680",
      shade: "#6c6660"
    },
    facialHair: "mustache",
    outfit: {
      type: "suit",
      top: "#6a4a32",
      topShade: "#4e3624",
      bottom: "#5e422c",
      shoes: "#2a1e16",
      accent: "#d8cfa8"
    },
    blush: false,
    glasses: "#6b5a4a"
  },
  {
    id: "tulumlu",
    name: "Tulumlu",
    role: "7/24 B15: Seviye 0'da sar\u0131 koruyucu tulumlu, y\xFCz\xFC viz\xF6r\xFCn arkas\u0131nda (konu\u015Fmaz); 3 kopya ayn\u0131 model, boy/duru\u015F farkl\u0131",
    voice: "yok",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e2b590",
    skinShade: "#c8966e",
    iris: "#3a2a1c",
    hair: {
      style: "buzz",
      color: "#2a2018",
      shade: "#3a2c22"
    },
    outfit: {
      type: "koruyucu",
      top: "#ecc21e",
      topShade: "#c49a12",
      bottom: "#e6bc1c",
      shoes: "#16171a",
      accent: "#8f9397"
    },
    koruyucu: {
      renk: "#efc622",
      golge: "#b88f10",
      bant: "#8f9397",
      vizor: "#121619",
      filtre: 1
    },
    eldiven: "#1a1b1e",
    omuzEn: 1.08
  },
  {
    id: "tekinsiz",
    name: "Tutan",
    role: "7/24 B15: sapaktaki tekinsiz insan (\xF6zg\xFCn; 'k\xF6r birine insan \xE7izdirmek'): p\xF6rtlek k\u0131rpmayan g\xF6zler, minicik e\u015F g\xF6z bebekleri, kulaktan kula\u011Fa \xE7izgi a\u011F\u0131z (mente\u015Fe \xE7ene, kare di\u015Fler), aln\u0131n ortas\u0131nda ka\u015Flar, sa\xE7s\u0131z, filtrumsuz, e\u015Fit parmakl\u0131 t\u0131rnaks\u0131z eller, bir kay\u0131k iliklenmi\u015F a\xE7\u0131k mavi k\u0131sa kollu g\xF6mlek, 03:00'te durmu\u015F saat",
    voice: "elevenlabs:ewguNMqv2YxaWHVlNa45",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e3ae88",
    skinShade: "#cf9a76",
    iris: "#5b4632",
    hair: {
      style: "bald",
      color: "#e3ae88",
      shade: "#cf9a76"
    },
    outfit: {
      type: "shirt",
      top: "#bcd6ec",
      topShade: "#93b3cf",
      bottom: "#4b4e57",
      shoes: "#2a2622"
    },
    kisaKol: true,
    saat: "#3a3430",
    blush: false,
    tekinsiz: {
      gozKapak: 0.1,
      gozBuyuk: 1.34,
      bebek: 0.13,
      gozFark: 4,
      agizGen: 90,
      dis: "kare",
      kasY: 36,
      filtrum: false,
      esitParmak: true,
      kirpmaz: true,
      kayikDugme: true,
      kapaliCep: true,
      saatAyar: [
        3,
        0
      ]
    }
  },
  {
    id: "amca_kese",
    name: "Keseleyen Amca",
    role: "7/24 B16: hamamda kese yapan g\xF6bekli amca, 48; utanga\xE7 (Sabri'ye benzemez: g\xFCr siyah dalgal\u0131 sa\xE7, birle\u015Fik kal\u0131n ka\u015F, b\u0131y\u0131ks\u0131z kirli sakal, yuvarlak al yanakl\u0131 y\xFCz)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#f3c6a8",
    skinShade: "#dca184",
    iris: "#4a3a2a",
    blush: true,
    hair: {
      style: "curly",
      color: "#16110d",
      shade: "#2e241c"
    },
    facialHair: "stubble",
    outfit: {
      type: "pestamal",
      top: "#e9c6a6",
      topShade: "#cfa482",
      bottom: "#b8322c",
      shoes: "#8a5a32",
      accent: "#f0e6d4"
    },
    gobek: 1.2,
    kil: true,
    islakTen: true,
    kalinKas: true,
    boy: 0.96,
    sakalYogun: 0.55,
    sakalRenk: "#2a2018",
    yuzSekli: "dolgun"
  },
  {
    id: "amca_yatan",
    name: "Yatan Amca",
    role: "7/24 B16: g\xF6bek ta\u015F\u0131nda yatan \xE7ok \u015Fi\u015Fman amca, 63 (tamamen kel, b\u0131y\u0131ks\u0131z, g\u0131d\u0131l\u0131, esmer, gri g\xF6\u011F\xFCs k\u0131l\u0131)",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#c68a5e",
    skinShade: "#a56d46",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "bald",
      color: "#a8a49c",
      shade: "#8a857c"
    },
    sakalRenk: "#b8b2a8",
    outfit: {
      type: "pestamal",
      top: "#e9c6a6",
      topShade: "#cfa482",
      bottom: "#2a5a8a",
      shoes: "#8a5a32",
      accent: "#e8e2d4"
    },
    gobek: 1.7,
    kil: true,
    islakTen: true,
    genisBurun: true,
    boy: 0.97,
    yuzSekli: "dolgun",
    kilo: 1.35,
    omuzEn: 1.12
  },
  {
    id: "amca_tas",
    name: "Tas D\xF6ken Amca",
    role: "7/24 B16: kurnada tas d\xF6ken deadpan amca, 66 (uzun, zay\u0131f, k\u0131sa beyaz sa\xE7, iri burun, ince beyaz b\u0131y\u0131k, uzun y\xFCz)",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "slim",
    skin: "#e0bf98",
    skinShade: "#c09f7c",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "shortMale",
      color: "#efede8",
      shade: "#c8c4bc"
    },
    facialHair: "mustache",
    sakalRenk: "#f2f0ea",
    outfit: {
      type: "pestamal",
      top: "#e9c6a6",
      topShade: "#cfa482",
      bottom: "#7a2a5a",
      shoes: "#8a5a32",
      accent: "#e8d8a8"
    },
    gobek: 0.75,
    kil: true,
    islakTen: true,
    agirKapak: true,
    boy: 1.08,
    sakalYogun: 0.45,
    yuzSekli: "net",
    genisBurun: true,
    omuzEn: 0.9,
    kilo: 0.85
  },
  {
    id: "bey80",
    name: "Ya\u015Fl\u0131 Bey",
    role: "7/24 B16: 80'ler, f\xF6tr \u015Fapkal\u0131 kibar \u0130stanbul beyefendisi, 75",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "slim",
    skin: "#e9c6a6",
    skinShade: "#cfa482",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "balding",
      color: "#e6e2da",
      shade: "#c8c2b8"
    },
    facialHair: "mustache",
    sakalRenk: "#ece8e0",
    glasses: "#6a5a4a",
    sapka: {
      renk: "#5a4a3c",
      bant: "#2a221c"
    },
    outfit: {
      type: "suit",
      top: "#6e6458",
      topShade: "#544b42",
      bottom: "#5c544a",
      shoes: "#2a1e16",
      accent: "#8a2a2a"
    },
    icGomlek: "#f2eee4",
    cepMendil: "#e8e0d0",
    boy: 0.95
  },
  {
    id: "teyze80",
    name: "Teyze",
    role: "7/24 B16: 80'ler, perma sa\xE7l\u0131 vatkal\u0131 teyze, 60",
    voice: "yasli_kadin",
    gender: "f",
    age: "old",
    build: "normal",
    skin: "#f0cdb0",
    skinShade: "#d8ae8e",
    iris: "#4a3a2a",
    blush: true,
    hair: {
      style: "perma",
      color: "#6a3a24",
      shade: "#9a5a3a"
    },
    outfit: {
      type: "suit",
      top: "#2e6a6a",
      topShade: "#215050",
      bottom: "#3a3a44",
      shoes: "#3a2a20",
      accent: "#e8d8a8"
    },
    omuzEn: 1.14,
    earrings: "#d8b060",
    boy: 0.92
  },
  {
    id: "genc80",
    name: "F\u0131s\u0131ldayan Gen\xE7",
    role: "7/24 B16: 80'ler, kadife ceketli b\u0131y\u0131kl\u0131 gen\xE7, 22",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#e8c0a0",
    skinShade: "#cc9e7c",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "kabarik",
      color: "#2a1a12",
      shade: "#4a3020"
    },
    facialHair: "mustache",
    outfit: {
      type: "suit",
      top: "#7a4a2a",
      topShade: "#5e381e",
      bottom: "#3a3a46",
      shoes: "#2a1e16",
      accent: "#e8d8a8"
    },
    desen: "kadife",
    icGomlek: "#e8d6a0",
    boy: 1
  },
  {
    id: "esnaf80",
    name: "Bakkal",
    role: "7/24 B16: 80'ler, \xF6nl\xFCkl\xFC g\xFCler y\xFCzl\xFC bakkal, 50",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "heavy",
    skin: "#e9c6a6",
    skinShade: "#cfa482",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "balding",
      color: "#2a2420",
      shade: "#5a5048"
    },
    facialHair: "mustache",
    outfit: {
      type: "apron",
      top: "#c8c0a8",
      topShade: "#a8a088",
      bottom: "#4a4238",
      shoes: "#2a2018",
      accent: "#e8e2d0"
    },
    boy: 0.96
  },
  {
    id: "kareli80",
    name: "Gazete Okuyan",
    role: "7/24 B16: 80'ler, kareli ceketli b\u0131y\u0131kl\u0131 adam",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e9c6a6",
    skinShade: "#cfa482",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "shortMale",
      color: "#1e1814",
      shade: "#3a2e26"
    },
    facialHair: "mustache",
    outfit: {
      type: "suit",
      top: "#8a6a44",
      topShade: "#6a5032",
      bottom: "#4a3e32",
      shoes: "#2a1e16",
      accent: "#3a2a1a"
    },
    desen: "kareli",
    boy: 1
  },
  {
    id: "perma80",
    name: "Vatkal\u0131 Kad\u0131n",
    role: "7/24 B16: 80'ler, perma sa\xE7, vatkal\u0131 ceket",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f2cfb2",
    skinShade: "#dab092",
    iris: "#4a3a2a",
    blush: true,
    hair: {
      style: "perma",
      color: "#3a2418",
      shade: "#6a4030"
    },
    outfit: {
      type: "suit",
      top: "#b03a5a",
      topShade: "#8a2a44",
      bottom: "#2a2a34",
      shoes: "#1a1a1a",
      accent: "#f0e0c0"
    },
    omuzEn: 1.18,
    earrings: "#e8d8a0",
    boy: 0.97
  },
  {
    id: "simitci80",
    name: "Simit\xE7i",
    role: "7/24 B16: 80'ler simit\xE7i",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#dcae88",
    skinShade: "#bc8e68",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "shortMale",
      color: "#1a1410",
      shade: "#3a2a20"
    },
    facialHair: "mustache",
    outfit: {
      type: "apron",
      top: "#ecece4",
      topShade: "#ccccc4",
      bottom: "#3a3a40",
      shoes: "#2a2018",
      accent: "#ecece4"
    },
    boy: 0.98
  },
  {
    id: "gazeteci80",
    name: "Gazeteci \xC7ocuk",
    role: "7/24 B16: 80'ler gazeteci \xE7ocuk",
    voice: "cocuk",
    gender: "m",
    age: "child",
    build: "slim",
    skin: "#e8c0a0",
    skinShade: "#cc9e7c",
    iris: "#4a3a2a",
    blush: false,
    hair: {
      style: "shortMale",
      color: "#2a1a12",
      shade: "#4a3020"
    },
    outfit: {
      type: "sweater",
      top: "#6a7a4a",
      topShade: "#525e38",
      bottom: "#4a3a30",
      shoes: "#2a1e16"
    },
    sapka: {
      renk: "#4a4a52",
      bant: "#3a3a40"
    }
  },
  {
    id: "teyze80b",
    name: "Penceredeki Teyze",
    role: "7/24 B16: 80'ler, camdan sarkan t\xFClbentli teyze",
    voice: "yasli_kadin",
    gender: "f",
    age: "old",
    build: "heavy",
    skin: "#efc8a8",
    skinShade: "#d4a886",
    iris: "#4a3a2a",
    hair: {
      style: "hijab",
      color: "#e8e0c8",
      shade: "#c8bea4"
    },
    outfit: {
      type: "cardigan",
      top: "#6a4a6a",
      topShade: "#523a52",
      bottom: "#4a4040",
      shoes: "#2a2420",
      accent: "#e8dcc8"
    },
    blush: true,
    boy: 0.9
  },
  {
    id: "genc80b",
    name: "Gencin Arkada\u015F\u0131",
    role: "7/24 B16: 80'ler, g\xF6mlekli gen\xE7",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e2b894",
    skinShade: "#c4946e",
    iris: "#3a2a1a",
    hair: {
      style: "curly",
      color: "#1a120c",
      shade: "#3a2a1e"
    },
    facialHair: "mustache",
    outfit: {
      type: "shirt",
      top: "#c8b48a",
      topShade: "#a8946a",
      bottom: "#3a4a6a",
      shoes: "#2a1e16"
    },
    blush: false,
    boy: 1
  },
  {
    id: "sabri_genc",
    name: "Sabri",
    role: "7/24 B16 P2: 80'lerde 20'li ya\u015Flar\u0131nda Sabri, mahalle bakkal\u0131; uzun boylu (d\xFCnya boyu 1,86 m), yak\u0131\u015F\u0131kl\u0131, geni\u015F omuz. Ya\u015Fl\u0131 Sabri'nin ten/iris/y\xFCz hatt\u0131 (ayn\u0131 ka\u015F-burun \xE7izimi) + koyu g\xFCr b\u0131y\u0131k + 80'ler yana taral\u0131 g\xFCr sa\xE7; a\xE7\u0131k mavi g\xF6mlek (kollar dirse\u011Fe kadar s\u0131val\u0131) \xFCst\xFCnde bej bakkal \xF6nl\xFC\u011F\xFC, deri kay\u0131\u015Fl\u0131 kol saati. Ses: sesler_elevenlabs.json sabri_genc (Metin)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#d8a47c",
    skinShade: "#c08a64",
    iris: "#2a1a10",
    hair: {
      style: "kabarik",
      color: "#241a12",
      shade: "#3e2e22"
    },
    gozAltiYok: true,
    sakalRenk: "#1e150e",
    sakalYogun: 1.2,
    yakisikli: true,
    omuzEn: 1.08,
    outfit: {
      type: "apron",
      top: "#9fb8cc",
      topShade: "#7f98ac",
      bottom: "#3a3028",
      shoes: "#2a1a10",
      accent: "#d8cfb6"
    },
    sivali: true,
    kisaKol: true,
    saat: "#4a2e1a",
    blush: false
  },
  {
    id: "cocuk724",
    name: "Videodaki \xE7ocuk",
    role: "7/24 B17: ak\u0131\u015Ftaki yak\u0131\u015F\u0131kl\u0131 \xE7ocuk (yaln\u0131z telefon videosunda; \xF6zg\xFCn)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e9bf98",
    skinShade: "#cf9f78",
    iris: "#5a3a22",
    hair: {
      style: "curly",
      color: "#2a1c14",
      shade: "#1a110b"
    },
    facialHair: "stubble",
    yuzSekli: "net",
    kalinKas: true,
    outfit: {
      type: "tshirt",
      top: "#f4f2ee",
      topShade: "#d8d4cc",
      bottom: "#2a3040",
      shoes: "#e8e8e8"
    },
    blush: false,
    yakisikli: true,
    gozAltiYok: true
  },
  {
    id: "kot724",
    name: "Yeni \xC7ocuk",
    role: "7/24 B18: gen\xE7 erkek (kullan\u0131c\u0131n\u0131n verdi\u011Fi foto tarz\u0131nda: ortadan ayr\u0131k perde sa\xE7, a\xE7\u0131k kot ceket, fitilli beyaz atlet, kal\u0131n g\xFCm\xFC\u015F zincir, siyah kemer, a\xE7\u0131k kot pantolon); 20'ler",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#f0caa8",
    skinShade: "#d8ac88",
    iris: "#3a2618",
    hair: {
      style: "ortaAyrik",
      color: "#221a17",
      shade: "#120d0b"
    },
    outfit: {
      type: "kotCeket",
      top: "#5f84ac",
      topShade: "#476a90",
      bottom: "#7d9fc4",
      shoes: "#efefec",
      accent: "#f3f1ea"
    },
    zincir: "#d8dde2",
    blush: false,
    yuzSekli: "net",
    kalinKas: true,
    dolgunDudak: true,
    yakisikli: true,
    boy: 1.04
  },
  {
    id: "kot724b",
    name: "Meri\xE7",
    role: "7/24 B18: Meri\xE7 (gen\xE7 erkek; \u0131slak per\xE7emli d\xFCz sa\xE7, a\u011F\u0131r g\xF6z kapaklar\u0131, kal\u0131n d\xFCz ka\u015Flar, dudak yay\u0131; a\xE7\u0131k kot ceket, fitilli beyaz atlet, kal\u0131n g\xFCm\xFC\u015F zincir, siyah kemer, a\xE7\u0131k kot pantolon)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#f2cfb2",
    skinShade: "#dbb092",
    iris: "#2c1c12",
    hair: {
      style: "islakPercem",
      color: "#1e1714",
      shade: "#0f0b09"
    },
    outfit: {
      type: "kotCeket",
      top: "#5f84ac",
      topShade: "#476a90",
      bottom: "#7d9fc4",
      shoes: "#efefec",
      accent: "#f3f1ea"
    },
    zincir: "#d8dde2",
    blush: false,
    yuzSekli: "net",
    kalinKas: true,
    dolgunDudak: true,
    yakisikli: true,
    boy: 1.04,
    agirKapak: true,
    gercekci: false,
    keskinCene: false,
    dudakYay: true
  },
  {
    id: "hijab724",
    name: "Deniz",
    role: "7/24 B18: \xFCnl\xFC influencer/\u015Fark\u0131c\u0131, manken; zarif kombin: beyaz drapeli \xFCst + pudra pileli maksi etek, desenli ipek e\u015Farp",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f8e1d4",
    skinShade: "#ecc2b0",
    iris: "#7d98a8",
    hair: {
      style: "hijab",
      color: "#f8f6f2",
      shade: "#dcd6ce"
    },
    outfit: {
      type: "maksiEtek",
      top: "#f7f5f1",
      topShade: "#dedad2",
      bottom: "#f6cfc4",
      shoes: "#f4f2ee",
      accent: "#d8b060"
    },
    basortu: {
      stil: "ipek",
      kenar: "#f2b4ac"
    },
    blush: true,
    cil: "#c88664",
    kasRenk: "#b9805e",
    dolgunDudak: true,
    dudakRenk: [
      "#c8505e",
      "#dc6a74"
    ],
    zarif: true,
    gozAltiYok: true,
    boy: 1.07,
    allikK: 0.75
  },
  {
    id: "hijab724_spor",
    name: "Deniz",
    role: "7/24 B18: ayn\u0131 k\u0131z, spor kombin (bordo spor ba\u015F\xF6rt\xFCs\xFC + dik yakal\u0131 fermuarl\u0131 \xFCst)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f8e1d4",
    skinShade: "#ecc2b0",
    iris: "#7d98a8",
    hair: {
      style: "hijab",
      color: "#7c1a32",
      shade: "#5a0f22"
    },
    outfit: {
      type: "tracksuit",
      top: "#6e1429",
      topShade: "#520c1d",
      bottom: "#2a2228",
      shoes: "#f2f0ec",
      accent: "#f2f0ec"
    },
    basortu: {
      stil: "spor",
      bant: "#6a1228",
      cicek: "#fbfaf6"
    },
    dikYaka: true,
    blush: true,
    cil: "#c88664",
    kasRenk: "#b9805e",
    dolgunDudak: true,
    dudakRenk: [
      "#c8505e",
      "#dc6a74"
    ],
    zarif: true,
    yuzSekli: "net",
    gozAltiYok: true,
    boy: 1.07
  },
  {
    id: "gozluk724",
    name: "Eray",
    role: "7/24 B18: \xFCnl\xFC yay\u0131nc\u0131; k\u0131sa soluk yanl\u0131 geriye taranm\u0131\u015F sa\xE7 (a\xE7\u0131k \u015Fakak), yuvarlak ince tel g\xF6zl\xFCk, k\u0131sa dolgun sakal, siyah ti\u015F\xF6rt + kal\u0131n alt\u0131n K\xFCba zinciri",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#eec6a6",
    skinShade: "#d9a884",
    iris: "#3a2416",
    hair: {
      style: "geriTarama",
      color: "#2a1e17",
      shade: "#120c08"
    },
    outfit: {
      type: "tshirt",
      top: "#1d1d20",
      topShade: "#0e0e10",
      bottom: "#1a1a1c",
      shoes: "#f0efec"
    },
    facialHair: "dolgunSakal",
    sakalRenk: "#1f1611",
    glasses: "#a08a66",
    kalinKas: true,
    agirKapak: true,
    blush: false,
    dolgunDudak: true,
    gozlukStil: "yuvarlak",
    zincirKalin: "#e0b84a",
    kasRenk: "#1c1410",
    genisBurun: true,
    yuzSekli: "dolgun"
  },
  {
    id: "gozluk724_rakun",
    name: "Eray",
    role: "gozluk724, omzunda rakunla",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#eec6a6",
    skinShade: "#d9a884",
    iris: "#3a2416",
    hair: {
      style: "geriTarama",
      color: "#2a1e17",
      shade: "#120c08"
    },
    outfit: {
      type: "tshirt",
      top: "#1d1d20",
      topShade: "#0e0e10",
      bottom: "#1a1a1c",
      shoes: "#f0efec"
    },
    facialHair: "dolgunSakal",
    sakalRenk: "#1f1611",
    glasses: "#a08a66",
    kalinKas: true,
    agirKapak: true,
    blush: false,
    dolgunDudak: true,
    gozlukStil: "yuvarlak",
    zincirKalin: "#e0b84a",
    kasRenk: "#1c1410",
    genisBurun: true,
    yuzSekli: "dolgun",
    omuzRakun: true
  },
  {
    id: "ece_hasta20",
    name: "Ece",
    role: "7/24 B20 (final): ger\xE7ek Ece, 7. Servis Oda 24 hastas\u0131; B1 Ece y\xFCz\xFC + sivilce, at kuyru\u011Fu, a\xE7\u0131k mavi hasta pijamas\u0131 + \xF6nl\xFCk, bileklik",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "ponytail",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#eeeeea"
    },
    blush: false,
    sivilce: true,
    hastaOnlugu: "#b2cadb",
    bileklik: true
  },
  {
    id: "ece_hasta20_yelek",
    name: "Ece",
    role: "7/24 B20: Ece gece canland\u0131rmalar\u0131nda: hasta pijamas\u0131 \xFCst\xFCnde babas\u0131n\u0131n turuncu yele\u011Fi (isimlik SABR\u0130)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "ponytail",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "tshirt",
      top: "#a9c4d6",
      topShade: "#8aa8bc",
      bottom: "#a9c4d6",
      shoes: "#eeeeea"
    },
    isimlik: "SABR\u0130",
    blush: false,
    sivilce: true,
    hastaOnlugu: "#b2cadb",
    bileklik: true,
    yelek: "#e8701a",
    yelekEski: true
  },
  {
    id: "ece_cocuk20",
    name: "Ece (8)",
    role: "7/24 B20: 13 y\u0131l \xF6nce k\xFC\xE7\xFCk Ece (8); hardal h\u0131rka (B1 kaza\u011F\u0131n\u0131n \xE7ocukluk kar\u015F\u0131l\u0131\u011F\u0131), at kuyru\u011Fu",
    voice: "cocuk_kiz",
    gender: "f",
    age: "child",
    build: "slim",
    skin: "#f0c8a8",
    skinShade: "#dcac88",
    iris: "#5a3a26",
    hair: {
      style: "ponytail",
      color: "#3a2418",
      shade: "#5a3a28"
    },
    outfit: {
      type: "sweater",
      top: "#c8902a",
      topShade: "#a8741a",
      bottom: "#4a5a7a",
      shoes: "#e8e4dc",
      accent: "#f4ead0"
    },
    blush: true
  },
  {
    id: "anne_elbise20",
    name: "Anne",
    role: "7/24 B20: Ece'nin annesi 13 y\u0131l \xF6nce (30'lar), solgun; toz mavisi elbise (ba\u015Fucu foto\u011Fraf\u0131 + r\xFCya + vezne ayn\u0131 elbise)",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#eec4a2",
    skinShade: "#d8a884",
    iris: "#4a2e1e",
    hair: {
      style: "bob",
      color: "#4a3022",
      shade: "#6a4a36"
    },
    outfit: {
      type: "dress",
      top: "#7f9ab8",
      topShade: "#647e9c",
      bottom: "#7f9ab8",
      shoes: "#5a4a3a",
      accent: "#e8dcc8"
    },
    earrings: "#d8b860",
    blush: false,
    mole: true,
    gozAlti: true
  },
  {
    id: "sabri_yasli20",
    name: "Baba (Sabri)",
    role: "7/24 B20: Ece'nin babas\u0131 (ger\xE7ek Sabri), ayya\u015F, y\u0131pranm\u0131\u015F palto, uzam\u0131\u015F sakal, k\u0131zar\u0131k y\xFCz",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "heavy",
    skin: "#d8a47c",
    skinShade: "#c08a64",
    iris: "#2a1a10",
    hair: {
      style: "balding",
      color: "#9a948c",
      shade: "#7a746c"
    },
    facialHair: "stubble",
    outfit: {
      type: "coat",
      top: "#4a443c",
      topShade: "#36312a",
      bottom: "#3a3530",
      shoes: "#2a1a10",
      accent: "#8a8478"
    },
    blush: true,
    sakalRenk: "#8a847c",
    gozAlti: true
  },
  {
    id: "deniz_dr20",
    name: "Dr. Deniz",
    role: "7/24 B20: Deniz ger\xE7ekte Ece'nin psikiyatristi; bug\xFCn tayini \xE7\u0131kt\u0131, son g\xFCn\xFC. Beyaz \xF6nl\xFCk, sade mat e\u015Farp, yorgun g\xF6z alt\u0131",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "slim",
    skin: "#f8e1d4",
    skinShade: "#ecc2b0",
    iris: "#7d98a8",
    hair: {
      style: "hijab",
      color: "#9aa8b4",
      shade: "#7a8894"
    },
    outfit: {
      type: "labcoat",
      top: "#f4f4f0",
      topShade: "#d8dad4",
      bottom: "#6a7a8a",
      shoes: "#e8e4dc",
      accent: "#8aa0b0"
    },
    basortu: {
      stil: "ipek",
      kenar: "#b8c4cc"
    },
    blush: true,
    cil: "#c88664",
    kasRenk: "#b9805e",
    dolgunDudak: true,
    dudakRenk: [
      "#c8505e",
      "#dc6a74"
    ],
    zarif: true,
    gozAltiYok: false,
    boy: 1.07,
    allikK: 0.35,
    isimlik: "DR. DEN\u0130Z",
    gozAlti: true
  },
  {
    id: "meric_dr20",
    name: "Dr. Meri\xE7",
    role: "7/24 B20: Meri\xE7 ger\xE7ekte Deniz'in yerine gelen gen\xE7 psikiyatrist; beyaz \xF6nl\xFCk, alt\u0131nda a\xE7\u0131k mavi g\xF6mlek",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "slim",
    skin: "#f2cfb2",
    skinShade: "#dbb092",
    iris: "#2c1c12",
    hair: {
      style: "islakPercem",
      color: "#1e1714",
      shade: "#0f0b09"
    },
    outfit: {
      type: "labcoat",
      top: "#f4f4f0",
      topShade: "#d8dad4",
      bottom: "#4a5a6e",
      shoes: "#2a2420",
      accent: "#8ab0d0"
    },
    blush: false,
    yuzSekli: "net",
    kalinKas: true,
    dolgunDudak: true,
    yakisikli: true,
    boy: 1.04,
    agirKapak: true,
    gercekci: false,
    keskinCene: false,
    dudakYay: true,
    isimlik: "DR. MER\u0130\xC7"
  },
  {
    id: "bahcivan20",
    name: "Bah\xE7\u0131van",
    role: "7/24 B20: hastanenin ya\u015Fl\u0131 bah\xE7\u0131van\u0131 (Alman g\xF6\xE7meni), kasket, k\u0131sa beyaz sakal, ye\u015Fil i\u015F ceketi, g\xF6zl\xFCk; d\xFCzen merakl\u0131s\u0131",
    voice: "erkek",
    gender: "m",
    age: "old",
    build: "normal",
    skin: "#e4c0a0",
    skinShade: "#c8a080",
    iris: "#5a7a9a",
    hair: {
      style: "shortMale",
      color: "#d8d4cc",
      shade: "#b8b4ac"
    },
    facialHair: "kisaSakal",
    sakalRenk: "#e0dcd4",
    outfit: {
      type: "coat",
      top: "#4a5a3a",
      topShade: "#3a4a2c",
      bottom: "#5a5040",
      shoes: "#3a2a1a",
      accent: "#8a7a5a"
    },
    sapka: {
      renk: "#5a5a4a",
      bant: "#3a3a2e"
    },
    glasses: "#3a3a3a",
    blush: false
  },
  {
    id: "hemsire20",
    name: "N\xF6bet\xE7i hem\u015Fire",
    role: "7/24 B20: gece n\xF6bet\xE7i hem\u015Fire (~45), petrol ye\u015Fili forma, topuz, g\xF6zl\xFCk zinciri; \u015Fefkatli ama yorgun",
    voice: "kadin",
    gender: "f",
    age: "adult",
    build: "normal",
    skin: "#eac2a2",
    skinShade: "#d2a482",
    iris: "#4a3020",
    hair: {
      style: "bun",
      color: "#5a4034",
      shade: "#8a7468"
    },
    outfit: {
      type: "tshirt",
      top: "#2e6a6a",
      topShade: "#1e5252",
      bottom: "#2e6a6a",
      shoes: "#f2f2ee"
    },
    gozlukZinciri: "#c8b878",
    glasses: "#4a3a2a",
    gozAlti: true,
    isimlik: "HEM\u015E\u0130RE",
    blush: false
  },
  {
    id: "yasli_hasta20",
    name: "Ya\u015Fl\u0131 hasta",
    role: "7/24 B20: ko\u011Fu\u015Ftaki ya\u015Fl\u0131 kad\u0131n hasta; uzun \u0131slak k\u0131r-siyah sa\xE7 y\xFCz\xFCne d\xFC\u015Fm\xFC\u015F (B17 Samara e\u015Fle\u015Fmesi), hasta \xF6nl\xFC\u011F\xFC",
    voice: "kadin",
    gender: "f",
    age: "old",
    build: "slim",
    skin: "#dcc0a8",
    skinShade: "#c0a088",
    iris: "#3a2a20",
    hair: {
      style: "longStraight",
      color: "#3a3634",
      shade: "#8a8680"
    },
    outfit: {
      type: "tshirt",
      top: "#c8d4dc",
      topShade: "#a8b4bc",
      bottom: "#c8d4dc",
      shoes: "#e8e8e4"
    },
    hastaOnlugu: "#c8d6e0",
    blush: false,
    gozAlti: true
  },
  {
    id: "mert_hasta20",
    name: "Mert",
    role: "7/24 B20: ger\xE7ek Mert, ayn\u0131 serviste hasta; pijama \xFCst\xFCnde lacivert h\u0131rka (bankta kalan h\u0131rka)",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#f0c8a4",
    skinShade: "#d8ac84",
    iris: "#3f8fd8",
    hair: {
      style: "daginik",
      color: "#7a5434",
      shade: "#5a3a22"
    },
    outfit: {
      type: "cardigan",
      top: "#24304a",
      topShade: "#18223a",
      bottom: "#a9c4d6",
      shoes: "#eeeeea",
      accent: "#a9c4d6"
    },
    blush: false,
    bileklik: true
  },
  {
    id: "vezne20",
    name: "Vezne g\xF6revlisi",
    role: "7/24 B20: 13 y\u0131l \xF6nce hastane veznesindeki g\xF6revli; k\u0131sa sa\xE7, g\xF6zl\xFCk, gri yelek",
    voice: "erkek",
    gender: "m",
    age: "adult",
    build: "normal",
    skin: "#e0b894",
    skinShade: "#c89c78",
    iris: "#3a2a1a",
    hair: {
      style: "slick",
      color: "#2a2420",
      shade: "#4a4036"
    },
    facialHair: "mustache",
    outfit: {
      type: "shirt",
      top: "#e8e8e0",
      topShade: "#c8c8c0",
      bottom: "#3a3a40",
      shoes: "#2a2a2a",
      accent: "#6a6a70"
    },
    glasses: "#2a2a2a",
    blush: false
  }
];

// ../../../dizi-studio/src/studio/cast.ts
var CAST = cast_default;
var castById = (id) => {
  const c2 = CAST.find((m) => m.id === id);
  if (!c2) throw new Error(`Bilinmeyen karakter: ${id}`);
  return c2;
};

// ../../../dizi-studio/src/studio/engine/aslan724.tsx
import { Fragment as Fragment7, jsx as jsx16, jsxs as jsxs16 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts19.tsx
import React6 from "react";

// ../../../dizi-studio/src/studio/engine/esya80.tsx
import { jsx as jsx17, jsxs as jsxs17 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/sets/hastaneGorsel.tsx
import { jsx as jsx18, jsxs as jsxs18 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/esyaHastane.tsx
import { jsx as jsx19, jsxs as jsxs19 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts16.tsx
import React5 from "react";

// ../../../dizi-studio/src/studio/sets/banyo724.tsx
import { jsx as jsx20, jsxs as jsxs20 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/sets/ev724.tsx
import { Fragment as Fragment8, jsx as jsx21, jsxs as jsxs21 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/canli.tsx
import { Fragment as Fragment9, jsx as jsx22, jsxs as jsxs22 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts13.tsx
import React4 from "react";

// ../../../dizi-studio/src/studio/sets/market724.tsx
import { jsx as jsx23, jsxs as jsxs23 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/rig/head25d.tsx
import { jsx as jsx24, jsxs as jsxs24 } from "react/jsx-runtime";
var D2R3 = Math.PI / 180;

// ../../../dizi-studio/src/studio/engine/Inserts11.tsx
import { jsx as jsx25, jsxs as jsxs25 } from "react/jsx-runtime";
var C_LINE = [[200, 50], [206, 78], [195, 102], [205, 128], [197, 152], [206, 174], [200, 200]];
var LH = [[200, 200], [186, 212], [172, 206], [160, 219], [146, 212], [132, 223], [116, 214], [98, 227], [56, 226]];
var RH = [[200, 200], [214, 210], [228, 204], [242, 219], [256, 210], [270, 223], [286, 214], [302, 229], [344, 228]];
var LJ = [[172, 206], [167, 232], [179, 250], [165, 269], [177, 290], [169, 307], [178, 324]];
var RJ = [[228, 204], [235, 231], [221, 251], [237, 272], [225, 292], [233, 309], [224, 324]];
var rev = (a2) => a2.slice().reverse();
var PARCALAR = [
  { id: "ul", poly: [[56, 46], ...C_LINE, ...LH.slice(1)], yirtik: [C_LINE, LH], hinge: [92, 150], eksen: "x", yon: -1, t0: 2.5, sure: 0.75, kop: 3.05, damla: [[150, 214, 70, 13, 0.75]] },
  { id: "ur", poly: [[200, 50], [344, 46], [344, 228], ...rev(RH).slice(1, -1), ...rev(C_LINE)], yirtik: [C_LINE, RH], hinge: [308, 150], eksen: "x", yon: 1, t0: 2.62, sure: 0.75, kop: 3.2, damla: [[246, 216, 84, 14, 0.85], [278, 172, 46, 10, 1.15]] },
  { id: "j", poly: [[172, 206], ...rev(LH.slice(0, 3)).slice(1), ...RH.slice(1, 3), ...RJ.slice(1), ...rev(LJ).slice(0, -1)], yirtik: [LH.slice(0, 3), RH.slice(0, 3), LJ, RJ], hinge: [200, 322], eksen: "y", yon: 1, t0: 2.2, sure: 0.5, kop: 2.6, damla: [[206, 244, 56, 10, 0.95]] },
  { id: "ll", poly: [[56, 226], ...rev(LH).slice(1, 7), ...LJ.slice(1), [56, 324]], yirtik: [LH.slice(2), LJ], hinge: [104, 280], eksen: "x", yon: -1, t0: 2.85, sure: 0.7, kop: 3.4, damla: [[136, 266, 60, 12, 1.05]] },
  { id: "lr", poly: [[228, 204], ...RH.slice(3), [344, 324], ...rev(RJ).slice(0, -1)], yirtik: [RH.slice(2), RJ], hinge: [296, 280], eksen: "x", yon: 1, t0: 2.98, sure: 0.7, kop: 3.55, damla: [[264, 258, 52, 11, 1.25]] }
];
var ORTA = [[200, 330], [208, 360], [194, 392], [206, 424], [192, 458], [207, 492], [195, 528], [206, 562], [194, 598], [203, 632], [197, 668]];
var GPARCA = [
  { id: "su", poly: [[-80, 330], ...ORTA.slice(0, 10), [-80, 650]], hinge: [96, 420], yon: -1, t0: 0.62, sure: 0.55, kop: 1.05, zemin: 1e3, donus: -78, yirtik: ORTA.slice(0, 10) },
  { id: "sgu", poly: [[480, 330], [480, 650], ...rev(ORTA.slice(0, 10))], hinge: [304, 420], yon: 1, t0: 0.68, sure: 0.55, kop: 1.12, zemin: 1e3, donus: 82, yirtik: ORTA.slice(0, 10) },
  { id: "sa", poly: [[-80, 650], ...ORTA.slice(9), [200, 1060], [-80, 1060]], hinge: [160, 1e3], yon: -1, t0: 1, sure: 0.5, kop: 1.35, zemin: 1e3, donus: -60, yirtik: ORTA.slice(9) },
  { id: "sga", poly: [[480, 650], [480, 1060], [200, 1060], ...rev(ORTA.slice(9))], hinge: [240, 1e3], yon: 1, t0: 1.05, sure: 0.5, kop: 1.4, zemin: 1e3, donus: 64, yirtik: ORTA.slice(9) }
];

// bos.js
var loadFont = () => ({ fontFamily: "Barlow" });

// ../../../dizi-studio/src/dizi/fonts.ts
var LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
var LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
var SANS = "DiziSans";
var SERIF = "DiziSerif";
var face = (family, file, weight, style, unicodeRange) => loadFont({ family, url: staticFile(`fonts/${file}`), weight, style, unicodeRange });
face(SANS, "nunito-latin-800-normal.woff2", "800", "normal", LATIN);
face(SANS, "nunito-latin-ext-800-normal.woff2", "800", "normal", LATIN_EXT);
face(SANS, "nunito-latin-900-normal.woff2", "900", "normal", LATIN);
face(SANS, "nunito-latin-ext-900-normal.woff2", "900", "normal", LATIN_EXT);
face(SANS, "nunito-latin-900-italic.woff2", "900", "italic", LATIN);
face(SANS, "nunito-latin-ext-900-italic.woff2", "900", "italic", LATIN_EXT);
face(SERIF, "playfair-display-latin-900-normal.woff2", "900", "normal", LATIN);
face(SERIF, "playfair-display-latin-ext-900-normal.woff2", "900", "normal", LATIN_EXT);

// ../../../dizi-studio/src/studio/engine/Inserts12.tsx
import { jsx as jsx26, jsxs as jsxs26 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts13.tsx
import { jsx as jsx27, jsxs as jsxs27 } from "react/jsx-runtime";
var KAYIT = [0, 300, 800, 1080].map((x) => (x - 540) / 290);
var HALI = (() => {
  const out = [];
  for (let j = 0; j < 25; j++) {
    for (let i = 0; i < 21; i++) {
      const X = -2.55 + i * 0.245 + j % 2 * 0.12 + (random2(`hx${i}-${j}`) - 0.5) * 0.08;
      const D = 0.04 + j * 0.18 + (random2(`hd${i}-${j}`) - 0.5) * 0.07;
      out.push({ X, D, r: 0.16 + random2(`hr${i}-${j}`) * 0.08, id: `${i}-${j}` });
    }
  }
  return out;
})();
var ZBOCEK = new Array(120).fill(0).map((_, i) => ({ X: -2.3 + random2(`zbx${i}`) * 4.6, D: 0.1 + random2(`zbd${i}`) * 4.2, faz: random2(`zbf${i}`) * 20, hiz: 0.6 + random2(`zbh${i}`) * 0.9, id: i }));

// ../../../dizi-studio/src/studio/engine/Inserts14.tsx
import { jsx as jsx28, jsxs as jsxs28 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts15.tsx
import { Fragment as Fragment10, jsx as jsx29, jsxs as jsxs29 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts17.tsx
import { Fragment as Fragment11, jsx as jsx30, jsxs as jsxs30 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts16.tsx
import { Fragment as Fragment12, jsx as jsx31, jsxs as jsxs31 } from "react/jsx-runtime";

// ../../../dizi-studio/src/studio/engine/Inserts19.tsx
import { Fragment as Fragment13, jsx as jsx32, jsxs as jsxs32 } from "react/jsx-runtime";
var SOL = -2.7;
var SAG = 2.7;
var BINALAR = [];
for (const side of [SOL, SAG]) {
  let z = -90;
  let i = 0;
  while (z < 90) {
    const L = 5 + 7 * random2(`bL${side}${i}`);
    const renk = ["#3a2e2a", "#2e2a2c", "#3c3430", "#2a2c30", "#433630"][Math.floor(random2(`bR${side}${i}`) * 5)];
    BINALAR.push({ x: side, z0: z, z1: z + L, h: 7 + 6 * random2(`bH${side}${i}`), renk, pencere: Math.floor(random2(`bP${side}${i}`) * 1e3) });
    z += L;
    i++;
  }
}
var LAMBALAR = [];
for (let i = 0; i < 16; i++) LAMBALAR.push({ x: i % 2 ? SAG - 0.25 : SOL + 0.25, z: -84 + i * 12 + i % 3 * 1.5 });
var Yaratik = ({ ph, t, egik = 0, seg = 0, agiz = 0, govdeEgil = 0, uzan = 0, uzanBoy = 1, gozIsik = 0, uzanSol = 0, comel = 0 }) => {
  const a2 = Math.sin(ph), b2 = Math.cos(ph);
  const sarsil = Math.sin(t * 23) * (Math.sin(t * 1.7) > 0.85 ? 0.08 : 0) + seg * 0.06 * Math.sin(t * 41);
  const DERI = "#24232a", DERI2 = "#3a3842", KENAR = "#c89060", KEMIK = "#d9d2c0";
  const eklem = (x, y, r) => /* @__PURE__ */ jsx32("circle", { cx: x, cy: y, r, fill: DERI2, stroke: "#0a090c", strokeWidth: 0.015 });
  const bacak = (s) => {
    const k = s * a2;
    const kalca = [s * 0.11, -1.8];
    const diz = [s * 0.13 - 0.2 + 0.18 * k, -1.08 + 0.06 * Math.abs(k)];
    const bilek = [s * 0.12 + 0.12 + 0.3 * k, -0.32 - 0.1 * Math.max(0, s * b2)];
    const ayak = [bilek[0] + 0.06, -0.02];
    return /* @__PURE__ */ jsxs32("g", { children: [
      /* @__PURE__ */ jsx32("path", { d: `M ${kalca[0]} ${kalca[1]} L ${diz[0]} ${diz[1]} L ${bilek[0]} ${bilek[1]} L ${ayak[0]} ${ayak[1]}`, stroke: DERI, strokeWidth: 0.07, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }),
      eklem(diz[0], diz[1], 0.05),
      eklem(bilek[0], bilek[1], 0.04),
      [-1, 0, 1].map((i) => /* @__PURE__ */ jsx32("path", { d: `M ${ayak[0]} ${ayak[1]} l ${0.12 + 0.03 * i} ${0.015 * i}`, stroke: DERI, strokeWidth: 0.02, strokeLinecap: "round" }, i))
    ] });
  };
  const kol = (s) => {
    const k = -s * a2;
    const omuz = [s * 0.21, -2.82];
    const e1 = [s * 0.4 + 0.08 * k, -2.25];
    const e2 = [s * 0.33 + 0.16 * k, -1.55];
    const bilek = [s * 0.42 + 0.24 * k, -0.85];
    const parmak = [0, 1, 2, 3, 4].map((i) => {
      const ux = s * (-0.05 + i * 0.035), uy = 0.78 - Math.abs(i - 2) * 0.05;
      return `M ${bilek[0]} ${bilek[1]} q ${ux * 0.5} ${uy * 0.5} ${ux} ${uy}`;
    }).join(" ");
    const ua = s > 0 ? uzan : uzanSol;
    return /* @__PURE__ */ jsxs32("g", { transform: ua ? `rotate(${ua} ${omuz[0]} ${omuz[1]}) translate(${omuz[0]} ${omuz[1]}) scale(1 ${s > 0 ? uzanBoy : 1}) translate(${-omuz[0]} ${-omuz[1]})` : void 0, children: [
      /* @__PURE__ */ jsx32("path", { d: `M ${omuz[0]} ${omuz[1]} L ${e1[0]} ${e1[1]} L ${e2[0]} ${e2[1]} L ${bilek[0]} ${bilek[1]}`, stroke: DERI, strokeWidth: 0.055, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }),
      eklem(e1[0], e1[1], 0.04),
      eklem(e2[0], e2[1], 0.035),
      /* @__PURE__ */ jsx32("path", { d: parmak, stroke: "#121116", strokeWidth: 0.022, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx32("path", { d: parmak, stroke: KEMIK, strokeWidth: 6e-3, fill: "none", strokeLinecap: "round", opacity: 0.5 })
    ] });
  };
  const ac = Math.max(0, Math.min(2.6, agiz));
  return /* @__PURE__ */ jsxs32("g", { children: [
    /* @__PURE__ */ jsx32("ellipse", { cx: 0, cy: 0, rx: 0.7, ry: 0.09, fill: "#000", opacity: 0.5 }),
    /* @__PURE__ */ jsxs32("g", { transform: comel ? `scale(${1 + 0.12 * comel} ${1 - 0.42 * comel})` : void 0, children: [
      bacak(-1),
      bacak(1)
    ] }),
    /* @__PURE__ */ jsx32("g", { transform: comel ? `translate(0 ${0.76 * comel})` : void 0, children: /* @__PURE__ */ jsxs32("g", { transform: govdeEgil || comel ? `rotate(${govdeEgil} 0 -1.8) translate(0 -1.8) scale(1 ${1 - 0.12 * comel}) translate(0 1.8)` : void 0, children: [
      /* @__PURE__ */ jsx32("path", { d: "M -0.17 -1.72 Q 0 -1.62 0.17 -1.72 L 0.13 -1.9 Q 0 -1.84 -0.13 -1.9 Z", fill: DERI2 }),
      /* @__PURE__ */ jsx32("path", { d: "M -0.14 -1.86 Q -0.26 -2.35 -0.24 -2.9 Q -0.02 -3.06 0.24 -2.9 Q 0.25 -2.35 0.13 -1.86 Q 0 -1.8 -0.14 -1.86 Z", fill: DERI, stroke: "#0a090c", strokeWidth: 0.025 }),
      [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsx32("path", { d: `M -0.21 ${-2.3 - i * 0.1} Q 0 ${-2.22 - i * 0.1} 0.2 ${-2.3 - i * 0.1}`, stroke: "#6a6470", strokeWidth: 0.016, fill: "none" }, i)),
      /* @__PURE__ */ jsx32("path", { d: "M 0 -2.92 L 0 -1.9", stroke: "#4a4852", strokeWidth: 0.012, strokeDasharray: "0.03 0.03" }),
      /* @__PURE__ */ jsx32("path", { d: "M -0.12 -2.08 q 0.12 0.05 0.24 0", stroke: "#4a4852", strokeWidth: 0.012, fill: "none" }),
      kol(-1),
      kol(1),
      [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx32("circle", { cx: 0.02 + i * 0.03, cy: -2.95 - i * 0.07, r: 0.04, fill: DERI2, stroke: "#0a090c", strokeWidth: 0.01 }, i)),
      /* @__PURE__ */ jsxs32("g", { transform: `translate(${0.16 + sarsil + egik * 4e-3} -3.5) rotate(${10 + 30 * sarsil + egik}) scale(1.4)`, children: [
        /* @__PURE__ */ jsx32("path", { d: "M -0.18 0.3 Q -0.26 -0.05 -0.17 -0.38 Q 0 -0.52 0.17 -0.38 Q 0.26 -0.05 0.18 0.3 Q 0 0.44 -0.18 0.3 Z", fill: KEMIK, stroke: "#2a2420", strokeWidth: 0.02 }),
        /* @__PURE__ */ jsx32("path", { d: "M -0.14 -0.3 l 0.04 0.08 l -0.02 0.07 M 0.15 -0.18 l -0.05 0.06 l 0.02 0.08 M -0.16 0.12 l 0.05 0.03 M 0.12 0.2 l -0.03 0.07", stroke: "#6a5a4a", strokeWidth: 8e-3, fill: "none" }),
        /* @__PURE__ */ jsx32("ellipse", { cx: -0.08, cy: -0.16, rx: 0.055, ry: 0.075, fill: "#050405" }),
        /* @__PURE__ */ jsx32("ellipse", { cx: 0.08, cy: -0.16, rx: 0.055, ry: 0.075, fill: "#050405" }),
        /* @__PURE__ */ jsx32("circle", { cx: -0.075, cy: -0.15, r: 7e-3, fill: "#ffefe0" }),
        /* @__PURE__ */ jsx32("circle", { cx: 0.085, cy: -0.15, r: 7e-3, fill: "#ffefe0" }),
        [[-0.12, -0.04, 0.016], [-0.09, 0, 0.012], [0.1, -0.03, 0.014], [0.13, 0.01, 0.011], [-0.13, 0.05, 0.01], [0.12, 0.07, 0.01]].map(([x, y, r], i) => /* @__PURE__ */ jsxs32("g", { children: [
          /* @__PURE__ */ jsx32("circle", { cx: x, cy: y, r, fill: "#080607" }),
          /* @__PURE__ */ jsx32("circle", { cx: x + r * 0.3, cy: y - r * 0.3, r: r * 0.3, fill: "#e8dccc" })
        ] }, i)),
        gozIsik > 0.01 ? [[-0.12, -0.04, 0.016], [-0.09, 0, 0.012], [0.1, -0.03, 0.014], [0.13, 0.01, 0.011], [-0.13, 0.05, 0.01], [0.12, 0.07, 0.01], [-0.08, -0.16, 0.03], [0.08, -0.16, 0.03]].map(([x, y, r], i) => /* @__PURE__ */ jsxs32("g", { opacity: gozIsik, children: [
          /* @__PURE__ */ jsx32("circle", { cx: x, cy: y, r: r * 2.6, fill: "#ffcf60", opacity: 0.35 }),
          /* @__PURE__ */ jsx32("circle", { cx: x, cy: y, r: r * 0.9, fill: "#fff0b0" })
        ] }, `gi${i}`)) : null,
        /* @__PURE__ */ jsx32("path", { d: `M 0 -0.34 Q ${0.01 + 0.1 * ac} 0 0 0.4 Q ${-0.01 - 0.1 * ac} 0 0 -0.34 Z`, fill: "#24060a", stroke: "#120304", strokeWidth: 0.01 }),
        ac > 0.05 ? /* @__PURE__ */ jsx32("path", { d: `M 0 -0.2 Q ${0.05 * ac} 0.03 0 0.28 Q ${-0.05 * ac} 0.03 0 -0.2 Z`, fill: "#6a0c16", opacity: 0.8 }) : null,
        new Array(12).fill(0).map((_, i) => {
          const y = -0.28 + i * 0.055, gen = Math.sin((y + 0.34) / 0.74 * Math.PI) * (0.01 + 0.1 * ac);
          return /* @__PURE__ */ jsx32("path", { d: `M ${i % 2 ? gen : -gen} ${y} l ${i % 2 ? -0.035 : 0.035} 0.012`, stroke: "#f0e8d6", strokeWidth: 9e-3, strokeLinecap: "round" }, i);
        }),
        ac > 0.3 ? /* @__PURE__ */ jsx32("path", { d: `M 0.01 0.38 q 0.01 ${0.12 * ac} -0.005 ${0.22 * ac}`, stroke: "#c8d0d8", strokeWidth: 6e-3, fill: "none", opacity: 0.7 }) : null
      ] }),
      /* @__PURE__ */ jsx32("path", { d: "M 0.24 -2.9 Q 0.25 -2.35 0.13 -1.86", stroke: KENAR, strokeWidth: 0.012, opacity: 0.6, fill: "none" }),
      /* @__PURE__ */ jsx32("path", { d: "M 0.36 -3.75 Q 0.44 -3.55 0.38 -3.25", stroke: KENAR, strokeWidth: 0.012, opacity: 0.5, fill: "none" })
    ] }) })
  ] });
};

// ../../../dizi-studio/src/studio/engine/cuce724.tsx
import { jsx as jsx33, jsxs as jsxs33 } from "react/jsx-runtime";
var O2 = "#2b1d1a";
var SW6 = 4;
var CUCE_RENK = [
  { kulah: "#d8342a", kulahK: "#a82218", tunik: "#2f6fd0", tunikK: "#2050a0", pantolon: "#5a3a2a" },
  { kulah: "#2f6fd0", kulahK: "#2050a0", tunik: "#d8342a", tunikK: "#a82218", pantolon: "#3a4a2a" },
  { kulah: "#2f9e5a", kulahK: "#207a42", tunik: "#e8a628", tunikK: "#b88018", pantolon: "#4a3a5a" },
  { kulah: "#d8342a", kulahK: "#a82218", tunik: "#2f9e5a", tunikK: "#207a42", pantolon: "#5a3a2a" },
  { kulah: "#e8a628", kulahK: "#b88018", tunik: "#7a4ad0", tunikK: "#5a30a8", pantolon: "#3a3a4a" },
  { kulah: "#7a4ad0", kulahK: "#5a30a8", tunik: "#d8342a", tunikK: "#a82218", pantolon: "#3a4a2a" }
];
var TEN = "#f0c8a8";
var SAKAL = "#f4f2ec";
var SAKALK = "#d8d4cc";
var CIZME = "#3a2a22";
var Cuce = ({
  v,
  t,
  adim = 0,
  hiz = 0,
  kafa = 0,
  kol = "yan",
  kol2,
  kolK = 0,
  egil = 0
}) => {
  const R2 = CUCE_RENK[v % CUCE_RENK.length];
  const bob = hiz * 6 * Math.abs(Math.sin(adim));
  const sallan = hiz * 4 * Math.sin(adim);
  const kx = kafa * 14;
  const k1 = kol2 ?? kol, e = kolK * kolK * (3 - 2 * kolK);
  const H = {
    yan: [[-62, -86], [62, -86]],
    yukari: [[-40, -262], [40, -262]],
    sus: [[-62, -86], [4, -150]],
    uzan: [[-56, -40], [56, -40]],
    mektup: [[-62, -86], [84, -132]],
    // B13: sağ kol öne-yana uzanır, elde zarf
    parmak: [[-62, -86], [58, -236]]
    // B13: sağ kol kalkar, orta parmak (donuk gülümseme değişmez)
  };
  const h = [0, 1].map((i) => [H[kol][i][0] + (H[k1][i][0] - H[kol][i][0]) * e, H[kol][i][1] + (H[k1][i][1] - H[kol][i][1]) * e]);
  const bacak = (s) => {
    const kalk = hiz * 14 * Math.max(0, s * Math.sin(adim));
    return /* @__PURE__ */ jsxs33("g", { children: [
      /* @__PURE__ */ jsx33("path", { d: `M ${s * 20 - 14} -62 L ${s * 20 - 12} ${-20 - kalk} L ${s * 20 + 12} ${-20 - kalk} L ${s * 20 + 14} -62 Z`, fill: R2.pantolon, stroke: O2, strokeWidth: SW6, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx33("path", { d: `M ${s * 20 - 15} ${-26 - kalk} L ${s * 20 - 16} ${-8 - kalk} Q ${s * 20 - 14} ${0 - kalk} ${s * 20 + s * 6} ${0 - kalk} L ${s * 20 + s * 24} ${0 - kalk} Q ${s * 20 + s * 32} ${-2 - kalk} ${s * 20 + s * 28} ${-12 - kalk} Q ${s * 20 + s * 22} ${-18 - kalk} ${s * 20 + s * 15} ${-20 - kalk} L ${s * 20 + s * 15} ${-26 - kalk} Z`, fill: CIZME, stroke: O2, strokeWidth: SW6, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx33("path", { d: `M ${s * 20 - 8} ${-18 - kalk} q ${s * 10} -4 ${s * 22} 0`, stroke: "#ffffff", strokeWidth: 3, opacity: 0.35, fill: "none" })
    ] }, s);
  };
  const kolCiz = (i) => {
    const s = i === 0 ? -1 : 1;
    const S = [s * 46, -150];
    const [hx, hy] = h[i];
    const E = [(S[0] + hx) / 2 + s * 14, (S[1] + hy) / 2 + 6];
    const d = `M ${S[0]} ${S[1]} Q ${E[0]} ${E[1]} ${hx} ${hy}`;
    const sus = i === 1 && (kol === "sus" || k1 === "sus") && e > 0.5;
    return /* @__PURE__ */ jsxs33("g", { children: [
      /* @__PURE__ */ jsx33("path", { d, stroke: O2, strokeWidth: 30, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx33("path", { d, stroke: R2.tunik, strokeWidth: 22, fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx33("circle", { cx: hx, cy: hy, r: 13, fill: TEN, stroke: O2, strokeWidth: SW6 }),
      sus ? /* @__PURE__ */ jsx33("path", { d: `M ${hx} ${hy - 8} L ${hx} ${hy - 40}`, stroke: O2, strokeWidth: 12, strokeLinecap: "round" }) : null,
      sus ? /* @__PURE__ */ jsx33("path", { d: `M ${hx} ${hy - 8} L ${hx} ${hy - 40}`, stroke: TEN, strokeWidth: 6, strokeLinecap: "round" }) : null,
      i === 1 && (kol === "mektup" || k1 === "mektup") && (k1 === "mektup" ? e > 0.4 : e < 0.6) ? /* @__PURE__ */ jsxs33("g", { transform: `translate(${hx + 4} ${hy - 6}) rotate(-12)`, children: [
        /* @__PURE__ */ jsx33("rect", { x: -6, y: -30, width: 62, height: 42, rx: 3, fill: "#f6f0e2", stroke: O2, strokeWidth: 3 }),
        /* @__PURE__ */ jsx33("path", { d: "M -6 -30 L 25 -6 L 56 -30", stroke: O2, strokeWidth: 2.5, fill: "none" }),
        /* @__PURE__ */ jsx33("circle", { cx: 25, cy: -6, r: 6, fill: "#a82218", stroke: O2, strokeWidth: 2 })
      ] }) : null,
      i === 1 && (kol === "parmak" || k1 === "parmak") && (k1 === "parmak" ? e > 0.5 : e < 0.5) ? /* @__PURE__ */ jsxs33("g", { children: [
        /* @__PURE__ */ jsx33("path", { d: `M ${hx} ${hy - 6} L ${hx} ${hy - 44}`, stroke: O2, strokeWidth: 13, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx33("path", { d: `M ${hx} ${hy - 6} L ${hx} ${hy - 44}`, stroke: TEN, strokeWidth: 7, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx33("path", { d: `M ${hx - 12} ${hy - 4} q 4 -8 8 0 M ${hx + 4} ${hy - 4} q 4 -8 8 0`, stroke: O2, strokeWidth: 2.5, fill: "none" })
      ] }) : null
    ] }, `k${i}`);
  };
  return /* @__PURE__ */ jsxs33("g", { transform: `translate(${sallan} ${-bob}) rotate(${egil} 0 -40)`, children: [
    /* @__PURE__ */ jsx33("ellipse", { cx: 0, cy: bob + 2, rx: 52, ry: 9, fill: "#000", opacity: 0.22 }),
    bacak(-1),
    bacak(1),
    /* @__PURE__ */ jsx33("path", { d: "M -50 -60 Q -58 -120 -40 -158 L 40 -158 Q 58 -120 50 -60 Q 0 -48 -50 -60 Z", fill: R2.tunik, stroke: O2, strokeWidth: SW6, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx33("path", { d: "M 26 -150 Q 46 -112 40 -66", stroke: R2.tunikK, strokeWidth: 12, fill: "none", opacity: 0.6, strokeLinecap: "round" }),
    /* @__PURE__ */ jsx33("path", { d: "M -49 -84 Q 0 -74 49 -84 L 50 -70 Q 0 -60 -50 -70 Z", fill: "#2a1e18", stroke: O2, strokeWidth: 3 }),
    /* @__PURE__ */ jsx33("rect", { x: -10, y: -84, width: 20, height: 16, rx: 3, fill: "#e8c040", stroke: O2, strokeWidth: 3 }),
    kol === "sus" || k1 === "sus" ? kolCiz(0) : null,
    /* @__PURE__ */ jsxs33("g", { transform: `translate(0 0)`, children: [
      /* @__PURE__ */ jsx33("ellipse", { cx: 0, cy: -182, rx: 36, ry: 32, fill: TEN, stroke: O2, strokeWidth: SW6 }),
      /* @__PURE__ */ jsx33("path", { d: `M ${-36 + kx * 0.3} -190 Q ${-46 + kx * 0.3} -128 ${kx * 0.5} -104 Q ${46 + kx * 0.3} -128 ${36 + kx * 0.3} -190 Q ${kx * 0.4} -170 ${-36 + kx * 0.3} -190 Z`, fill: SAKAL, stroke: O2, strokeWidth: SW6, strokeLinejoin: "round" }),
      [-18, -6, 6, 18].map((x, i) => /* @__PURE__ */ jsx33("path", { d: `M ${x + kx * 0.4} -168 q 4 24 ${x * 0.1} 44`, stroke: SAKALK, strokeWidth: 3, fill: "none" }, i)),
      /* @__PURE__ */ jsx33("path", { d: `M ${-22 + kx} -182 Q ${-10 + kx} -174 ${kx} -182 Q ${10 + kx} -174 ${22 + kx} -182 Q ${10 + kx} -168 ${kx} -176 Q ${-10 + kx} -168 ${-22 + kx} -182 Z`, fill: SAKAL, stroke: O2, strokeWidth: 3 }),
      /* @__PURE__ */ jsx33("ellipse", { cx: kx, cy: -184, rx: 11, ry: 9, fill: "#e88a7a", stroke: O2, strokeWidth: 3 }),
      /* @__PURE__ */ jsx33("ellipse", { cx: kx - 3, cy: -187, rx: 3.5, ry: 2.5, fill: "#fff", opacity: 0.8 }),
      [-1, 1].map((s) => /* @__PURE__ */ jsxs33("g", { children: [
        /* @__PURE__ */ jsx33("path", { d: `M ${s * 15 + kx - 8} -194 Q ${s * 15 + kx} -203 ${s * 15 + kx + 8} -194`, stroke: O2, strokeWidth: 4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ jsx33("ellipse", { cx: s * 22 + kx, cy: -186, rx: 7, ry: 4.5, fill: "#ff8a8a", opacity: 0.55 })
      ] }, s)),
      /* @__PURE__ */ jsx33("path", { d: `M -38 -206 Q -30 -260 ${8 + kx * 0.2} -310 Q ${26 + kx * 0.2} -322 ${30 + kx * 0.2} -306 Q 30 -250 38 -206 Q 0 -198 -38 -206 Z`, fill: R2.kulah, stroke: O2, strokeWidth: SW6, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx33("path", { d: `M -38 -206 Q 0 -198 38 -206 L 40 -215 Q 0 -207 -40 -215 Z`, fill: R2.kulahK, stroke: O2, strokeWidth: 3 }),
      /* @__PURE__ */ jsx33("path", { d: "M -22 -224 Q -16 -266 2 -292", stroke: "#ffffff", strokeWidth: 5, opacity: 0.4, fill: "none", strokeLinecap: "round" })
    ] }),
    kolCiz(1),
    kol === "sus" || k1 === "sus" ? null : kolCiz(0),
    /* @__PURE__ */ jsx33("path", { d: "M -36 -140 Q -42 -110 -36 -80", stroke: "#ffffff", strokeWidth: 6, opacity: 0.35, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx33("path", { d: "M 30 -150 l -6 12 l 4 8 l -5 10", stroke: O2, strokeWidth: 1.6, opacity: 0.5, fill: "none" }),
    t < -1 ? null : null
  ] });
};

// ../../../dizi-studio/src/studio/engine/guvercin724.tsx
import React7 from "react";
import { Fragment as Fragment14, jsx as jsx34, jsxs as jsxs34 } from "react/jsx-runtime";
var O3 = "#2b1d1a";
var CK = React7.createContext(1);
var SW7 = 4;
var R = {
  govde: "#7a879c",
  govdeA: "#9aa6b8",
  govdeK: "#5b677d",
  govdeKK: "#4a5468",
  isik: "#c3ccd8",
  bas: "#6f7c92",
  basA: "#8e9ab0",
  kanat: "#66738a",
  kanatA: "#7d8aa0",
  kanatK: "#4d586d",
  ucTuy: "#3f4859",
  bant: "#1f2229",
  ten: "#e3ab86",
  tenK: "#c58a64",
  tenKK: "#a8704e",
  tenA: "#f1c6a4",
  kil: "#5a3a2a",
  tirnak: "#f4dccb",
  dudak: "#d27c76",
  dudakUst: "#bd6660",
  dudakA: "#eca59b",
  dudakP: "#fff3ec",
  dudakK: "#9c4f4a",
  ic: "#45151a",
  dil: "#cf6668",
  dis: "#fbf7ef",
  gaga: "#363840",
  gagaA: "#5d606a",
  cere: "#eeebe5",
  cereK: "#cfc9bf",
  iris: "#e9772c",
  irisA: "#f8b24a",
  irisK: "#b8401e",
  halka: "#d7d0c8",
  yesil: "#2fa58a",
  mor: "#8a5cc0"
};
var POZ = {
  karin: { sag: { h: [96, -330], a: 196, tip: "duz" }, sol: { h: [-96, -330], a: -16, tip: "duz" } },
  yan: { sag: { h: [268, -250], a: 94, tip: "duz" }, sol: { h: [-268, -250], a: 86, tip: "duz" } },
  isaret: { sag: { h: [318, -580], a: -58, tip: "isaret" }, sol: { h: [-96, -330], a: -16, tip: "duz" } },
  salla: { sag: { h: [322, -690], a: -94, tip: "acik" }, sol: { h: [-268, -250], a: 86, tip: "duz" } },
  agiz: { sag: { h: [78, -708], a: 186, tip: "duz" }, sol: { h: [-96, -330], a: -16, tip: "duz" } },
  // B10: eller arkada kenetli (emekli amca), kenara tutunma, boyun tüyü düzeltme, "ta-da", paraşüt, tekmeyle savrulma
  arka: { sag: { h: [60, -372], a: 186, tip: "duz" }, sol: { h: [-60, -372], a: -6, tip: "duz" } },
  tutun: { sag: { h: [196, -770], a: -88, tip: "acik" }, sol: { h: [-196, -770], a: -92, tip: "acik" } },
  boyun: { sag: { h: [46, -706], a: 196, tip: "isaret" }, sol: { h: [-90, -650], a: -12, tip: "duz" } },
  tada: { sag: { h: [312, -735], a: -58, tip: "acik" }, sol: { h: [-312, -735], a: -122, tip: "acik" } },
  parasut: { sag: { h: [402, -560], a: -16, tip: "acik" }, sol: { h: [-402, -560], a: -164, tip: "acik" } },
  savrul: { sag: { h: [330, -700], a: -40, tip: "acik" }, sol: { h: [-380, -420], a: 160, tip: "acik" } }
};
var ARKADA = /* @__PURE__ */ new Set(["arka"]);
var lerp2 = (a2, b2, k) => a2 + (b2 - a2) * k;
var mixEl = (a2, b2, k) => ({ h: [lerp2(a2.h[0], b2.h[0], k), lerp2(a2.h[1], b2.h[1], k)], a: lerp2(a2.a, b2.a, k), tip: k < 0.5 ? a2.tip : b2.tip });
var ik3 = (S, H, L1, L2, yan) => {
  const dx = H[0] - S[0], dy = H[1] - S[1];
  const d = Math.max(1, Math.min(L1 + L2 - 1, Math.hypot(dx, dy)));
  const a2 = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const f = Math.atan2(dy, dx) + yan * a2;
  return [S[0] + L1 * Math.cos(f), S[1] + L1 * Math.sin(f)];
};
var uzuv = (A, B, wa, wm, wb, kasYan = 0.4) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const M = [lerp2(A[0], B[0], kasYan), lerp2(A[1], B[1], kasYan)];
  const p = (q, w, s) => `${q[0] + nx * w * s} ${q[1] + ny * w * s}`;
  return `M ${p(A, wa, 1)} Q ${p(M, wm * 1.08, 1)} ${p(B, wb, 1)} L ${p(B, wb, -1)} Q ${p(M, wm * 1.08, -1)} ${p(A, wa, -1)} Z`;
};
var Iki = ({ d, fill, sw = SW7 }) => {
  const ck = React7.useContext(CK);
  return /* @__PURE__ */ jsxs34(Fragment14, { children: [
    d.map((x, i) => /* @__PURE__ */ jsx34("path", { d: x, fill: O3, stroke: O3, strokeWidth: sw * 2 * ck, strokeLinejoin: "round" }, `o${i}`)),
    d.map((x, i) => /* @__PURE__ */ jsx34("path", { d: x, fill }, `f${i}`))
  ] });
};
var caps = (x1, y1, x2, y2, r) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * r, ny = dx / L * r;
  return `M ${x1 + nx} ${y1 + ny} L ${x2 + nx} ${y2 + ny} A ${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny} L ${x1 - nx} ${y1 - ny} A ${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};
var El2 = ({ tip, ayna }) => {
  const ck = React7.useContext(CK);
  const s = ayna ? -1 : 1;
  const F2 = tip === "acik" ? [[-19, 50, 26, 22, -0.22, 7.4], [-6, 54, 30, 24, -0.06, 7.8], [7, 53, 28, 23, 0.08, 7.6], [19, 48, 22, 18, 0.24, 6.8]] : tip === "isaret" ? [[-19, 50, 30, 26, -0.05, 7.4], [-6, 54, 14, 12, 1.9, 7.8], [7, 53, 13, 11, 2, 7.6], [19, 48, 11, 10, 2.1, 6.8]] : [[-19, 50, 25, 20, 0.35, 7.4], [-6, 54, 28, 22, 0.32, 7.8], [7, 53, 26, 21, 0.34, 7.6], [19, 48, 21, 17, 0.4, 6.8]];
  const parca = [];
  const tirnak = [];
  const bogum = [];
  F2.forEach(([y, x, l1, l2, b4, r]) => {
    const a1 = b4 * 0.35, a2 = b4;
    const x1 = x + l1 * Math.cos(a1), y1 = y + l1 * Math.sin(a1);
    const x2 = x1 + l2 * Math.cos(a2), y2 = y1 + l2 * Math.sin(a2);
    parca.push(caps(x - 4, y, x1, y1, r), caps(x1, y1, x2, y2, r * 0.92));
    tirnak.push({ x: x2 - Math.cos(a2) * r * 0.4, y: y2 - Math.sin(a2) * r * 0.4, a: a2 * 180 / Math.PI, r });
    bogum.push([x1, y1]);
  });
  const avuc = "M -4 -22 C 14 -26 40 -28 52 -24 C 58 -10 58 12 50 26 C 36 30 12 28 -4 22 Z";
  const b1 = [12, 20], b2 = [36, 40], b3 = [56, 42];
  parca.push(avuc, caps(b1[0], b1[1], b2[0], b2[1], 9.5), caps(b2[0], b2[1], b3[0], b3[1], 8.2));
  return /* @__PURE__ */ jsxs34("g", { transform: `scale(1 ${s})`, children: [
    /* @__PURE__ */ jsx34(Iki, { d: parca, fill: R.ten, sw: 3.4 }),
    /* @__PURE__ */ jsx34("path", { d: "M 0 16 C 16 22 36 24 50 20", stroke: R.tenK, strokeWidth: 5 * ck, fill: "none", opacity: 0.7, strokeLinecap: "round" }),
    bogum.map(([x, y], i) => /* @__PURE__ */ jsx34("path", { d: `M ${x - 3} ${y - 4} q 3 4 0 8`, stroke: R.tenKK, strokeWidth: 2 * ck, fill: "none", opacity: 0.7 }, i)),
    tirnak.map((n, i) => /* @__PURE__ */ jsx34("ellipse", { cx: n.x, cy: n.y, rx: n.r * 0.62, ry: n.r * 0.55, fill: R.tirnak, stroke: R.tenK, strokeWidth: 1.4 * ck, transform: `rotate(${n.a} ${n.x} ${n.y})` }, `t${i}`)),
    /* @__PURE__ */ jsx34("ellipse", { cx: b3[0] - 3, cy: b3[1], rx: 5, ry: 4.4, fill: R.tirnak, stroke: R.tenK, strokeWidth: 1.4 * ck }),
    /* @__PURE__ */ jsx34("path", { d: "M 6 -6 Q 22 -8 34 -14 M 8 6 Q 24 6 36 2", stroke: R.tenK, strokeWidth: 2 * ck, fill: "none", opacity: 0.55 }),
    /* @__PURE__ */ jsx34("path", { d: "M 2 -14 l 4 -5 M 10 -16 l 4 -5 M 18 -16 l 4 -5", stroke: R.kil, strokeWidth: 1.6 * ck, opacity: 0.5 })
  ] });
};
var AcikKanat = ({ acilma }) => {
  const ck = React7.useContext(CK);
  const yel = 0.55 + 0.45 * acilma;
  const ucT = [0, 1, 2, 3, 4, 5].map((i) => {
    const bx = 380 + i * 30, by = -34 + i * 26;
    const a2 = (-18 + i * 17 * yel) * Math.PI / 180;
    const L = 250 - i * 16;
    const tx = bx + Math.cos(a2) * L, ty = by + Math.sin(a2) * L;
    const nx = -Math.sin(a2) * 26, ny = Math.cos(a2) * 26;
    return `M ${bx - nx} ${by - ny} C ${bx + Math.cos(a2) * L * 0.5 - nx} ${by + Math.sin(a2) * L * 0.5 - ny} ${tx - nx * 0.6} ${ty - ny * 0.6} ${tx} ${ty} C ${tx + nx * 0.5} ${ty + ny * 0.5} ${bx + Math.cos(a2) * L * 0.5 + nx} ${by + Math.sin(a2) * L * 0.5 + ny} ${bx + nx} ${by + ny} Z`;
  });
  const ikT = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const bx = 40 + i * 52, by = 70 + i * 4;
    const L = 150 - i * 6;
    return `M ${bx - 28} ${by - 20} C ${bx - 30} ${by + L * 0.5} ${bx - 12} ${by + L} ${bx + 2} ${by + L} C ${bx + 18} ${by + L} ${bx + 30} ${by + L * 0.5} ${bx + 28} ${by - 20} Z`;
  });
  const ortu = "M -10 -60 C 120 -120 330 -110 460 -50 C 520 -20 520 30 470 60 C 330 110 150 120 -10 110 Z";
  return /* @__PURE__ */ jsxs34("g", { children: [
    ucT.map((d, i) => /* @__PURE__ */ jsx34("path", { d, fill: i % 2 ? R.ucTuy : "#475163", stroke: O3, strokeWidth: 3.2 * ck, strokeLinejoin: "round" }, `u${i}`)),
    ikT.map((d, i) => /* @__PURE__ */ jsx34("path", { d, fill: i % 2 ? R.kanatK : "#5a667b", stroke: O3, strokeWidth: 3 * ck, strokeLinejoin: "round" }, `i${i}`)),
    /* @__PURE__ */ jsx34("path", { d: "M 30 150 C 140 170 260 178 350 176 L 352 204 C 250 206 130 200 26 178 Z", fill: R.bant }),
    /* @__PURE__ */ jsx34("path", { d: "M 40 196 C 150 212 250 218 330 216 L 326 236 C 240 238 140 232 44 218 Z", fill: R.bant, opacity: 0.9 }),
    /* @__PURE__ */ jsx34("path", { d: ortu, fill: R.kanat, stroke: O3, strokeWidth: SW7 * ck, strokeLinejoin: "round" }),
    [[-40, 6], [0, 7], [40, 6], [80, 5]].map(([y, n], r) => Array.from({ length: n }).map((_, c2) => {
      const x = 40 + c2 * 62 + r * 14;
      return /* @__PURE__ */ jsx34("path", { d: `M ${x - 26} ${y} Q ${x} ${y + 26} ${x + 26} ${y}`, stroke: R.kanatK, strokeWidth: 2.4 * ck, fill: "none", opacity: 0.7 }, `${r}${c2}`);
    })),
    /* @__PURE__ */ jsx34("path", { d: "M 10 -70 C 150 -118 330 -104 450 -56", stroke: R.kanatA, strokeWidth: 7 * ck, fill: "none", opacity: 0.8, strokeLinecap: "round" })
  ] });
};
var Dudak2 = ({ v, kose, uid }) => {
  const ck = React7.useContext(CK);
  const sh = {
    X: { w: 1, h: 0 },
    M: { w: 0.95, h: 0 },
    A: { w: 0.92, h: 46, dis: true, dil: true },
    E: { w: 1.02, h: 24, dis: true },
    I: { w: 1.05, h: 14, dis: true },
    O: { w: 0.68, h: 34, dil: true },
    U: { w: 0.54, h: 18 },
    F: { w: 0.97, h: 10, f: true },
    L: { w: 0.95, h: 18, dis: true, dil: true }
  };
  const s = sh[v ?? "X"];
  const W = 104 * s.w, h = s.h;
  const u = h * 0.3, d = h * 0.7;
  const kY = -kose * 9;
  const kal = 1 + (1 - s.w) * 0.9;
  const UT = 32 * kal, LT = 44 * kal;
  const L = -W, Rr = W;
  const ustUst = `M ${L} ${kY} C ${-0.74 * W} ${-UT * 0.86 - u} ${-0.38 * W} ${-UT * 1.2 - u} ${-0.13 * W} ${-UT - u} Q 0 ${-UT * 0.7 - u} ${0.13 * W} ${-UT - u} C ${0.38 * W} ${-UT * 1.2 - u} ${0.74 * W} ${-UT * 0.86 - u} ${Rr} ${kY}`;
  const ustAlt = `C ${0.55 * W} ${5 - u * 1.3} ${-0.55 * W} ${5 - u * 1.3} ${L} ${kY}`;
  const altUst = `M ${L} ${kY} C ${-0.55 * W} ${7 + d * 1.3} ${0.55 * W} ${7 + d * 1.3} ${Rr} ${kY}`;
  const altAlt = `C ${0.8 * W} ${LT * 0.92 + d} ${0.4 * W} ${LT * 1.22 + d} 0 ${LT * 1.22 + d} C ${-0.4 * W} ${LT * 1.22 + d} ${-0.8 * W} ${LT * 0.92 + d} ${L} ${kY}`;
  const acik = h > 0.5;
  const agiz = `M ${L} ${kY} C ${-0.55 * W} ${5 - u * 1.3} ${0.55 * W} ${5 - u * 1.3} ${Rr} ${kY} C ${0.55 * W} ${7 + d * 1.3} ${-0.55 * W} ${7 + d * 1.3} ${L} ${kY} Z`;
  return /* @__PURE__ */ jsxs34("g", { children: [
    /* @__PURE__ */ jsxs34("defs", { children: [
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}ag`, children: /* @__PURE__ */ jsx34("path", { d: agiz }) }),
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}al`, children: /* @__PURE__ */ jsx34("path", { d: `${altUst} ${altAlt} Z` }) }),
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}ul`, children: /* @__PURE__ */ jsx34("path", { d: `${ustUst} ${ustAlt} Z` }) }),
      /* @__PURE__ */ jsxs34("linearGradient", { id: `${uid}dg`, x1: "0", y1: -UT - u, x2: "0", y2: 5, gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.dudak }),
        /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.dudakUst })
      ] })
    ] }),
    /* @__PURE__ */ jsx34("ellipse", { cx: 12, cy: LT * 1.2 + d + 12, rx: W * 0.86, ry: 16, fill: "#1c2030", opacity: 0.3 }),
    acik ? /* @__PURE__ */ jsxs34("g", { children: [
      /* @__PURE__ */ jsx34("path", { d: agiz, fill: R.ic }),
      /* @__PURE__ */ jsxs34("g", { clipPath: `url(#${uid}ag)`, children: [
        s.dis || s.f ? /* @__PURE__ */ jsx34("rect", { x: -W * 0.56, y: -u - 6, width: W * 1.12, height: s.f ? 14 : 16, rx: 5, fill: R.dis }) : null,
        s.dis ? /* @__PURE__ */ jsx34("path", { d: `M ${-W * 0.2} ${-u - 6} v 18 M 0 ${-u - 6} v 18 M ${W * 0.2} ${-u - 6} v 18`, stroke: "#dcd5c8", strokeWidth: 2 * ck }) : null,
        s.dil ? /* @__PURE__ */ jsx34("ellipse", { cx: 0, cy: d + 12, rx: W * 0.42, ry: 18, fill: R.dil }) : null
      ] })
    ] }) : null,
    /* @__PURE__ */ jsx34("path", { d: `${altUst} ${altAlt} Z`, fill: R.dudak, stroke: O3, strokeWidth: SW7 * ck, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsxs34("g", { clipPath: `url(#${uid}al)`, children: [
      /* @__PURE__ */ jsx34("ellipse", { cx: W * 0.18, cy: LT * 1.18 + d, rx: W * 0.95, ry: LT * 0.4, fill: R.dudakK, opacity: 0.5 }),
      /* @__PURE__ */ jsx34("ellipse", { cx: -0.2 * W, cy: LT * 0.5 + d, rx: 0.3 * W, ry: 10 * kal, fill: R.dudakA, opacity: 0.9 }),
      [-0.55, -0.32, -0.1, 0.12, 0.34, 0.56].map((k, i) => /* @__PURE__ */ jsx34("path", { d: `M ${k * W} ${LT * 0.18 + d} q ${2 + i} ${LT * 0.4} ${-1} ${LT * 0.78}`, stroke: R.dudakK, strokeWidth: 2 * ck, fill: "none", opacity: 0.45 }, i))
    ] }),
    /* @__PURE__ */ jsx34("ellipse", { cx: -0.24 * W, cy: LT * 0.44 + d, rx: 0.1 * W, ry: 4.2, fill: R.dudakP, opacity: 0.95 }),
    /* @__PURE__ */ jsx34("ellipse", { cx: -0.08 * W, cy: LT * 0.5 + d, rx: 0.035 * W, ry: 2.6, fill: R.dudakP, opacity: 0.8 }),
    s.f ? /* @__PURE__ */ jsx34("rect", { x: -W * 0.42, y: -2, width: W * 0.84, height: 12, rx: 4, fill: R.dis, stroke: O3, strokeWidth: 2.5 * ck }) : null,
    /* @__PURE__ */ jsx34("path", { d: `${ustUst} ${ustAlt} Z`, fill: `url(#${uid}dg)`, stroke: O3, strokeWidth: SW7 * ck, strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx34("g", { clipPath: `url(#${uid}ul)`, children: [-0.5, -0.25, 0.25, 0.5].map((k, i) => /* @__PURE__ */ jsx34("path", { d: `M ${k * W} ${-UT * 0.9 - u} q 2 ${UT * 0.4} 0 ${UT * 0.75}`, stroke: R.dudakK, strokeWidth: 1.8 * ck, fill: "none", opacity: 0.4 }, i)) }),
    /* @__PURE__ */ jsx34("path", { d: `M ${-0.56 * W} ${-UT * 0.52 - u} Q ${-0.3 * W} ${-UT * 0.88 - u} -10 ${-UT * 0.66 - u}`, stroke: R.dudakA, strokeWidth: 5 * ck, strokeLinecap: "round", fill: "none", opacity: 0.85 }),
    !acik ? /* @__PURE__ */ jsx34("path", { d: `M ${L + 4} ${kY} C ${-0.5 * W} ${8} ${0.5 * W} ${8} ${Rr - 4} ${kY}`, stroke: O3, strokeWidth: 3.6 * ck, fill: "none", strokeLinecap: "round" }) : null,
    /* @__PURE__ */ jsx34("path", { d: `M ${L - 5} ${kY - 10} q -7 10 0 20 M ${Rr + 5} ${kY - 10} q 7 10 0 20`, stroke: R.dudakK, strokeWidth: 2.6 * ck, fill: "none", opacity: 0.55 })
  ] });
};
var Guvercin = ({
  t,
  viseme = null,
  poz = "karin",
  poz2,
  pozK = 0,
  kapak = 0,
  kas = 0,
  bak = [0, 0],
  kose = 0,
  kizar = 0,
  bas = 0.25,
  adim = 0,
  hiz = 0,
  guruldama = 0,
  boy = 45,
  uid = "gv",
  kanat: kanatAc = 0,
  kanatAci = 20,
  kafaYat = 0,
  don = 0,
  sark = 0,
  ez = 0,
  arkadan = false,
  yaw = 0,
  elTit = 0,
  profil = 0
}) => {
  if (profil) return /* @__PURE__ */ jsx34(GuvercinProfil, { ...{ t, viseme, poz, poz2, pozK, kapak, bak, kizar, bas, adim, hiz, boy, uid, kanat: kanatAc, kanatAci, kafaYat, don, sark, ez, elTit, yon: profil > 0 ? 1 : -1 } });
  const olcek = boy / 151;
  const ck = Math.max(1, 0.65 / olcek);
  const nefes = Math.sin(t * 2 * Math.PI / 3.2);
  const gur = guruldama * Math.sin(t * 38) * 2.4;
  const yal = hiz * 14 * Math.sin(adim);
  const zipla = hiz * 10 * Math.abs(Math.sin(adim));
  const ayakSagK = hiz * 34 * Math.max(0, Math.sin(adim));
  const ayakSolK = hiz * 34 * Math.max(0, -Math.sin(adim));
  const nod = Math.sin(t * 2 * Math.PI * (hiz > 0.05 ? 2 : 0.55));
  const basY = bas * 11 * nod + (hiz > 0.05 ? 0 : 2 * nefes);
  const basS = 1 + bas * 0.03 * Math.max(0, nod);
  const gY = -zipla + nefes * 2;
  const gS = 1 + nefes * 0.012;
  const gx = yal + gur;
  const p1 = POZ[poz], p2 = POZ[poz2 ?? poz];
  const e = pozK * pozK * (3 - 2 * pozK);
  const sag = mixEl(p1.sag, p2.sag, e), sol = mixEl(p1.sol, p2.sol, e);
  if (elTit) sag.h = [sag.h[0] + elTit * 9 * Math.sin(t * 2 * Math.PI * 6), sag.h[1] + elTit * 4 * Math.cos(t * 2 * Math.PI * 6)];
  const arkada = ARKADA.has(poz) && e < 0.5 || !!poz2 && ARKADA.has(poz2) && e >= 0.5;
  const acik = kanatAc > 0.12;
  const sallaK = (poz === "salla" ? 1 - e : 0) + (poz2 === "salla" ? e : 0);
  const sallaA = sallaK * 18 * Math.sin(t * 2 * Math.PI * 2.2);
  const bacak = (s, kalk) => {
    const x = s * 100 + gx * 0.4;
    const ust = -200 + gY, bilek = -58 - kalk;
    const baldir = `M ${x - 34} ${ust} C ${x - 44} ${ust + 50} ${x - 36} ${bilek - 40} ${x - 22} ${bilek} L ${x + 22} ${bilek} C ${x + 36} ${bilek - 40} ${x + 44} ${ust + 50} ${x + 34} ${ust} Z`;
    const fx = (v) => x + s * v;
    const fy = -kalk;
    const sirt = `M ${fx(-26)} ${fy - 74} L ${fx(26)} ${fy - 74} C ${fx(46)} ${fy - 52} ${fx(62)} ${fy - 30} ${fx(64)} ${fy - 14} L ${fx(-46)} ${fy - 12} C ${fx(-46)} ${fy - 36} ${fx(-40)} ${fy - 56} ${fx(-26)} ${fy - 74} Z`;
    const T = [[-34, 15, 17], [-11, 11, 13], [8, 10, 12], [26, 9, 11], [43, 8, 10]];
    const parm = T.map(([px, rx, ry]) => `M ${fx(px) - rx} ${fy - 10} C ${fx(px) - rx} ${fy - 10 - ry} ${fx(px) + rx} ${fy - 10 - ry} ${fx(px) + rx} ${fy - 10} C ${fx(px) + rx} ${fy + 2} ${fx(px) - rx} ${fy + 2} ${fx(px) - rx} ${fy - 10} Z`);
    const topuk = `M ${fx(-30)} ${fy - 70} C ${fx(-44)} ${fy - 40} ${fx(-40)} ${fy - 4} ${fx(0)} ${fy - 2} C ${fx(40)} ${fy - 4} ${fx(44)} ${fy - 40} ${fx(30)} ${fy - 70} Z`;
    if (arkadan) {
      return /* @__PURE__ */ jsxs34("g", { children: [
        /* @__PURE__ */ jsxs34("g", { transform: sark ? `rotate(${-s * 12 * sark} ${x} ${bilek})` : void 0, children: [
          /* @__PURE__ */ jsx34(Iki, { d: [topuk], fill: R.ten }),
          kalk > 4 || sark > 0.2 ? /* @__PURE__ */ jsx34("ellipse", { cx: fx(0), cy: fy - 20, rx: 30, ry: 14, fill: "#c9a08a", opacity: 0.9 }) : null,
          kalk > 4 || sark > 0.2 ? /* @__PURE__ */ jsx34("ellipse", { cx: fx(4), cy: fy - 16, rx: 18, ry: 7, fill: "#7a6a5a", opacity: 0.35 }) : null
        ] }),
        /* @__PURE__ */ jsx34(Iki, { d: [baldir], fill: R.ten }),
        Array.from({ length: 10 }).map((_, i) => {
          const yy = ust + 22 + i % 5 * ((bilek - ust - 44) / 4);
          const xx = x - 22 + i * 41 % 44;
          return /* @__PURE__ */ jsx34("path", { d: `M ${xx} ${yy} l ${(i % 2 ? 1 : -1) * 5} -8`, stroke: R.kil, strokeWidth: 1.8 * ck, opacity: 0.55, strokeLinecap: "round" }, i);
        })
      ] }, `b${s}`);
    }
    return /* @__PURE__ */ jsxs34("g", { children: [
      /* @__PURE__ */ jsxs34("g", { transform: sark ? `rotate(${s * 58 * sark} ${x} ${bilek})` : void 0, children: [
        /* @__PURE__ */ jsx34(Iki, { d: [sirt, ...parm], fill: R.ten }),
        /* @__PURE__ */ jsx34("path", { d: `M ${fx(-30)} ${fy - 24} C ${fx(0)} ${fy - 18} ${fx(30)} ${fy - 18} ${fx(56)} ${fy - 22}`, stroke: R.tenK, strokeWidth: 4 * ck, fill: "none", opacity: 0.6 }),
        /* @__PURE__ */ jsx34("path", { d: `M ${fx(-4)} ${fy - 66} Q ${fx(-10)} ${fy - 46} ${fx(-22)} ${fy - 30}`, stroke: R.tenK, strokeWidth: 3 * ck, fill: "none", opacity: 0.55 }),
        T.map(([px, rx], i) => /* @__PURE__ */ jsx34("ellipse", { cx: fx(px), cy: fy - 8, rx: rx * 0.58, ry: rx * 0.42, fill: R.tirnak, stroke: R.tenK, strokeWidth: 1.3 * ck }, i))
      ] }),
      /* @__PURE__ */ jsx34(Iki, { d: [baldir], fill: R.ten }),
      /* @__PURE__ */ jsx34("path", { d: `M ${x + 20} ${ust + 12} C ${x + 34} ${ust + 60} ${x + 28} ${bilek - 40} ${x + 16} ${bilek - 4}`, stroke: R.tenK, strokeWidth: 9 * ck, fill: "none", opacity: 0.55, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx34("path", { d: `M ${x - 22} ${ust + 20} C ${x - 30} ${ust + 60} ${x - 26} ${bilek - 50} ${x - 18} ${bilek - 20}`, stroke: R.tenA, strokeWidth: 6 * ck, fill: "none", opacity: 0.6, strokeLinecap: "round" }),
      /* @__PURE__ */ jsx34("path", { d: `M ${x + s * 20} ${bilek - 12} q ${s * 6} 4 ${s * 2} 10`, stroke: R.tenKK, strokeWidth: 2.4 * ck, fill: "none", opacity: 0.7 }),
      Array.from({ length: 12 }).map((_, i) => {
        const yy = ust + 22 + i % 6 * ((bilek - ust - 44) / 5);
        const xx = x - 22 + i * 41 % 44;
        return /* @__PURE__ */ jsx34("path", { d: `M ${xx} ${yy} l ${(i % 2 ? 1 : -1) * 5} -8`, stroke: R.kil, strokeWidth: 1.8 * ck, opacity: 0.55, strokeLinecap: "round" }, i);
      })
    ] }, `b${s}`);
  };
  const kol = (s, el) => {
    const S = [s * 220 + gx, -490 + gY];
    const H = [el.h[0] + gx, el.h[1] + gY];
    const E = ik3(S, H, 152, 146, s > 0 ? -1 : 1);
    const ust = uzuv(S, E, 25, 27, 20, 0.35);
    const alt = uzuv(E, H, 21, 23, 15, 0.3);
    const dirsek = `M ${E[0] - 19} ${E[1]} a 19 19 0 1 0 38 0 a 19 19 0 1 0 -38 0 Z`;
    const dx = H[0] - E[0], dy = H[1] - E[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const yon = ny > 0 ? 1 : -1;
    return /* @__PURE__ */ jsxs34("g", { children: [
      /* @__PURE__ */ jsx34(Iki, { d: [ust, alt, dirsek], fill: R.ten }),
      /* @__PURE__ */ jsx34("path", { d: `M ${E[0] + nx * 14 * yon} ${E[1] + ny * 14 * yon} L ${H[0] + nx * 10 * yon} ${H[1] + ny * 10 * yon}`, stroke: R.tenK, strokeWidth: 9 * ck, strokeLinecap: "round", opacity: 0.6 }),
      /* @__PURE__ */ jsx34("path", { d: `M ${lerp2(S[0], E[0], 0.3) - nx * 12 * yon} ${lerp2(S[1], E[1], 0.3) - ny * 12 * yon} L ${lerp2(S[0], E[0], 0.85) - nx * 10 * yon} ${lerp2(S[1], E[1], 0.85) - ny * 10 * yon}`, stroke: R.tenA, strokeWidth: 7 * ck, strokeLinecap: "round", opacity: 0.6 }),
      Array.from({ length: 9 }).map((_, i) => {
        const k = 0.12 + i / 9 * 0.78, o = i * 37 % 26 - 13;
        return /* @__PURE__ */ jsx34("path", { d: `M ${lerp2(E[0], H[0], k) + nx * o} ${lerp2(E[1], H[1], k) + ny * o} l ${dx / L * 7 + 2} ${dy / L * 7 - 3}`, stroke: R.kil, strokeWidth: 1.7 * ck, opacity: 0.55, strokeLinecap: "round" }, i);
      }),
      /* @__PURE__ */ jsx34("g", { transform: `translate(${H[0]} ${H[1]}) rotate(${el.a + (s > 0 ? sallaA : 0)})`, children: /* @__PURE__ */ jsx34(El2, { tip: el.tip, ayna: Math.cos(el.a * Math.PI / 180) >= 0 }) }),
      acik || arkadan ? null : /* @__PURE__ */ jsxs34("g", { transform: `translate(${gx} ${gY}) scale(${s} 1)`, children: [
        /* @__PURE__ */ jsx34("path", { d: "M 150 -650 C 222 -610 272 -556 288 -470 Q 274 -436 258 -458 Q 244 -430 226 -454 Q 210 -428 194 -452 Q 186 -444 182 -460 C 172 -530 160 -592 150 -650 Z", fill: R.kanat, stroke: O3, strokeWidth: SW7 * ck, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("g", { clipPath: `url(#${uid}kn)`, children: [[-600, 2], [-548, 3], [-500, 3]].map(([y, n], r) => Array.from({ length: n }).map((_, c2) => {
          const x = 182 + c2 * 30 + r * 6;
          return /* @__PURE__ */ jsx34("path", { d: `M ${x - 14} ${y} Q ${x} ${y + 18} ${x + 14} ${y}`, stroke: R.kanatK, strokeWidth: 2.4 * ck, fill: "none", opacity: 0.7 }, `${r}${c2}`);
        })) }),
        /* @__PURE__ */ jsx34("path", { d: "M 168 -620 C 214 -584 254 -540 270 -490", stroke: R.kanatA, strokeWidth: 6 * ck, fill: "none", opacity: 0.75, strokeLinecap: "round" })
      ] })
    ] }, `k${s}`);
  };
  const acikKanatlar = acik ? [1, -1].map((s) => /* @__PURE__ */ jsx34("g", { transform: `translate(${gx + s * 150} ${gY - 610}) scale(${s} 1) rotate(${-kanatAci}) scale(${0.35 + 0.65 * Math.min(1, kanatAc)} ${0.6 + 0.4 * Math.min(1, kanatAc)})`, children: /* @__PURE__ */ jsx34(AcikKanat, { acilma: Math.min(1, kanatAc) }) }, `ak${s}`)) : null;
  const kuyruk = arkadan ? /* @__PURE__ */ jsxs34("g", { transform: `translate(${gx} ${gY})`, children: [
    [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
      const a2 = (90 + i * 7) * Math.PI / 180, L = 230 - Math.abs(i) * 8;
      const bx = i * 14, by = -300, tx = bx + Math.cos(a2) * L * -0.9 * 0 + i * 22, ty = by + Math.sin(a2) * L;
      return /* @__PURE__ */ jsx34("path", { d: `M ${bx - 26} ${by} C ${bx - 30} ${by + L * 0.6} ${tx - 26} ${ty - 30} ${tx} ${ty} C ${tx + 26} ${ty - 30} ${bx + 30} ${by + L * 0.6} ${bx + 26} ${by} Z`, fill: Math.abs(i) % 2 ? R.kanat : R.kanatA, stroke: O3, strokeWidth: 3 * ck, strokeLinejoin: "round" }, i);
    }),
    /* @__PURE__ */ jsx34("path", { d: "M -150 -120 Q 0 -96 150 -120 L 156 -84 Q 0 -60 -156 -84 Z", fill: R.bant, opacity: 0.92 })
  ] }) : null;
  const govde = `M -100 -780 L 100 -780 C 98 -750 104 -728 114 -710 C 164 -662 254 -586 260 -432 C 266 -282 172 -176 0 -174 C -172 -176 -266 -282 -260 -432 C -254 -586 -164 -662 -114 -710 C -104 -728 -98 -750 -100 -780 Z`;
  const kanat = (s) => {
    const ortu = "M 150 -650 C 236 -600 288 -520 290 -400 C 292 -330 280 -290 262 -262 C 238 -300 214 -360 196 -430 C 178 -500 160 -580 150 -650 Z";
    const uc = [0, 1, 2, 3, 4].map((i) => {
      const x0 = 214 + i * 15, y0 = -330 + i * 6;
      const x1 = 226 + i * 13, y1 = -150 + i * 12;
      return `M ${x0 - 13} ${y0} C ${x0 - 12} ${y0 + 70} ${x1 - 14} ${y1 - 40} ${x1 - 4} ${y1} Q ${x1 + 6} ${y1 + 4} ${x1 + 10} ${y1 - 10} C ${x1 + 10} ${y1 - 60} ${x0 + 14} ${y0 + 60} ${x0 + 13} ${y0} Z`;
    });
    return /* @__PURE__ */ jsxs34("g", { transform: `scale(${s} 1)`, children: [
      uc.map((d, i) => /* @__PURE__ */ jsx34("path", { d, fill: i % 2 ? R.ucTuy : "#475163", stroke: O3, strokeWidth: 3.2 * ck, strokeLinejoin: "round" }, i)),
      /* @__PURE__ */ jsx34("path", { d: ortu, fill: R.kanat, stroke: O3, strokeWidth: SW7 * ck, strokeLinejoin: "round" }),
      /* @__PURE__ */ jsx34("g", { clipPath: `url(#${uid}kn)`, children: [[-610, 3], [-560, 4], [-505, 4], [-450, 4]].map(
        ([y, n], r) => Array.from({ length: n }).map((_, c2) => {
          const x = 176 + c2 * 30 + r * 4 + (y < -580 ? 8 : 0);
          return /* @__PURE__ */ jsx34("path", { d: `M ${x - 14} ${y} Q ${x} ${y + 18} ${x + 14} ${y}`, stroke: R.kanatK, strokeWidth: 2.4 * ck, fill: "none", opacity: 0.7 }, `${r}${c2}`);
        })
      ) }),
      /* @__PURE__ */ jsx34("path", { d: "M 190 -408 C 220 -400 260 -396 290 -398 L 288 -366 C 262 -364 226 -366 198 -376 Z", fill: R.bant }),
      /* @__PURE__ */ jsx34("path", { d: "M 204 -342 C 230 -334 258 -330 284 -330 L 274 -300 C 252 -300 230 -304 212 -312 Z", fill: R.bant }),
      /* @__PURE__ */ jsx34("path", { d: "M 168 -620 C 220 -580 262 -520 272 -440", stroke: R.kanatA, strokeWidth: 6 * ck, fill: "none", opacity: 0.75, strokeLinecap: "round" })
    ] }, `w${s}`);
  };
  return /* @__PURE__ */ jsx34(CK.Provider, { value: ck, children: /* @__PURE__ */ jsxs34("g", { transform: `scale(${olcek})`, children: [
    /* @__PURE__ */ jsxs34("defs", { children: [
      /* @__PURE__ */ jsxs34("radialGradient", { id: `${uid}gog`, cx: "-80", cy: "-500", r: "360", gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.govdeA }),
        /* @__PURE__ */ jsx34("stop", { offset: "0.55", stopColor: R.govde }),
        /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.govdeKK })
      ] }),
      /* @__PURE__ */ jsxs34("radialGradient", { id: `${uid}bas`, cx: "-36", cy: "-860", r: "140", gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.basA }),
        /* @__PURE__ */ jsx34("stop", { offset: "0.6", stopColor: R.bas }),
        /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.govdeK })
      ] }),
      /* @__PURE__ */ jsxs34("radialGradient", { id: `${uid}y1`, children: [
        /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.yesil, stopOpacity: 0.85 }),
        /* @__PURE__ */ jsx34("stop", { offset: "0.6", stopColor: R.yesil, stopOpacity: 0.42 }),
        /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.yesil, stopOpacity: 0 })
      ] }),
      /* @__PURE__ */ jsxs34("radialGradient", { id: `${uid}m1`, children: [
        /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.mor, stopOpacity: 0.8 }),
        /* @__PURE__ */ jsx34("stop", { offset: "0.6", stopColor: R.mor, stopOpacity: 0.4 }),
        /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.mor, stopOpacity: 0 })
      ] }),
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}gz`, children: /* @__PURE__ */ jsx34("circle", { r: 22 }) }),
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}gv`, children: /* @__PURE__ */ jsx34("path", { d: govde }) }),
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}kn`, children: /* @__PURE__ */ jsx34("path", { d: "M 150 -650 C 236 -600 288 -520 290 -400 C 292 -330 280 -290 262 -262 C 238 -300 214 -360 196 -430 C 178 -500 160 -580 150 -650 Z" }) }),
      /* @__PURE__ */ jsx34("clipPath", { id: `${uid}bk`, children: /* @__PURE__ */ jsx34("path", { d: "M -98 -790 C -102 -872 -56 -914 0 -914 C 56 -914 102 -872 98 -790 C 98 -760 106 -736 112 -716 L -112 -716 C -106 -736 -98 -760 -98 -790 Z" }) })
    ] }),
    sark < 0.5 ? /* @__PURE__ */ jsx34("ellipse", { cx: gx * 0.4, cy: 4, rx: 230 - zipla, ry: 24, fill: "#000", opacity: 0.2 }) : null,
    /* @__PURE__ */ jsxs34("g", { transform: `${ez ? `scale(${1 + 0.6 * ez} ${1 - ez})` : ""} ${don ? `rotate(${don} 0 -450)` : ""}`, children: [
      acik && !arkadan ? acikKanatlar : null,
      arkada && !arkadan ? kol(-1, sol) : null,
      arkada && !arkadan ? kol(1, sag) : null,
      bacak(1, ayakSagK),
      bacak(-1, ayakSolK),
      /* @__PURE__ */ jsxs34("g", { transform: `translate(${gx} ${gY}) translate(0 -174) scale(${1 + (gS - 1) * 0.6} ${gS}) translate(0 174)`, children: [
        [-150, -96, -40, 18, 70, 126].map((x, i) => {
          const r = i % 2 ? 17 : 22;
          const y = -182 - Math.pow(Math.abs(x) / 170, 2) * 36;
          return /* @__PURE__ */ jsx34("path", { d: `M ${x - r} ${y - 10} Q ${x - r} ${y + r * 0.9} ${x + 2} ${y + r} Q ${x + r} ${y + r * 0.8} ${x + r} ${y - 10} Z`, fill: x > 60 ? R.govdeK : R.govde, stroke: O3, strokeWidth: 3 * ck, strokeLinejoin: "round" }, i);
        }),
        /* @__PURE__ */ jsx34("path", { d: govde, fill: `url(#${uid}gog)`, stroke: O3, strokeWidth: SW7 * ck, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsxs34("g", { clipPath: `url(#${uid}gv)`, children: [
          /* @__PURE__ */ jsx34("ellipse", { cx: -96, cy: -660, rx: 120, ry: 95, fill: `url(#${uid}y1)` }),
          /* @__PURE__ */ jsx34("ellipse", { cx: 96, cy: -660, rx: 120, ry: 95, fill: `url(#${uid}y1)` }),
          /* @__PURE__ */ jsx34("ellipse", { cx: 0, cy: -650, rx: 190, ry: 70, fill: `url(#${uid}m1)`, opacity: 0.55 }),
          /* @__PURE__ */ jsx34("ellipse", { cx: -30, cy: -700, rx: 90, ry: 60, fill: `url(#${uid}y1)`, opacity: 0.7 }),
          Array.from({ length: 6 }).map(
            (_, r) => Array.from({ length: 7 - r % 2 }).map((__, c2) => {
              const x = -180 + c2 * 60 + r % 2 * 30, y = -520 + r * 50;
              if (Math.abs(x) > 230 - r * 6) return null;
              return /* @__PURE__ */ jsx34("path", { d: `M ${x - 22} ${y} Q ${x} ${y + 18} ${x + 22} ${y}`, stroke: R.govdeKK, strokeWidth: 2.4 * ck, fill: "none", opacity: 0.35 }, `${r}-${c2}`);
            })
          ),
          /* @__PURE__ */ jsx34("path", { d: "M 170 -650 C 280 -560 300 -300 150 -170 L 320 -170 L 320 -700 Z", fill: R.govdeKK, opacity: 0.35 })
        ] }),
        acik ? null : kanat(1),
        acik ? null : kanat(-1),
        /* @__PURE__ */ jsx34("path", { d: "M -186 -630 C -262 -560 -286 -480 -284 -400", stroke: R.isik, strokeWidth: 6 * ck, fill: "none", opacity: 0.65, strokeLinecap: "round" })
      ] }),
      kuyruk,
      /* @__PURE__ */ jsxs34("g", { transform: `translate(${gx * 1.1} ${gY * 1.05 + basY}) translate(0 -760) scale(${basS}) rotate(${kafaYat}) translate(0 760)`, children: [
        /* @__PURE__ */ jsx34("path", { d: "M -98 -790 C -102 -872 -56 -914 0 -914 C 56 -914 102 -872 98 -790 C 98 -760 106 -736 112 -716 L -112 -716 C -106 -736 -98 -760 -98 -790 Z", fill: `url(#${uid}bas)` }),
        /* @__PURE__ */ jsxs34("g", { clipPath: `url(#${uid}bk)`, children: [
          /* @__PURE__ */ jsx34("ellipse", { cx: -70, cy: -736, rx: 60, ry: 34, fill: `url(#${uid}y1)`, opacity: 0.8 }),
          /* @__PURE__ */ jsx34("ellipse", { cx: 70, cy: -736, rx: 60, ry: 34, fill: `url(#${uid}y1)`, opacity: 0.8 })
        ] }),
        /* @__PURE__ */ jsx34("path", { d: "M -99 -772 C -98 -780 -98 -785 -98 -790 C -102 -872 -56 -914 0 -914 C 56 -914 102 -872 98 -790 C 98 -785 98 -780 99 -772", stroke: O3, strokeWidth: SW7 * ck, fill: "none", strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("path", { d: "M -60 -890 Q -20 -906 22 -898", stroke: R.isik, strokeWidth: 7 * ck, fill: "none", opacity: 0.55, strokeLinecap: "round" }),
        /* @__PURE__ */ jsx34("path", { d: "M 84 -840 C 94 -800 94 -770 100 -740", stroke: R.govdeKK, strokeWidth: 10 * ck, fill: "none", opacity: 0.35, strokeLinecap: "round" }),
        arkadan ? /* @__PURE__ */ jsxs34("g", { children: [
          /* @__PURE__ */ jsx34("path", { d: "M -90 -800 Q 0 -760 90 -800", stroke: R.govdeKK, strokeWidth: 8 * ck, fill: "none", opacity: 0.4 }),
          /* @__PURE__ */ jsx34("ellipse", { cx: 0, cy: -740, rx: 96, ry: 34, fill: `url(#${uid}y1)`, opacity: 0.8 })
        ] }) : null,
        /* @__PURE__ */ jsxs34("g", { transform: `translate(${yaw * 42} 0)`, opacity: arkadan ? 0 : 1, children: [
          [-1, 1].map((s) => /* @__PURE__ */ jsxs34("g", { transform: `translate(${s * 62} -834) scale(${1 - Math.max(0, s * -yaw) * 0.35} 1)`, children: [
            /* @__PURE__ */ jsx34("circle", { r: 24, fill: R.halka, stroke: O3, strokeWidth: 3.2 * ck }),
            /* @__PURE__ */ jsx34("circle", { r: 17, fill: R.irisK }),
            /* @__PURE__ */ jsx34("circle", { r: 14.5, fill: R.iris }),
            /* @__PURE__ */ jsx34("circle", { cx: -3, cy: -3, r: 8, fill: R.irisA, opacity: 0.6 }),
            /* @__PURE__ */ jsx34("circle", { cx: bak[0] * 5, cy: bak[1] * 4, r: 7, fill: "#121012" }),
            /* @__PURE__ */ jsx34("circle", { cx: -6 + bak[0] * 5, cy: -7 + bak[1] * 4, r: 3.6, fill: "#fff" }),
            /* @__PURE__ */ jsx34("circle", { cx: 5 + bak[0] * 5, cy: 5 + bak[1] * 4, r: 1.6, fill: "#fff", opacity: 0.7 }),
            kapak > 0.02 || Math.abs(kas) > 0.02 ? /* @__PURE__ */ jsx34("g", { clipPath: `url(#${uid}gz)`, children: /* @__PURE__ */ jsxs34("g", { transform: `rotate(${-s * kas * 18})`, children: [
              /* @__PURE__ */ jsx34("rect", { x: -30, y: -34, width: 60, height: 8 + 50 * kapak + Math.abs(kas) * 6, fill: R.bas }),
              /* @__PURE__ */ jsx34("path", { d: `M -30 ${-26 + 50 * kapak + Math.abs(kas) * 6} Q 0 ${-22 + 50 * kapak + Math.abs(kas) * 6} 30 ${-26 + 50 * kapak + Math.abs(kas) * 6}`, stroke: O3, strokeWidth: 3.4 * ck, fill: "none" })
            ] }) }) : null
          ] }, s)),
          kizar > 0.01 ? [-1, 1].map((s) => /* @__PURE__ */ jsx34("ellipse", { cx: s * 70, cy: -778, rx: 26, ry: 13, fill: "#e8687a", opacity: 0.5 * kizar }, `k${s}`)) : null,
          /* @__PURE__ */ jsx34("path", { d: "M -18 -820 Q 0 -828 18 -820 L 13 -786 Q 8 -768 0 -762 Q -8 -768 -13 -786 Z", fill: R.gaga, stroke: O3, strokeWidth: 3.4 * ck, strokeLinejoin: "round" }),
          /* @__PURE__ */ jsx34("path", { d: "M -4 -814 L -2 -772", stroke: R.gagaA, strokeWidth: 5 * ck, strokeLinecap: "round" }),
          /* @__PURE__ */ jsx34("path", { d: "M 0 -764 q 6 -4 8 -12", stroke: "#7b7e88", strokeWidth: 2.4 * ck, fill: "none" }),
          /* @__PURE__ */ jsx34("path", { d: "M -24 -822 C -30 -846 -18 -858 -6 -854 C -2 -860 2 -860 6 -854 C 18 -858 30 -846 24 -822 C 18 -808 -18 -808 -24 -822 Z", fill: R.cere, stroke: O3, strokeWidth: 3.2 * ck, strokeLinejoin: "round" }),
          [[-12, -836], [-6, -828], [8, -838], [13, -828], [0, -842], [-15, -826]].map(([x, y], i) => /* @__PURE__ */ jsx34("circle", { cx: x, cy: y, r: 2.2, fill: R.cereK }, i)),
          /* @__PURE__ */ jsx34("g", { transform: "translate(0 -716)", children: /* @__PURE__ */ jsx34(Dudak2, { v: viseme, kose, uid }) })
        ] })
      ] }),
      acik && arkadan ? acikKanatlar : null,
      !arkada || arkadan ? kol(-1, sol) : null,
      !arkada || arkadan ? kol(1, sag) : null
    ] })
  ] }) });
};
var PROFIL_EL = {
  karin: { h: [150, -430], a: 160, tip: "duz" },
  yan: { h: [40, -262], a: 95, tip: "duz" },
  isaret: { h: [215, -650], a: -72, tip: "isaret" },
  salla: { h: [200, -720], a: -92, tip: "acik" },
  agiz: { h: [150, -720], a: 200, tip: "duz" },
  arka: { h: [-175, -390], a: 175, tip: "duz" },
  tutun: { h: [170, -770], a: -60, tip: "acik" },
  boyun: { h: [128, -706], a: 200, tip: "isaret" },
  tada: { h: [160, -770], a: -70, tip: "acik" },
  parasut: { h: [262, -560], a: -20, tip: "acik" },
  savrul: { h: [250, -690], a: -40, tip: "acik" }
};
var DUDAK_AC = { X: 0, M: 0, A: 40, E: 22, I: 13, O: 32, U: 16, F: 9, L: 17 };
var GuvercinProfil = ({ t, viseme, poz, poz2, pozK, kapak, bak, kizar, bas, adim, hiz, boy, uid, kanat, kanatAci, kafaYat, don, sark, ez, elTit, yon }) => {
  const olcek = boy / 151;
  const ck = Math.max(1, 0.65 / olcek);
  const nefes = Math.sin(t * 2 * Math.PI / 3.2);
  const e = pozK * pozK * (3 - 2 * pozK);
  const el = mixEl(PROFIL_EL[poz], PROFIL_EL[poz2 ?? poz], e);
  if (elTit) el.h = [el.h[0] + elTit * 8 * Math.sin(t * 2 * Math.PI * 6), el.h[1]];
  const zipla = hiz * 12 * Math.abs(Math.sin(adim));
  const gY = -zipla + nefes * 2;
  const basX = hiz > 0.05 ? 26 * Math.sin(adim * 2) * Math.min(1, hiz) : bas * 6 * Math.sin(t * 2 * Math.PI * 0.55);
  const acik = kanat > 0.12;
  const sw = SW7 * ck;
  const bacak = (s, on) => {
    const ph = adim + (s > 0 ? 0 : Math.PI);
    const ileri = hiz * 46 * Math.sin(ph);
    const kalk = hiz * 30 * Math.max(0, Math.cos(ph));
    const kalca = [s * 14, -205 + gY];
    const bilek = [s * 14 + ileri, -60 - kalk];
    const diz = [lerp2(kalca[0], bilek[0], 0.5) + 18, lerp2(kalca[1], bilek[1], 0.5)];
    const ust = uzuv(kalca, diz, 34, 36, 26), alt = uzuv(diz, bilek, 26, 28, 20);
    const ax = bilek[0], ay = bilek[1];
    const ayak = `M ${ax - 34} ${ay - 4} C ${ax - 42} ${ay + 40} ${ax - 30} ${ay + 58} ${ax - 6} ${ay + 58} L ${ax + 88} ${ay + 58} C ${ax + 112} ${ay + 56} ${ax + 112} ${ay + 34} ${ax + 92} ${ay + 26} C ${ax + 60} ${ay + 16} ${ax + 30} ${ay + 6} ${ax + 20} ${ay - 6} Z`;
    return /* @__PURE__ */ jsxs34("g", { opacity: on ? 1 : 0.92, children: [
      /* @__PURE__ */ jsx34(Iki, { d: [ust, alt], fill: on ? R.ten : R.tenK }),
      /* @__PURE__ */ jsxs34("g", { transform: sark ? `rotate(${58 * sark} ${ax} ${ay})` : void 0, children: [
        /* @__PURE__ */ jsx34(Iki, { d: [ayak], fill: on ? R.ten : R.tenK }),
        [0, 1, 2].map((i) => /* @__PURE__ */ jsx34("ellipse", { cx: ax + 74 + i * 10, cy: ay + 50 - i * 3, rx: 7, ry: 5, fill: R.tirnak, stroke: R.tenK, strokeWidth: 1.2 * ck }, i)),
        /* @__PURE__ */ jsx34("path", { d: `M ${ax - 20} ${ay + 40} Q ${ax + 30} ${ay + 50} ${ax + 80} ${ay + 46}`, stroke: R.tenK, strokeWidth: 3 * ck, fill: "none", opacity: 0.6 })
      ] }),
      Array.from({ length: 7 }).map((_, i) => /* @__PURE__ */ jsx34("path", { d: `M ${lerp2(diz[0], bilek[0], i / 7) - 10 + i % 2 * 18} ${lerp2(diz[1], bilek[1], i / 7)} l 5 -8`, stroke: R.kil, strokeWidth: 1.8 * ck, opacity: 0.55 }, i))
    ] }, `pb${s}`);
  };
  const kol = (on) => {
    const S = [on ? 40 : 10, -540 + gY];
    const H = [el.h[0] - (on ? 0 : 40), el.h[1] + gY];
    const E = ik3(S, H, 152, 146, el.h[1] < -560 ? -1 : 1);
    const ust = uzuv(S, E, 25, 27, 20, 0.35), alt = uzuv(E, H, 21, 23, 15, 0.3);
    return /* @__PURE__ */ jsxs34("g", { children: [
      /* @__PURE__ */ jsx34(Iki, { d: [ust, alt, `M ${E[0] - 19} ${E[1]} a 19 19 0 1 0 38 0 a 19 19 0 1 0 -38 0 Z`], fill: on ? R.ten : R.tenK }),
      Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ jsx34("path", { d: `M ${lerp2(E[0], H[0], 0.15 + i * 0.13)} ${lerp2(E[1], H[1], 0.15 + i * 0.13) - 6 + i % 2 * 12} l 6 -4`, stroke: R.kil, strokeWidth: 1.7 * ck, opacity: 0.55 }, i)),
      /* @__PURE__ */ jsx34("g", { transform: `translate(${H[0]} ${H[1]}) rotate(${el.a})`, children: /* @__PURE__ */ jsx34(El2, { tip: el.tip, ayna: Math.cos(el.a * Math.PI / 180) >= 0 }) })
    ] }, `pk${on}`);
  };
  const govde = "M -40 -770 C -180 -720 -262 -580 -252 -430 C -244 -290 -150 -186 0 -182 C 150 -180 254 -280 258 -440 C 262 -590 180 -700 96 -770 Z";
  const kanatKatli = "M 70 -650 C -40 -640 -190 -560 -250 -420 C -300 -330 -360 -280 -420 -250 C -330 -250 -250 -280 -190 -320 C -100 -380 30 -470 90 -560 Z";
  const kuyruk = "M -200 -360 L -470 -250 L -462 -190 L -170 -250 Z";
  const ac = DUDAK_AC[viseme ?? "X"] ?? 0;
  const dk = (on) => on ? 1 : 0;
  const fl = (p) => p;
  return /* @__PURE__ */ jsx34(CK.Provider, { value: ck, children: /* @__PURE__ */ jsxs34("g", { transform: `scale(${olcek * yon} ${olcek})`, children: [
    sark < 0.5 ? /* @__PURE__ */ jsx34("ellipse", { cx: 0, cy: 4, rx: 200, ry: 20, fill: "#000", opacity: 0.2 }) : null,
    /* @__PURE__ */ jsxs34("g", { transform: `${ez ? `scale(${1 + 0.6 * ez} ${1 - ez})` : ""} ${don ? `rotate(${don} 0 -450)` : ""}`, children: [
      acik ? /* @__PURE__ */ jsx34("g", { transform: `translate(10 ${-640 + gY}) scale(-0.85 0.85) rotate(${-kanatAci - 10})`, opacity: 0.85, children: /* @__PURE__ */ jsx34(AcikKanat, { acilma: Math.min(1, kanat) }) }) : null,
      kol(false),
      bacak(-1, false),
      /* @__PURE__ */ jsxs34("g", { transform: `translate(0 ${gY})`, children: [
        /* @__PURE__ */ jsx34("path", { d: kuyruk, fill: R.kanatK, stroke: O3, strokeWidth: sw, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("path", { d: "M -440 -244 L -462 -190 L -420 -200 L -400 -250 Z", fill: R.bant }),
        /* @__PURE__ */ jsx34("path", { d: govde, fill: `url(#${uid}pg)`, stroke: O3, strokeWidth: sw, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsxs34("defs", { children: [
          /* @__PURE__ */ jsxs34("radialGradient", { id: `${uid}pg`, cx: "60", cy: "-520", r: "380", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.govdeA }),
            /* @__PURE__ */ jsx34("stop", { offset: "0.6", stopColor: R.govde }),
            /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.govdeKK })
          ] }),
          /* @__PURE__ */ jsxs34("radialGradient", { id: `${uid}py`, children: [
            /* @__PURE__ */ jsx34("stop", { offset: "0", stopColor: R.yesil, stopOpacity: 0.85 }),
            /* @__PURE__ */ jsx34("stop", { offset: "0.6", stopColor: R.yesil, stopOpacity: 0.4 }),
            /* @__PURE__ */ jsx34("stop", { offset: "1", stopColor: R.yesil, stopOpacity: 0 })
          ] })
        ] }),
        /* @__PURE__ */ jsx34("ellipse", { cx: 70, cy: -680, rx: 110, ry: 80, fill: `url(#${uid}py)` }),
        /* @__PURE__ */ jsx34("ellipse", { cx: 90, cy: -630, rx: 90, ry: 40, fill: R.mor, opacity: 0.25 }),
        /* @__PURE__ */ jsx34("path", { d: kanatKatli, fill: R.kanat, stroke: O3, strokeWidth: sw, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("path", { d: "M -120 -430 C -170 -390 -210 -350 -250 -330 L -236 -306 C -190 -330 -150 -366 -104 -408 Z", fill: R.bant }),
        /* @__PURE__ */ jsx34("path", { d: "M -40 -500 C -100 -450 -150 -410 -190 -384 L -176 -362 C -130 -392 -84 -434 -26 -484 Z", fill: R.bant }),
        [[-560, 3], [-500, 4], [-440, 3]].map(([y, n], r) => Array.from({ length: n }).map((_, c2) => {
          const x = 10 - c2 * 50 - r * 30;
          return /* @__PURE__ */ jsx34("path", { d: `M ${x - 20} ${y} Q ${x} ${y + 16} ${x + 20} ${y}`, stroke: R.kanatK, strokeWidth: 2.4 * ck, fill: "none", opacity: 0.7 }, `${r}${c2}`);
        })),
        /* @__PURE__ */ jsx34("path", { d: "M 60 -640 C -20 -630 -130 -580 -200 -480", stroke: R.kanatA, strokeWidth: 6 * ck, fill: "none", opacity: 0.7, strokeLinecap: "round" })
      ] }),
      bacak(1, true),
      /* @__PURE__ */ jsxs34("g", { transform: `translate(${basX} ${gY}) rotate(${kafaYat} 40 -760)`, children: [
        /* @__PURE__ */ jsx34("path", { d: "M -50 -800 C -60 -880 -10 -940 50 -940 C 120 -940 150 -880 140 -820 C 136 -780 120 -760 96 -740 L -30 -740 Z", fill: R.bas, stroke: O3, strokeWidth: sw, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("path", { d: "M -30 -900 Q 20 -930 70 -925", stroke: R.isik, strokeWidth: 7 * ck, fill: "none", opacity: 0.55, strokeLinecap: "round" }),
        /* @__PURE__ */ jsxs34("g", { transform: "translate(70 -862)", children: [
          /* @__PURE__ */ jsx34("circle", { r: 24, fill: R.halka, stroke: O3, strokeWidth: 3.2 * ck }),
          /* @__PURE__ */ jsx34("circle", { r: 16, fill: R.iris }),
          /* @__PURE__ */ jsx34("circle", { cx: 4 + bak[0] * 3, cy: bak[1] * 3, r: 7, fill: "#121012" }),
          /* @__PURE__ */ jsx34("circle", { cx: -2, cy: -6, r: 3.4, fill: "#fff" }),
          kapak > 0.02 ? /* @__PURE__ */ jsxs34("g", { clipPath: `url(#${uid}pz)`, children: [
            /* @__PURE__ */ jsx34("rect", { x: -30, y: -30, width: 60, height: 6 + 50 * kapak, fill: R.bas }),
            /* @__PURE__ */ jsx34("path", { d: `M -30 ${-24 + 50 * kapak} H 30`, stroke: O3, strokeWidth: 3 * ck })
          ] }) : null,
          /* @__PURE__ */ jsx34("defs", { children: /* @__PURE__ */ jsx34("clipPath", { id: `${uid}pz`, children: /* @__PURE__ */ jsx34("circle", { r: 24 }) }) })
        ] }),
        kizar > 0.01 ? /* @__PURE__ */ jsx34("ellipse", { cx: 80, cy: -810, rx: 26, ry: 13, fill: "#e8687a", opacity: 0.5 * kizar }) : null,
        /* @__PURE__ */ jsx34("path", { d: "M 128 -858 L 214 -842 Q 222 -836 212 -830 L 130 -826 Z", fill: R.gaga, stroke: O3, strokeWidth: 3.4 * ck, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("path", { d: "M 120 -872 C 126 -892 150 -892 156 -874 C 160 -860 132 -854 120 -862 Z", fill: R.cere, stroke: O3, strokeWidth: 3 * ck }),
        /* @__PURE__ */ jsx34("ellipse", { cx: 150, cy: -778, rx: 66, ry: 26, fill: "#1c2030", opacity: 0.25, transform: "translate(-6 30)" }),
        ac > 0.5 ? /* @__PURE__ */ jsx34("path", { d: `M 118 -796 Q 180 -800 200 ${-790 + ac * 0.3} Q 180 ${-780 + ac} 118 ${-776 + ac * 0.6} Z`, fill: R.ic }) : null,
        /* @__PURE__ */ jsx34("path", { d: `M 112 -812 C 140 -836 196 -834 214 -810 C 220 -798 206 -794 ${200} -796 C 170 -800 140 -800 114 -796 Z`, fill: R.dudakUst, stroke: O3, strokeWidth: sw, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("path", { d: `M 114 ${-790 + ac * 0.5} C 140 ${-788 + ac} 176 ${-786 + ac} 206 ${-788 + ac * 0.8} C 220 ${-776 + ac} 200 ${-752 + ac} 168 ${-752 + ac} C 140 ${-752 + ac} 116 ${-764 + ac * 0.7} 114 ${-790 + ac * 0.5} Z`, fill: R.dudak, stroke: O3, strokeWidth: sw, strokeLinejoin: "round" }),
        /* @__PURE__ */ jsx34("ellipse", { cx: 176, cy: -768 + ac, rx: 14, ry: 4, fill: R.dudakP, opacity: 0.9 }),
        /* @__PURE__ */ jsx34("path", { d: "M 140 -824 Q 170 -830 196 -820", stroke: R.dudakA, strokeWidth: 5 * ck, fill: "none", opacity: 0.8, strokeLinecap: "round" })
      ] }),
      kol(true),
      acik ? /* @__PURE__ */ jsx34("g", { transform: `translate(30 ${-650 + gY}) scale(-1 1) rotate(${-kanatAci})`, children: /* @__PURE__ */ jsx34(AcikKanat, { acilma: Math.min(1, kanat) }) }) : null,
      dk(false) && fl(0) ? null : null
    ] })
  ] }) });
};

// giris.tsx
import { jsx as jsx35 } from "react/jsx-runtime";
var kare = (k) => {
  globalThis.__KARE = k;
};
var oyuncu = castById;
var karakterSvg = (id, pose, k, flip = false, ek = {}) => {
  kare(k);
  return renderToStaticMarkup(/* @__PURE__ */ jsx35(Character, { look: { ...castById(id), ...ek }, pose, size: 1e3, flip }));
};
var yaratikSvg = (p, k, kutu = [-2.6, -4.2, 5.2, 4.6]) => {
  kare(k);
  return renderToStaticMarkup(/* @__PURE__ */ jsx35("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: kutu.join(" "), children: /* @__PURE__ */ jsx35(Yaratik, { ...p }) }));
};
var parcaSvg = (C, p, k, kutu) => {
  kare(k);
  return renderToStaticMarkup(/* @__PURE__ */ jsx35("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: kutu.join(" "), children: /* @__PURE__ */ jsx35(C, { ...p }) }));
};
var cuceSvg = (p, k) => parcaSvg(Cuce, p, k, [-200, -400, 400, 420]);
var guvercinSvg = (p, k) => parcaSvg(Guvercin, p, k, [-300, -400, 600, 500]);
export {
  cuceSvg,
  guvercinSvg,
  karakterSvg,
  oyuncu,
  parcaSvg,
  yaratikSvg
};
