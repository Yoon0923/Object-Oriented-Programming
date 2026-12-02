# Review Agent Log

## Scope

Reviewed `README.md`, `logs/implementation.md`, `index.html`, `app.js`, and `styles.css`. Application code was not edited.

## Confirmed issues

### 1. Validation does not validate roast and serving mode values

**Reference:** `app.js:12-20`, `app.js:24`, `app.js:41-44`, `app.js:91`

`InputValidator` checks dose, ratio, and preferences, but it never checks that `model.roast` is one of `light`, `medium`, or `dark`, or that `model.mode` is `hot` or `iced`. The calculator assumes those values are valid: an unknown roast makes `roastProvider.get()` return `undefined` and then `roast.temperature` throws; an unknown mode silently follows the hot path while the view labels it as hot unless it happens to equal `iced`. This is reachable if a saved `localStorage` record is edited/corrupted, and it also leaves the model contract incomplete.

**Suggested fix:** Add explicit enum validation for roast and mode. Treat invalid saved records as unloadable and keep the current valid model unchanged. The calculator/provider boundary could also defensively reject unknown values rather than dereferencing `undefined`.

### 2. Saved-storage shape is not validated before use

**Reference:** `app.js:62-67`, `app.js:90-93`

`RecipeStorage.getAll()` returns any successfully parsed JSON value. The rest of the application assumes it is an array of records and that each record has the expected fields. For example, a valid JSON object or array containing malformed entries can cause `.filter`, `.slice`, or `record.inputs...` to throw. The errors are caught at some call sites, but the user receives a generic storage error and cannot recover through the UI without manually clearing browser storage.

**Suggested fix:** Validate that the parsed value is an array and validate each record's required fields and types before returning it. On malformed data, report a specific recovery message or safely ignore invalid records while preserving valid ones.

## Confirmed correct behavior from code inspection

- **Hot/iced budget invariant:** `app.js:37-44,52` calculates a rounded budget, uses all of it for hot mode, and uses the rounded brewing-water target plus the remainder as ice for iced mode. The final pour is the remainder, so integer pours sum to the displayed brewing-water target.
- **Rounding consistency:** `app.js:43-44,52` uses whole grams for brewing water and pours, and derives iced water as the budget remainder. This matches the documented whole-gram pour rule in `README.md`.
- **Yield calculation:** `app.js:45-46` applies the documented temporary `2 g retained water / g coffee` assumption and prevents a negative displayed yield.
- **Recipe storage flow:** `app.js:89-93` snapshots inputs and the generated recipe, and confirmed deletion is delayed until the dialog's Delete action. Cancel does not call storage deletion.
- **Reset behavior:** `app.js:92` creates the shared defaults model, restores all controls, clears the name and status fields, recalculates, and does not modify storage.
- **Delete confirmation:** `index.html:90-100` provides named confirmation with Cancel/Delete actions; `app.js:81,93` renders the name and performs deletion only from the confirm callback.

## Potential concerns

### 1. Dialog accessibility is incomplete

**Reference:** `index.html:90-100`, `app.js:81`

The dialog has `role="alertdialog"`, `aria-modal`, and an initial focus target, but there is no Escape-key handler, focus trap, or focus restoration to the Delete button after closing. Keyboard users can tab behind the modal, and screen-reader focus context may be lost.

**Suggested fix:** Store the triggering button, move focus into the dialog, trap Tab/Shift+Tab while open, close on Escape, and restore focus to the trigger after Cancel/Delete.

### 2. Loaded recipes render the saved recipe snapshot without recalculation

**Reference:** `app.js:89,91`

Loading deliberately restores `record.recipe`, which satisfies the snapshot requirement. However, if the calculator rules change between save and load, the displayed output may no longer match the current application rules or the restored inputs. This is a versioning concern rather than a current functional defect.

**Suggested fix:** Either store a calculation/schema version and migrate old records, or recalculate from restored inputs and document that loading restores inputs rather than an immutable output snapshot.

### 3. Water-budget rounding slightly changes the mathematical product

**Reference:** `app.js:37`, `README.md` model rules

The code rounds `dose * ratio` to one decimal before using it for yield and allocation. For inputs whose exact product has more than one decimal place, the displayed budget and yield are based on the rounded budget rather than the exact product. The subsequent iced invariant is consistent with the displayed budget, but the README's “dose × ratio” wording could be clearer about this presentation rounding.

**Suggested fix:** Keep an exact internal budget for calculations and separately round display/allocation values, or explicitly document that the budget is rounded to one decimal before downstream calculations.

## SRP and ISP assessment

The class boundaries are generally appropriate for the stated scope. `RecipeInputModel`, `InputValidator`, the two providers, `RecipeCalculator`, `PreferenceControl`, `RecipeView`, and `RecipeStorage` each have recognizable responsibilities. `RecipeBuilderApp` is necessarily the coordinator and owns event wiring, application state transitions, and error feedback.

The structural ISP approach is reasonable: the calculator depends on providers exposing `get`, and the coordinator uses narrow validator/calculator/view/storage behaviors. No interface-only abstraction is needed in this JavaScript project. The main design improvement would be to make the model/record validation contract explicit and centralize it, because both loading and calculation currently rely on implicit shape assumptions.

## Overall assessment

The documented calculation rules, hot/iced water accounting, exact pour totals, save/delete confirmation, and reset preservation are implemented coherently. Before submission, address the missing enum/storage validation, then perform keyboard-focused dialog testing and malformed-storage testing in a browser.
