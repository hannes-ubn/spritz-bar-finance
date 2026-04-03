import { getGaussianUtilization } from './calculations';

/**
 * Advanced Calculations for Phase 2
 */

// Monthly Days Logic (assuming approx. 4.33 weeks per month)
export const WEEKS_PER_MONTH = 4.33;
export const DAYS_IN_MONTH = {
  'MiDo': 2 * WEEKS_PER_MONTH, // Wed, Thu = 2 days/week
  'FrSa': 2 * WEEKS_PER_MONTH, // Fri, Sat = 2 days/week
  'So': 1 * WEEKS_PER_MONTH    // Sun = 1 day/week
};

/**
 * Generate hourly curve for a specific day profile
 */
export function generateAdvancedDailyCurve(profileParams, pricingParams) {
  const { openHour, closeHour, peakHour, stdDev, maxCapacity, seats, turnoverRate, drinksPerGuest } = profileParams;
  const { price, cost } = pricingParams;

  const result = [];
  let totalDrinks = 0;
  let totalRevenue = 0;

  for (let i = openHour; i < closeHour; i++) {
    const rawUtil = getGaussianUtilization(i + 0.5, peakHour, stdDev, maxCapacity);
    const utilPercent = Math.min(Math.max(rawUtil, 0.05), 1.0);
    
    const activeGuests = Math.floor(seats * utilPercent);
    const guestsServed = activeGuests * turnoverRate;
    const drinksSold = guestsServed * drinksPerGuest;
    const revenue = drinksSold * price;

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
    totalDB: totalDrinks * (price - cost),
    totalWKS: totalDrinks * cost
  };
}

/**
 * Calculate the full month based on the 3 day profiles
 */
export function calculateAdvancedMonthlyProfit(profilesData, fixedCosts, pricingParams, personnelParams) {
  // Aggregate revenue and drinks
  let monthlyDrinks = 0;
  let monthlyRevenue = 0;
  let monthlyWKS = 0;

  const hourlyRate = personnelParams.hourlyRate || 18.07;
  
  // Daily costs for each profile
  const costPerDay = {
    MiDo: (personnelParams.hoursMiDo * hourlyRate),
    FrSa: (personnelParams.hoursFrSa * hourlyRate),
    So: (personnelParams.hoursSo * hourlyRate)
  };

  const representativeWeek = [
    { day: 'Mo', drinks: 0, revenue: 0, wks: 0, personnel: 0, totalVarCost: 0, netDB: 0 },
    { day: 'Di', drinks: 0, revenue: 0, wks: 0, personnel: 0, totalVarCost: 0, netDB: 0 },
    { day: 'Mi', drinks: profilesData['MiDo'].totalDrinks, revenue: profilesData['MiDo'].totalRevenue, wks: profilesData['MiDo'].totalWKS, personnel: costPerDay['MiDo'] },
    { day: 'Do', drinks: profilesData['MiDo'].totalDrinks, revenue: profilesData['MiDo'].totalRevenue, wks: profilesData['MiDo'].totalWKS, personnel: costPerDay['MiDo'] },
    { day: 'Fr', drinks: profilesData['FrSa'].totalDrinks, revenue: profilesData['FrSa'].totalRevenue, wks: profilesData['FrSa'].totalWKS, personnel: costPerDay['FrSa'] },
    { day: 'Sa', drinks: profilesData['FrSa'].totalDrinks, revenue: profilesData['FrSa'].totalRevenue, wks: profilesData['FrSa'].totalWKS, personnel: costPerDay['FrSa'] },
    { day: 'So', drinks: profilesData['So'].totalDrinks, revenue: profilesData['So'].totalRevenue, wks: profilesData['So'].totalWKS, personnel: costPerDay['So'] }
  ];

  // Calculate Net Daily DB for the chart: Revenue - WKS - Personnel
  representativeWeek.forEach(d => {
    d.totalVarCost = d.wks + d.personnel;
    d.netDB = d.revenue - d.totalVarCost;
  });

  const weeklyBreakdown = [];

  ['MiDo', 'FrSa', 'So'].forEach(type => {
    const pData = profilesData[type];
    const days = DAYS_IN_MONTH[type];
    
    monthlyDrinks += pData.totalDrinks * days;
    monthlyRevenue += pData.totalRevenue * days;
    monthlyWKS += pData.totalWKS * days;

    weeklyBreakdown.push({
      type,
      name: type === 'MiDo' ? 'Mi-Do' : (type === 'FrSa' ? 'Fr-Sa' : 'Sonntag'),
      revenuePerDay: pData.totalRevenue,
      drinksPerDay: pData.totalDrinks
    });
  });

  const totalDB = monthlyRevenue - monthlyWKS;

  // Personnel Math
  const personnelMonthly = 
    (costPerDay['MiDo'] * DAYS_IN_MONTH['MiDo']) +
    (costPerDay['FrSa'] * DAYS_IN_MONTH['FrSa']) +
    (costPerDay['So'] * DAYS_IN_MONTH['So']);

  // Total Fixed Costs
  const otherFixed = fixedCosts.rent + fixedCosts.electricity + fixedCosts.gema + 
                     fixedCosts.insurance + fixedCosts.marketing + fixedCosts.other + fixedCosts.ownerSalary;
  
  const totalFixedCosts = otherFixed + personnelMonthly;
  const netProfit = totalDB - totalFixedCosts;

  return {
    monthlyDrinks,
    monthlyRevenue,
    monthlyWKS,
    totalDB,
    totalFixedCosts,
    otherFixed,
    personnelMonthly,
    netProfit,
    weeklyBreakdown,
    representativeWeek,
    daysInMonth: DAYS_IN_MONTH
  };
}
