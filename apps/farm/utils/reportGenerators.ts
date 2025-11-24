import { ReportType, ReportFormat } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import {
  getReportTemplate,
  PDFTemplateOptions,
  ExcelTemplateOptions,
  CSVTemplateOptions,
} from '../lib/reports/reportsTemplates';

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);

// Define return types for better type safety
export interface GeneratedFileInfo {
  filePath: string;
  fileSize: number;
}

// Make sure the reports directory exists
const REPORTS_DIR = path.join(process.cwd(), 'reports');

// Ensure the reports directory exists
async function ensureReportsDirectory(): Promise<void> {
  try {
    if (!fs.existsSync(REPORTS_DIR)) {
      await mkdir(REPORTS_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('Error creating reports directory:', err);
    throw err;
  }
}

/**
 * Generate a report file in the specified format
 */
export async function generateReportFile(
  reportType: ReportType,
  format: ReportFormat,
  data: any
): Promise<GeneratedFileInfo> {
  // Make sure the reports directory exists
  await ensureReportsDirectory();

  // Format the data according to report type
  const formattedData = formatReportData(reportType, data);

  switch (format) {
    case 'PDF':
      return await generatePDFReport(reportType, formattedData);
    case 'EXCEL':
      return await generateExcelReport(reportType, formattedData);
    case 'CSV':
      return await generateCSVReport(reportType, formattedData);
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

/**
 * Format report data based on report type
 */
function formatReportData(reportType: ReportType, data: any): any {
  switch (reportType) {
    case 'COMPLIANCE_SUMMARY':
      return formatComplianceSummaryData(data);
    case 'VIOLATION_TREND':
      return formatViolationTrendData(data);
    case 'REPEAT_OFFENDERS_ANALYSIS':
      return formatRepeatOffendersData(data);
    case 'ZONE_LOCATION_ANALYSIS':
      return formatZoneLocationData(data);
    default:
      return data;
  }
}

/**
 * Generate PDF report
 */
async function generatePDFReport(
  reportType: ReportType,
  data: any
): Promise<GeneratedFileInfo> {
  const filename = `${Date.now()}-${reportType}.pdf`;
  const filePath = path.join(REPORTS_DIR, filename);

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filePath);

      // Handle stream errors
      stream.on('error', reject);

      // When the document is finished, resolve the promise
      stream.on('finish', () => {
        const stats = fs.statSync(filePath);
        resolve({
          filePath,
          fileSize: stats.size,
        });
      });

      // Pipe the PDF document to the file
      doc.pipe(stream);

      // Get the appropriate template function with proper casting
      const templateFn = getReportTemplate(reportType, 'PDF');

      if (templateFn) {
        // Apply the template with correctly typed parameters
        const pdfTemplateFn = templateFn as (
          options: PDFTemplateOptions
        ) => void;
        pdfTemplateFn({ doc, data });
      } else {
        // Fallback for unsupported report types
        doc.fontSize(20).text(`${reportType} Report`, { align: 'center' });
        doc.moveDown(2);
        doc
          .fontSize(12)
          .text('No specific template for this report type.', {
            align: 'center',
          });
      }

      // Finalize the PDF
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Generate Excel report
 */
async function generateExcelReport(
  reportType: ReportType,
  data: any
): Promise<GeneratedFileInfo> {
  const filename = `${Date.now()}-${reportType}.xlsx`;
  const filePath = path.join(REPORTS_DIR, filename);

  try {
    const workbook = new ExcelJS.Workbook();

    // Get the appropriate template function with proper casting
    const templateFn = getReportTemplate(reportType, 'EXCEL');

    if (templateFn) {
      // Apply the template with correctly typed parameters
      const excelTemplateFn = templateFn as (
        options: ExcelTemplateOptions
      ) => Promise<void>;
      await excelTemplateFn({ workbook, data });
    } else {
      // Fallback for unsupported report types
      const sheet = workbook.addWorksheet('Report');
      sheet.addRow([`${reportType} Report`]);
      sheet.addRow(['No specific template for this report type.']);
    }

    // Save the workbook
    await workbook.xlsx.writeFile(filePath);

    // Get the file size
    const stats = fs.statSync(filePath);

    return {
      filePath,
      fileSize: stats.size,
    };
  } catch (err) {
    console.error('Error generating Excel report:', err);
    throw err;
  }
}

/**
 * Generate CSV report
 */
async function generateCSVReport(
  reportType: ReportType,
  data: any
): Promise<GeneratedFileInfo> {
  const filename = `${Date.now()}-${reportType}.csv`;
  const filePath = path.join(REPORTS_DIR, filename);

  try {
    // Get the appropriate template function with proper casting
    const templateFn = getReportTemplate(reportType, 'CSV');

    let csvContent = '';
    if (templateFn) {
      // Apply the template with correctly typed parameters
      const csvTemplateFn = templateFn as (
        options: CSVTemplateOptions
      ) => string;
      csvContent = csvTemplateFn({ data });
    } else {
      // Fallback for unsupported report types
      csvContent = `Report Type,${reportType}\nNo specific template for this report type.`;
    }

    // Write the CSV content to a file
    await writeFile(filePath, csvContent);

    // Get the file size
    const stats = fs.statSync(filePath);

    return {
      filePath,
      fileSize: stats.size,
    };
  } catch (err) {
    console.error('Error generating CSV report:', err);
    throw err;
  }
}

/**
 * Data formatting utilities
 */
export function formatComplianceSummaryData(data: any): any {
  // Format and validate compliance summary data
  const formattedData = {
    summary: {
      totalDetections: data.summary?.totalDetections || 0,
      complianceRate: data.summary?.complianceRate || 0,
      totalViolations: data.summary?.totalViolations || 0,
      dateRange: {
        start: data.summary?.dateRange?.start || new Date(),
        end: data.summary?.dateRange?.end || new Date(),
      },
    },
    dailyCompliance: Array.isArray(data.dailyCompliance)
      ? data.dailyCompliance.map((item: any) => ({
          date: item.date || 'N/A',
          total: item.total || 0,
          compliant: item.compliant || 0,
          violations: item.violations || 0,
        }))
      : [],
    ppeItemCompliance: Array.isArray(data.ppeItemCompliance)
      ? data.ppeItemCompliance.map((item: any) => ({
          name: item.name || 'Unknown PPE',
          total: item.total || 0,
          compliant: item.compliant || 0,
          complianceRate: item.complianceRate || 0,
        }))
      : [],
    hourlyCompliance: Array.isArray(data.hourlyCompliance)
      ? data.hourlyCompliance.map((item: any) => ({
          hour: item.hour || 0,
          total: item.total || 0,
          compliant: item.compliant || 0,
          complianceRate: item.complianceRate || 0,
        }))
      : [],
  };

  return formattedData;
}

export function formatViolationTrendData(data: any): any {
  // Format and validate violation trend data
  const formattedData = {
    summary: {
      totalViolations: data.summary?.totalViolations || 0,
      violationRate: data.summary?.violationRate || 0,
      dateRange: {
        start: data.summary?.dateRange?.start || new Date(),
        end: data.summary?.dateRange?.end || new Date(),
      },
    },
    dailyViolations: Array.isArray(data.dailyViolations)
      ? data.dailyViolations.map((item: any) => ({
          date: item.date || 'N/A',
          total_detections: item.total_detections || 0,
          violations: item.violations || 0,
        }))
      : [],
    violationTypes: Array.isArray(data.violationTypes)
      ? data.violationTypes.map((item: any) => ({
          name: item.name || 'Unknown PPE',
          violations: item.violations || 0,
        }))
      : [],
    hourlyViolations: Array.isArray(data.hourlyViolations)
      ? data.hourlyViolations.map((item: any) => ({
          hour: item.hour || 0,
          total: item.total || 0,
          violations: item.violations || 0,
          violationRate: item.violationRate || 0,
        }))
      : [],
    highRiskZones: Array.isArray(data.highRiskZones)
      ? data.highRiskZones.map((item: any) => ({
          zone: item.zone || 'Unknown Zone',
          location: item.location || 'Unknown Location',
          total: item.total || 0,
          violations: item.violations || 0,
          violationRate: item.violationRate || 0,
        }))
      : [],
  };

  return formattedData;
}

export function formatRepeatOffendersData(data: any): any {
  // Format and validate repeat offenders data
  const formattedData = {
    summary: {
      totalOffenders: data.summary?.totalOffenders || 0,
      totalIncidents: data.summary?.totalIncidents || 0,
      dateRange: {
        start: data.summary?.dateRange?.start || new Date(),
        end: data.summary?.dateRange?.end || new Date(),
      },
    },
    repeatOffenders: Array.isArray(data.repeatOffenders)
      ? data.repeatOffenders.map((offender: any) => ({
          rank: offender.rank || 0,
          workerId: offender.workerId || 'Unknown Worker',
          total_detections: offender.total_detections || 0,
          violations: offender.violations || 0,
          violationRate: offender.violationRate || 0,
          violationsByType: Array.isArray(offender.violationsByType)
            ? offender.violationsByType
            : [],
          violationsByLocation: Array.isArray(offender.violationsByLocation)
            ? offender.violationsByLocation
            : [],
        }))
      : [],
  };

  return formattedData;
}

export function formatZoneLocationData(data: any): any {
  // Format and validate zone location data
  const formattedData = {
    summary: {
      totalZones: data.summary?.totalZones || 0,
      averageComplianceRate: data.summary?.averageComplianceRate || 0,
      bestPerformingZone: data.summary?.bestPerformingZone || 'N/A',
      worstPerformingZone: data.summary?.worstPerformingZone || 'N/A',
      dateRange: {
        start: data.summary?.dateRange?.start || new Date(),
        end: data.summary?.dateRange?.end || new Date(),
      },
    },
    zones: Array.isArray(data.zones)
      ? data.zones.map((zone: any) => ({
          zoneId: zone.zoneId || 'unknown',
          zoneName: zone.zoneName || 'Unknown Zone',
          locationName: zone.locationName || 'Unknown Location',
          locationId: zone.locationId || 'unknown',
          totalDetections: zone.totalDetections || 0,
          compliant: zone.compliant || 0,
          violations: zone.violations || 0,
          complianceRate: zone.complianceRate || 0,
          ppeCompliance: Array.isArray(zone.ppeCompliance)
            ? zone.ppeCompliance.map((ppe: any) => ({
                ppeName: ppe.ppeName || 'Unknown PPE',
                totalDetections: ppe.totalDetections || 0,
                compliant: ppe.compliant || 0,
                complianceRate: ppe.complianceRate || 0,
              }))
            : [],
          timeSeriesData: Array.isArray(zone.timeSeriesData)
            ? zone.timeSeriesData.map((timeData: any) => ({
                date: timeData.date || 'N/A',
                totalDetections: timeData.totalDetections || 0,
                compliant: timeData.compliant || 0,
                complianceRate: timeData.complianceRate || 0,
              }))
            : [],
        }))
      : [],
  };

  return formattedData;
}

export interface PastureAnimal {
  name?: string;
  tagNumber: string;
  sex: string;
  dateOfBirth: string;
  status: string;
}

export interface PastureReportData {
  name: string;
  description?: string;
  location?: string;
  sizeAcres?: number;
  currentCapacity?: number;
  maxCapacity?: number;
  notes?: string;
  animals: PastureAnimal[];
}

export function generatePasturePDF(data: PastureReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers: Buffer[] = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      resolve(Buffer.concat(buffers));
    });

    // Title
    doc.fontSize(22).font('Helvetica-Bold').text('Pasture Summary Report', { align: 'center' });
    doc.moveDown(1.5);

    // Pasture Info
    doc.fontSize(14).font('Helvetica-Bold').text(data.name);
    doc.moveDown(0.5);

    doc.fontSize(11).font('Helvetica');
    if (data.description) doc.text(`Description: ${data.description}`);
    if (data.location) doc.text(`Location: ${data.location}`);
    if (data.sizeAcres !== undefined) doc.text(`Size: ${data.sizeAcres} acres`);
    // Add capacity report (always show if either value is present)
    if (data.currentCapacity !== undefined && data.maxCapacity !== undefined) {
      doc.text(`Capacity: ${data.currentCapacity} / ${data.maxCapacity}`);
    } else if (data.maxCapacity !== undefined) {
      doc.text(`Max Capacity: ${data.maxCapacity}`);
    } else if (data.currentCapacity !== undefined) {
      doc.text(`Current Capacity: ${data.currentCapacity}`);
    }
    if (data.notes) doc.text(`Notes: ${data.notes}`);
    doc.moveDown(1);

    // Animals Table Header
    doc.fontSize(13).font('Helvetica-Bold').text('Animals in Pasture', { underline: true });
    doc.moveDown(0.5);

    // Table columns
    const tableCols = [
      { label: 'Tag', width: 70 },
      { label: 'Name', width: 100 },
      { label: 'Sex', width: 50 },
      { label: 'Date of Birth', width: 90 },
      { label: 'Status', width: 70 },
    ];

    // Table header row
    let startX = doc.x;
    let y = doc.y;
    let x = startX;
    tableCols.forEach(col => {
      doc.font('Helvetica-Bold').fontSize(10).text(col.label, x, y, { width: col.width, align: 'left' });
      x += col.width + 10;
    });
    y = doc.y + 15;
    doc.moveTo(startX, y).lineTo(startX + tableCols.reduce((sum, col) => sum + col.width + 10, -10), y).strokeColor('#cccccc').stroke();
    doc.moveDown(0.2);

    // Animal rows
    if (data.animals.length === 0) {
      doc.moveDown(1);
      doc.font('Helvetica-Oblique').fontSize(10).text('No animals in this pasture.', { align: 'left' });
    } else {
      let rowY = y + 5;
      data.animals.forEach(animal => {
        x = startX;
        doc.font('Helvetica').fontSize(10)
          .text(animal.tagNumber, x, rowY, { width: tableCols[0].width, align: 'left' });
        x += tableCols[0].width + 10;
        doc.text(animal.name || '-', x, rowY, { width: tableCols[1].width, align: 'left' });
        x += tableCols[1].width + 10;
        doc.text(animal.sex, x, rowY, { width: tableCols[2].width, align: 'left' });
        x += tableCols[2].width + 10;
        doc.text(animal.dateOfBirth, x, rowY, { width: tableCols[3].width, align: 'left' });
        x += tableCols[3].width + 10;
        doc.text(animal.status, x, rowY, { width: tableCols[4].width, align: 'left' });
        rowY += 18; // Move to next row
        // Add page break if needed
        if (rowY > doc.page.height - 50) {
          doc.addPage();
          rowY = 50;
        }
      });
    }

    doc.end();
  });
}

export interface AnimalTimelineEvent {
  date: string;
  eventType: string;
  title: string;
  description: string;
  metadata?: any;
}

export interface AnimalTimelinePdfData {
  tagNumber: string;
  name?: string;
  sex?: string;
  dateOfBirth?: string;
  status?: string;
  breed?: string;
  herd?: string;
  classification?: string;
  notes?: string;
  timeline: AnimalTimelineEvent[];
}

export function generateAnimalTimelinePDF(data: AnimalTimelinePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers: Buffer[] = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));

    // Title
    doc.fontSize(20).font('Helvetica-Bold').text('Animal Timeline Report', { align: 'center' });
    doc.moveDown(1);

    // Animal Info
    doc.fontSize(13).font('Helvetica-Bold').text(`Tag Number: `, { continued: true }).font('Helvetica').text(data.tagNumber);
    if (data.name) doc.font('Helvetica-Bold').text(`Name: `, { continued: true }).font('Helvetica').text(data.name);
    if (data.sex) doc.font('Helvetica-Bold').text(`Sex: `, { continued: true }).font('Helvetica').text(data.sex);
    if (data.dateOfBirth) doc.font('Helvetica-Bold').text(`Date of Birth: `, { continued: true }).font('Helvetica').text(data.dateOfBirth);
    if (data.status) doc.font('Helvetica-Bold').text(`Status: `, { continued: true }).font('Helvetica').text(data.status);
    if (data.breed) doc.font('Helvetica-Bold').text(`Breed: `, { continued: true }).font('Helvetica').text(data.breed);
    if (data.herd) doc.font('Helvetica-Bold').text(`Herd: `, { continued: true }).font('Helvetica').text(data.herd);
    if (data.classification) doc.font('Helvetica-Bold').text(`Classification: `, { continued: true }).font('Helvetica').text(data.classification);
    if (data.notes) doc.font('Helvetica-Bold').text(`Notes: `, { continued: true }).font('Helvetica').text(data.notes);
    doc.moveDown(1);

    // Timeline Section
    doc.fontSize(15).font('Helvetica-Bold').text('Timeline Events', { underline: true });
    doc.moveDown(0.5);

    if (!data.timeline || data.timeline.length === 0) {
      doc.fontSize(11).font('Helvetica-Oblique').text('No timeline events found.');
    } else {
      data.timeline.forEach(event => {
        doc.fontSize(12).font('Helvetica-Bold').text(`${event.title} (${event.eventType})`);
        doc.fontSize(10).font('Helvetica').text(`Date: ${new Date(event.date).toLocaleString()}`);
        if (event.description) doc.text(event.description);
        doc.moveDown(0.5);
        doc.moveTo(doc.x, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).strokeColor('#cccccc').stroke();
        doc.moveDown(0.5);
      });
    }

    doc.end();
  });
}
