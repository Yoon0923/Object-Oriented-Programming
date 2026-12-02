# Pour-Over Recipe Builder

A responsive browser-based app built with HTML, CSS, and JavaScript using small OOP classes. The current milestone implements the graphical interface, validated inputs, and a live hot-recipe calculation. Iced-water balancing is intentionally reserved for the next milestone.

## Run and check it

No build tools or dependencies are required. Open `index.html` directly in a browser, or serve the folder locally:

```powershell
cd Agentic-Programming
python -m http.server 8000
```

Then visit `http://localhost:8000`. Check that changing either control for each preference updates the other, invalid values show a message, and valid changes update temperature, grind guidance, yield, and the pour schedule. Resize the browser to verify that the two-column desktop layout collapses into a mobile layout.

Agent logs:

- [Implementation agent](logs/implementation.md)
- [Review agent](logs/review.md)
- [Testing agent](logs/testing.md)

## Model and calculation rules

- **Total water budget** is `dose × ratio`. It represents brewing water plus ice, not finished beverage yield.
- The current hot recipe assigns the entire budget to brewing water and assigns zero ice.
- Expected yield is a temporary assumption: the coffee retains `2 g water per 1 g coffee`, so `yield = water budget − 2 × dose`. This is an estimate, not a measured result.
- Roast baseline temperature is 94°C for light, 92.5°C for medium, and 91°C for dark. Grind guidance starts at medium-fine; light moves finer and dark moves coarser.
- The temperature result is bounded to 88–96°C. Acidity preference adds up to 2°C, while bitterness preference subtracts up to 2°C. These opposing terms are combined before the bound, so conflicting high preferences do not create extreme settings.
- Sweetness and body affect the calculated recipe: they change the bounded shares assigned to the bloom, second, third, and final pours. Acidity and bitterness affect temperature and grind together. Thus all four preferences participate in the calculation, with the result kept inside bounded pour and temperature ranges.
- Preference-to-temperature, grind, and pour-share mappings are **experimental assumptions** for this lab interface. They are a transparent starting heuristic, not a claim that a taste slider directly predicts flavor.

## Research notes

Supported guidance used for the baseline:

- [SCA Two-Cup Pour-Over Guidelines](https://sca.coffee/s/best-practices-two-cup-pour-over-brewer.pdf) gives a 22 g / 400 g example, 200°F / 93.5°C water, medium-fine grind, a 50 g bloom, and a roughly 2:30–3:00 brew.
- [SCA brewing-temperature research summary](https://sca.coffee/sca-news/25/issue-15/how-hot-is-hot-enough-brew-temperature-sensory-profile-and-consumer-acceptance-of-brewed-coffee-5dj5b) reports drip-brewing research across 87–93°C and explains that temperature and grind affect extraction; it does not justify a universal taste prediction from temperature alone.
- [World Coffee Research Sensory Lexicon](https://worldcoffeeresearch.org/resources/sensory-lexicon) supports treating sweetness, acidity, bitterness, and body as distinct sensory vocabulary rather than one combined score.

The app therefore uses the SCA example as a baseline and clearly marks the four-preference adjustment equations as experimental. The initial default (20 g coffee, 16.7 ratio, medium roast, all preferences 5) is also a temporary assumption.

## OOP design and ISP

The classes are intentionally small: `RecipeInputModel` stores state, `InputValidator` checks it, the two adjustment providers supply rule data, `RecipeCalculator` performs calculations, `PreferenceControl` synchronizes one pair of controls, `RecipeView` renders results, and `RecipeBuilderApp` coordinates events.

JavaScript does not require formal interfaces. ISP is represented by structural, focused contracts: the coordinator only needs a validator, calculator, and view with their small methods; the calculator only needs providers exposing `get`; and each preference control only needs an `onChange` callback. This keeps interfaces narrow without creating interface-only classes or an unnecessary framework.

## AI Agent Roles

- Implementation agent — builds the interface and recipe logic.
- Review agent — evaluates correctness, readability, SRP, and ISP.
- Testing agent — tests calculations, inputs, and interface behavior.

## Development Log

- Created the project folder and initial README.
- Updated the plan to include a graphical web interface, roast levels, and adjustable taste preferences.
- Agent-specific planning and milestone history are maintained in `logs/implementation.md`, `logs/review.md`, and `logs/testing.md`.
