# Amer Karim - Enthalpy and Hess's Law

The thermochemistry chapter of the Thanawiya chemistry course as a working page: the heat a solution
takes in during a calorimetry experiment and the enthalpy change per mole it gives, Hess's law from
standard enthalpies of formation, the enthalpy change from mean bond energies, and a Hess cycle built
from several steps.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **Calorimetry**: `q = m c dT` in joules, and the enthalpy change per mole in kJ/mol with the sign the
  chemistry uses: a temperature that rose means the reaction gave energy out, so the change is negative.
  A temperature that fell gives a positive change back.
- **Hess from formation enthalpies**: the products minus the reactants, each multiplied by its
  coefficient, which is the calculation behind burning methane giving -890.3 kJ/mol.
- **Bond energies**: the bonds broken minus the bonds made, so hydrogen and chlorine giving two molecules
  of hydrogen chloride comes out at -183 kJ/mol, and a bond that costs more than it gives back comes out
  positive.
- **A Hess cycle**: several steps, each with the factor it enters with. A step run backwards takes -1, a
  step doubled takes 2, and a factor of zero is refused because it would quietly drop a step.
- **Saying which way the energy flows**: exothermic, endothermic, or neither, in words on the page.
- Refusals: a mass, specific heat or number of moles of zero or less, empty lists of terms, mismatched
  pairs on the page, and text that is not a number.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/enthalpy.test.mjs` - the suite.

## License

MIT, Amer Karim.