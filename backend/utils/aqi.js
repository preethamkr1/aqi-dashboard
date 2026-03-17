/**
 * AQI Calculator using US EPA breakpoints
 */

const PM25_BREAKPOINTS = [
  { cLow: 0,     cHigh: 12.0,  iLow: 0,   iHigh: 50  },
  { cLow: 12.1,  cHigh: 35.4,  iLow: 51,  iHigh: 100 },
  { cLow: 35.5,  cHigh: 55.4,  iLow: 101, iHigh: 150 },
  { cLow: 55.5,  cHigh: 150.4, iLow: 151, iHigh: 200 },
  { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
  { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 }
];

const PM10_BREAKPOINTS = [
  { cLow: 0,   cHigh: 54,   iLow: 0,   iHigh: 50  },
  { cLow: 55,  cHigh: 154,  iLow: 51,  iHigh: 100 },
  { cLow: 155, cHigh: 254,  iLow: 101, iHigh: 150 },
  { cLow: 255, cHigh: 354,  iLow: 151, iHigh: 200 },
  { cLow: 355, cHigh: 424,  iLow: 201, iHigh: 300 },
  { cLow: 425, cHigh: 604,  iLow: 301, iHigh: 500 }
];

const NO2_BREAKPOINTS = [
  { cLow: 0,    cHigh: 53,    iLow: 0,   iHigh: 50  },
  { cLow: 54,   cHigh: 100,   iLow: 51,  iHigh: 100 },
  { cLow: 101,  cHigh: 360,   iLow: 101, iHigh: 150 },
  { cLow: 361,  cHigh: 649,   iLow: 151, iHigh: 200 },
  { cLow: 650,  cHigh: 1249,  iLow: 201, iHigh: 300 },
  { cLow: 1250, cHigh: 2049,  iLow: 301, iHigh: 500 }
];

function calcSubIndex(concentration, breakpoints) {
  for (const bp of breakpoints) {
    if (concentration >= bp.cLow && concentration <= bp.cHigh) {
      return Math.round(
        ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (concentration - bp.cLow) + bp.iLow
      );
    }
  }
  return concentration > 500 ? 500 : 0;
}

function getAqiCategory(aqi) {
  if (aqi <= 50)  return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

function getHealthAdvice(aqi) {
  if (aqi <= 50)  return { color: '#00e400', advice: ['Air quality is satisfactory.', 'Enjoy outdoor activities freely.', 'No precautions needed.'] };
  if (aqi <= 100) return { color: '#ffff00', advice: ['Acceptable air quality.', 'Unusually sensitive people should limit prolonged outdoor exertion.', 'Keep windows cracked open.'] };
  if (aqi <= 150) return { color: '#ff7e00', advice: ['Members of sensitive groups may experience health effects.', 'Reduce prolonged or heavy outdoor activity.', 'Keep inhaler or medication handy.'] };
  if (aqi <= 200) return { color: '#ff0000', advice: ['Everyone may begin to experience health effects.', 'Wear an N95 mask outdoors.', 'Avoid outdoor exercise.', 'Close windows and doors.'] };
  if (aqi <= 300) return { color: '#8f3f97', advice: ['Health alert — serious effects for everyone.', 'Remain indoors with air purifier.', 'Wear N95 mask if must go outside.', 'Children and elderly must stay indoors.', 'Seek medical attention if breathing difficulty occurs.'] };
  return { color: '#7e0023', advice: ['Emergency conditions — entire population affected.', 'Do NOT go outside.', 'Seal windows and doors.', 'Use air purifier at maximum setting.', 'Call emergency services if respiratory distress occurs.'] };
}

function calculateAQI(pm25, pm10, no2) {
  const sub_pm25 = calcSubIndex(pm25, PM25_BREAKPOINTS);
  const sub_pm10 = calcSubIndex(pm10, PM10_BREAKPOINTS);
  const sub_no2  = calcSubIndex(no2,  NO2_BREAKPOINTS);
  const aqi = Math.max(sub_pm25, sub_pm10, sub_no2);
  return {
    aqi,
    category: getAqiCategory(aqi),
    health: getHealthAdvice(aqi),
    subIndices: { pm25: sub_pm25, pm10: sub_pm10, no2: sub_no2 }
  };
}

module.exports = { calculateAQI, getAqiCategory, getHealthAdvice };
