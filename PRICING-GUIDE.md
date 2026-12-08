# How the prices work, and how to update them

All prices come from one file: `js/pricing.js`. Change the numbers at the top, upload the file again, and every fare on the site (home, cars, booking) recalculates.

## What a fare is made of
Fuel + vehicle running costs + driver allowance + pickup and booking fee (+ waiting time and overnight allowance when added).

- **Fuel** = distance x pump price / km per litre. One-way trips are costed at 1.5x the distance because the vehicle usually drives back (`oneWayFactor`). Return trips are costed at 2x the distance.
- **Vehicle running costs** = USD per km for service, tyres, insurance and depreciation (`running`).
- **Driver allowance** is set by total trip time: up to 20 min USD 5, 75 min USD 8, 150 min USD 15, 240 min USD 25, then USD 5 for each extra hour.
- **Pickup and booking fee** per vehicle (`fixed`): airport parking and vehicle preparation.
- **Waiting time** USD 5 per hour. **Overnight stay** USD 25 per night for the driver's accommodation and meals.
- Minimum fare USD 15.

## Numbers used now (December 2026)
- Petrol UGX 7,000 and diesel UGX 7,500 per litre in Kampala (Daily Monitor spot checks: petrol "above 7,000", diesel "nearly 7,500").
- UGX 4,300 per US dollar (about 4,299 on 3 December 2026).

## When fuel or the dollar moves
Edit `petrolUGX`, `dieselUGX` and `rate` in `js/pricing.js`, and `updated` (the date shown to customers).

## Assumptions to check against your real costs
These are my estimates, not your accounts. Adjust them in the same file:
- Fuel economy (`kmpl`): Noah 9 (petrol), Prado 8, HiAce 8, Safari van 7 (diesel).
- `running` and `fixed` per vehicle were calibrated so that, at February 2026 fuel prices, the model reproduces your previous fares; the Safari van has no earlier fare, so its numbers are estimates.
- Distances and times for the ten fixed routes are the same as your old site. Custom distances assume 48 km/h average.
