import { DefaultAzureCredential } from "@azure/identity";
import { ResourceManagementClient } from "@azure/arm-resources";
import dotenv from "dotenv";

dotenv.config();

async function checkConnection() {
    console.log("🚀 Starting SIRA Connection Test...");
    
    const subscriptionId = process.env.AZURE_SUBSCRIPTION_ID;
    const credential = new DefaultAzureCredential();

    try {
        const client = new ResourceManagementClient(credential, subscriptionId);
        console.log("✅ Authenticated successfully.");

        console.log("📂 Fetching Resource Groups...");
        const groups = [];
        for await (const group of client.resourceGroups.list()) {
            groups.push(group.name);
        }

        if (groups.length > 0) {
            console.log("🟢 Connection Success!");
            console.log("Found Resource Groups:", groups.join(", "));
            
            if (groups.includes("sira-test-rg")) {
                console.log("🎯 Target group 'sira-test-rg' is visible and ready for scanning.");
            } else {
                console.warn("⚠️ Connected, but I don't see 'sira-test-rg'. Check if you created it in this subscription.");
            }
        } else {
            console.log("🟡 Connected, but no Resource Groups found. Check your IAM permissions.");
        }

    } catch (error) {
        console.error("🔴 Connection Failed!");
        console.error("Error Detail:", error.message);
        
        if (error.message.includes("AuthenticationFailed")) {
            console.log("👉 Check your Tenant ID, Client ID, and Secret.");
        } else if (error.message.includes("AuthorizationFailed")) {
            console.log("👉 Your App Registration exists, but it doesn't have the 'Reader' role on the subscription.");
        }
    }
}

checkConnection();