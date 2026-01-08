// import express from 'express';
// import cors from 'cors';
// import bodyParser from 'body-parser';
// import jwt from 'jsonwebtoken';
// import fs from 'fs-extra';
// import path from 'path';
// import { fileURLToPath } from 'url';
// import { spawn } from 'child_process';
// import https from 'https';
// import { createWriteStream } from 'fs';
// import cron from 'node-cron';
// import nodemailer from 'nodemailer';
// import multer from 'multer';
// import xlsx from 'xlsx';
// import axios from 'axios'; 

// // --- CONFIGURATION ---
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const app = express();
// const PORT = 5000;
// const SECRET_KEY = 'super_secret_automation_key';

// // --- DATA PATHS (Must be defined first) ---
// const DATA_DIR = path.join(__dirname, 'data');
// const REPORTS_DIR = path.join(__dirname, 'data', 'reports');
// const HISTORY_DIR = path.join(__dirname, 'data', 'history');
// const TEMP_DIR = path.join(__dirname, 'temp_execution');
// const UPLOADS_DIR = path.join(__dirname, 'uploads');

// // --- DATABASE FILES ---
// const usersFile = path.join(DATA_DIR, 'users.json');
// const projectsFile = path.join(DATA_DIR, 'projects.json');
// const filesDB = path.join(DATA_DIR, 'files.json');
// const schedulesFile = path.join(DATA_DIR, 'schedules.json'); 
// const integrationsFile = path.join(DATA_DIR, 'integrations.json'); // ✅ Fixed: Defined after DATA_DIR

// app.use(cors());
// app.use(bodyParser.json());

// // --- INITIALIZATION ---
// [DATA_DIR, REPORTS_DIR, HISTORY_DIR, TEMP_DIR, UPLOADS_DIR].forEach(dir => fs.ensureDirSync(dir));

// // Helper to init files if they don't exist
// const initFile = (file, defaultContent = []) => {
//     if (!fs.existsSync(file)) fs.writeJsonSync(file, defaultContent, { spaces: 2 });
// };

// // Initialize DBs
// initFile(usersFile, []);
// initFile(projectsFile, []);
// initFile(filesDB, []);
// initFile(schedulesFile, []);
// initFile(integrationsFile, {}); // ✅ Initialize Integrations as an Object {}

// // --- MEMORY STORES ---
// const activeRuns = new Map();
// const activeSchedules = new Map(); 

// // --- HELPER: DB ACCESS ---
// const readData = (file) => { try { return fs.readJsonSync(file); } catch (e) { return []; } };
// const writeData = (file, data) => fs.writeJsonSync(file, data, { spaces: 2 });

// // --- CONFIGURE MULTER (FILE UPLOAD) ---
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => cb(null, UPLOADS_DIR),
//     filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
// });
// const upload = multer({ storage });

// // --- HELPER: PARSE FILE DATA ---
// const parseFileContent = (filePath, fileExt) => {
//     try {
//         if (fileExt === 'xlsx' || fileExt === 'xls') {
//             const workbook = xlsx.readFile(filePath);
//             const sheetName = workbook.SheetNames[0];
//             return xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
//         } else if (fileExt === 'json') {
//             const rawData = fs.readJsonSync(filePath);
//             if (rawData.info && rawData.item) { // Postman Collection
//                 return rawData.item.map(item => ({
//                     Name: item.name,
//                     Method: item.request?.method || 'FOLDER',
//                     URL: item.request?.url?.raw || '-'
//                 }));
//             } else if (Array.isArray(rawData)) {
//                 return rawData;
//             } else {
//                 return [rawData];
//             }
//         }
//     } catch (error) {
//         console.error("Parsing Error:", error);
//         return [];
//     }
//     return [];
// };

// // ==========================================
// // 📧 1. EMAIL NOTIFICATION SERVICE
// // ==========================================
// // ==========================================
// // 📧 1. EMAIL NOTIFICATION SERVICE
// // ==========================================
// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'insursatesting@gmail.com', // ⚠️ REPLACE WITH YOUR GMAIL
//         pass: 'lduv oiqt aloz pouf'     // ⚠️ REPLACE WITH 16-CHAR APP PASSWORD
//     }
// });

// async function sendEmailNotification(project, tool, status, logs, attachments = []) {
//     try {
//         const subject = `${status === 'Pass' ? '✅' : '❌'} Automation Report: Project ${project}`;
        
//         const htmlBody = `
//             <h2>Automation Execution Report</h2>
//             <p><strong>Project Id:</strong> ${project}</p>
//             <p><strong>Tool:</strong> ${tool}</p>
//             <p><strong>Status:</strong> <span style="color: ${status === 'Pass' ? 'green' : 'red'}; font-weight: bold;">${status}</span></p>
//             <hr/>
//             <h3>Execution Logs (Preview)</h3>
//             <pre style="background: #f4f4f4; padding: 10px; border-radius: 5px;">${logs.slice(-20).join('\n')}</pre>
//             <p><em>Full report attached.</em></p>
//         `;

//         await transporter.sendMail({
//             from: '"Insursa -Automate" <no-reply@autotms.com>',
//             to: 'arunm@insursa.com', // Primary Recipient
            
//             // ✅ ADD CC HERE (Comma separated for multiple emails)
//             cc: 'sudhaninsursa97@gmail.com, vitheeshwari@insursa.com', 
            
//             // Optional: Add BCC (Hidden recipients)
//             // bcc: 'audit@test.com', 

//             subject: subject,
//             html: htmlBody,
//             attachments: attachments
//         });
        
//         console.log("📧 Email Report Sent Successfully.");
//     } catch (err) {
//         console.error("⚠️ Email Failed:", err.message);
//     }
// }


// // ==========================================
// // 🔌 INTEGRATIONS API
// // ==========================================

// // 1. GET Saved Integrations
// app.get('/api/integrations', (req, res) => {
//     const data = readData(integrationsFile);
//     // Ensure we return an object, even if file read fails or returns array by mistake
//     res.json(Array.isArray(data) ? {} : data);
// });

// // 2. SAVE Integration Settings
// app.post('/api/integrations', (req, res) => {
//     const { id, config } = req.body; 
//     let data = readData(integrationsFile);
    
//     // Safety check if data somehow became an array
//     if (Array.isArray(data)) data = {};

//     // Update specific tool config
//     data[id] = config;
    
//     writeData(integrationsFile, data);
//     res.json({ message: "Configuration Saved", config: data[id] });
// });

// app.post('/api/integrations/openproject/status', async (req, res) => {
//     const { url, apiKey } = req.body;

//     if (!url || !apiKey) return res.status(400).json({ message: "Missing Configuration" });

//     try {
//         let apiBase = url;
//         let projectIdentifier = null;

//         if (url.includes('/projects/')) {
//             const parts = url.split('/projects/');
//             apiBase = parts[0]; 
//             projectIdentifier = parts[1].split('/')[0];
//         }

//         const targetApiUrl = projectIdentifier 
//             ? `${apiBase}/api/v3/projects/${projectIdentifier}/work_packages`
//             : `${apiBase}/api/v3/work_packages`;

//         console.log(`🔗 Connecting to: ${targetApiUrl}`);

//         const authHeader = 'Basic ' + Buffer.from(`apikey:${apiKey}`).toString('base64');

//         const response = await axios.get(targetApiUrl, {
//             headers: { 'Authorization': authHeader },
//             params: { 
//                 pageSize: 100,
//                 sortBy: '[["updatedAt", "desc"]]'
//             }
//         });

//         const workPackages = response.data._embedded?.elements || [];
        
//         // --- EXPANDED COUNTERS ---
//         let counts = { new: 0, inProgress: 0, toTest: 0, readyForUAT: 0, reopen: 0 };

//         workPackages.forEach(wp => {
//             const status = wp._links?.status?.title?.toLowerCase() || "";

//             if (status.includes('new')) {
//                 counts.new++;
//             } 
//             else if (status.includes('progress') || status.includes('dev') || status.includes('implementation')) {
//                 counts.inProgress++; // Matches "In Progress", "In Development"
//             }
//             else if (status.includes('test') || status.includes('qa')) {
//                 counts.toTest++; // Matches "To Be Tested", "QA"
//             }
//             else if (status.includes('uat') || status.includes('acceptance') || status.includes('client')) {
//                 counts.readyForUAT++; // Matches "Ready for UAT", "User Acceptance"
//             }
//             else if (status.includes('reopen') || status.includes('re-open')) {
//                 counts.reopen++;
//             }
//         });

//         res.json({
//             success: true,
//             counts: counts, 
//             total: response.data.total
//         });

//     } catch (error) {
//         console.error(`❌ Sync Failed: ${error.message}`);
//         res.status(502).json({ success: false, message: "Sync Failed" });
//     }
// });

// // 4. PROXY: Export OpenProject Data (Multi-Sheet Excel)
// app.post('/api/integrations/openproject/export', async (req, res) => {
//     const { url, apiKey } = req.body;
//     if (!url || !apiKey) return res.status(400).json({ message: "Configuration Missing" });

//     try {
//         let apiBase = url;
//         let projectIdentifier = null;

//         if (url.includes('/projects/')) {
//             const parts = url.split('/projects/');
//             apiBase = parts[0]; 
//             projectIdentifier = parts[1].split('/')[0];
//         }

//         const targetApiUrl = projectIdentifier 
//             ? `${apiBase}/api/v3/projects/${projectIdentifier}/work_packages`
//             : `${apiBase}/api/v3/work_packages`;

//         console.log(`⬇️ Exporting Data from: ${targetApiUrl}`);

//         const authHeader = 'Basic ' + Buffer.from(`apikey:${apiKey}`).toString('base64');

//         // Fetch ALL items (limit set high to 500 for this example)
//         const response = await axios.get(targetApiUrl, {
//             headers: { 'Authorization': authHeader },
//             params: { pageSize: 500, sortBy: '[["updatedAt", "desc"]]' }
//         });

//         const workPackages = response.data._embedded?.elements || [];

//         // --- 1. PREPARE DATA GROUPS ---
//         const groups = {
//             "All Tickets": [],
//             "New": [],
//             "In Progress": [],
//             "To Test": [],
//             "Ready for UAT": [],
//             "Reopen": [],
//             "Closed": []
//         };

//         workPackages.forEach(wp => {
//             // Flatten Data for Excel
//             const row = {
//                 ID: wp.id,
//                 Subject: wp.subject,
//                 Status: wp._links?.status?.title || "Unknown",
//                 Priority: wp._links?.priority?.title || "-",
//                 Assignee: wp._links?.assignee?.title || "Unassigned",
//                 Author: wp._links?.author?.title || "-",
//                 Created: wp.createdAt,
//                 Updated: wp.updatedAt
//             };

//             // Add to "All"
//             groups["All Tickets"].push(row);

//             // Add to Specific Buckets
//             const s = row.Status.toLowerCase();
//             if (s.includes('new')) groups["New"].push(row);
//             else if (s.includes('progress') || s.includes('dev')) groups["In Progress"].push(row);
//             else if (s.includes('test') || s.includes('qa')) groups["To Test"].push(row);
//             else if (s.includes('uat') || s.includes('acceptance')) groups["Ready for UAT"].push(row);
//             else if (s.includes('reopen')) groups["Reopen"].push(row);
//             else if (s.includes('close') || s.includes('done') || s.includes('reject')) groups["Closed"].push(row);
//         });

//         // --- 2. GENERATE EXCEL ---
//         const wb = xlsx.utils.book_new();

//         // Create a Sheet for each Group
//         Object.keys(groups).forEach(sheetName => {
//             const data = groups[sheetName];
//             if (data.length > 0) {
//                 const ws = xlsx.utils.json_to_sheet(data);
//                 xlsx.utils.book_append_sheet(wb, ws, sheetName);
//             }
//         });

//         // Write to Temp File
//         const fileName = `OpenProject_Export_${Date.now()}.xlsx`;
//         const filePath = path.join(TEMP_DIR, fileName);
//         xlsx.writeFile(wb, filePath);

//         // --- 3. SEND FILE ---
//         res.download(filePath, fileName, (err) => {
//             if (err) console.error("Download Error:", err);
//             // Optional: Delete file after download
//             // fs.unlinkSync(filePath); 
//         });

//     } catch (error) {
//         console.error("Export Error:", error.message);
//         res.status(502).json({ message: "Export Failed" });
//     }
// });

// // ==========================================
// // 6. PROXY: Download Sample Import Template (UPDATED WITH 8 COLUMNS)
// // ==========================================
// app.get('/api/integrations/openproject/sample', (req, res) => {
//     try {
//         const wb = xlsx.utils.book_new();
        
//         // Define Sample Data with 8 Columns matching your picture
//         const sampleData = [
//             { 
//                 Subject: "Fix Login Page", 
//                 Description: "Users report 404 error", 
//                 Type: "Bug", 
//                 Priority: "High", 
//                 Assignee: "1", // Use User ID here (e.g., 1, 5)
//                 Category: "", 
//                 StartDate: "2025-01-01", 
//                 FinishDate: "2025-01-05" 
//             },
//             { 
//                 Subject: "Database Migration", 
//                 Description: "Move to new schema", 
//                 Type: "Task", 
//                 Priority: "Normal", 
//                 Assignee: "", 
//                 Category: "", 
//                 StartDate: "2025-02-10", 
//                 FinishDate: "2025-02-20" 
//             }
//         ];

//         const ws = xlsx.utils.json_to_sheet(sampleData);
        
//         // Set column widths
//         ws['!cols'] = [
//             { wch: 30 }, { wch: 40 }, { wch: 10 }, { wch: 10 },
//             { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }
//         ];

//         xlsx.utils.book_append_sheet(wb, ws, "Import Template");

//         const fileName = "OpenProject_Import_Template.xlsx";
//         const filePath = path.join(TEMP_DIR, fileName);
//         xlsx.writeFile(wb, filePath);

//         res.download(filePath, fileName, (err) => {
//             if (err) console.error("Download Error:", err);
//         });

//     } catch (error) {
//         console.error("Template Error:", error);
//         res.status(500).send("Error generating template");
//     }
// });

// // ==========================================
// // 5. PROXY: Import Tickets (UPDATED FOR 8 COLUMNS)
// // ==========================================
// app.post('/api/integrations/openproject/import', upload.single('file'), async (req, res) => {
//     const { url, apiKey } = req.body;
//     if (!req.file) return res.status(400).json({ message: "No file uploaded" });
//     if (!url || !apiKey) return res.status(400).json({ message: "Configuration Missing" });

//     try {
//         let apiBase = url;
//         let projectIdentifier = null;
//         if (url.includes('/projects/')) {
//             const parts = url.split('/projects/');
//             apiBase = parts[0];
//             projectIdentifier = parts[1].split('/')[0];
//         }
        
//         const createUrl = projectIdentifier 
//             ? `${apiBase}/api/v3/projects/${projectIdentifier}/work_packages`
//             : null;

//         if (!createUrl) throw new Error("Could not determine Project ID from URL");

//         // ✅ Read Excel (force dates to be readable strings if possible)
//         const workbook = xlsx.readFile(req.file.path, { cellDates: true });
//         const sheetName = workbook.SheetNames[0];
//         const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { raw: false, dateNF: 'yyyy-mm-dd' });

//         console.log(`📂 Processing ${rows.length} rows for Import...`);

//         const authHeader = 'Basic ' + Buffer.from(`apikey:${apiKey}`).toString('base64');
//         let successCount = 0;
//         let failCount = 0;
//         let errors = [];

//         for (const row of rows) {
//             try {
//                 // 1. Map Priority Name to ID (Simple Mapping)
//                 // Note: You might need to adjust IDs (High=9, Normal=8) based on your OpenProject setup
//                 let priorityId = 8; // Default Normal
//                 if (row.Priority?.toLowerCase().includes('high')) priorityId = 9;
//                 if (row.Priority?.toLowerCase().includes('low')) priorityId = 7;

//                 // 2. Map Type Name to ID
//                 let typeId = 1; // Default Task
//                 if (row.Type?.toLowerCase().includes('bug')) typeId = 2; // Bug
//                 if (row.Type?.toLowerCase().includes('feature')) typeId = 3; 

//                 // 3. Construct Payload
//                 const payload = {
//                     subject: row.Subject || "No Subject",
//                     description: { 
//                         format: "markdown", 
//                         raw: row.Description || "" 
//                     },
//                     startDate: row.StartDate || null,
//                     dueDate: row.FinishDate || null, // OpenProject uses 'dueDate' for Finish Date
//                     _links: {
//                         type: { href: `/api/v3/types/${typeId}` },
//                         priority: { href: `/api/v3/priorities/${priorityId}` }
//                     }
//                 };

//                 // Optional: Add Assignee if provided (MUST BE A USER ID NUMBER)
//                 // OpenProject API requires an ID, not a name like "John". 
//                 if (row.Assignee && !isNaN(row.Assignee)) {
//                     payload._links.assignee = { href: `/api/v3/users/${row.Assignee}` };
//                 }

//                 await axios.post(createUrl, payload, {
//                     headers: { 
//                         'Authorization': authHeader,
//                         'Content-Type': 'application/json'
//                     }
//                 });
//                 successCount++;
//             } catch (err) {
//                 console.error(`Row Failed: ${row.Subject}`, err.response?.data || err.message);
//                 failCount++;
//                 errors.push(`${row.Subject}: ${err.response?.data?.message || "Unknown Error"}`);
//             }
//         }

//         fs.unlink(req.file.path, () => {}); // Cleanup

//         res.json({
//             success: true,
//             message: `Import Completed`,
//             details: `Created: ${successCount} | Failed: ${failCount}`,
//             errors: errors.slice(0, 5) // Return first 5 errors
//         });

//     } catch (error) {
//         console.error("Import Error:", error);
//         res.status(500).json({ message: "Import Failed: " + error.message });
//     }
// });

// // ==========================================
// // 🛠️ 2. EXECUTION ENGINE
// // ==========================================
// async function runAutomationTask(projectId, tool, scriptPath, isHeaded = false) {
//     if (activeRuns.has(String(projectId))) {
//         console.log(`⚠️ Project ${projectId} is busy.`);
//         return;
//     }

//     let cmd = '', args = [], spawnOptions = { shell: true };
//     let finalPath = scriptPath;
//     let isUrl = scriptPath.startsWith('http');

//     try {
//         if (isUrl && tool !== 'Postman') {
//             const fileName = path.basename(scriptPath).split('?')[0] || `script_${Date.now()}`;
//             finalPath = path.join(TEMP_DIR, fileName);
//             await new Promise((resolve, reject) => {
//                 const file = createWriteStream(finalPath);
//                 https.get(scriptPath, (res) => {
//                     if (res.statusCode !== 200) reject("Download failed");
//                     res.pipe(file);
//                     file.on('finish', () => { file.close(); resolve(); });
//                 }).on('error', (e) => { fs.unlink(finalPath, () => {}); reject(e); });
//             });
//         }

//         if (tool === 'Postman') {
//             const reportPath = path.join(REPORTS_DIR, `report-${Date.now()}.json`);
//             cmd = 'newman';
//             args = ['run', isUrl ? scriptPath : `"${scriptPath}"`, '--reporters', 'cli,json', '--reporter-json-export', `"${reportPath}"`, '--insecure'];
//         } else if (tool === 'Eclipse' || tool === 'Selenium') {
//             cmd = 'java';
//             args = ['-jar', `"${finalPath}"`];
//         } else if (tool === 'Katalon') {
//             cmd = 'katalonc'; 
//             args = ['-noSplash', '-runMode=console', `-projectPath="${finalPath}"`];
//         } else if (tool === 'Playwright') {
//             cmd = 'npx';
//             spawnOptions.cwd = path.dirname(finalPath);
//             args = ['playwright', 'test', path.basename(finalPath), '--reporter=line'];
//             if (isHeaded) args.push('--headed');
//         }
//         // ✅ NEW: Handle Custom Node Scripts
//         else if (tool === 'NodeScript') {
//             cmd = 'node';
//             // We assume scripts are stored in the 'scripts' folder
//             // If the UI sends "api_test_suite.js", we build the full path
//             const scriptName = path.basename(scriptPath); 
//             finalPath = path.join(__dirname, 'scripts', scriptName);
            
//             args = [finalPath];
//         }

//         console.log(`🚀 Starting: ${tool} on Project ${projectId}`);
//         const child = spawn(cmd, args, spawnOptions);

//         activeRuns.set(String(projectId), {
//             process: child,
//             logs: [`--- Started ${tool} Execution ---`, new Date().toLocaleString() + '\n'],
//             status: 'running'
//         });

//         child.stdout.on('data', (d) => {
//             if (activeRuns.has(String(projectId))) activeRuns.get(String(projectId)).logs.push(d.toString());
//         });
//         child.stderr.on('data', (d) => {
//             if (activeRuns.has(String(projectId))) activeRuns.get(String(projectId)).logs.push(`[ERROR] ${d.toString()}`);
//         });

//         // ... inside runAutomationTask ...

//         child.on('close', async (code) => {
//             const run = activeRuns.get(String(projectId));
//             if (run) {
//                 run.logs.push(`\n--- Finished (Code: ${code}) ---`);
//                 run.status = 'stopped';

//                 const isFail = code !== 0 || run.logs.some(l => l.includes('FAIL') || l.includes('Error') || l.includes('[errored]'));
//                 const finalStatus = isFail ? 'Fail' : 'Pass';

//                 // 1. Save History Log
//                 const historyId = Date.now();
//                 const historyFilePath = path.join(HISTORY_DIR, `${projectId}_${historyId}.json`);
                
//                 fs.writeJsonSync(historyFilePath, {
//                     id: historyId, projectId, tool, date: new Date().toISOString(), status: finalStatus, logs: run.logs
//                 });

//                 // 2. Prepare Email Attachments
//                 const attachments = [];
                
//                 // A. Always attach the raw Execution Logs
//                 attachments.push({ filename: 'Execution_Log.json', path: historyFilePath });

//                 // B. If NodeScript, find generated files (Excel, Images, PDF)
//                 if (tool === 'NodeScript') {
//                     const outputDir = path.join(__dirname, 'scripts', 'API_Output');
                    
//                     if (fs.existsSync(outputDir)) {
//                         try {
//                             // Get all files with their modification time
//                             const files = fs.readdirSync(outputDir).map(file => {
//                                 const filePath = path.join(outputDir, file);
//                                 return { 
//                                     name: file, 
//                                     path: filePath, 
//                                     mtime: fs.statSync(filePath).mtime 
//                                 };
//                             });

//                             // ✅ Filter: Only attach files created/modified in the last 2 minutes
//                             // This ensures we don't attach old reports from yesterday
//                             const now = new Date();
//                             const recentFiles = files.filter(f => (now - f.mtime) < 2 * 60 * 1000); // 2 minutes threshold

//                             recentFiles.forEach(f => {
//                                 // Check extensions for Excel, Images, PDFs
//                                 if (f.name.match(/\.(xlsx|xls|jpg|jpeg|png|pdf)$/i)) {
//                                     console.log(`📎 Attaching: ${f.name}`);
//                                     attachments.push({ filename: f.name, path: f.path });
//                                 }
//                             });

//                         } catch (e) {
//                             console.error("Error reading output dir:", e);
//                         }
//                     }
//                 }

//                 // C. If Postman, attach its report
//                 if (tool === 'Postman') {
//                     try {
//                         const files = fs.readdirSync(REPORTS_DIR);
//                         const recentReport = files.filter(f => f.startsWith('report-')).sort().reverse()[0];
//                         if (recentReport) {
//                             attachments.push({ filename: 'Postman_Report.json', path: path.join(REPORTS_DIR, recentReport) });
//                         }
//                     } catch(e) {}
//                 }

//                 // 3. Send Email with ALL Attachments
//                 await sendEmailNotification(projectId, tool, finalStatus, run.logs, attachments);

//                 // Cleanup
//                 activeRuns.delete(String(projectId));
//                 if (isUrl && tool !== 'Postman') fs.remove(finalPath).catch(() => {});
//             }
//         });

//     } catch (err) { console.error("Exec Error:", err); }
// }

// // ==========================================
// // ⏰ 3. SCHEDULER SYSTEM
// // ==========================================
// function getCronFromSchedule(sch) {
//     const [hour, minute] = sch.time.split(':');
//     if (sch.frequency === 'Daily') return `${minute} ${hour} * * *`;
//     if (sch.frequency === 'Weekly') return `${minute} ${hour} * * 1`; 
//     if (sch.frequency === 'Once') {
//         const [y, m, d] = sch.date.split('-');
//         return `${minute} ${hour} ${d} ${m} *`; 
//     }
//     return null;
// }

// // ==========================================
// // ⏰ 3. SCHEDULER SYSTEM (Updated with End Date check)
// // ==========================================
// function initSchedules() {
//     activeSchedules.forEach(task => task.stop());
//     activeSchedules.clear();

//     const schedules = readData(schedulesFile);
//     console.log(`⏰ Initializing ${schedules.length} Schedules...`);

//     schedules.forEach(s => {
//         // Skip "Once" tasks that are in the past
//         if (s.frequency === 'Once') {
//             const scheduledTime = new Date(`${s.date}T${s.time}`);
//             if (scheduledTime < new Date()) return;
//         }

//         const cronExpr = getCronFromSchedule(s);
//         if (cronExpr && cron.validate(cronExpr)) {
//             const task = cron.schedule(cronExpr, () => {
                
//                 // ✅ NEW: Check if End Date has passed
//                 if (s.endDate) {
//                     const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
//                     if (today > s.endDate) {
//                         console.log(`⏹️ Schedule Expired: ${s.title}`);
//                         task.stop(); 
//                         activeSchedules.delete(s.id);
//                         return; // Stop execution
//                     }
//                 }

//                 console.log(`⏰ Running Scheduled Task: ${s.title}`);
//                 const projects = readData(projectsFile);
//                 const project = projects.find(p => p.id == s.projectId);
//                 const config = project?.configs?.find(c => c.configId == s.configId);

//                 if (project && config) {
//                     runAutomationTask(s.projectId, config.tool, config.path, false);
//                 } else {
//                     console.error("Scheduled task config not found");
//                 }
//             });
//             activeSchedules.set(s.id, task);
//         }
//     });
// }

// // ==========================================
// // 🔗 4. API ROUTES
// // ==========================================

// // --- AUTH ---
// app.post('/api/login', (req, res) => {
//     const u = readData(usersFile).find(x => x.email === req.body.email && x.password === req.body.password);
//     if (u) res.json({ token: jwt.sign({ id: u.id }, SECRET_KEY), user: u }); else res.status(401).json({});
// });

// // --- PROJECTS ---
// app.get('/api/projects', (req, res) => res.json(readData(projectsFile)));
// app.post('/api/projects', (req, res) => {
//     const projects = readData(projectsFile);
//     projects.push({ id: Date.now(), ...req.body, status: 'In Progress', configs: [] });
//     writeData(projectsFile, projects);
//     res.json({ message: "Created" });
// });
// app.delete('/api/projects/:id', (req, res) => {
//     let projects = readData(projectsFile).filter(p => p.id != req.params.id);
//     writeData(projectsFile, projects);
//     res.json({ message: "Deleted" });
// });

// // --- SCHEDULES ---
// app.get('/api/schedules', (req, res) => res.json(readData(schedulesFile)));
// app.post('/api/schedules', (req, res) => {
//     const schedules = readData(schedulesFile);
//     const newSchedule = { id: Date.now(), ...req.body, created_at: new Date().toISOString() };
//     schedules.push(newSchedule);
//     writeData(schedulesFile, schedules);
//     initSchedules(); 
//     res.json(newSchedule);
// });

// // ... existing POST /api/schedules ...

// // ✅ NEW: Update a Schedule (PUT)
// app.put('/api/schedules/:id', (req, res) => {
//     let schedules = readData(schedulesFile);
//     const id = parseInt(req.params.id);
//     const index = schedules.findIndex(s => s.id === id);

//     if (index !== -1) {
//         // Merge existing schedule with new data
//         schedules[index] = { 
//             ...schedules[index], 
//             ...req.body,
//             updated_at: new Date().toISOString()
//         };
//         writeData(schedulesFile, schedules);
//         initSchedules(); // 🔄 Restart Cron Jobs with new settings
//         res.json(schedules[index]);
//     } else {
//         res.status(404).json({ message: "Schedule not found" });
//     }
// });

// // ... existing DELETE /api/schedules/:id ...
// app.delete('/api/schedules/:id', (req, res) => {
//     const schedules = readData(schedulesFile).filter(s => s.id != req.params.id);
//     writeData(schedulesFile, schedules);
//     initSchedules(); 
//     res.json({ success: true });
// });

// // --- FILES ---
// app.post('/api/files/upload', upload.single('file'), (req, res) => {
//     try {
//         if (!req.file) return res.status(400).json({ message: "No file received" });
//         const { projectId } = req.body;
//         const fileExt = req.file.originalname.split('.').pop().toLowerCase();

//         const files = readData(filesDB);
//         const newFile = {
//             id: Date.now(),
//             name: req.file.originalname,
//             path: req.file.path,
//             projectId: projectId,
//             type: fileExt,
//             size: `${(req.file.size / 1024).toFixed(1)} KB`,
//             updatedAt: new Date().toISOString()
//         };
//         files.push(newFile);
//         writeData(filesDB, files);

//         const parsedData = parseFileContent(req.file.path, fileExt);
//         res.json({ message: "Success", data: parsedData });
//     } catch (error) {
//         console.error("Upload Error:", error);
//         res.status(500).json({ message: error.message });
//     }
// });

// app.get('/api/projects/:id/files', (req, res) => {
//     const files = readData(filesDB).filter(f => f.projectId == req.params.id);
//     res.json(files);
// });

// app.get('/api/projects/:id/history', (req, res) => {
//     try {
//         // Read all files in history folder
//         const files = fs.readdirSync(HISTORY_DIR).filter(f => f.endsWith('.json'));
        
//         // Filter for files starting with "projectId_" (e.g. "171234_175678.json")
//         const projectHistory = files
//             .filter(f => f.startsWith(`${req.params.id}_`))
//             .map(f => {
//                 try { return fs.readJsonSync(path.join(HISTORY_DIR, f)); } 
//                 catch (e) { return null; }
//             })
//             .filter(Boolean) // Remove nulls
//             .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort newest first

//         res.json(projectHistory);
//     } catch (e) {
//         console.error("History Error:", e);
//         res.json([]);
//     }
// });

// app.get('/api/files/:id/content', (req, res) => {
//     const file = readData(filesDB).find(f => f.id == req.params.id);
//     if (!file) return res.status(404).json([]);
//     const data = parseFileContent(file.path, file.type);
//     res.json(data);
// });

// app.delete('/api/files/:id', (req, res) => {
//     const files = readData(filesDB);
//     const file = files.find(f => f.id == req.params.id);
//     if (file) {
//         fs.unlink(file.path, () => {});
//         writeData(filesDB, files.filter(f => f.id != req.params.id));
//     }
//     res.json({ message: "Deleted" });
// });

// // --- CONFIGS ---
// app.post('/api/projects/:id/configs', (req, res) => {
//     const projects = readData(projectsFile);
//     const p = projects.find(x => x.id == req.params.id);
//     if (p) {
//         p.configs = p.configs || [];
//         p.configs.push({ configId: Date.now(), ...req.body });
//         writeData(projectsFile, projects);
//     }
//     res.json({});
// });
// // DELETE Script Config (Corrected ID Logic)
// app.delete('/api/projects/:pid/configs/:cid', (req, res) => {
//     try {
//         const projects = readData(projectsFile);
//         const pIndex = projects.findIndex(x => x.id == req.params.pid);
        
//         if (pIndex !== -1 && projects[pIndex].configs) {
//             const originalCount = projects[pIndex].configs.length;
            
//             // ✅ FIX: Convert req.params.cid to Number using parseInt()
//             const configIdToDelete = parseInt(req.params.cid);

//             projects[pIndex].configs = projects[pIndex].configs.filter(c => c.configId !== configIdToDelete);
            
//             if (projects[pIndex].configs.length < originalCount) {
//                 writeData(projectsFile, projects);
//                 res.json({ message: "Deleted successfully" });
//             } else {
//                 res.status(404).json({ message: "Script ID not found" });
//             }
//         } else {
//             res.status(404).json({ message: "Project not found" });
//         }
//     } catch (e) {
//         console.error(e);
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // --- RUNTIME CONTROLS ---
// app.post('/api/run-test', async (req, res) => {
//     await runAutomationTask(req.body.projectId, req.body.tool, req.body.scriptPath, req.body.isHeaded);
//     res.json({ message: "Started" });
// });

// app.get('/api/test-status/:projectId', (req, res) => {
//     const run = activeRuns.get(String(req.params.projectId));
//     res.json(run ? { status: run.status, logs: run.logs } : { status: 'idle', logs: [] });
// });

// app.post('/api/stop-test/:projectId', (req, res) => {
//     const run = activeRuns.get(String(req.params.projectId));
//     if (run && run.status === 'running') {
//         try {
//             process.kill(run.process.pid);
//             spawn("taskkill", ["/pid", run.process.pid, '/f', '/t']);
//             run.logs.push("\n[SYSTEM] Force Stopped.");
//             run.status = 'stopped';
//             res.json({ message: "Killed" });
//         } catch (e) { res.status(500).json({ message: "Error" }); }
//     } else res.status(400).json({ message: "Not running" });
// });

// app.post('/api/clear-logs/:projectId', (req, res) => {
//     activeRuns.delete(String(req.params.projectId));
//     res.json({ message: "Cleared" });
// });

// // --- ANALYTICS ---
// // --- ANALYTICS (Robust Version) ---
// app.get('/api/analytics', (req, res) => {
//     try {
//         // 1. Safety Check: If directory doesn't exist, return empty data immediately
//         if (!fs.existsSync(HISTORY_DIR)) {
//             return res.json({
//                 summary: { total: 0, passed: 0, failed: 0, passRate: 0 },
//                 runHistory: [],
//                 errorDistribution: [],
//                 recentReports: []
//             });
//         }

//         const files = fs.readdirSync(HISTORY_DIR).filter(f => f.endsWith('.json'));
        
//         const allRuns = files.map(f => {
//             try { 
//                 const raw = fs.readJsonSync(path.join(HISTORY_DIR, f));
//                 // 2. Validate essential fields to prevent sort/filter crashes
//                 if (!raw || !raw.date) return null;
//                 return raw;
//             } catch (e) { 
//                 return null; // Skip corrupt files
//             }
//         }).filter(r => r !== null);

//         // 3. Sort safely (handle invalid dates)
//         const sortedRuns = allRuns.sort((a, b) => {
//             const dateA = new Date(a.date).getTime() || 0;
//             const dateB = new Date(b.date).getTime() || 0;
//             return dateB - dateA; 
//         });

//         const total = allRuns.length;
//         const passed = allRuns.filter(r => r.status === 'Pass').length;
//         const failed = allRuns.filter(r => r.status === 'Fail').length;
//         const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

//         const last7Days = [...Array(7)].map((_, i) => {
//             const d = new Date();
//             d.setDate(d.getDate() - i);
//             return d.toLocaleDateString('en-US', { weekday: 'short' });
//         }).reverse();

//         const runHistory = last7Days.map(day => {
//             const runsOnDay = allRuns.filter(r => {
//                 const runDate = new Date(r.date);
//                 return !isNaN(runDate) && runDate.toLocaleDateString('en-US', { weekday: 'short' }) === day;
//             });
//             return {
//                 date: day,
//                 pass: runsOnDay.filter(r => r.status === 'Pass').length,
//                 fail: runsOnDay.filter(r => r.status === 'Fail').length
//             };
//         });

//         const errors = {};
//         allRuns.filter(r => r.status === 'Fail').forEach(r => {
//             // 4. Safely handle logs (prevent circular JSON or nulls)
//             const logText = JSON.stringify(r.logs || []).substring(0, 5000); // Limit analysis to first 5000 chars for speed
//             let type = "Other";
//             if (logText.includes("Timeout")) type = "Timeout";
//             else if (logText.includes("Assertion") || logText.includes("expect")) type = "Assertion";
//             else if (logText.includes("Element") || logText.includes("not found")) type = "Element Not Found";
//             else if (logText.includes("Network")) type = "Network Error";
//             errors[type] = (errors[type] || 0) + 1;
//         });

//         res.json({
//             summary: { total, passed, failed, passRate },
//             runHistory,
//             errorDistribution: Object.keys(errors).map(k => ({ name: k, value: errors[k] })),
//             // 5. Slice to 10 most recent to prevent massive payload size
//             recentReports: sortedRuns.slice(0, 10).map(r => ({
//                 id: r.id,
//                 name: `Run #${r.id} (${r.tool})`,
//                 date: new Date(r.date).toLocaleString(),
//                 status: r.status,
//                 // 6. Important: Default logs to [] if missing
//                 logs: Array.isArray(r.logs) ? r.logs : [] 
//             }))
//         });

//     } catch (error) {
//         console.error("Analytics Error:", error);
//         res.status(500).json({ message: "Server Error processing reports" });
//     }
// });

// // --- SERVER START ---
// app.listen(PORT, () => {
//     console.log(`Backend running on port ${PORT}`);
//     initSchedules();
// });


import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import jwt from 'jsonwebtoken';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import https from 'https';
import { createWriteStream } from 'fs';
import cron from 'node-cron';
import nodemailer from 'nodemailer';
import multer from 'multer';
import xlsx from 'xlsx';
import axios from 'axios'; 

// ==========================================
// 1. CONFIGURATION
// ==========================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;
const SECRET_KEY = 'super_secret_automation_key';

// Define Paths
const DATA_DIR = path.join(__dirname, 'data');
const REPORTS_DIR = path.join(__dirname, 'data', 'reports');
const HISTORY_DIR = path.join(__dirname, 'data', 'history');
const TEMP_DIR = path.join(__dirname, 'temp_execution');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const SCRIPTS_DIR = path.join(__dirname, 'scripts');
const OUTPUT_DIR = path.join(__dirname, 'scripts', 'API_Output'); // Output files location

// Define DB Files
const usersFile = path.join(DATA_DIR, 'users.json');
const projectsFile = path.join(DATA_DIR, 'projects.json');
const filesDB = path.join(DATA_DIR, 'files.json');
const schedulesFile = path.join(DATA_DIR, 'schedules.json'); 
const integrationsFile = path.join(DATA_DIR, 'integrations.json');

app.use(cors());
app.use(bodyParser.json());

// Initialize Directories
[DATA_DIR, REPORTS_DIR, HISTORY_DIR, TEMP_DIR, UPLOADS_DIR, SCRIPTS_DIR, OUTPUT_DIR].forEach(dir => fs.ensureDirSync(dir));

// Initialize Files
const initFile = (file, defaultContent = []) => {
    if (!fs.existsSync(file)) fs.writeJsonSync(file, defaultContent, { spaces: 2 });
};

initFile(usersFile, []);
initFile(projectsFile, []);
initFile(filesDB, []);
initFile(schedulesFile, []);
// Self-Healing Integrations File
if (!fs.existsSync(integrationsFile) || Array.isArray(readData(integrationsFile))) {
    fs.writeJsonSync(integrationsFile, {}, { spaces: 2 });
}

// Memory Stores
const activeRuns = new Map();
const activeSchedules = new Map();

// Helpers
function readData(file) { try { return fs.readJsonSync(file); } catch (e) { return []; } }
const writeData = (file, data) => fs.writeJsonSync(file, data, { spaces: 2 });

// ==========================================
// 2. EMAIL SERVICE (With Attachments & CC)
// ==========================================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'insursatesting@gmail.com',
        pass: 'lduv oiqt aloz pouf'
    }
});

// Add this function at the bottom of your server.js or in a separate utility file

// const getEmailTemplate = (project, tool, status, logs, link) => {
//     const isPass = status === 'Pass';
//     const color = isPass ? '#10b981' : '#ef4444'; // Green or Red
//     const icon = isPass ? '✅' : '❌';
    
//     // Convert logs array to string and take last 10 lines for preview
//     const logPreview = Array.isArray(logs) ? logs.slice(-10).join('\n') : "No logs available.";

//     return `
//     <!DOCTYPE html>
//     <html>
//     <head>
//         <style>
//             body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
//             .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
//             .header { background-color: ${color}; color: #ffffff; padding: 20px; text-align: center; }
//             .header h1 { margin: 0; font-size: 24px; }
//             .content { padding: 30px; color: #333333; }
//             .status-badge { display: inline-block; background-color: ${color}20; color: ${color}; padding: 6px 12px; border-radius: 4px; font-weight: bold; border: 1px solid ${color}; }
//             .details-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
//             .details-table td { padding: 12px; border-bottom: 1px solid #eeeeee; }
//             .details-table td:first-child { font-weight: bold; color: #555555; width: 40%; }
//             .log-box { background-color: #1e1e1e; color: #cccccc; padding: 15px; border-radius: 5px; font-family: 'Courier New', Courier, monospace; font-size: 12px; overflow-x: auto; margin-top: 20px; }
//             .btn { display: block; width: fit-content; margin: 25px auto 0; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 6px; font-weight: bold; text-align: center; }
//             .footer { background-color: #eeeeee; padding: 15px; text-align: center; font-size: 12px; color: #888888; }
//         </style>
//     </head>
//     <body>
//         <div class="container">
//             <div class="header">
//                 <h1>${icon} Execution ${isPass ? 'Success' : 'Failed'}</h1>
//             </div>
//             <div class="content">
//                 <p>Dear Team,</p>
//                 <p>The automation execution for <strong>${project}</strong> has been completed. Please find the execution summary below.</p>
                
//                 <table class="details-table">
//                     <tr><td>Project ID:</td><td>${project}</td></tr>
//                     <tr><td>Tool Used:</td><td>${tool}</td></tr>
//                     <tr><td>Execution Date:</td><td>${new Date().toLocaleString()}</td></tr>
//                     <tr><td>Status:</td><td><span class="status-badge">${status.toUpperCase()}</span></td></tr>
//                 </table>

//                 ${!isPass ? `
//                 <p style="margin-top: 20px; font-weight: bold;">⚠️ Error Log Preview:</p>
//                 <div class="log-box">
//                     ${logPreview.replace(/\n/g, '<br/>')}
//                 </div>
//                 ` : ''}

//                 <a href="${link}" class="btn">View Full Dashboard Report</a>
                
//                 <p style="margin-top: 30px; font-size: 14px;">Regards,<br/><strong>Sudhan</strong><br/>QA Automation Team</p>
//             </div>
//             <div class="footer">
//                 &copy; ${new Date().getFullYear()} Insursa QC Automation. All rights reserved.
//             </div>
//         </div>
//     </body>
//     </html>
//     `;
// };

const getEmailTemplate = (project, tool, status, logs, link) => {
    const isPass = status === 'Pass';
    const color = isPass ? '#10b981' : '#ef4444'; // Green or Red
    const icon = isPass ? '✅' : '❌';
    
    // Convert logs array to string and take last 15 lines for a better preview
    const logPreview = Array.isArray(logs) ? logs.slice(-15).join('\n') : "No logs available.";

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            /* Reset & Base Styles */
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                background-color: #f4f4f4; 
                margin: 0; 
                padding: 0; 
                -webkit-font-smoothing: antialiased;
            }
            
            /* Main Container - INCREASED WIDTH HERE */
            .container { 
                max-width: 900px; /* <--- Changed from 600px to 900px */
                margin: 30px auto; 
                background: #ffffff; 
                border-radius: 12px; 
                overflow: hidden; 
                box-shadow: 0 10px 25px rgba(0,0,0,0.1); 
            }

            /* Header Section */
            .header { 
                background-color: ${color}; 
                color: #ffffff; 
                padding: 30px; 
                text-align: center; 
            }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 0.5px; }
            .header p { margin: 5px 0 0; opacity: 0.9; font-size: 16px; }

            /* Content Body */
            .content { padding: 40px; color: #333333; line-height: 1.6; }
            .intro-text { font-size: 16px; margin-bottom: 25px; }

            /* Status Badge */
            .status-badge { 
                display: inline-block; 
                background-color: ${color}15; 
                color: ${color}; 
                padding: 8px 16px; 
                border-radius: 6px; 
                font-weight: 800; 
                border: 1px solid ${color}; 
                font-size: 14px;
            }

            /* Details Table */
            .details-table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid #eeeeee; border-radius: 8px; overflow: hidden; margin-top: 20px; }
            .details-table td { padding: 15px 20px; border-bottom: 1px solid #eeeeee; font-size: 15px; }
            .details-table tr:last-child td { border-bottom: none; }
            .details-table td:first-child { font-weight: 600; color: #555555; width: 30%; background-color: #f9f9f9; }
            .details-table td:last-child { font-weight: 500; color: #222222; }

            /* Log Box (Dark Terminal Style) */
            .log-label { font-weight: 700; margin-top: 30px; display: block; color: #444; font-size: 15px; }
            .log-box { 
                background-color: #1e1e1e; 
                color: #e0e0e0; 
                padding: 20px; 
                border-radius: 8px; 
                font-family: 'Consolas', 'Monaco', 'Courier New', monospace; 
                font-size: 13px; 
                line-height: 1.5;
                overflow-x: auto; 
                margin-top: 10px; 
                border: 1px solid #333;
                white-space: pre-wrap;
            }

            /* Action Button */
            .btn-container { text-align: center; margin-top: 35px; }
            .btn { 
                display: inline-block; 
                background-color: #4f46e5; 
                color: #ffffff !important; 
                text-decoration: none; 
                padding: 14px 30px; 
                border-radius: 8px; 
                font-weight: 700; 
                font-size: 16px;
                box-shadow: 0 4px 6px rgba(79, 70, 229, 0.25);
                transition: background-color 0.3s;
            }
            
            /* Footer */
            .footer { 
                background-color: #f8f9fa; 
                padding: 20px; 
                text-align: center; 
                font-size: 13px; 
                color: #888888; 
                border-top: 1px solid #eeeeee;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>${icon} Execution ${isPass ? 'Success' : 'Failed'}</h1>
                <p>Automated Test Report</p>
            </div>
            <div class="content">
                <p class="intro-text">Dear Team,</p>
                <p class="intro-text">The automated execution for project <strong>${project}</strong> has been completed. Please refer to the summary below for detailed status.</p>
                
                <table class="details-table">
                    <tr><td>Project ID</td><td>${project}</td></tr>
                    <tr><td>Automation Tool</td><td>${tool}</td></tr>
                    <tr><td>Execution Time</td><td>${new Date().toLocaleString()}</td></tr>
                    <tr><td>Result Status</td><td><span class="status-badge">${status.toUpperCase()}</span></td></tr>
                </table>

                ${!isPass ? `
                <span class="log-label">⚠️ Failure Diagnostics (Last 15 Lines):</span>
                <div class="log-box">${logPreview}</div>
                ` : `
                <span class="log-label">✅ Execution Log Preview:</span>
                <div class="log-box" style="border-left: 4px solid #10b981;">${logPreview}</div>
                `}

                <div class="btn-container">
                    <a href="${link}" class="btn">Open Full Report in Dashboard</a>
                </div>
                
                <p style="margin-top: 40px; font-size: 14px; color: #666;">
                    Regards,<br/>
                    <strong>Sudhan</strong><br/>
                    QA
                </p>
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} Insursa QC Automation. This is a system-generated email.
            </div>
        </div>
    </body>
    </html>
    `;
};

async function sendEmailNotification(project, tool, status, logs, attachments = []) {
    try {
        const isPass = status === 'Pass';
        
        // 1. DYNAMIC SUBJECT LINE
        const subject = isPass 
            ? `✅ [PASS] Automation Report: ${project}` 
            : `🚨 [FAIL] Action Required: ${project} Execution Failed`;

        // 2. DASHBOARD LINK (Change this to your actual IP or localhost)
        const dashboardLink = "http://localhost:5173/reports"; 

        // 3. GENERATE HTML
        const htmlBody = getEmailTemplate(project, tool, status, logs, dashboardLink);

        await transporter.sendMail({
            from: '"Insursa QC" <no-reply@insursa.com>',
            to: 'arunm@insursa.com',
            cc: 'sudhaninsursa97@gmail.com, sudhan@insursa.com', 
            subject: subject,
            html: htmlBody, // <--- Use the HTML here
            attachments: attachments
        });
        console.log("📧 Email Report Sent Successfully.");
    } catch (err) {
        console.error("⚠️ Email Failed:", err.message);
    }
}

// ==========================================
// 3. FILE UPLOAD CONFIGURATIONS
// ==========================================

// A. General File Upload (for Test Data)
const generalStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const uploadGeneral = multer({ storage: generalStorage });

// B. Script Upload (For Browse Button)
const scriptStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, SCRIPTS_DIR),
    filename: (req, file, cb) => cb(null, file.originalname) 
});
const uploadScript = multer({ storage: scriptStorage });

// --- HELPER: PARSE FILE DATA ---
const parseFileContent = (filePath, fileExt) => {
    try {
        if (fileExt === 'xlsx' || fileExt === 'xls') {
            const workbook = xlsx.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            return xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
        } else if (fileExt === 'json') {
            const rawData = fs.readJsonSync(filePath);
            if (rawData.info && rawData.item) { 
                return rawData.item.map(item => ({ Name: item.name, Method: item.request?.method || 'FOLDER', URL: item.request?.url?.raw || '-' }));
            } else if (Array.isArray(rawData)) return rawData;
            else return [rawData];
        }
    } catch (error) { return []; }
    return [];
};

// ==========================================
// 4. API ROUTES
// ==========================================

// --- ✅ SCRIPT UPLOAD (Fixes Browse Button) ---
app.post('/api/scripts/upload', uploadScript.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file received" });
    console.log(`✅ Script Uploaded: ${req.file.originalname}`);
    res.json({ filename: req.file.originalname });
});

// --- GENERIC FILE UPLOAD (Data Center) ---
app.post('/api/files/upload', uploadGeneral.single('file'), (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file received" });
        const { projectId } = req.body;
        const files = readData(filesDB);
        const newFile = {
            id: Date.now(),
            name: req.file.originalname,
            path: req.file.path,
            projectId: projectId,
            type: req.file.originalname.split('.').pop(),
            updatedAt: new Date().toISOString()
        };
        files.push(newFile);
        writeData(filesDB, files);
        
        const parsedData = parseFileContent(req.file.path, newFile.type);
        res.json({ message: "Success", data: parsedData });
    } catch (e) { res.status(500).json({ message: "Error" }); }
});

// --- INTEGRATIONS ---
app.get('/api/integrations', (req, res) => {
    let data = readData(integrationsFile);
    if (Array.isArray(data)) { data = {}; writeData(integrationsFile, data); }
    res.json(data);
});

app.post('/api/integrations', (req, res) => {
    const { id, config } = req.body;
    let data = readData(integrationsFile);
    if (Array.isArray(data)) data = {};
    data[id] = config;
    writeData(integrationsFile, data);
    res.json({ message: "Saved", config: data[id] });
});

// --- OPENPROJECT PROXY (Status Check) ---
app.post('/api/integrations/openproject/status', async (req, res) => {
    const { url, apiKey } = req.body;
    try {
        const projectIdentifier = url.split('/projects/')[1].split('/')[0];
        const targetApiUrl = `${url.split('/projects/')[0]}/api/v3/projects/${projectIdentifier}/work_packages`;
        const authHeader = 'Basic ' + Buffer.from(`apikey:${apiKey}`).toString('base64');
        const response = await axios.get(targetApiUrl, { headers: { 'Authorization': authHeader }, params: { pageSize: 100, sortBy: '[["updatedAt", "desc"]]' } });
        
        let counts = { new: 0, inProgress: 0, toTest: 0, readyForUAT: 0, reopen: 0 };
        response.data._embedded?.elements.forEach(wp => {
            const s = wp._links?.status?.title?.toLowerCase() || "";
            if (s.includes('new')) counts.new++;
            else if (s.includes('progress')) counts.inProgress++;
            else if (s.includes('test') || s.includes('qa')) counts.toTest++;
            else if (s.includes('uat')) counts.readyForUAT++;
            else if (s.includes('reopen')) counts.reopen++;
        });
        res.json({ success: true, counts, total: response.data.total });
    } catch (e) { res.status(500).json({ success: false }); }
});

// --- OPENPROJECT IMPORT ---
app.post('/api/integrations/openproject/import', uploadGeneral.single('file'), async (req, res) => {
    const { url, apiKey } = req.body;
    if (!req.file) return res.status(400).json({ message: "No file" });
    try {
        const projectIdentifier = url.split('/projects/')[1].split('/')[0];
        const createUrl = `${url.split('/projects/')[0]}/api/v3/projects/${projectIdentifier}/work_packages`;
        const authHeader = 'Basic ' + Buffer.from(`apikey:${apiKey}`).toString('base64');
        const workbook = xlsx.readFile(req.file.path, { cellDates: true });
        const rows = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { raw: false, dateNF: 'yyyy-mm-dd' });

        for (const row of rows) {
            try {
                await axios.post(createUrl, {
                    subject: row.Subject, description: { raw: row.Description },
                    _links: { type: { href: "/api/v3/types/1" }, priority: { href: "/api/v3/priorities/8" } }
                }, { headers: { 'Authorization': authHeader, 'Content-Type': 'application/json' } });
            } catch (e) {}
        }
        fs.unlink(req.file.path, () => {});
        res.json({ success: true, message: `Import Completed` });
    } catch (e) { res.status(500).json({ message: "Import Failed" }); }
});

// --- OPENPROJECT EXPORT ---
app.post('/api/integrations/openproject/export', async (req, res) => {
    try {
        const { url, apiKey } = req.body;
        const projectIdentifier = url.split('/projects/')[1].split('/')[0];
        const targetApiUrl = `${url.split('/projects/')[0]}/api/v3/projects/${projectIdentifier}/work_packages`;
        const authHeader = 'Basic ' + Buffer.from(`apikey:${apiKey}`).toString('base64');
        const response = await axios.get(targetApiUrl, { headers: { 'Authorization': authHeader }, params: { pageSize: 500 } });
        
        const data = response.data._embedded?.elements.map(wp => ({ ID: wp.id, Subject: wp.subject, Status: wp._links.status.title }));
        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.json_to_sheet(data);
        xlsx.utils.book_append_sheet(wb, ws, "Export");
        const filePath = path.join(TEMP_DIR, `Export_${Date.now()}.xlsx`);
        xlsx.writeFile(wb, filePath);
        res.download(filePath);
    } catch (e) { res.status(500).json({ message: "Export Failed" }); }
});

// --- SAMPLE TEMPLATE ---
app.get('/api/integrations/openproject/sample', (req, res) => {
    const wb = xlsx.utils.book_new();
    const data = [{ Subject: "Fix Login", Description: "Bug", Type: "Bug", Priority: "High" }];
    const ws = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(wb, ws, "Template");
    const filePath = path.join(TEMP_DIR, "Sample.xlsx");
    xlsx.writeFile(wb, filePath);
    res.download(filePath);
});

// --- AUTH & PROJECTS ---
app.post('/api/login', (req, res) => {
    const u = readData(usersFile).find(x => x.email === req.body.email && x.password === req.body.password);
    if (u) res.json({ token: jwt.sign({ id: u.id }, SECRET_KEY), user: u }); else res.status(401).json({});
});

app.get('/api/projects', (req, res) => res.json(readData(projectsFile)));
app.post('/api/projects', (req, res) => {
    const projects = readData(projectsFile);
    projects.push({ id: Date.now(), ...req.body, status: 'In Progress', configs: [] });
    writeData(projectsFile, projects);
    res.json({ message: "Created" });
});
app.delete('/api/projects/:id', (req, res) => {
    writeData(projectsFile, readData(projectsFile).filter(p => String(p.id) !== String(req.params.id)));
    res.json({ message: "Deleted" });
});

// --- SCRIPT CONFIGS ---
app.post('/api/projects/:id/configs', (req, res) => {
    const projects = readData(projectsFile);
    const pIndex = projects.findIndex(x => String(x.id) === String(req.params.id));
    if (pIndex !== -1) {
        projects[pIndex].configs = projects[pIndex].configs || [];
        const newConfig = { ...req.body, configId: Date.now() };
        projects[pIndex].configs.push(newConfig);
        writeData(projectsFile, projects);
        res.json(newConfig);
    } else res.status(404).json({ message: "Not found" });
});

app.put('/api/projects/:pid/configs/:cid', (req, res) => {
    const projects = readData(projectsFile);
    const pIndex = projects.findIndex(x => String(x.id) === String(req.params.pid));
    if (pIndex !== -1) {
        const cIndex = projects[pIndex].configs.findIndex(c => String(c.configId) === String(req.params.cid));
        if(cIndex !== -1) {
            projects[pIndex].configs[cIndex] = { ...projects[pIndex].configs[cIndex], ...req.body };
            writeData(projectsFile, projects);
            res.json(projects[pIndex].configs[cIndex]);
        } else res.status(404).json({message: "Config not found"});
    } else res.status(404).json({ message: "Project not found" });
});

app.delete('/api/projects/:pid/configs/:cid', (req, res) => {
    const projects = readData(projectsFile);
    const pIndex = projects.findIndex(x => String(x.id) === String(req.params.pid));
    if (pIndex !== -1) {
        projects[pIndex].configs = projects[pIndex].configs.filter(c => String(c.configId) !== String(req.params.cid));
        writeData(projectsFile, projects);
        res.json({ success: true });
    } else res.status(404).json({ message: "Not found" });
});

// --- SCHEDULES ---
app.get('/api/schedules', (req, res) => res.json(readData(schedulesFile)));
app.post('/api/schedules', (req, res) => {
    const schedules = readData(schedulesFile);
    schedules.push({ id: Date.now(), ...req.body, created_at: new Date().toISOString() });
    writeData(schedulesFile, schedules);
    initSchedules();
    res.json({ message: "Created" });
});
app.put('/api/schedules/:id', (req, res) => {
    let schedules = readData(schedulesFile);
    const index = schedules.findIndex(s => String(s.id) === String(req.params.id));
    if (index !== -1) {
        schedules[index] = { ...schedules[index], ...req.body, updated_at: new Date().toISOString() };
        writeData(schedulesFile, schedules);
        initSchedules();
        res.json(schedules[index]);
    } else res.status(404).json({ message: "Not found" });
});
app.delete('/api/schedules/:id', (req, res) => {
    const schedules = readData(schedulesFile).filter(s => String(s.id) !== String(req.params.id));
    writeData(schedulesFile, schedules);
    initSchedules();
    res.json({ success: true });
});

// --- EXECUTION ENGINE ---
async function runAutomationTask(projectId, tool, scriptPath, isHeaded = false) {
    if (activeRuns.has(String(projectId))) return console.log(`Busy: ${projectId}`);

    let cmd = '', args = [], spawnOptions = { shell: true };
    let finalPath = scriptPath;
    let isUrl = scriptPath.startsWith('http');

    try {
        if (isUrl && tool !== 'Postman') {
            const fileName = path.basename(scriptPath).split('?')[0] || `script_${Date.now()}`;
            finalPath = path.join(TEMP_DIR, fileName);
            await new Promise((resolve, reject) => {
                const file = createWriteStream(finalPath);
                https.get(scriptPath, (res) => {
                    if (res.statusCode !== 200) reject("Download failed");
                    res.pipe(file);
                    file.on('finish', () => { file.close(); resolve(); });
                }).on('error', (e) => { fs.unlink(finalPath, () => {}); reject(e); });
            });
        } 
        else if (tool === 'NodeScript') {
            cmd = 'node';
            if (!path.isAbsolute(scriptPath)) {
                finalPath = path.join(SCRIPTS_DIR, path.basename(scriptPath));
            }
            // ✅ Fix: Wrap path in quotes to handle spaces in "OneDrive"
            args = [`"${finalPath}"`]; 
        }
        else if (tool === 'Eclipse' || tool === 'Selenium') {
            cmd = 'java';
            const allFiles = readData(filesDB);
            const dataFile = allFiles.find(f => String(f.projectId) === String(projectId) && f.name.match(/\.(xlsx|xls)$/));
            const dataArg = dataFile ? `"${dataFile.path}"` : "";
            args = ['-jar', `"${finalPath}"`, dataArg]; 
        }
        else if (tool === 'Postman') {
            const reportPath = path.join(REPORTS_DIR, `report-${Date.now()}.json`);
            cmd = 'newman';
            args = ['run', `"${scriptPath}"`, '--reporters', 'cli,json', '--reporter-json-export', `"${reportPath}"`, '--insecure'];
        } else if (tool === 'Katalon') {
            cmd = 'katalonc';
            args = ['-noSplash', '-runMode=console', `-projectPath="${finalPath}"`];
        }

        console.log(`🚀 Starting: ${tool}`);
        const child = spawn(cmd, args, spawnOptions);
        activeRuns.set(String(projectId), { process: child, logs: [], status: 'running' });

        child.stdout.on('data', (d) => activeRuns.get(String(projectId))?.logs.push(d.toString()));
        child.stderr.on('data', (d) => activeRuns.get(String(projectId))?.logs.push(`[ERR] ${d.toString()}`));

        child.on('close', async (code) => {
            const run = activeRuns.get(String(projectId));
            if (run) {
                run.logs.push(`\n--- Finished (Code: ${code}) ---`);
                run.status = 'stopped';
                const finalStatus = (code !== 0 || run.logs.some(l => l.includes('FAIL'))) ? 'Fail' : 'Pass';

                const historyId = Date.now();
                const logFile = path.join(HISTORY_DIR, `${projectId}_${historyId}.json`);
                fs.writeJsonSync(logFile, { id: historyId, projectId, tool, date: new Date().toISOString(), status: finalStatus, logs: run.logs });

                const attachments = [{ filename: 'Execution_Log.json', path: logFile }];
                
                if (fs.existsSync(OUTPUT_DIR)) {
                    try {
                        const files = fs.readdirSync(OUTPUT_DIR).map(f => ({ name: f, path: path.join(OUTPUT_DIR, f), mtime: fs.statSync(path.join(OUTPUT_DIR, f)).mtime }));
                        const recentFiles = files.filter(f => (new Date() - f.mtime) < 2 * 60 * 1000);
                        recentFiles.forEach(f => {
                            if (f.name.match(/\.(xlsx|xls|png|jpg|jpeg|pdf)$/i)) attachments.push({ filename: f.name, path: f.path });
                        });
                    } catch(e) { console.error(e); }
                }

                await sendEmailNotification(projectId, tool, finalStatus, run.logs, attachments);
                activeRuns.delete(String(projectId));
            }
        });
    } catch (err) { console.error("Exec Error:", err); }
}

// --- RUNTIME API ---
app.post('/api/run-test', async (req, res) => {
    await runAutomationTask(req.body.projectId, req.body.tool, req.body.scriptPath, req.body.isHeaded);
    res.json({ message: "Started" });
});
app.get('/api/test-status/:id', (req, res) => {
    const run = activeRuns.get(String(req.params.id));
    res.json(run ? { status: run.status, logs: run.logs } : { status: 'idle', logs: [] });
});
app.post('/api/clear-logs/:id', (req, res) => { activeRuns.delete(String(req.params.id)); res.json({ message: "Cleared" }); });
app.get('/api/projects/:id/history', (req, res) => {
    try {
        const files = fs.readdirSync(HISTORY_DIR).filter(f => f.startsWith(`${req.params.id}_`));
        res.json(files.map(f => fs.readJsonSync(path.join(HISTORY_DIR, f))).sort((a,b)=>new Date(b.date)-new Date(a.date)));
    } catch { res.json([]); }
});

// --- ANALYTICS ---
app.get('/api/analytics', (req, res) => {
    try {
        // 1. Safety Check: If directory doesn't exist, return empty data immediately
        if (!fs.existsSync(HISTORY_DIR)) {
            return res.json({
                summary: { total: 0, passed: 0, failed: 0, passRate: 0 },
                runHistory: [],
                errorDistribution: [],
                recentReports: []
            });
        }

        const files = fs.readdirSync(HISTORY_DIR).filter(f => f.endsWith('.json'));
        
        const allRuns = files.map(f => {
            try { 
                const raw = fs.readJsonSync(path.join(HISTORY_DIR, f));
                // 2. Validate essential fields to prevent sort/filter crashes
                if (!raw || !raw.date) return null;
                return raw;
            } catch (e) { 
                return null; // Skip corrupt files
            }
        }).filter(r => r !== null);

        // 3. Sort safely (handle invalid dates)
        const sortedRuns = allRuns.sort((a, b) => {
            const dateA = new Date(a.date).getTime() || 0;
            const dateB = new Date(b.date).getTime() || 0;
            return dateB - dateA; 
        });

        const total = allRuns.length;
        const passed = allRuns.filter(r => r.status === 'Pass').length;
        const failed = allRuns.filter(r => r.status === 'Fail').length;
        const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString('en-US', { weekday: 'short' });
        }).reverse();

        const runHistory = last7Days.map(day => {
            const runsOnDay = allRuns.filter(r => {
                const runDate = new Date(r.date);
                return !isNaN(runDate) && runDate.toLocaleDateString('en-US', { weekday: 'short' }) === day;
            });
            return {
                date: day,
                pass: runsOnDay.filter(r => r.status === 'Pass').length,
                fail: runsOnDay.filter(r => r.status === 'Fail').length
            };
        });

        const errors = {};
        allRuns.filter(r => r.status === 'Fail').forEach(r => {
            // 4. Safely handle logs (prevent circular JSON or nulls)
            const logText = JSON.stringify(r.logs || []).substring(0, 5000); // Limit analysis to first 5000 chars for speed
            let type = "Other";
            if (logText.includes("Timeout")) type = "Timeout";
            else if (logText.includes("Assertion") || logText.includes("expect")) type = "Assertion";
            else if (logText.includes("Element") || logText.includes("not found")) type = "Element Not Found";
            else if (logText.includes("Network")) type = "Network Error";
            errors[type] = (errors[type] || 0) + 1;
        });

        res.json({
            summary: { total, passed, failed, passRate },
            runHistory,
            errorDistribution: Object.keys(errors).map(k => ({ name: k, value: errors[k] })),
            // 5. Slice to 10 most recent to prevent massive payload size
            recentReports: sortedRuns.slice(0, 10).map(r => ({
                id: r.id,
                name: `Run #${r.id} (${r.tool})`,
                date: new Date(r.date).toLocaleString(),
                status: r.status,
                // 6. Important: Default logs to [] if missing
                logs: Array.isArray(r.logs) ? r.logs : [] 
            }))
        });

    } catch (error) {
        console.error("Analytics Error:", error);
        res.status(500).json({ message: "Server Error processing reports" });
    }
});

// --- SERVER START ---
function getCronFromSchedule(sch) {
    const [h, m] = sch.time.split(':');
    if (sch.frequency === 'Daily') return `${m} ${h} * * *`;
    else if (sch.frequency === 'Weekly') return `${m} ${h} * * 1`;
    else if (sch.frequency === 'Once') return `${m} ${h} ${sch.date.split('-')[2]} ${sch.date.split('-')[1]} *`;
}

function initSchedules() {
    activeSchedules.forEach(task => task.stop());
    activeSchedules.clear();
    const schedules = readData(schedulesFile);
    console.log(`⏰ Initializing ${schedules.length} Schedules...`);
    schedules.forEach(s => {
        if (s.frequency === 'Once' && new Date(`${s.date}T${s.time}`) < new Date()) return;
        const cronExpr = getCronFromSchedule(s);
        if (cronExpr && cron.validate(cronExpr)) {
            const task = cron.schedule(cronExpr, () => {
                if (s.endDate && new Date().toISOString() > s.endDate) { task.stop(); activeSchedules.delete(s.id); return; }
                const projects = readData(projectsFile);
                const project = projects.find(p => String(p.id) === String(s.projectId));
                const config = project?.configs?.find(c => String(c.configId) === String(s.configId));
                if (project && config) runAutomationTask(s.projectId, config.tool, config.path, false);
            });
            activeSchedules.set(s.id, task);
        }
    });
}

app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
    initSchedules();
});