import axios from 'axios';
import fs from 'fs';
import path from 'path';
import xlsx from 'xlsx';
import { fileURLToPath } from 'url';
import https from 'https';

// --- FIX FOR __dirname IN ES MODULES ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ================================================================
// CONFIGURATION
// ================================================================
const BASE_URL = "https://digimi.assar-insursaconnect.co.rw:6060"; 
const BASE_URL_1 = "https://digimi.assar-insursaconnect.co.rw:9433"; 
const OUTPUT_FOLDER = path.join(__dirname, 'API_Output');
const TEST_DATA_FILE = path.join(__dirname, 'TestData.xlsx'); 

// Ensure Output Directory Exists
if (!fs.existsSync(OUTPUT_FOLDER)) {
    fs.mkdirSync(OUTPUT_FOLDER, { recursive: true });
}

// ================================================================
// HELPER FUNCTIONS
// ================================================================

const timestamp = () => new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');

const saveBase64File = (base64String, filename) => {
    try {
        const cleanString = base64String.split(';base64,').pop();
        const buffer = Buffer.from(cleanString, 'base64');
        const filePath = path.join(OUTPUT_FOLDER, filename);
        fs.writeFileSync(filePath, buffer);
        return `[SAVED]: ${filename}`;
    } catch (e) {
        console.error("❌ Error saving file:", e.message);
        return "Error saving file";
    }
};

const getTestData = (sheetName) => {
    try {
        if (!fs.existsSync(TEST_DATA_FILE)) return [];
        const workbook = xlsx.readFile(TEST_DATA_FILE);
        if (!workbook.SheetNames.includes(sheetName)) return [];
        return xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
    } catch (e) {
        console.error("❌ Error reading Excel:", e.message);
        return [];
    }
};

// --- NEW HELPER: Increment alphanumeric strings (updated for custom amount) ---
// amount = 1 (default) or 2 (for fleet)
const incrementString = (str, amount = 1) => {
    if (!str) return str;
    // Regex to find the number at the very end of the string
    return str.replace(/(\d+)$/, (match) => {
        const length = match.length;
        const num = parseInt(match, 10) + amount; // Add the specific amount
        // Convert back to string and pad with zeros if original had them
        return num.toString().padStart(length, "0");
    });
};

// --- NEW HELPER: Update TestData.xlsx with new numbers ---
const updateTestDataFile = () => {
    console.log("\n🔄 Auto-Incrementing Test Data in Excel...");
    try {
        if (!fs.existsSync(TEST_DATA_FILE)) {
            console.error("❌ Test Data file not found for update.");
            return;
        }

        const workbook = xlsx.readFile(TEST_DATA_FILE);
        
        // List the sheets and columns you want to increment
        const targetSheets = ["CertificateData", "FleetData"];
        const targetColumns = ["PolicyNumber", "Registration", "Chassis number"];

        let isUpdated = false;

        targetSheets.forEach(sheetName => {
            if (workbook.SheetNames.includes(sheetName)) {
                // Convert sheet to JSON
                const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

                // ✅ DETERMINE INCREMENT AMOUNT BASED ON SHEET NAME
                const incrementAmount = (sheetName === "FleetData") ? 2 : 1;

                if (sheetData.length > 0) {
                    // Loop through rows and update columns
                    sheetData.forEach(row => {
                        targetColumns.forEach(col => {
                            if (row[col]) {
                                // Pass the specific increment amount here
                                row[col] = incrementString(row[col].toString(), incrementAmount);
                            }
                        });
                    });

                    // Convert JSON back to Sheet and replace in workbook
                    const newSheet = xlsx.utils.json_to_sheet(sheetData);
                    workbook.Sheets[sheetName] = newSheet;
                    isUpdated = true;
                    console.log(`   -> Updated sheet: ${sheetName} (+${incrementAmount})`);
                }
            }
        });

        if (isUpdated) {
            xlsx.writeFile(workbook, TEST_DATA_FILE);
            console.log("✅ TestData.xlsx successfully updated for next run!");
        } else {
            console.log("⚠️ No matching sheets or data found to update.");
        }

    } catch (e) {
        console.error("❌ Error updating Excel file:", e.message);
        console.error("   (Make sure the Excel file is CLOSED before running the script)");
    }
};

const sendApi = async (name, url, method, payload, token = null) => {
    console.log(`\n==================== ${name.toUpperCase()} REQUEST ====================`);
    console.log(`URL: ${url}`);
    if (payload) console.log(JSON.stringify(payload, null, 2));

    const agent = new https.Agent({  
        rejectUnauthorized: false
    });

    const config = {
        method: method,
        url: url,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        data: payload,
        httpsAgent: agent,
        validateStatus: () => true 
    };

    const result = { name, payload: JSON.stringify(payload), status: 0, response: "", isPass: "FAIL", errorMsg: "" };

    try {
        const response = await axios(config);
        result.status = response.status;
        result.response = JSON.stringify(response.data);
        
        const hasLogicError = response.data?.message?.includes("errorIds");
        
        if (response.status === 200 && !hasLogicError) {
            result.isPass = "PASS";
            result.json = response.data; 
        } else {
            result.errorMsg = response.data?.message || "Request Failed";
        }
    } catch (error) {
        result.errorMsg = error.message;
        console.error(`❌ NETWORK ERROR: ${error.code || error.message}`); 
        if (error.response) {
            console.error(`Status: ${error.response.status}`);
            console.error(`Data: ${JSON.stringify(error.response.data)}`);
        }
    }

    console.log(`\n==================== ${name.toUpperCase()} RESPONSE [${result.status}] ====================`);
    console.log(result.response.substring(0, 500) + (result.response.length > 500 ? "..." : ""));
    
    return result;
};

const saveLogsToExcel = (logs) => {
    const wb = xlsx.utils.book_new();
    
    const excelData = logs.map(log => ({
        "API Name": log.name,
        "Timestamp": timestamp(),
        "Payload": log.payload.length > 30000 ? log.payload.substring(0, 30000) + "..." : log.payload,
        "Response": log.response.length > 30000 ? log.response.substring(0, 30000) + "..." : log.response,
        "Status": log.status,
        "Pass/Fail": log.isPass,
        "Error Message": log.errorMsg
    }));

    const ws = xlsx.utils.json_to_sheet(excelData);
    ws['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 50 }, { wch: 50 }, { wch: 10 }, { wch: 10 }, { wch: 30 }];

    xlsx.utils.book_append_sheet(wb, ws, "API_Logs");
    
    const fileName = `API_LOGS_${new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14)}.xlsx`;
    const filePath = path.join(OUTPUT_FOLDER, fileName);
    
    xlsx.writeFile(wb, filePath);
    console.log(`\n🎉 ALL API LOGS SAVED SUCCESSFULLY → ${filePath}`);
};

// ================================================================
// MAIN EXECUTION FLOW
// ================================================================
(async () => {
    const allLogs = [];

    // --- STEP 1: LOGIN ---
    const loginPayload = { userName: "XYZ_ADMIN", password: "Pass#1word" };
    const loginRes = await sendApi("Company Login", `${BASE_URL}/auth-service/auth/login/company/signIn`, "POST", loginPayload);
    allLogs.push(loginRes);

    const TOKEN = loginRes.json?.data?.token;
    if (!TOKEN) {
        console.error("❌ Login Failed. Aborting.");
        saveLogsToExcel(allLogs);
        return;
    }
    console.log("\n✅ TOKEN GENERATED");

    // --- STEP 2: CERTIFICATE ISSUE ---
    const certData = getTestData("CertificateData");
    let certNumber = "";
    let regNumber = "";
    let policyNumber = "";
    let chassisNumber = "";
    let certRes = null;

    if (certData.length > 0) {
        const row = certData[0]; 
        policyNumber = row['PolicyNumber'];
        regNumber = row['Registration'];
        chassisNumber = row['Chassis number'];

        const certPayload = {
            policyNumber: policyNumber,
            policyHolder: "Alexandria Catherine Montgomery",
            commencingDate: "09/01/2025 12:00",
            expiryDate: "31/12/2025",
            registrationNo: regNumber,
            chassisNo: chassisNumber,
            licensed: "3",
            vehicleType: "Audi A3",
            usage: "Private",
            email: "qaarun23@gmail.com",
            issuedBy: "thomas",
            approvedBy: "chandran",
            smsMobileNo: "9876543211",
            companyId: 10,
            companyCode: "RIC",
            userId: 1201,
            branchCode: "Hea",
            userAccount: "CU"
        };

        certRes = await sendApi("Certificate Issue", `${BASE_URL}/digital-paper/insurancecompanyservice/certificate/certificateIssue`, "POST", certPayload, TOKEN);
        
        if (certRes.isPass === "PASS" && certRes.json?.data?.certificateNumber) {
            certNumber = certRes.json.data.certificateNumber;
            
            if (certRes.json.data.certificateImage) {
                const imgPath = saveBase64File(certRes.json.data.certificateImage, `Cert_Img_${certNumber}.jpg`);
                certRes.response = certRes.response.substring(0, 100) + `... [Image Saved at ${imgPath}]`; 
            }
        }
        allLogs.push(certRes);
    } else {
        console.log("❌ CertificateData sheet is empty.");
    }

    // --- STEP 3 & 4: GET CERTIFICATE ---
    if (certNumber) {
        const getCertRes = await sendApi("Get Certificate PDF", `${BASE_URL}/digital-paper/insurancecompanyservice/certificate/getCertificate?certificateNumber=${certNumber}&companyId=10`, "GET", null, TOKEN);
        
        if (getCertRes.isPass === "PASS" && getCertRes.json?.data?.certificatePdf) {
            const pdfPath = saveBase64File(getCertRes.json.data.certificatePdf, `Cert_Doc_${certNumber}.pdf`);
            getCertRes.response = `[PDF Saved at ${pdfPath}]`;
        }
        allLogs.push(getCertRes);

        const getDetailsRes = await sendApi("Get Certificate Details", `${BASE_URL}/digital-paper/insurancecompanyservice/certificate/certificateDetails?registrationNo=${encodeURIComponent(regNumber)}`, "GET", null, TOKEN);
        allLogs.push(getDetailsRes);
    }

    // --- STEP 5: FLEET UPLOAD ---
    const fleetData = getTestData("FleetData");
    if (fleetData.length >= 2) {
        const fleetPayload = {
            policyNumber: fleetData[0]['PolicyNumber'],
            email: "qaarun23@gmail.com",
            issuedBy: "richard",
            approvedBy: "richard",
            companyCode: "RIC",
            userId: 1358,
            branchCode: "622204",
            smsMobileNo: "0788738523",
            isCertificateImgReq: "false",
            policyDetailsList: [
                {
                    policyHolder: "Laurent Ntawukuriryayo",
                    commencingDate: "05/12/2024",
                    expiryDate: "28/12/2025",
                    registrationNo: fleetData[0]['Registration'],
                    chassisNo: fleetData[0]['Chassis number'],
                    licensed: "05",
                    vehicleType: "Honda Amaze",
                    usage: "PSV"
                },
                {
                    policyHolder: "David Nkurunziza",
                    commencingDate: "05/12/2024",
                    expiryDate: "28/12/2025",
                    registrationNo: fleetData[1]['Registration'],
                    chassisNo: fleetData[1]['Chassis number'],
                    licensed: "05",
                    vehicleType: "Honda Amaze",
                    usage: "PSV"
                }
            ]
        };
        const fleetRes = await sendApi("Fleet Upload", `${BASE_URL_1}/digital-paper/insurancecompanyservice/certificate/fleetCertificateIssue`, "POST", fleetPayload, TOKEN);
        allLogs.push(fleetRes);
    }

    // --- STEP 6: REVOKE ---
    if (certNumber) {
        const revokePayload = {
            userId: 1201,
            reasonId: 4,
            policyNumber: policyNumber,
            registartionNumber: regNumber,
            chassisNumber: chassisNumber,
            certificateNumber: certNumber
        };
        const revokeRes = await sendApi("Revoke Certificate", `${BASE_URL}/digital-paper/insurancecompanyservice/certificate/revoke`, "POST", revokePayload, TOKEN);
        allLogs.push(revokeRes);
    }

    // --- STEP 7: SAVE LOGS ---
    saveLogsToExcel(allLogs);

    // --- STEP 8: UPDATE TEST DATA FOR NEXT RUN ---
    updateTestDataFile();

})();