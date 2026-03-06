// ============================================================
// MATH ENGINE
// All academic calculation formulas live here.
// This is the mathematical core of the system.
// ============================================================

/**
 * Calculate attendance percentage
 * Formula: (P / T) * 100
 */
function attendancePercent(present, total) {
  if (total === 0) return 0;
  return parseFloat(((present / total) * 100).toFixed(2));
}

/**
 * If attendance < 75%:
 * How many consecutive classes must student attend?
 * Formula: (P + x) / (T + x) = 0.75
 * Solving: x = (0.75*T - P) / 0.25
 */
function classesNeeded(present, total) {
  const needed = (0.75 * total - present) / 0.25;
  return needed > 0 ? Math.ceil(needed) : 0;
}

/**
 * If attendance > 75%:
 * How many classes can student safely miss?
 * Formula: P / (T + x) = 0.75
 * Solving: x = P/0.75 - T
 */
function safeLeaveDays(present, total) {
  const safe = (present / 0.75) - total;
  return safe > 0 ? Math.floor(safe) : 0;
}

/**
 * Full attendance analysis for one subject
 */
function analyzeAttendance(present, total) {
  const percent = attendancePercent(present, total);
  const status  = percent >= 75 ? 'safe' : 'shortage';

  return {
    present,
    total,
    percent,
    status,
    shortage: status === 'shortage',
    classesNeeded:   status === 'shortage' ? classesNeeded(present, total) : 0,
    safeLeaveDays:   status === 'safe'     ? safeLeaveDays(present, total) : 0,
    message: status === 'shortage'
      ? `⚠️ Attendance is ${percent}%. Attend ${classesNeeded(present, total)} more consecutive classes to reach 75%.`
      : `✅ Attendance is ${percent}%. You can safely miss up to ${safeLeaveDays(present, total)} more class(es).`,
  };
}

/**
 * Calculate GPA on a 10-point scale
 * Formula: (total_obtained / total_max) * 10
 */
function calculateGPA(internal, external, maxInternal = 40, maxExternal = 60) {
  const total    = parseFloat(internal) + parseFloat(external);
  const maxTotal = parseFloat(maxInternal) + parseFloat(maxExternal);
  const gpa      = parseFloat(((total / maxTotal) * 10).toFixed(2));
  const percent  = parseFloat(((total / maxTotal) * 100).toFixed(2));
  const status   = total >= maxTotal * 0.5 ? 'Pass' : 'Fail';

  // Letter grade based on GPA
  let grade = 'F';
  if (gpa >= 9)      grade = 'O';   // Outstanding
  else if (gpa >= 8) grade = 'A+';
  else if (gpa >= 7) grade = 'A';
  else if (gpa >= 6) grade = 'B+';
  else if (gpa >= 5) grade = 'B';

  return { total, maxTotal, gpa, percent, status, grade };
}

/**
 * Calculate overall CGPA from array of results
 * Weighted by credits
 */
function calculateCGPA(results) {
  if (!results || results.length === 0) return 0;
  let totalPoints = 0;
  let totalCredits = 0;
  for (const r of results) {
    const credits = r.credits || 3;
    totalPoints  += r.grade_points * credits;
    totalCredits += credits;
  }
  return totalCredits > 0
    ? parseFloat((totalPoints / totalCredits).toFixed(2))
    : 0;
}

/**
 * Overall attendance from multiple subjects
 */
function overallAttendance(subjects) {
  const totalPresent = subjects.reduce((s, r) => s + Number(r.present_classes), 0);
  const totalClasses = subjects.reduce((s, r) => s + Number(r.total_classes),   0);
  return {
    totalPresent,
    totalClasses,
    percent: attendancePercent(totalPresent, totalClasses),
  };
}

module.exports = {
  attendancePercent,
  classesNeeded,
  safeLeaveDays,
  analyzeAttendance,
  calculateGPA,
  calculateCGPA,
  overallAttendance,
};
