# Testing Agent Log

## Scope and method

Tested the current `app.js` implementation without changing application code. Node.js, Python, browser automation packages, and a local HTTP server were unavailable. Google Chrome was available, so a temporary browser harness loaded the actual `app.js` and exercised its calculator, validator, DOM controls, `localStorage`, and dialog handlers through a local `file:` page. The temporary harness was removed after testing.

## Results

All cases below passed in the final Chrome run unless noted otherwise.

| Test case | Expected | Actual |
|---|---|---|
| Hot, 20 g, ratio 16.7 | Budget 334 g; brewed 334 g; ice 0 g; pours 50/100/90/94 g; cumulative 334 g | Passed exactly |
| Iced, 20 g, ratio 16.7 | Budget 334 g; brewed 217 g; ice 117 g; pours 33/65/59/60 g; cumulative 217 g | Passed exactly |
| Hot decimal ratio, 20 g, 16.5 | Budget 330 g; brewed 330 g; ice 0 g; all pours whole grams | Passed: 330/330/0 |
| Iced decimal ratio, 20 g, 16.5 | JavaScript `Math.round` gives brewed 215 g and ice 115 g; pours 32/65/58/60 g; cumulative 215 g | Passed exactly |
| Unknown roast value | Validator returns an error | Passed |
| Unknown serving mode value | Validator returns an error | Passed |
| Invalid decimal dose, 16.55 g | Validator rejects the non-0.1 increment | Passed |
| Slider to number input | Changing sweetness slider to 7.5 sets number input to 7.5 | Passed |
| Number input to slider | Changing sweetness number input to 3.2 sets slider to 3.2 | Passed |
| Save named recipe | One valid record is written to `localStorage` and shown in the list | Passed |
| Load recipe | Saved dose and ratio restore to 25 g and 15.5, respectively | Passed |
| Delete cancellation | Dialog opens; Cancel leaves one stored record | Passed |
| Delete confirmation | Delete removes the stored record | Passed |
| Reset defaults | Dose 20, ratio 16.7, and Hot mode are restored | Passed |
| Reset preserves saved recipes | Existing saved record remains after reset | Passed |
| Malformed array entry | Invalid entry is ignored, valid entry preserved, warning shown | Passed; valid record plus newly saved record remained |
| Malformed top-level storage object | Storage is handled safely and a new valid save succeeds | Passed |
| Refresh persistence | Recipe saved before `location.reload()` appears after reload | Passed in a separate Chrome run |
| Escape in delete dialog | Escape closes dialog and preserves recipe | Passed |
| Shift+Tab in delete dialog | Focus wraps from Cancel to Delete | Passed |
| Focus restoration after dialog close | Cancel restores focus to the triggering Delete button | Passed after one animation frame |

## Important observation

The implementation uses JavaScript `Math.round` for iced brewing water. Therefore, 330 g × 65% is 214.5 and becomes 215 g, leaving 115 g ice. Earlier implementation notes listed 214 g brewed and 116 g ice for this case; those values do not match the current JavaScript runtime. The current implementation is internally consistent: brewed water plus ice equals the 330 g budget, and pours equal brewed water.

## Limitations

- Testing used headless Chrome and a temporary DOM harness, not a manually operated browser window.
- Responsive layout, visual styling, mouse/keyboard navigation outside the delete dialog, and screen-reader behavior were not visually reviewed.
- Browser storage quota failures and unavailable/blocked `localStorage` were not simulated.
- The test did not assess whether the documented brewing assumptions (35% iced fraction and taste-adjustment equations) are appropriate; it only checked implementation behavior.
- No Node.js syntax check or external test runner was available.
