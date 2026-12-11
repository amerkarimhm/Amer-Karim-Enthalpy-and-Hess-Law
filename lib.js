// Amer Karim Enthalpy and Hess's Law - calorimetry, formation enthalpies, bond energies and Hess cycles (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function positive(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function entries(list, what) {
    if (!Array.isArray(list) || list.length === 0) throw new Error('لازم ' + what + ' واحدة على الأقل');
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i] || {};
      out.push({ value: real(e.deltaH !== undefined ? e.deltaH : e.energy, what + ' رقم ' + (i + 1)), n: positive(e.n, 'المعامل رقم ' + (i + 1)) });
    }
    return out;
  }

  // The heat taken in or given out by a mass warming or cooling: q = m c dT, in joules.
  // A temperature that falls gives a negative q, which is heat leaving the substance.
  function heatEnergy(massG, specificHeat, deltaT) {
    return positive(massG, 'الكتلة') * positive(specificHeat, 'الحرارة النوعية') * real(deltaT, 'التغير في الحرارة');
  }

  // The number of moles in a mass.
  function molesFromMass(massG, molarMass) {
    return positive(massG, 'الكتلة') / positive(molarMass, 'الكتلة المولية');
  }

  // The enthalpy change of a reaction per mole, in kJ/mol, from the heat in joules and the moles that reacted.
  function enthalpyFromHeat(heatJ, moles) {
    return real(heatJ, 'كمية الحرارة') / 1000 / positive(moles, 'عدد المولات');
  }

  // A calorimetry experiment: the heat measured, and the enthalpy change per mole with the sign the
  // chemistry uses. A temperature that rose means the reaction gave energy out, so the sign is negative.
  function calorimetry(massG, specificHeat, deltaT, moles) {
    var q = heatEnergy(massG, specificHeat, deltaT);
    var perMole = enthalpyFromHeat(Math.abs(q), moles);
    return { heatJ: q, deltaHkJ: deltaT > 0 ? -perMole : perMole };
  }

  // Hess from standard enthalpies of formation: the products minus the reactants,
  // each multiplied by its coefficient.
  function hessFromFormation(products, reactants) {
    var p = entries(products, 'ناتج');
    var r = entries(reactants, 'متفاعل');
    var sumP = 0, sumR = 0, i;
    for (i = 0; i < p.length; i++) sumP += p[i].value * p[i].n;
    for (i = 0; i < r.length; i++) sumR += r[i].value * r[i].n;
    return sumP - sumR;
  }

  // Hess from mean bond energies: the bonds broken minus the bonds made, in kJ/mol.
  function bondEnthalpy(broken, made) {
    var b = entries(broken, 'رابطة مكسورة');
    var m = entries(made, 'رابطة متكوّنة');
    var sumB = 0, sumM = 0, i;
    for (i = 0; i < b.length; i++) sumB += b[i].value * b[i].n;
    for (i = 0; i < m.length; i++) sumM += m[i].value * m[i].n;
    return sumB - sumM;
  }

  // A Hess cycle: several steps, each with its own enthalpy change and the factor it enters with.
  // A step run backwards enters with a factor of -1, a step doubled with 2.
  function combineSteps(steps) {
    if (!Array.isArray(steps) || steps.length === 0) throw new Error('لازم خطوة واحدة على الأقل');
    var total = 0;
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i] || {};
      var factor = s.factor === undefined ? 1 : real(s.factor, 'معامل الخطوة رقم ' + (i + 1));
      if (factor === 0) throw new Error('معامل الخطوة رقم ' + (i + 1) + ' مش ممكن يكون صفر');
      total += real(s.deltaH, 'التغير رقم ' + (i + 1)) * factor;
    }
    return total;
  }

  // Which way the energy flows.
  function isExothermic(deltaH) {
    return real(deltaH, 'التغير في الإنثالبي') < 0;
  }

  // The same answer in words, for the page.
  function describe(deltaH) {
    var d = real(deltaH, 'التغير في الإنثالبي');
    if (d < 0) return 'طاردة للحرارة (الإنثالبي بيقل)';
    if (d > 0) return 'ماصة للحرارة (الإنثالبي بيزيد)';
    return 'لا طاردة ولا ماصة، التغير صفر';
  }

  var api = {
    heatEnergy: heatEnergy,
    molesFromMass: molesFromMass,
    enthalpyFromHeat: enthalpyFromHeat,
    calorimetry: calorimetry,
    hessFromFormation: hessFromFormation,
    bondEnthalpy: bondEnthalpy,
    combineSteps: combineSteps,
    isExothermic: isExothermic,
    describe: describe
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Enthalpy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);