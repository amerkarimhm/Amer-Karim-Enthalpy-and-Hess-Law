import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const H = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the heat a mass takes in", () => {
  close(H.heatEnergy(100, 4.18, 10), 4180, 1e-9, "100 g of water up ten degrees");
  close(H.heatEnergy(100, 4.18, -10), -4180, 1e-9, "and cooling gives it back");
  close(H.heatEnergy(0.5, 4.18, 20), 41.8, 1e-9, "half a kilogram");
  assert.throws(() => H.heatEnergy(0, 4.18, 10), /أكبر من صفر/);
  assert.throws(() => H.heatEnergy(100, 0, 10), /أكبر من صفر/);
});

test("moles, and the enthalpy change per mole", () => {
  close(H.molesFromMass(4, 40), 0.1, 1e-12, "four grams of sodium hydroxide");
  close(H.enthalpyFromHeat(4180, 0.1), 41.8, 1e-12, "4180 J over a tenth of a mole");
  close(H.enthalpyFromHeat(-4180, 0.1), -41.8, 1e-12, "the sign is kept");
  assert.throws(() => H.enthalpyFromHeat(100, 0), /أكبر من صفر/);
});

test("a calorimetry experiment, with the sign the chemistry uses", () => {
  const warm = H.calorimetry(100, 4.18, 10, 0.05);
  close(warm.heatJ, 4180, 1e-9, "the heat the water took in");
  close(warm.deltaHkJ, -83.6, 1e-9, "the reaction gave that energy out, so the enthalpy change is negative");
  const cool = H.calorimetry(100, 4.18, -10, 0.05);
  close(cool.deltaHkJ, 83.6, 1e-9, "a temperature that fell means the reaction took energy in");
});

test("Hess from enthalpies of formation", () => {
  const methane = H.hessFromFormation(
    [{ deltaH: -393.5, n: 1 }, { deltaH: -285.8, n: 2 }],
    [{ deltaH: -74.8, n: 1 }, { deltaH: 0, n: 2 }]
  );
  close(methane, -890.3, 1e-9, "burning methane");
  const water = H.hessFromFormation([{ deltaH: -285.8, n: 2 }], [{ deltaH: -241.8, n: 2 }]);
  close(water, -88, 1e-9, "the elements are not always zero");
  assert.throws(() => H.hessFromFormation([], [{ deltaH: 0, n: 1 }]), /على الأقل/);
});

test("bond energies: broken minus made", () => {
  const hcl = H.bondEnthalpy([{ energy: 436, n: 1 }, { energy: 243, n: 1 }], [{ energy: 431, n: 2 }]);
  close(hcl, -183, 1e-9, "hydrogen and chlorine making two molecules of hydrogen chloride");
  const endothermic = H.bondEnthalpy([{ energy: 500, n: 1 }], [{ energy: 400, n: 1 }]);
  close(endothermic, 100, 1e-9, "a bond that costs more than it gives back");
});

test("a Hess cycle from several steps", () => {
  close(H.combineSteps([{ deltaH: -890.3 }, { deltaH: 283, factor: -1 }]), -1173.3, 1e-9, "a step run backwards");
  close(H.combineSteps([{ deltaH: -100, factor: 2 }, { deltaH: -50 }]), -250, 1e-9, "a step doubled");
  close(H.combineSteps([{ deltaH: 40 }]), 40, 1e-12, "one step on its own");
  assert.throws(() => H.combineSteps([{ deltaH: 10, factor: 0 }]), /صفر/);
  assert.throws(() => H.combineSteps([]), /على الأقل/);
});

test("saying which way the energy flows", () => {
  assert.equal(H.isExothermic(-890.3), true);
  assert.equal(H.isExothermic(890.3), false);
  assert.equal(H.isExothermic(0), false);
  assert.match(H.describe(-890.3), /طاردة/);
  assert.match(H.describe(100), /ماصة/);
  assert.match(H.describe(0), /صفر/);
  assert.throws(() => H.describe("warm"), /مش رقم/);
});