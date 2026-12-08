/* ================================================================
   FUN FAIR UGANDA: PRICING SETTINGS
   Edit the numbers in PRICING when fuel prices or the exchange rate
   change. Every fare on the website recalculates from them.
   ================================================================ */
const PRICING = {
  updated: 'December 2026',
  rate: 4300,            // UGX per 1 USD
  petrolUGX: 7000,       // pump price per litre, Kampala
  dieselUGX: 7500,       // pump price per litre, Kampala
  oneWayFactor: 1.5,     // one-way trips: the vehicle usually drives back, so we cost 1.5x the distance
  minFare: 15,           // lowest fare in USD
  avgSpeed: 48,          // km/h used to estimate drive time for custom distances
  waitPerHour: 5,        // USD per hour of waiting time
  nightAllowance: 25,    // USD per night: driver accommodation and meals on multi-day hires
  // Driver allowance (USD) by total trip time in minutes: [up to minutes, allowance]
  allowanceTiers: [[20, 5], [75, 8], [150, 15], [240, 25]],
  extraHourAllowance: 5, // USD for each extra hour beyond the last tier
  // kmpl = km per litre; running = USD per km for service, tyres, insurance and depreciation;
  // fixed = USD pickup and booking fee (airport parking, vehicle preparation)
  vehicles: [
    { id: 'noah',   name: 'Toyota Noah',               pax: 3, bags: 2, fuel: 'petrol', kmpl: 9, running: 0.31, fixed: 8 },
    { id: 'prado',  name: 'Toyota Land Cruiser Prado', pax: 4, bags: 4, fuel: 'diesel', kmpl: 8, running: 0.65, fixed: 20 },
    { id: 'hiace',  name: 'Toyota HiAce Van',          pax: 6, bags: 6, fuel: 'diesel', kmpl: 8, running: 0.49, fixed: 17 },
    { id: 'safari', name: 'Safari Van (pop-up roof)',  pax: 6, bags: 6, fuel: 'diesel', kmpl: 7, running: 0.60, fixed: 20 }
  ]
};
const fuelUsdPerLitre = v => (v.fuel === 'petrol' ? PRICING.petrolUGX : PRICING.dieselUGX) / PRICING.rate;
function driverAllowance(minutes) {
  const t = PRICING.allowanceTiers;
  for (const [m, a] of t) if (minutes <= m) return a;
  const last = t[t.length - 1];
  return last[1] + PRICING.extraHourAllowance * Math.ceil((minutes - last[0]) / 60);
}
// Price per km (USD) for a one-way trip, used for the "per km" figure on the Cars page
const ratePerKm = v => (fuelUsdPerLitre(v) / v.kmpl + v.running) * PRICING.oneWayFactor;
/* quote(): km = one-way distance, minutes = one-way drive time, v = vehicle index,
   round = return trip with the customer, wait = waiting hours, nights = overnight stays */
function quote({ km, minutes, v, round = false, wait = 0, nights = 0 }) {
  const P = PRICING, V = P.vehicles[v];
  const billedKm = round ? km * 2 : km * P.oneWayFactor;
  const driveMin = round ? minutes * 2 : minutes;
  const lines = [
    ['Fuel', Math.round(billedKm * fuelUsdPerLitre(V) / V.kmpl)],
    ['Vehicle running costs', Math.round(billedKm * V.running)],
    ['Driver allowance', driverAllowance(driveMin + wait * 60)],
    ['Pickup and booking fee', V.fixed]
  ];
  if (wait) lines.push([`Waiting time (${wait} h)`, Math.round(wait * P.waitPerHour)]);
  if (nights) lines.push([`Driver overnight allowance (${nights} night${nights > 1 ? 's' : ''})`, nights * P.nightAllowance]);
  let total = lines.reduce((s, l) => s + l[1], 0);
  if (total < P.minFare) { lines.push(['Minimum fare top-up', P.minFare - total]); total = P.minFare; }
  return { lines, total, driveMin };
}
