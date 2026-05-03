import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Resend } from 'resend'; // <-- We need this!
import { runFullScan } from './scanners/azure.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// <-- Initialize Resend using your .env key
const resend = new Resend(process.env.RESEND_API_KEY); 

app.use(cors());
app.use(express.json());

// The "Scan" Endpoint
app.post('/api/scan', async (req, res) => {
    const { resourceGroup } = req.body;

    if (!resourceGroup) {
        return res.status(400).json({ error: "Resource group name is required" });
    }

    try {
        console.log(`🔍 Starting scan for group: ${resourceGroup}...`);
        
        const scanData = await runFullScan(resourceGroup); 
        
        res.json({ 
            success: true, 
            timestamp: new Date().toISOString(),
            ...scanData 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// The Export PDF / Executive Report Endpoint
app.post('/api/export-report', async (req, res) => {
    const { to, clientName, score } = req.body;

    try {
        const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111; max-width: 600px; margin: 0 auto; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
          
          <div style="background-color: #6B1515; padding: 24px; color: #F0EDE8; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: 4px;">SIRA</h1>
            <p style="margin: 6px 0 0 0; font-size: 10px; opacity: 0.7; letter-spacing: 2px;">BY ETHNOS CYBER</p>
          </div>
          
          <div style="padding: 32px;">
            <h2 style="color: #111; margin-top: 0; font-size: 20px; font-weight: 600;">Executive Security Brief</h2>
            <p style="margin: 0 0 8px 0; font-size: 14px; color: #444;"><strong>Prepared for:</strong> ${clientName}</p>
            <p style="margin: 0 0 24px 0; font-size: 14px; color: #444;"><strong>Environment:</strong> Microsoft Azure</p>

            <div style="background-color: #FEF2F2; padding: 20px; border-radius: 6px; margin: 24px 0; border-left: 4px solid #EF4444;">
              <h3 style="margin: 0 0 8px 0; font-size: 24px; color: #991B1B;">Risk Score: ${score}/100</h3>
              <p style="margin: 0; font-size: 14px; color: #7F1D1D;"><strong>Status:</strong> High Risk. Immediate action required to maintain compliance.</p>
            </div>

            <h3 style="font-size: 16px; margin-bottom: 12px; color: #111;">Executive Summary</h3>
            <p style="font-size: 14px; line-height: 1.6; color: #444; margin-bottom: 16px;">
              Our automated engine scanned your cloud infrastructure. While the majority of your setup is secure, we discovered critical gaps that could allow attackers to intercept your data. 
            </p>
            <p style="font-size: 14px; line-height: 1.6; color: #444; margin-bottom: 24px;">
              Specifically, some of your cloud storage areas are not forcing secure, encrypted connections. Fixing this is legally required to stay compliant with the <strong>Nigeria Data Protection Regulation (NDPR)</strong> and international <strong>ISO 27001</strong> standards.
            </p>

            <h3 style="font-size: 16px; margin-bottom: 12px; color: #111; border-bottom: 1px solid #E5E7EB; padding-bottom: 8px;">Technical Findings</h3>
            <ul style="font-size: 13px; line-height: 1.6; color: #444; padding-left: 20px; margin-bottom: 32px;">
              <li style="margin-bottom: 8px;"><strong>Missing Control:</strong> Enforce HTTPS on Storage Accounts</li>
              <li style="margin-bottom: 8px;"><strong>Target Resource:</strong> <span style="font-family: monospace; color: #1D4ED8;">sirateststore2026</span></li>
              <li style="margin-bottom: 8px;"><strong>Business Impact:</strong> Data in transit can be intercepted in cleartext by unauthorized third parties.</li>
              <li><strong>Frameworks Violated:</strong> NDPR Article 2.1, CIS Azure 3.1, ISO A.13.1.1</li>
            </ul>

            <div style="background-color: #F9FAFB; padding: 16px; border-radius: 6px; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #6B7280;">
                Please log in to the SIRA platform to view the remediation roadmap and exact engineering steps to close these gaps.
              </p>
            </div>
          </div>
        </div>
        `;

        const data = await resend.emails.send({
            from: 'SIRA Engine <onboarding@resend.dev>', 
            to: [to],
            subject: `[CONFIDENTIAL] Executive Security Report: ${clientName}`,
            html: htmlBody
        });

        res.json({ success: true, data });
    } catch (error) {
        console.error("Resend Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// START THE SERVER (Must be at the bottom!)
app.listen(PORT, () => {
    console.log(`🚀 SIRA Backend running on http://localhost:${PORT}`);
});