import regions from '../data/regions.json';

/**
 * Generates a random integer between min and max (inclusive)
 */
function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a random birth date based on age
 * @param {number} age 
 * @returns {Date}
 */
function getBirthDate(age) {
  const currentYear = new Date().getFullYear();
  const birthYear = currentYear - age;

  // Random month and day
  const start = new Date(birthYear, 0, 1);
  const end = new Date(birthYear, 11, 31);

  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

/**
 * Formats date to YYYYMMDD
 * @param {Date} date 
 */
function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Calculates the check bit for an 17-digit ID body
 * @param {string} body 
 */
function getCheckBit(body) {
  if (body.length !== 17) return null;

  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];

  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(body[i]) * weights[i];
  }

  const mod = sum % 11;
  return checkCodes[mod];
}

/**
 * Generates a single ID number
 * @param {string} regionCode 
 * @param {string} gender 'male' or 'female'
 * @param {number} age 
 */
function generateSingleID(regionCode, gender, age) {
  // 1. Region Code (6 digits)
  // If regionCode is not provided, pick a random one
  // If regionCode is provided, try to pick a random one that starts with it (to get a leaf node if possible)
  let code = regionCode;
  const allCodes = Object.keys(regions);

  if (!code) {
    code = allCodes[getRandomInt(0, allCodes.length - 1)];
  } else {
    // Filter codes that start with the provided regionCode
    const candidates = allCodes.filter(c => c.startsWith(code));
    if (candidates.length > 0) {
      code = candidates[getRandomInt(0, candidates.length - 1)];
    }
    // If no candidates (shouldn't happen if code is valid), keep code as is
  }

  // 2. Birth Date (8 digits)
  const birthDate = getBirthDate(age);
  const dateStr = formatDate(birthDate);

  // 3. Sequence Code (3 digits)
  // 17th digit: Odd for male, Even for female
  let sequence = getRandomInt(0, 999);
  if (gender === 'male') {
    if (sequence % 2 === 0) sequence++; // Ensure odd
    if (sequence > 999) sequence -= 2;
  } else if (gender === 'female') {
    if (sequence % 2 !== 0) sequence--; // Ensure even
  }

  const sequenceStr = String(sequence).padStart(3, '0');

  // 4. Assemble Body
  const body = `${code}${dateStr}${sequenceStr}`;

  // 5. Calculate Check Bit
  const checkBit = getCheckBit(body);

  return body + checkBit;
}

/**
 * Generates a batch of ID numbers
 * @param {object} params 
 * @param {string} params.regionCode 
 * @param {string} params.gender 
 * @param {number} params.age 
 * @param {number} params.count 
 */
export function generateIDs({ regionCode, gender, age, count = 10 }) {
  const results = [];
  const safeCount = Math.min(Math.max(count, 1), 100); // Clamp between 1 and 100

  for (let i = 0; i < safeCount; i++) {
    results.push(generateSingleID(regionCode, gender, age));
  }

  return results;
}
