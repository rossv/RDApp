# RD Studio

A progressive web app for enteral feeding calculations, formulary reference, and unit conversions.

Site: [rossv.github.io/RDApp](https://rossv.github.io/RDApp/) · Repository: [rossv/RDApp](https://github.com/rossv/RDApp)

## Run locally

Requires Node.js 22.18+ and npm.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. No environment variables, account, database, or API keys are required.

To test the production PWA:

```powershell
npm run build
npm run preview
```

Open the preview URL, wait for **Offline ready**, then test reloading with the server stopped. Service workers are enabled for production builds. A published installation requires HTTPS; localhost is supported for development. Browser installation availability varies; the Install app panel includes desktop and iOS instructions.

## Included

- Two calculator tabs: **Meet targets** and **Calculate provision**.
- Daily calorie and protein target ranges.
- Eleven adult enteral formulas with manufacturer nutrition references.
- Feeding duration up to 24 hours per day, including fractional hours.
- Automatic matching of feeding rate and whole Prosource NoCarb packet count.
- Rates in 5 mL/hr steps; custom rate and packet overrides.
- Direct provision calculations from formula, rate, hours, and Prosource packets, without targets.
- Calories, protein, carbohydrate, formula volume, and formula free water.
- An expandable live math breakdown showing the equation, substituted values, and result for every daily total.
- A copyable documentation summary, including the actual rounded rate.
- A searchable formulary reference with all calculation inputs visible.
- Weight, height, and volume converters; favorites; light/dark themes.
- Locally bundled fonts and assets, install icons, offline caching, and update prompts.

## Calculation rules

### Calculator modes

**Meet targets** suggests a feeding rate and Prosource count from daily calorie and protein ranges. Its **Custom** option lets you compare a manual regimen against those ranges.

**Calculate provision** takes a formula, rate, hours per day, and whole Prosource packet count. It calculates daily nutrients directly, without requiring or comparing targets. The same live math and copyable regimen are available in both tabs. Rates use 5 mL/hr steps in both modes; enter zero packets for formula alone.

Formula and hours are shared between tabs. Targets and each mode's manual rate and packet inputs remain in memory while switching. On the first switch to Calculate provision, a completed regimen seeds its inputs; subsequent switches preserve manual edits. **New calculation** clears both modes and keeps the selected tab. Reloading clears all calculation inputs. Arrow keys, Home, and End switch the mode tabs with a keyboard.

### Fast entry

- Valid input advances to the next field after a one-second pause. Use the visible **Auto-advance** switch to disable it; the choice is saved on the device.
- **Enter** advances immediately; **Shift+Enter** moves back. Tab and Shift+Tab retain native behavior. Clicking another control or leaving the window cancels pending auto-advance.
- Paste a full range into a minimum field (for example, `2,000–2,200 kcal/day` or `80–120 g`) to populate both ends and advance to the next range.
- Formula and duration follow the target fields. Existing numeric values select on focus for quick replacement.
- Calculate provision skips the target fields: formula → hours → rate → packets → copy.
- **Ctrl+Enter** / **Cmd+Enter** copies the completed regimen. **New calculation** clears inputs and focuses the first field.
- The results remain visible beside the form on desktop and follow it on phones.

### Matching and totals

The clinician selects a formula and supplies the calorie/protein ranges. The app does not assess formula suitability or patient tolerance.

For each whole packet count, starting at zero, the matching engine intersects the calorie and protein rate intervals, then finds the positive multiples of 5 mL/hr within that intersection. The first feasible packet count wins. Among its feasible rates, the app chooses the one nearest the midpoint of the calorie range after supplement calories are accounted for. Ties round toward the higher rate. If no combination meets both ranges, it reports no match and does not produce an automatic regimen.

Totals are calculated from the selected delivery rate:

```text
formula volume = rate (mL/hr) × feeding hours/day
energy = volume × kcal/mL + packets × 60 kcal
protein = volume / 1,000 × protein g/L + packets × 15 g
carbohydrate = volume / 1,000 × carbohydrate g/L
formula free water = volume / 1,000 × water mL/L
```

The results panel displays up to one decimal place. The copyable summary uses whole numbers. Target comparisons use the unrounded totals. The unit converter precision preference applies only to unit converters.

The **Live math** panel opens with a complete regimen and updates when the formula, rate, hours, or packet count changes. It displays up to 12 significant digits, marks display rounding with `≈`, and retains the calculation engine's full precision for range checks. Collapse it to reduce screen space.

Example: Vital 1.5 Cal at 55 mL/hr for 24 hours plus one Prosource packet supplies 1,320 mL formula, 2,040 kcal, 104.1 g protein, 246.84 g carbohydrate, and 1,008.48 mL formula free water. The **Load Vital 1.5 example** button loads this custom plan. For the same 2,000–2,200 kcal and 80–120 g protein targets, automatic matching selects 60 mL/hr without Prosource, following the fewest-packets rule.

## Manufacturer references

Formula protein, carbohydrate, and water values use a 1,000 mL basis; energy density uses kcal/mL. Values can vary by product presentation. Jevity 1.2 uses the ready-to-hang nutrition profile.

- [Abbott Nutrition adult product reference](https://www.abbottnutrition.com/content/dam/an/abbottnutrition/pdf/product-guides/2025%20Abbott%20Nutrition%20Adult%20Product%20Reference.pdf), including [Vital 1.5 Cal](https://www.abbottnutrition.com/our-products/vital-1_5-cal).
- [Nestlé Health Science product guide](https://www.nestlemedicalhub.com/sites/default/files/2026-05/2026%20Nestle%20Health%20Science%20Product%20Guide-compressed.pdf), Vivonex RTF nutrition information.
- [Medtrition ProSource NoCarb product guide](https://www.medtrition.com/wp-content/uploads/2025/07/ProductGuide-ProSourceNocarb.pdf): 60 kcal, 15 g protein, and 0 g carbohydrate per 30 mL serving.

Formula volume excludes supplement volume. Formula free water excludes supplement water, dilution water, and flushes. Review the current product label before clinical use.

## Data handling

Calculations run in the browser. Inputs stay in memory, survive navigation within the app, and clear on reset or reload. Theme, converter precision, favorites, and auto-advance preferences are saved in a versioned localStorage entry. Service-worker storage contains application assets and formulary data. There is no measurement history, patient identifier field, analytics service, or external font request. Copying places the selected summary on the device clipboard.

## Checks and source map

```powershell
npm run check     # Arithmetic tests, strict TypeScript check, production build
npm run test      # Unit conversions and feeding calculation regression tests
npm run typecheck
```

| Location                            | Purpose                                                           |
| ----------------------------------- | ----------------------------------------------------------------- |
| `src/data/formulary.ts`             | Formula values, manufacturer references, and Prosource definition |
| `src/lib/feeding.ts`                | Pure calculation, matching, and summary functions                 |
| `src/lib/feeding.test.ts`           | Regimen examples, rounding, matching, validation                  |
| `src/components/FeedingPlanner.tsx` | Target, schedule, and results workflow                            |
| `src/components/Formulary.tsx`      | Searchable source values                                          |
| `src/lib/conversions.ts`            | Unit definitions and conversion arithmetic                        |
| `src/hooks/usePlatform.ts`          | Install prompt, connectivity, and PWA updates                     |
| `src/styles.css`                    | Responsive layout and theme tokens                                |
| `vite.config.ts`                    | Build and generated offline service worker                        |

The Workbox build dependency uses an override to a patched `glob` release. The production build and dependency audit were checked with that override.

## GitHub Pages

The workflow in `.github/workflows/deploy.yml` tests and builds every pull request and push to `main`. Successful pushes to `main` publish the app to GitHub Pages. Publishing uses GitHub Actions and requires no API keys or external hosting account.

The workflow sets `VITE_BASE_PATH=/RDApp/`. Vite assets, the PWA manifest, install icons, service-worker scope, and offline navigation all use that base. Local development defaults to `/`.

To preview the Pages build locally in PowerShell:

```powershell
$env:VITE_BASE_PATH = '/RDApp/'
npm run build
npm run preview
```

Open the printed `/RDApp/` URL. To return to a root-based local build, remove the environment variable with `Remove-Item Env:VITE_BASE_PATH` and rebuild.
