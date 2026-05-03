/**
 * Calculates a Security Health Score (0-100)
 */
export function calculateScore(findings) {
    let totalDeduction = 0;

    findings.forEach(f => {
        if (f.severity === "CRITICAL") totalDeduction += 25;
        if (f.severity === "HIGH") totalDeduction += 15;
        if (f.severity === "MEDIUM") totalDeduction += 5;
    });

    const score = 100 - totalDeduction;
    return Math.max(score, 0); // Ensure score doesn't go below 0
}