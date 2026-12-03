# Pour-Over Recipe Builder

## Purpose

Pour-Over Recipe Builder is a responsive browser application for turning a coffee dose, coffee-to-water ratio, roast level, and independent taste preferences into a starting hot or iced pour-over recipe. It is an ECE 2310 OOP lab application built with HTML, CSS, and JavaScript. Recipes can be named and saved in the current browser; the project does not search for or import internet recipes.

### Concrete usage example

For a hot recipe, enter 20 g of coffee, a 1:15 ratio,
medium roast, and all taste preferences at 5. The app
shows 300 g of brewing water, no ice, and a suggested
temperature of 92.5°C. The four pours are 45 g, 90 g,
81 g, and 84 g, totaling 300 g.

For an iced recipe, enter 20 g of coffee, a 1:8 ratio,
medium roast, and all preferences at 5. The app shows
104 g of brewing water and 56 g of ice. The four pours
are 16 g, 31 g, 28 g, and 29 g, totaling 104 g.

The saved-recipe screenshot shows “Test Recipe V1” with
20 g of coffee, a 1:10 ratio, light roast, sweetness 5,
acidity 10, bitterness 3, and body 4. This recipe uses
130 g of brewing water and 70 g of ice, with a suggested
temperature of 96°C. Users can save a named recipe and
select Load to restore its settings and results.

## Current scope

The implemented scope is recipe calculation and browser-local recipe saving only. Internet recipe search was considered and canceled. The online sources listed below document brewing guidance used to establish baselines; they are not an in-app search or network dependency.

## Inputs and validation

The interface accepts:

- Coffee dose: 1–100 g, in 0.1 g increments.
- Brew ratio denominator: 1–30, in 0.1 increments. The label is `coffee : water`; the calculation is `dose × denominator`.
- Roast: exactly `light`, `medium`, or `dark`.
- Serving mode: exactly `hot` or `iced`.
- Sweetness, acidity, bitterness, and body: independently 0–10 in 0.1 increments, with synchronized range sliders and number inputs.
- Recipe name: a non-empty name is required to save; the visible input has an 80-character HTML maximum.

Invalid dose, ratio, preference, roast, mode, or saved-record values produce validation/storage feedback. Invalid saved inputs are rejected before they can replace the current model.

## Outputs and calculation rules

The app displays:

- Total water budget, brewing water, ice, water temperature, and expected yield.
- Roast/taste-adjusted grind guidance and an explanation of the adjustments.
- Four pour times, integer pour amounts, and integer cumulative water.

The current implementation uses these rules:

- Total water budget is `dose × ratio`, rounded to one decimal place before it is displayed and used downstream.
- Hot mode uses the full rounded budget as brewing water and zero ice.
- Iced mode uses a temporary 35% ice fraction. Brewing water is `Math.round(budget × 0.65)` and ice is `budget − brewing water`, preserving the rounded budget. For example, 330 g becomes 215 g brewing water and 115 g ice because JavaScript `Math.round(214.5)` returns 215.
- Iced ice is placed in the server before brewing. Pours use brewing water only.
- Pour amounts are rounded to whole grams for the first pours; the final pour receives the exact remaining whole grams. Cumulative values are summed from those integer pours, so they end exactly at the displayed brewing-water target.
- Expected yield uses the temporary assumption of 2 g retained brewing water per gram of coffee: `yield = total water budget − 2 × dose`. For iced coffee this estimates the final served amount after server ice melts.
- Roast baselines are 94°C/light, 92.5°C/medium, and 91°C/dark. The result is bounded to 88–96°C.
- Acidity can add up to 2°C and move grind finer; bitterness can subtract up to 2°C and move grind coarser. Conflicting preferences combine before bounds are applied.
- Sweetness and body change the calculated shares of the bloom and later pours. All four preferences therefore affect recipe calculations, not only the explanation.
- Preference adjustment equations, the 35% ice fraction, and the 2 g/g retention assumption are documented experimental lab assumptions rather than universal brewing laws.

## Priorities and failure conditions

The application prioritizes, in order:

1. Preserve valid user input and prevent invalid state from reaching the calculator.
2. Preserve the water invariant: hot brewing water equals the budget; iced brewing water plus ice equals the budget.
3. Preserve integer pour totals: pours and cumulative values must end at brewing water exactly.
4. Prevent unintended deletion: Delete opens a named confirmation; Cancel, Escape, and backdrop dismissal preserve the record; storage changes occur only after Delete is confirmed.
5. Preserve valid saved recipes when storage contains malformed records.

Failure behavior includes:

- Invalid roast/mode/input data: show validation feedback and do not replace the current valid state.
- Malformed top-level storage data: do not use it as recipes; show a clear warning.
- Malformed records in a valid array: ignore the invalid records, preserve valid records, and show a warning. Valid records are rewritten when possible.
- Inconsistent recipe snapshots, including invalid pours or pours that do not equal brewing water: reject the record before rendering, loading, or deletion.
- Storage read/write errors: show a clear browser-storage error.

## OOP design and object communication

The application uses focused classes with simple structural contracts:

- `RecipeInputModel` owns the current dose, ratio, roast, mode, and preference state. It initializes from the shared `DEFAULTS` object.
- `InputValidator` validates live inputs and complete saved records, including generated recipe snapshots.
- `RoastAdjustmentProvider` returns roast temperature/grind adjustments.
- `TasteAdjustmentProvider` converts the four preferences into bounded adjustment inputs.
- `RecipeCalculator` receives a valid model and the two providers, then returns the generated recipe and pour schedule.
- `PreferenceControl` owns one slider/number-input pair and reports synchronized changes through a callback.
- `RecipeStorage` reads, validates, filters, saves, and deletes browser-local records through `localStorage`.
- `RecipeView` renders recipe output, saved records, status messages, and the delete dialog.
- `RecipeBuilderApp` coordinates DOM events, model transitions, validation, calculation, storage, loading, reset, and user feedback.

Communication flows from input events to `RecipeBuilderApp`, then through `InputValidator` and `RecipeCalculator`; the resulting recipe goes to `RecipeView`. Save/load/delete operations pass through `RecipeStorage`, with `RecipeBuilderApp` coordinating status and state changes. Loading validates the stored record before assigning the restored model.

### SRP and ISP

Single Responsibility Principle is applied by keeping calculation, validation, storage, control synchronization, rendering, and coordination separate. `RecipeBuilderApp` is intentionally the coordinator rather than duplicating those responsibilities in the view or storage class.

Interface Segregation Principle is represented structurally in JavaScript. Providers only need a `get` method; validation only needs `validate`/`validateRecord`; storage exposes record operations; and controls communicate through one change callback. No interface-only classes or framework abstractions are added solely to imitate nominal interfaces.

## Agent specifications and editing scope

### Implementation agent

- Responsibilities: build and maintain the application, calculation rules, UI, OOP structure, README, and `logs/implementation.md`.
- Inputs: user requirements, current source, README, review findings, and testing results.
- Outputs: changes inside `Agentic-Programming`, documented assumptions, implementation verification, and implementation history.
- Editing scope: application files, README, and implementation log. It does not write review or testing logs on behalf of those agents.

### Review agent

- Responsibilities: inspect correctness, readability, SRP, ISP, validation, accessibility, and documented assumptions.
- Inputs: current application and project documents.
- Outputs: findings, severity/context, and suggested fixes in `logs/review.md`.
- Editing scope: review log only unless explicitly assigned implementation work.

### Testing agent

- Responsibilities: exercise calculations, validation, DOM synchronization, storage, refresh behavior, deletion, reset, malformed data, and keyboard dialog behavior.
- Inputs: current application and test scenarios derived from requirements and review findings.
- Outputs: pass/fail results, corrected calculations, and limitations in `logs/testing.md`.
- Editing scope: testing log and temporary test harnesses only; it does not modify application code.

## Prompting Process

I first drafted prompts describing my project goals and desired
features. I then used a separate ChatGPT conversation to make
the prompts clearer and more specific before sending them to
the coding agents in VS Code. As development progressed,
I updated the prompts based on the app’s behavior, my own
testing, and the agents’ feedback.
### Original Request and Refined Prompt

My original request in ChatGPT was:

I’d like users to confirm before deleting a saved recipe. When they click Delete, a dialog should display the recipe name and provide Cancel and Delete buttons. Cancel should keep the recipe, while confirming should remove it from both the saved list and browser storage. I’d also like a “Reset to Defaults” button that restores the original coffee dose, brew ratio, roast level, taste preferences, and Hot/Iced selection. 

ChatGPT helped turn this request into a more specific implementation prompt:

> Please add these features:
>
> 1. Delete confirmation
> - When Delete is clicked, ask for confirmation and show
>   the saved recipe's name.
> - Provide Cancel and Delete options.
> - Delete only after confirmation.
> - Update the saved-recipes list and localStorage.
>
> 2. Reset to defaults
> - Add a "Reset to Defaults" button.
> - Restore the initial coffee dose, brew ratio, roast level,
>   taste preferences, and Hot/Iced selection.
> - Synchronize all sliders and number inputs.
> - Clear the recipe name field and validation messages.
> - Recalculate and display the default recipe.
> - Preserve all saved recipes.
> - Use one shared definition of defaults for startup and reset.
>
> Verify cancellation, confirmed deletion, reset behavior,
> and saved-recipe persistence after refreshing.
> Update README.md and logs/implementation.md.

The refined prompt explained how deletion and reset should work, what to test, and which documents to update.

## How the Agents Complemented Each Other

The implementation agent built the interface and recipe logic.
The review agent checked the code against the design and OOP
principles, identifying missing validation and storage-handling
issues. I reviewed these findings and asked the implementation
agent to make corrections.

The testing agent then checked the actual application behavior.
It verified calculations, saved recipes, reset behavior, and
keyboard controls. It also found a rounding discrepancy in an
earlier log, which was corrected in the documentation.

I remained responsible for choosing features, evaluating the
agents’ suggestions, and deciding which changes to make.

## Human-in-the-loop development history

The workflow was iterative: the implementation agent proposed the design, the user revised scope and rules, the implementation agent built milestones, the review agent identified confirmed issues, and the testing agent exercised the final code.

- Initial decision: build a responsive graphical OOP app with roast level and independent sweetness, acidity, bitterness, and body preferences.
- User correction: use “Total water budget,” account for retained water, research brewing sources, document supported guidance versus experimental assumptions, make sweetness/body affect calculations, and keep interfaces simple.
- Milestone 1: implemented the responsive UI, validation, hot calculation, roast/taste adjustments, and source documentation.
- User decision: add iced mode and a coffee:water denominator control. The fixed `1 :` ratio prefix was added during one iteration and removed after the user requested only the editable denominator.
- Milestone 2/3: implemented iced water/ice accounting, brewing-water-only pours, then whole-gram pours with exact totals. The testing agent later corrected the earlier 20 g / 16.5 iced note to the actual JavaScript result of 215 g brewing water and 115 g ice.
- User decision: cancel internet recipe search and keep the scope on recipe saving. Added named localStorage save/load/delete, refresh persistence, and browser-local messaging.
- User request: add named delete confirmation and Reset to Defaults while preserving saved recipes. Added the confirmation dialog, reset workflow, shared defaults, and later keyboard accessibility fixes.
- Review findings: missing roast/mode validation, unsafe malformed-storage assumptions, and incomplete dialog keyboard handling. The implementation agent added enum/record validation, valid-record preservation, warnings, Escape handling, focus trapping, and focus restoration.
- Testing results: the testing agent’s Chrome harness passed the calculator, validation, synchronized controls, saving/loading/deletion, reset, malformed storage, refresh persistence, Escape, focus wrapping, and focus restoration cases. Its limitations are recorded in `logs/testing.md`.

## Git history evidence

Git history supports at least three substantive development-document and application changes; it supports more than three:

- `8140d35` — **Add first recipe builder implementation**: added the first HTML/CSS/JavaScript app and initial implementation documentation.
- `14019cf` and `9ec4a8e` — **Add iced recipes and ratio prefix**: added iced calculations, ratio presentation changes, and corresponding log/README updates.
- `c29d052` — **Add features**: added recipe saving UI, localStorage flow, and implementation history.
- `5465f13` — **Fixed Errors**: added review findings and implementation fixes for validation/storage/dialog behavior.
- `3c77168` — **Record testing results and rounding correction**: added testing-agent results and corrected the iced decimal-ratio calculation history.
- `80f973c` — **Add application screenshots to README**: added the current application screenshots and README documentation update.

Therefore, the requirement for at least three substantive commits is supported by the repository history.

## Execution and checking

No build tools or dependencies are required. From the repository root:

```powershell
cd Agentic-Programming
python -m http.server 8000
```

Open `http://localhost:8000` in a browser. Check hot and iced examples, decimal ratios, preference synchronization, invalid values, integer pour totals, saving, refresh, loading, delete cancellation/confirmation, reset preservation, malformed storage warnings, and keyboard dialog behavior.

The testing agent verified the current code with a temporary Chrome harness. Node.js, a conventional external test runner, and responsive/screen-reader visual review were unavailable. Remaining limitations include untested storage quota failures, blocked localStorage, visual responsive behavior, screen-reader behavior, and whether the experimental brewing assumptions are appropriate. Review and testing logs provide the detailed evidence and limitations.

## References

- [SCA Two-Cup Pour-Over Guidelines](https://sca.coffee/s/best-practices-two-cup-pour-over-brewer.pdf) — baseline temperature, grind, bloom, and timing example.
- [SCA brewing-temperature research summary](https://sca.coffee/sca-news/25/issue-15/how-hot-is-hot-enough-brew-temperature-sensory-profile-and-consumer-acceptance-of-brewed-coffee-5dj5b) — temperature, grind, extraction, and sensory-profile context.
- [World Coffee Research Sensory Lexicon](https://worldcoffeeresearch.org/resources/sensory-lexicon) — distinct sensory vocabulary for sweetness, acidity, bitterness, body, and related attributes.

## Agent logs

- [Implementation agent log](logs/implementation.md)
- [Review agent log](logs/review.md)
- [Testing agent log](logs/testing.md)

## Screenshots

### Hot Recipe

![Hot coffee recipe](images/hot-recipe.png)

### Iced Recipe

![Iced coffee recipe](images/iced-recipe.png)

### Saved Recipes

![Saved recipes](images/saved-recipes.png)
