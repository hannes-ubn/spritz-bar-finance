/**
 * Spritz Bar Financial Calculations
 * Implements the mathematical model from the business plan 
 * with dynamic Gaussian utilization modelling.
 */

// Basic Pricing constants
export const PRICE_STANDARD_SPRITZ = 5.0;
export const PRICE_SIGNATURE_SPRITZ = 7.0;

export const WARENEINSATZ_STANDARD = 1.6;
export const WARENEINSATZ_SIGNATURE = 2.2;

// Calculated from 50/50 mix typical in the plan
export const AVG_DRINK_REVENUE = 5.4; // roughly matching plan (1090 drinks -> 5886€)
export const AVG_WKS = 1.9; // (1.6 + 2.2) / 2
export const AVG_DECKUNGSBEITRAG = AVG_DRINK_REVENUE - AVG_WKS;

/**
 * Calculate the Gaussian curve value (bell curve) for utilization
 * over the hours of the day. Peak usually between 20:00 and 22:00.
 * 
 * @param {number} hour - 0-24
 * @param {number} peakHour - usually 21 (9PM)
 * @param {number} stdDev - "width" of the peak (e.g. 3 hours)
 * @param {number} maxCapacity - max utilization percentage (e.g. 1.0 = 100%)
 */
export function getGaussianUtilization(hour, peakHour = 21, stdDev = 3, maxCapacity = 1.0) {
  // standard bell curve math
  const variance = stdDev * stdDev;
  const exp = Math.exp(-Math.pow(hour - peakHour, 2) / (2 * variance));
  return maxCapacity * exp;
}

/**
 * Generate an array of hourly metrics for a given day
 * 
 * @param {number} openHour 
 * @param {number} closeHour 
 * @param {number} peakHour
 * @param {number} stdDev 
 * @param {number} maxCapacity 
 * @param {number} seats 
 * @param {number} turnoverRate 
 * @param {number} drinksPerGuest 
 * @returns {Array} List of hourly data objects
 */
export function generateDailyCurve(openHour, closeHour, peakHour, stdDev, maxCapacity, seats, turnoverRate, drinksPerGuest) {
  const result = [];
  let totalDrinks = 0;
  let totalRevenue = 0;

  for (let i = openHour; i < closeHour; i++) {
    const rawUtil = getGaussianUtilization(i + 0.5, peakHour, stdDev, maxCapacity); // 12.5 for 12:00-13:00 bucket
    const utilPercent = Math.min(Math.max(rawUtil, 0.05), 1.0); // minimum 5% utilization, max 100%
    
    const activeGuests = Math.floor(seats * utilPercent);
    // Realistically turnover means "how many new batches of guests per hour" 
    // If turnover is 2.0, then 2 waves of guests sit in that hour. 
    // Though usually turnover is per shift, so turnover per hour is e.g. 1.0 to 1.5
    // Let's assume the slider gives the turnover PER HOUR during that hour. 
    const guestsServed = activeGuests * turnoverRate;
    const drinksSold = guestsServed * drinksPerGuest;
    const revenue = drinksSold * AVG_DRINK_REVENUE;

    totalDrinks += drinksSold;
    totalRevenue += revenue;

    result.push({
      time: `${i}:00`,
      hour: i,
      utilizationPercent: utilPercent * 100,
      guestsServed: Math.round(guestsServed),
      drinksSold: Math.round(drinksSold),
      revenue: revenue
    });
  }

  return {
    hours: result,
    totalDrinks: Math.round(totalDrinks),
    totalRevenue,
    totalDB: totalDrinks * AVG_DECKUNGSBEITRAG
  };
}

/**
 * Calculate Monthly P&L
 */
export function calculateMonthlyProfit(monthlyDrinks, fixCostsOverrides = {}) {
  // Default fixed costs from plan
  const fixedCosts = {
    rent: 4500,
    electricity: 500,
    personnel: 6252,
    gema: 150,
    insurance: 200,
    marketing: 300,
    other: 200,
    ownerSalary: 2770,
    ...fixCostsOverrides // merge any inputs
  };

  const totalFixedCosts = Object.values(fixedCosts).reduce((a,b) => a + b, 0);
  const totalRevenue = monthlyDrinks * AVG_DRINK_REVENUE;
  const totalWKS = monthlyDrinks * AVG_WKS;
  const totalDB = monthlyDrinks * AVG_DECKUNGSBEITRAG;

  const netProfit = totalDB - totalFixedCosts;
  
  // Break even calculation
  const breakEvenDrinks = totalFixedCosts / AVG_DECKUNGSBEITRAG;

  return {
    fixedCosts,
    totalFixedCosts,
    totalRevenue,
    totalWKS,
    totalDB,
    netProfit,
    breakEvenDrinks
  };
}
