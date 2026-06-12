import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { parseReport } from './reportParser.js';

// Configuration
// Using an environment variable or default path for MT5
const MT5_PATH = process.env.MT5_TERMINAL_PATH || "C:\\Program Files\\MetaTrader 5\\terminal64.exe";

// Store job statuses
const jobs: Record<string, any> = {};

export function getOptimizationStatus(jobId: string) {
  return jobs[jobId];
}

export async function runOptimization(eaPath: string, parameters: any[]): Promise<string> {
  const jobId = Date.now().toString();
  
  // Set initial status
  jobs[jobId] = {
    id: jobId,
    status: 'running',
    progress: 0,
    results: []
  };

  // Paths for temporary config and set files
  const workDir = path.resolve(process.cwd(), '.mt5_work');
  if (!fs.existsSync(workDir)) {
    fs.mkdirSync(workDir, { recursive: true });
  }

  const iniPath = path.join(workDir, `config_${jobId}.ini`);
  const setPath = path.join(workDir, `params_${jobId}.set`);
  const reportPath = path.join(workDir, `report_${jobId}.xml`);

  // Generate .set file content
  let setContent = '';
  parameters.forEach((param) => {
    // Format: ParamName=Value||Start||Step||Stop||OptimizeFlag
    const flag = param.optimize ? 'Y' : 'N';
    setContent += `${param.name}=${param.defaultVal}||${param.start}||${param.step}||${param.stop}||${flag}\n`;
  });
  fs.writeFileSync(setPath, setContent);

  // Generate .ini file content
  // Here we hardcode some basic values, but these could be passed from the frontend
  const iniContent = `[Common]
Login=0
Password=
Server=
[Tester]
Expert=${eaPath}
Symbol=EURUSD
Period=H1
Optimization=2
Model=1
FromDate=2024.01.01
ToDate=2024.12.31
ForwardMode=0
Report=${reportPath}
ReplaceReport=1
ShutdownTerminal=1
ExpertParameters=${setPath}
`;
  fs.writeFileSync(iniPath, iniContent);

  // Check if terminal exists
  if (!fs.existsSync(MT5_PATH)) {
    jobs[jobId].status = 'error';
    jobs[jobId].error = `MT5 terminal not found at ${MT5_PATH}`;
    throw new Error(`MT5 terminal not found at ${MT5_PATH}`);
  }

  // Spawn MT5
  // We don't await this directly in the response so the API can return the jobId
  setTimeout(() => {
    try {
      const mt5 = spawn(MT5_PATH, [`/config:${iniPath}`]);
      
      // Simulate progress since MT5 doesn't easily emit stdout progress
      let progress = 0;
      const progressInterval = setInterval(() => {
        if (jobs[jobId].status !== 'running') {
          clearInterval(progressInterval);
          return;
        }
        progress = Math.min(progress + 5, 95); // Fake progress up to 95%
        jobs[jobId].progress = progress;
      }, 2000);

      mt5.on('close', (code) => {
        clearInterval(progressInterval);
        
        // When MT5 closes, parse the report
        if (fs.existsSync(reportPath)) {
          try {
            const results = parseReport(reportPath);
            jobs[jobId] = {
              ...jobs[jobId],
              status: 'completed',
              progress: 100,
              results
            };
          } catch (err: any) {
            jobs[jobId].status = 'error';
            jobs[jobId].error = 'Failed to parse report: ' + err.message;
          }
        } else {
          jobs[jobId].status = 'error';
          jobs[jobId].error = 'Report file not generated';
        }
      });
      
      mt5.on('error', (err) => {
        clearInterval(progressInterval);
        jobs[jobId].status = 'error';
        jobs[jobId].error = err.message;
      });
      
    } catch (err: any) {
      jobs[jobId].status = 'error';
      jobs[jobId].error = err.message;
    }
  }, 100);

  return jobId;
}
