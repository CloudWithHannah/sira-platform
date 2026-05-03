import { DefaultAzureCredential } from "@azure/identity";
import { StorageManagementClient } from "@azure/arm-storage";
import { KeyVaultManagementClient } from "@azure/arm-keyvault";
import dotenv from "dotenv";
import { mapToFrameworks } from './mapper.js';
import { calculateScore } from './scorer.js';

dotenv.config();

const credential = new DefaultAzureCredential();
const subscriptionId = process.env.AZURE_SUBSCRIPTION_ID;

export async function runFullScan(resourceGroupName) {
    let rawFindings = [];

    try {
        console.log(`[Azure Scanner] Target: ${resourceGroupName}...`);

        // 1. SCAN STORAGE ACCOUNTS
        console.log(`[Azure Scanner] Checking Storage Accounts...`);
        const storageClient = new StorageManagementClient(credential, subscriptionId);
        
        for await (const account of storageClient.storageAccounts.listByResourceGroup(resourceGroupName)) {
            
            // Check: HTTPS Only
            if (!account.supportsHttpsTrafficOnly) {
                rawFindings.push({
                    resource: account.name,
                    category: "Storage",
                    check: "Enforce HTTPS",
                    severity: "HIGH",
                    status: "FAIL",
                    impact: "Data in transit can be intercepted in cleartext."
                });
            }

            // Check: Public Access
            if (account.allowBlobPublicAccess !== false) {
                rawFindings.push({
                    resource: account.name,
                    category: "Storage",
                    check: "Public Blob Access",
                    severity: "CRITICAL",
                    status: "FAIL",
                    impact: "Anonymous users could read sensitive bank data."
                });
            }
        }

        // 2. SCAN KEY VAULTS
        console.log(`[Azure Scanner] Checking Key Vaults...`);
        const kvClient = new KeyVaultManagementClient(credential, subscriptionId);
        
        for await (const vault of kvClient.vaults.listByResourceGroup(resourceGroupName)) {
            const details = await kvClient.vaults.get(resourceGroupName, vault.name);
            
            // Check: Soft Delete
            if (!details.properties.enableSoftDelete) {
                rawFindings.push({
                    resource: vault.name,
                    category: "KeyVault",
                    check: "Soft Delete Enabled",
                    severity: "MEDIUM",
                    status: "FAIL",
                    impact: "Accidental deletion of secrets is permanent and non-recoverable."
                });
            }
        }

        console.log(`[Azure Scanner] Raw scan complete. Processing intelligence layers...`);

        // 3. APPLY INTELLIGENCE (SIRA Magic)
        const enrichedFindings = rawFindings.map(finding => mapToFrameworks(finding));
        const finalScore = calculateScore(enrichedFindings);

        return {
            score: finalScore,
            summary: {
                total: enrichedFindings.length,
                critical: enrichedFindings.filter(f => f.severity === "CRITICAL").length,
                high: enrichedFindings.filter(f => f.severity === "HIGH").length,
                medium: enrichedFindings.filter(f => f.severity === "MEDIUM").length,
            },
            findings: enrichedFindings
        };

    } catch (error) {
        console.error("[Azure Scanner] Critical Error:", error.message);
        throw error;
    }
}