# Pour-Over Recipe Builder

A responsive browser-based app built with HTML, CSS, and JavaScript using small OOP classes. The current milestone implements the graphical interface, validated hot and iced recipe calculations, and browser-local recipe saving.

## Scope decision

The project scope is recipe building and saving only. An internet recipe search feature was considered and is canceled; the app does not search, import, or fetch recipes from the internet. The research links below document brewing guidance for the lab rules, not an in-app search feature.

## Run and check it

No build tools or dependencies are required. Open `index.html` directly in a browser, or serve the folder locally:

```powershell
cd Agentic-Programming
python -m http.server 8000
```

Then visit `http://localhost:8000`. Check both Hot and Iced modes, decimal ratios, synchronized preference controls, invalid values, exact pour totals, ice/server instructions, saving, refresh persistence, loading, deleting, and responsive layout behavior.

Agent logs:

- [Implementation agent](logs/implementation.md)
- [Review agent](logs/review.md)
- [Testing agent](logs/testing.md)

## Model and calculation rules

- **Total water budget** is `dose × ratio`, rounded to one decimal place for the displayed budget and downstream calculations. It represents brewing water plus ice, not finished beverage yield.
- Hot mode assigns the entire budget to brewing water and assigns zero ice. Iced mode uses a documented temporary default of 35% of the total water budget as ice; brewing water is the remaining 65%.
- In iced mode, place the calculated ice amount in the server before brewing. The brewing-water target is rounded to a whole gram before pours are allocated; every integer pour is calculated from brewing water only, and the pours sum exactly to that displayed target. Ice is the total water budget minus brewing water, so the displayed budget remains consistent and may leave ice with a decimal amount.
- Expected yield is a temporary assumption: the coffee retains `2 g water per 1 g coffee`, so `yield = total water budget − 2 × dose`. For iced coffee this represents the final served yield after the server ice melts; it is an estimate, not a measured result.
- Roast baseline temperature is 94°C for light, 92.5°C for medium, and 91°C for dark. Grind guidance starts at medium-fine; light moves finer and dark moves coarser.
- The temperature result is bounded to 88–96°C. Acidity preference adds up to 2°C, while bitterness preference subtracts up to 2°C. These opposing terms are combined before the bound, so conflicting high preferences do not create extreme settings.
- Sweetness and body affect the calculated recipe: they change the bounded shares assigned to the bloom, second, third, and final pours. Acidity and bitterness affect temperature and grind together. Thus all four preferences participate in the calculation, with the result kept inside bounded pour and temperature ranges.
- Preference-to-temperature, grind, and pour-share mappings are **experimental assumptions** for this lab interface. They are a transparent starting heuristic, not a claim that a taste slider directly predicts flavor.

## Saving recipes

Enter a recipe name and select **Save Recipe**. The saved record includes every input and the generated recipe. Saved recipes appear in the list with **Load** and **Delete** actions and persist through page refreshes using `localStorage`. Delete opens a confirmation dialog showing the recipe name, with explicit Cancel and Delete choices. **Reset to Defaults** restores the shared initial inputs and recalculates the default recipe without changing saved records. Recipes are saved in the current browser only; clearing browser storage or using another browser/device will not transfer them. The interface reports successful saves, loads, deletes, cancellations, and storage failures.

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

## Screenshots

### Hot Recipe

![Hot coffee recipe](images/hot-recipe.png)

### Iced Recipe

![Iced coffee recipe](images/iced-recipe.png)

### Saved Recipes

![Saved recipes](images/saved-recipes.png)