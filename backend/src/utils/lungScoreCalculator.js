/**
 * Lung Impact Score Calculator
 * Core scoring engine that computes personalized lung risk
 *
 * Formula:
 *   VulnerabilityScore = ageFactor + smokingFactor + asthmaFactor + bmiFactor
 *
 *   Raw LungImpactScore = (PM2.5 × dailyOutdoorHours × VulnerabilityScore) / 50
 *
 *   Final Score = normalized to 0–100
 *
 * Risk Levels:
 *   0–30  = Low
 *   31–60 = Moderate
 *   61–100 = High
 */

/**
 * Calculate age-based vulnerability factor
 * Elderly and very young are more vulnerable
 */
function calculateAgeFactor(age) {
  if (age < 12) return 1.5; // Children
  if (age < 18) return 1.2; // Teenagers
  if (age < 35) return 1.0; // Young adults
  if (age < 50) return 1.3; // Middle-aged
  if (age < 65) return 1.6; // Pre-senior
  return 2.0; // Senior citizens
}

/**
 * Calculate smoking-based vulnerability factor
 */
function calculateSmokingFactor(isSmoker) {
  return isSmoker ? 2.0 : 1.0;
}

/**
 * Calculate asthma-based vulnerability factor
 */
function calculateAsthmaFactor(hasAsthma) {
  return hasAsthma ? 1.8 : 1.0;
}

/**
 * Calculate BMI-based vulnerability factor
 * Both underweight and obese individuals are more vulnerable
 */
function calculateBmiFactor(weight, height) {
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);

  if (bmi < 18.5) return 1.3; // Underweight
  if (bmi < 25) return 1.0; // Normal
  if (bmi < 30) return 1.2; // Overweight
  if (bmi < 35) return 1.5; // Obese Class I
  return 1.8; // Obese Class II+
}

/**
 * Normalize a value to 0–100 range
 */
function normalize(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * Determine risk level from score
 */
function getRiskLevel(score) {
  if (score <= 30) return "Low";
  if (score <= 60) return "Moderate";
  return "High";
}

/**
 * Main calculation function
 * @param {Object} userProfile - User health profile data
 * @param {Object} aqiData - Current AQI data with pollutant values
 * @returns {Object} - Complete score breakdown
 */
function calculateLungImpactScore(userProfile, aqiData) {
  const {
    age,
    weight,
    height = 170,
    smokingStatus,
    asthmaHistory,
    dailyOutdoorHours,
  } = userProfile;

  const { pm25 } = aqiData;

  // Calculate individual factors
  const ageFactor = calculateAgeFactor(age);
  const smokingFactor = calculateSmokingFactor(smokingStatus);
  const asthmaFactor = calculateAsthmaFactor(asthmaHistory);
  const bmiFactor = calculateBmiFactor(weight, height);

  // Composite vulnerability score
  const vulnerabilityScore =
    ageFactor + smokingFactor + asthmaFactor + bmiFactor;

  // Raw lung impact score
  const rawScore = (pm25 * dailyOutdoorHours * vulnerabilityScore) / 50;

  // Normalize to 0–100
  const finalScore = normalize(rawScore);

  // Determine risk level
  const riskLevel = getRiskLevel(finalScore);

  return {
    score: finalScore,
    riskLevel,
    breakdown: {
      vulnerabilityScore: +vulnerabilityScore.toFixed(2),
      ageFactor: +ageFactor.toFixed(2),
      smokingFactor: +smokingFactor.toFixed(2),
      asthmaFactor: +asthmaFactor.toFixed(2),
      bmiFactor: +bmiFactor.toFixed(2),
      pm25Used: pm25,
      outdoorHoursUsed: dailyOutdoorHours,
    },
  };
}

module.exports = {
  calculateLungImpactScore,
  calculateAgeFactor,
  calculateSmokingFactor,
  calculateAsthmaFactor,
  calculateBmiFactor,
  getRiskLevel,
  normalize,
};
