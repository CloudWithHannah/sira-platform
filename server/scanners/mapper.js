/**
 * Maps raw technical findings to Regulatory Frameworks
 */
export function mapToFrameworks(finding) {
    const frameworkMap = {
        "Enforce HTTPS": {
            ndpr: "Article 2.1 (Security of Processing)",
            cis: "Azure 2.0 - 3.1",
            iso: "A.13.1.1 (Network Security Management)",
            description: "Encryption in transit is a mandatory requirement for protecting data subjects' information under Nigerian law."
        },
        "Public Blob Access": {
            ndpr: "Article 2.10 (Data Privacy Policy)",
            cis: "Azure 2.0 - 3.2",
            iso: "A.18.1.3 (Protection of Records)",
            description: "Unrestricted public access violates the principle of data minimization and confidentiality."
        },
        "Soft Delete Enabled": {
            ndpr: "Article 2.6 (Data Integrity)",
            cis: "Azure 2.0 - 5.1",
            iso: "A.17.1.2 (Redundancy)",
            description: "Protection against accidental deletion ensures data availability, a core pillar of NDPR."
        }
    };

    const mapping = frameworkMap[finding.check] || {
        ndpr: "General Security Practice",
        cis: "Best Practice",
        iso: "N/A",
        description: "General cloud security hygiene check."
    };

    return {
        ...finding,
        frameworks: mapping
    };
}