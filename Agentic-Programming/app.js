/* Pour-over recipe builder. Interfaces are intentionally structural: each class
   consumes only the methods it needs, which keeps ISP lightweight in JavaScript. */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (value, digits = 1) => Number(value.toFixed(digits));

class RecipeInputModel {
  constructor() { this.dose = 20; this.ratio = 16.7; this.roast = "medium"; this.mode = "hot"; this.preferences = { sweetness: 5, acidity: 5, bitterness: 5, body: 5 }; }
}

class InputValidator {
  validate(model) {
    const errors = [];
    if (!Number.isFinite(model.dose) || model.dose < 1 || model.dose > 100) errors.push("Dose must be between 1 and 100 g.");
    else if (Math.abs(model.dose * 10 - Math.round(model.dose * 10)) > 1e-9) errors.push("Dose must use increments of 0.1 g.");
    if (!Number.isFinite(model.ratio) || model.ratio < 1 || model.ratio > 30) errors.push("Brew ratio must be between 1 and 30.");
    else if (Math.abs(model.ratio * 10 - Math.round(model.ratio * 10)) > 1e-9) errors.push("Brew ratio denominator must use increments of 0.1.");
    Object.entries(model.preferences).forEach(([name, value]) => { if (value < 0 || value > 10 || Math.round(value * 10) !== value * 10) errors.push(`${name} must be from 0 to 10 in 0.1 steps.`); });
    return errors;
  }
}

class RoastAdjustmentProvider {
  get(roast) { return ({ light: { temperature: 1.5, grind: -1 }, medium: { temperature: 0, grind: 0 }, dark: { temperature: -1.5, grind: 1 } })[roast]; }
}

class TasteAdjustmentProvider {
  get(preferences) {
    const centered = key => (preferences[key] - 5) / 5;
    return { temperature: 2 * centered("acidity") - 2 * centered("bitterness"), grind: -0.75 * centered("acidity") + 0.75 * centered("bitterness"), sweetness: centered("sweetness"), body: centered("body") };
  }
}

class RecipeCalculator {
  constructor(roastProvider, tasteProvider) { this.roastProvider = roastProvider; this.tasteProvider = tasteProvider; }
  calculate(model) {
    const budget = round(model.dose * model.ratio);
    const roast = this.roastProvider.get(model.roast); const taste = this.tasteProvider.get(model.preferences);
    const temperature = round(clamp(92.5 + roast.temperature + taste.temperature, 88, 96));
    const grindOffset = round(roast.grind + taste.grind, 1);
    // Iced assumption: 35% of the total water budget is ice placed in the server.
    const iceFraction = model.mode === "iced" ? 0.35 : 0;
    const brewingWater = Math.round(budget * (1 - iceFraction));
    const ice = round(budget - brewingWater);
    // Temporary assumption: 2 g of brewing water is retained per gram of coffee.
    const retained = model.dose * 2; const yieldAmount = round(Math.max(0, budget - retained));
    // Sweetness and body alter the pour distribution, not only the prose explanation.
    const s = taste.sweetness; const b = taste.body;
    const shares = [clamp(.15 + .02 * b - .01 * s, .12, .2), clamp(.30 + .03 * s + .02 * b, .25, .37), clamp(.27 + .02 * s - .01 * b, .22, .32)];
    shares.push(1 - shares.reduce((sum, share) => sum + share, 0));
    const times = ["0:00–0:30", "0:30–1:15", "1:15–2:00", "2:00–2:45"];
    let cumulative = 0; const pours = shares.map((share, index) => { const amount = Math.round(index === shares.length - 1 ? brewingWater - cumulative : brewingWater * share); cumulative += amount; return { number: index + 1, time: times[index], amount, cumulative }; });
    return { budget, brewingWater, ice, iceFraction, retained, yieldAmount, temperature, grindOffset, pours, mode: model.mode, roast: model.roast, preferences: model.preferences };
  }
}

class PreferenceControl {
  constructor(name, container, onChange) { const row = document.createElement("div"); row.className = "preference-row"; row.innerHTML = `<label for="${name}-number">${name[0].toUpperCase() + name.slice(1)}</label><input id="${name}-range" type="range" min="0" max="10" step="0.1" value="5" aria-label="${name} preference slider"><input id="${name}-number" type="number" min="0" max="10" step="0.1" value="5" aria-label="${name} preference number">`; container.append(row); this.range = row.querySelector("input[type=range]"); this.number = row.querySelector("input[type=number]"); const sync = event => { const value = event.target.value; this.range.value = value; this.number.value = value; onChange(name, Number(value)); }; this.range.addEventListener("input", sync); this.number.addEventListener("input", sync); }
}

class RecipeView {
  render(recipe) {
    document.querySelector("#water-budget").textContent = `${recipe.budget} g`; document.querySelector("#brewing-water").textContent = `${recipe.brewingWater} g`; document.querySelector("#ice-amount").textContent = recipe.mode === "iced" ? `Ice: ${recipe.ice} g · Iced` : "Ice: 0 g · Hot"; document.querySelector("#temperature").textContent = `${recipe.temperature} °C`; document.querySelector("#yield").textContent = `${recipe.yieldAmount} g`;
    const direction = recipe.grindOffset < 0 ? "finer" : recipe.grindOffset > 0 ? "coarser" : "medium-fine"; document.querySelector("#grind").textContent = `${direction} than a medium-fine baseline`;
    const p = recipe.preferences; const conflicts = p.acidity > 5 && p.bitterness > 5 ? "Acidity and bitterness pull temperature in opposite directions, so their net effect is bounded." : "Temperature and grind respond to the combined acidity and bitterness request."; const modeNote = recipe.mode === "iced" ? `Place ${recipe.ice} g of ice in the server before brewing; the ${recipe.brewingWater} g pour total melts over it.` : "The full water budget is brewed hot, with no ice."; document.querySelector("#recipe-note").textContent = `${modeNote} ${conflicts} Sweetness/body shape the pour split.`;
    document.querySelector("#schedule-body").innerHTML = recipe.pours.map(pour => `<tr><td>${pour.number}</td><td>${pour.time}</td><td>${pour.amount} g</td><td>${pour.cumulative} g</td></tr>`).join("");
  }
}

class RecipeBuilderApp {
  constructor() { this.model = new RecipeInputModel(); this.validator = new InputValidator(); this.calculator = new RecipeCalculator(new RoastAdjustmentProvider(), new TasteAdjustmentProvider()); this.view = new RecipeView(); this.bind(); this.update(); }
  bind() { const form = document.querySelector("#recipe-form"); ["dose", "ratio"].forEach(id => document.querySelector(`#${id}`).addEventListener("input", e => { this.model[id] = Number(e.target.value); this.update(); })); document.querySelectorAll("input[name=roast], input[name=mode]").forEach(input => input.addEventListener("change", e => { this.model[e.target.name] = e.target.value; this.update(); })); Object.keys(this.model.preferences).forEach(name => new PreferenceControl(name, document.querySelector("#preferences"), (key, value) => { this.model.preferences[key] = value; this.update(); })); form.addEventListener("submit", e => e.preventDefault()); }
  update() { const errors = this.validator.validate(this.model); document.querySelector("#validation-message").textContent = errors.join(" "); if (!errors.length) this.view.render(this.calculator.calculate(this.model)); }
}

new RecipeBuilderApp();
