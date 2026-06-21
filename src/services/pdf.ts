import * as puppeteer from 'puppeteer';
import { groupSkills } from '../utils/skills.js';

let globalBrowser: puppeteer.Browser | null = null;

export async function getBrowser(): Promise<puppeteer.Browser> {
  if (!globalBrowser || !globalBrowser.connected) {
    globalBrowser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote'
      ]
    });
  }
  return globalBrowser;
}

export async function cleanUpBrowser(): Promise<void> {
  if (globalBrowser) {
    console.log('Closing global Puppeteer browser...');
    try {
      await globalBrowser.close();
      globalBrowser = null;
    } catch (e) {
      console.error('Error closing the browser on shutdown:', e);
    }
  }
}

export async function generatePDF(data: any, outputPath: string, language: string): Promise<void> {
  const dp = data.personalInfo || {};
  const labels = data.labels || {
    summary: 'Professional Summary',
    experience: 'Professional Experience',
    projects: 'Projects',
    skills: 'Technical Skills',
    education: 'Education'
  };
  const groupedSkills = groupSkills(data.skills ?? [], language);
  const contacts = [
    dp.email ? `✉ ${dp.email}` : '',
    dp.phone ? `📞 ${dp.phone}` : '',
    dp.github ? `🔗 ${dp.github}` : '',
    dp.linkedin ? `in ${dp.linkedin}` : ''
  ].filter(Boolean);

  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        @page {
          size: A4;
          margin: 40px 45px;
        }
        body { 
          font-family: 'Helvetica', 'Arial', sans-serif; 
          color: #1a202c; 
          margin: 0; 
          padding: 0; 
          font-size: 10pt; 
          line-height: 1.5; 
          background: white;
        }
        .header { 
          border-bottom: 2px solid #2d3748; 
          padding-bottom: 15px; 
          margin-bottom: 20px; 
        }
        .nome { 
          font-size: 22pt; 
          color: #2d3748; 
          font-weight: bold; 
          margin: 0; 
          text-transform: uppercase; 
          letter-spacing: 0.5px; 
        }
        .cargo { 
          font-size: 12pt; 
          color: #4a5568; 
          margin-top: 4px; 
          font-weight: 600; 
        }
        .contato { 
          font-size: 8.5pt; 
          color: #4a5568; 
          margin-top: 10px; 
          display: block;
        }
        .contato span { 
          margin-right: 15px; 
          display: inline-block;
        }
        
        h2 { 
          font-size: 11pt; 
          color: #2d3748; 
          border-bottom: 1px solid #cbd5e0; 
          padding-bottom: 3px; 
          margin-top: 20px; 
          margin-bottom: 10px; 
          text-transform: uppercase; 
          font-weight: bold;
          letter-spacing: 1px;
          page-break-after: avoid;
        }
        
        p { margin: 0 0 8px 0; text-align: justify; }
        
        .section-wrapper { margin-bottom: 18px; }
        .exp-item { margin-bottom: 15px; page-break-inside: avoid; }
        .exp-header { font-weight: bold; color: #2d3748; font-size: 10.5pt; display: flex; justify-content: space-between; align-items: baseline; }
        .exp-meta { color: #4a5568; font-size: 9.5pt; font-weight: normal; flex-shrink: 0; margin-left: 10px; }
        .exp-sub { font-style: italic; color: #4a5568; margin-bottom: 6px; font-size: 10pt; font-weight: 500; }
        
        ul { margin: 0; padding-left: 15px; }
        li { margin-bottom: 4px; text-align: justify; }
        
        .project-item { margin-bottom: 12px; page-break-inside: avoid; }
        .project-name { font-weight: bold; color: #2d3748; font-size: 10.5pt; display: flex; justify-content: space-between; align-items: baseline; }
        
        .skills { width: 100%; border-collapse: collapse; margin-top: 5px; }
        .skills td { vertical-align: top; padding: 4px 0; border-bottom: 1px solid #edf2f7; }
        .skills tr:last-child td { border-bottom: none; }
        .skill-label { width: 25%; font-weight: bold; color: #2d3748; padding-right: 15px; font-size: 9.5pt; }
        .skill-content { color: #4a5568; font-size: 9.5pt; }
        
        .page-content { position: relative; }
      </style>
    </head>
    <body>
      <div class="page-content">
        <div class="header">
          <div class="nome">${dp.name || 'John Doe'}</div>
          <div class="cargo">${dp.role || ''}${dp.location ? ` — ${dp.location}` : ''}</div>
          <div class="contato">
            ${contacts.map((contact: string) => `<span>${contact}</span>`).join('')}
          </div>
        </div>

        <div class="section-wrapper">
          <h2>${labels.summary}</h2>
          <p>${data.summary || ''}</p>
        </div>

        <div class="section-wrapper">
          <h2>${labels.experience}</h2>
          ${Array.isArray(data.experiences) ? data.experiences.map((exp: any) => `
            <div class="exp-item">
              <div class="exp-header">
                <span>${exp.company || ''}</span>
                <span class="exp-meta">${exp.period || ''}</span>
              </div>
              <div class="exp-sub">${exp.role || ''}</div>
              <ul>
                ${Array.isArray(exp.achievements) ? exp.achievements.map((c: string) => `<li>${c}</li>`).join('') : ''}
              </ul>
            </div>
          `).join('') : ''}
        </div>

        <div class="section-wrapper">
          <h2>${labels.projects}</h2>
          ${Array.isArray(data.projects) ? data.projects.map((project: any) => `
            <div class="project-item">
              <div class="project-name">
                <span>${project.name || ''}</span>
                <span class="exp-meta">${project.period || ''}</span>
              </div>
              <p>${project.description || ''}</p>
            </div>
          `).join('') : ''}
        </div>

        <div class="section-wrapper">
          <h2>${labels.skills}</h2>
          <table class="skills">
            <tbody>
              ${groupedSkills.map(({ category, items }: { category: string; items: string[] }) => `
                <tr>
                  <td class="skill-label">${category}</td>
                  <td class="skill-content">${items.join(', ')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="section-wrapper">
          <h2>${labels.education}</h2>
          ${Array.isArray(data.education) ? data.education.map((edu: any) => `
            <div class="exp-item">
              <div class="exp-header">
                <span>${edu.institution || ''}</span>
                <span class="exp-meta">${edu.graduation || ''}</span>
              </div>
              <div class="exp-sub">${edu.course || ''}</div>
            </div>
          `).join('') : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(htmlTemplate, { waitUntil: 'load' });
    await page.pdf({
      path: outputPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' }
    });
  } finally {
    await page.close();
  }
}
