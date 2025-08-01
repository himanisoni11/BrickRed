import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';
import PDFDocument from 'pdfkit';
import { Buffer } from 'buffer';

// Helper function to draw balance sheet tables
function drawBalanceSheetTable(
  doc: PDFKit.PDFDocument, 
  title: string, 
  entries: BalanceSheetEntry[], 
  currencyCode: string
) {
  doc.fontSize(11)
    .text(title, { underline: true })
    .moveDown(0.5);
  
  const tableTop = doc.y;
  const tableLeft = 50;
  const colWidths = [150, 100, 100, 150];
  
  // Table headers
  doc.fontSize(9);
  doc.text('Name', tableLeft, tableTop);
  doc.text('Value', tableLeft + colWidths[0], tableTop);
  doc.text('Date', tableLeft + colWidths[0] + colWidths[1], tableTop);
  doc.text('Description', tableLeft + colWidths[0] + colWidths[1] + colWidths[2], tableTop);
  
  // Horizontal line
  doc
    .moveTo(tableLeft, tableTop + 15)
    .lineTo(tableLeft + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3], tableTop + 15)
    .stroke();
  
  // Table rows
  let rowY = tableTop + 20;
  entries.forEach((entry, i) => {
    try {
      // Check if we need a new page
      if (rowY + 20 > doc.page.height - 50) {
        doc.addPage();
        rowY = 50; // Reset to top of new page
        // Add headers again on new page
        doc.fontSize(9);
        doc.text('Name', tableLeft, rowY);
        doc.text('Value', tableLeft + colWidths[0], rowY);
        doc.text('Date', tableLeft + colWidths[0] + colWidths[1], rowY);
        doc.text('Description', tableLeft + colWidths[0] + colWidths[1] + colWidths[2], rowY);
        // Horizontal line
        doc
          .moveTo(tableLeft, rowY + 15)
          .lineTo(tableLeft + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3], rowY + 15)
          .stroke();
        rowY += 20;
      }
      doc.fontSize(8);
      // Safe value conversions
      const name = typeof entry.name === 'string' ? entry.name : String(entry.name ?? '-');
      const value = typeof entry.value === 'number' ? entry.value : 0;
      let dateStr = '-';
      try {
        dateStr = entry.date ? new Date(entry.date).toLocaleDateString() : '-';
      } catch (e) {
        dateStr = '-';
      }
      const description = typeof entry.description === 'string' ? entry.description : (entry.description ?? '-');
      doc.text(name, tableLeft, rowY, { width: colWidths[0] - 10 });
      doc.text(`${currencyCode} ${Number(value).toFixed(2)}`, tableLeft + colWidths[0], rowY);
      doc.text(dateStr, tableLeft + colWidths[0] + colWidths[1], rowY);
      doc.text(description || '-', tableLeft + colWidths[0] + colWidths[1] + colWidths[2], rowY, { width: colWidths[3] - 10 });
      rowY += 15;
    } catch (err) {
      // Log problematic entry and error
      console.error('Error rendering balance sheet entry:', entry, err);
      doc.text('ERROR', tableLeft, rowY);
      rowY += 15;
    }
  });
}

// Define types for Balance Sheet and Asset Valuation entries
// These interfaces match the database schema
interface BalanceSheetEntry {
  id: string;
  teamId: string;
  type: string;
  name: string;
  value: number;
  description: string | null;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface AssetValuationEntry {
  id: string;
  teamId: string;
  assetType: string;
  value: number;
  source: string | null;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET']);
        res.status(405).json({ error: { message: `Method ${method} Not Allowed` } });
    }
  } catch (error: any) {
    console.error('Error in export-pdf API:', error);
    
    // Make sure we haven't already started sending response
    if (!res.headersSent) {
      res.status(error.status || 500).json({ 
        error: { 
          message: error.message || 'Something went wrong',
          details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        } 
      });
    } else {
      console.error('Headers already sent, cannot send error response');
      // Attempt to end the response if possible
      try {
        res.end();
      } catch (e) {
        console.error('Error ending response:', e);
      }
    }
  }
}

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    let { slug } = req.query;
    if (Array.isArray(slug)) slug = slug[0];
    if (!slug || typeof slug !== 'string') {
      res.status(400).json({ error: { message: 'Team slug is required.' } });
      return;
    }

    const { currency } = req.query;
    const currencyCode = currency && typeof currency === 'string' ? currency : 'USD';

    const teamMember = await throwIfNoTeamAccess(req, res);
    if (!teamMember) {
      res.status(401).json({ error: { message: 'Authentication failed.' } });
      return;
    }
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    // Fetch the same financial data that the page uses
    // In a real implementation, you'd build the PDF here
    // For now, we'll just return the data as JSON with a downloadable header

    // Get team name for the report title
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true, name: true },
    });
    if (!team) {
      res.status(404).json({ error: { message: 'Team not found.' } });
      return;
    }

    // Reuse the logic from the financial.ts endpoint but generate a PDF instead
    // For simplicity, this example just returns JSON with headers set for download
    // In a real implementation, you'd use a library like PDFKit or generate the PDF server-side

    // Get financial data directly from database
    // Fetch animal events for financial calculations
    const animalEvents = await prisma.animalEvent.findMany({
      where: { 
        teamId: team.id,
        OR: [
          { cost: { not: null } },
          { revenue: { not: null } }
        ]
      },
      select: {
        id: true,
        eventType: true,
        eventDate: true,
        cost: true,
        revenue: true
      },
      orderBy: {
        eventDate: 'desc'
      },
      take: 500 // Limit to recent events
    });

    // Fetch overview stats
    const [animals, activeAnimals, pastures] = await Promise.all([
      prisma.animalHM.count({ where: { teamId: team.id } }),
      prisma.animalHM.count({ where: { teamId: team.id, status: 'Active' } }),
      prisma.pasture.findMany({
        where: { teamId: team.id },
        select: {
          id: true,
          name: true,
          sizeAcres: true,
          currentCapacity: true,
          maxCapacity: true,
          _count: {
            select: {
              animals: true
            }
          }
        }
      }),
    ]);

    // Calculate total pastures and average utilization
    const totalPastures = pastures.length;
    const totalCapacity = pastures.reduce((sum, p) => sum + (p.maxCapacity || 0), 0);
    const totalUtilization = pastures.reduce((sum, p) => {
      if (p.maxCapacity && p.currentCapacity) {
        return sum + (p.currentCapacity / p.maxCapacity) * 100;
      }
      return sum;
    }, 0);
    const averageUtilization = totalPastures > 0 ? totalUtilization / totalPastures : 0;

    // Calculate average weight
    const weightRecords = await prisma.weightRecord.findMany({
      where: {
        animal: {
          teamId: team.id,
          status: 'Active'
        }
      },
      orderBy: {
        recordDate: 'desc'
      },
      select: {
        weightLbs: true,
        animalId: true
      }
    });

    // Get the latest weight for each animal
    const latestWeights = new Map();
    weightRecords.forEach(record => {
      if (!latestWeights.has(record.animalId)) {
        latestWeights.set(record.animalId, record.weightLbs);
      }
    });

    const weights = Array.from(latestWeights.values());
    const averageWeight = weights.length > 0 
      ? Math.round(weights.reduce((sum, weight) => sum + weight, 0) / weights.length) 
      : 0;

    // Calculate monthly revenue and costs
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthlyEvents = animalEvents.filter(event => 
      new Date(event.eventDate) >= startOfMonth
    );
    
    const monthlyRevenue = monthlyEvents.reduce((sum, event) => 
      sum + (event.revenue || 0), 0);
    
    const monthlyCosts = monthlyEvents.reduce((sum, event) => 
      sum + (event.cost || 0), 0);
    
    const monthlyProfit = monthlyRevenue - monthlyCosts;

    // Generate 6-month trend data
    interface TrendData {
      month: string;
      revenue: number;
      costs: number;
      purchases: number;
      sales: number;
      births: number;
      treatments: number;
    }
    
    const trends: TrendData[] = [];
    for (let i = 0; i < 6; i++) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      
      const monthEvents = animalEvents.filter(event => {
        const eventDate = new Date(event.eventDate);
        return eventDate >= month && eventDate <= monthEnd;
      });
      
      const monthRevenue = monthEvents.reduce((sum, event) => 
        sum + (event.revenue || 0), 0);
      
      const monthCosts = monthEvents.reduce((sum, event) => 
        sum + (event.cost || 0), 0);
      
      const purchases = monthEvents.filter(e => e.eventType === 'PURCHASE').length;
      const sales = monthEvents.filter(e => e.eventType === 'SALE').length;
      const births = monthEvents.filter(e => e.eventType === 'BIRTH').length;
      const treatments = monthEvents.filter(e => 
        ['VACCINATION', 'TREATMENT', 'PROCEDURE'].includes(e.eventType)
      ).length;
      
      trends.unshift({
        month: month.toLocaleString('default', { month: 'short' }),
        revenue: monthRevenue,
        costs: monthCosts,
        purchases,
        sales,
        births,
        treatments
      });
    }

    // Format pasture data for component
    const pastureAnalytics = pastures.map(p => ({
      id: p.id,
      name: p.name,
      currentAnimals: p._count.animals,
      maxCapacity: p.maxCapacity || 0,
      utilizationRate: p.maxCapacity 
        ? Math.min(100, (p._count.animals / p.maxCapacity) * 100) 
        : 0,
      sizeAcres: p.sizeAcres || 0
    }));

    // Fetch balance sheet entries
    const balanceSheetEntries: BalanceSheetEntry[] = await prisma.balanceSheetEntry.findMany({
      where: { teamId: team.id },
      orderBy: { date: 'desc' },
      take: 100, // Limit to most recent entries
    });
    
    // Fetch asset valuation entries
    const assetValuationEntries: AssetValuationEntry[] = await prisma.assetValuation.findMany({
      where: { teamId: team.id },
      orderBy: { date: 'desc' },
      take: 100, // Limit to most recent entries
    });
    
    // Calculate asset totals
    const totalAssetValue = assetValuationEntries.reduce((sum, entry) => sum + entry.value, 0);
    
    // Calculate balance sheet totals by type
    const balanceSheetSummary = balanceSheetEntries.reduce((acc, entry) => {
      const type = entry.type;
      if (!acc[type]) acc[type] = 0;
      acc[type] += entry.value;
      return acc;
    }, {} as Record<string, number>);
    
    // Build financial data object
    const financial = {
      overview: {
        totalAnimals: animals,
        activeAnimals,
        totalPastures,
        averageWeight,
        monthlyRevenue,
        monthlyCosts,
        monthlyProfit,
        averageUtilization,
      },
      financial: {
        monthlyRevenue,
        monthlyCosts,
        monthlyProfit,
        trends
      },
      pastures: {
        averageUtilization,
        totalCapacity,
        analytics: pastureAnalytics
      },
      balanceSheet: {
        entries: balanceSheetEntries,
        summary: balanceSheetSummary
      },
      assetValuation: {
        entries: assetValuationEntries,
        totalValue: totalAssetValue
      }
    };
    
    try {
      console.log('Starting PDF generation for team:', team.name);
      console.log('Data counts:', {
        balanceSheetEntries: balanceSheetEntries.length,
        assetValuationEntries: assetValuationEntries.length,
        trends: financial.financial?.trends?.length || 0
      });
      
      // Create a buffer to store PDF data instead of streaming directly to response
      const chunks: Buffer[] = [];
      let pdfComplete = false;
      let errorOccurred = false;
      
      // Create a PDF document
      const doc = new PDFDocument({ margin: 50 });
      console.log('PDFDocument created successfully');
      
      // Handle potential errors in PDF generation BEFORE setting up other listeners
      doc.on('error', (err) => {
        console.error('PDFKit error:', err);
        errorOccurred = true;
        if (!res.headersSent) {
          res.status(500).json({ error: { message: 'PDFKit error: ' + (err?.message || err) } });
        }
      });
      
      // Collect data in memory first
      doc.on('data', (chunk: Buffer) => {
        if (!errorOccurred) {
          chunks.push(chunk);
          console.log('PDF chunk received, total chunks:', chunks.length);
        }
      });
      
      // When PDF is complete, send it to client
      doc.on('end', () => {
        if (errorOccurred) {
          console.log('PDF generation had errors, not sending response');
          return;
        }
        
        console.log('PDF generation complete, total chunks:', chunks.length);
        pdfComplete = true;
        
        try {
          const result = Buffer.concat(chunks);
          console.log('Buffer concatenated, size:', result.length);
          
          // Set headers for PDF download
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="${team.name}_financial_report.pdf"`);
          res.setHeader('Content-Length', result.length);
          
          // Send the PDF data
          res.status(200).send(result);
          console.log('PDF sent successfully');
        } catch (sendError: any) {
          console.error('Error sending PDF:', sendError);
          if (!res.headersSent) {
            res.status(500).json({ error: { message: 'Error sending PDF: ' + (sendError?.message || sendError) } });
          }
        }
      });
    
    // Add content to the PDF
    try {
      console.log('Adding PDF content - Title and headers');
      doc
        .fontSize(25)
        .text(`${team.name} Financial Report`, { align: 'center' })
        .moveDown(0.5);
      
      // Add date
      doc
        .fontSize(10)
        .text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' })
        .moveDown(1.5);

      // Add currency info
      doc
        .fontSize(12)
        .text(`All figures shown in ${currencyCode}`, { align: 'center' })
        .moveDown(2);
      
      console.log('Adding Financial Overview section');
      // Financial Overview Section
      doc
        .fontSize(16)
        .text('Financial Overview', { underline: true })
        .moveDown(0.5);
        
      doc
        .fontSize(12)
        .text(`Monthly Revenue: ${currencyCode} ${financial.financial?.monthlyRevenue?.toFixed(2) || '0.00'}`)
        .moveDown(0.25)
        .text(`Monthly Costs: ${currencyCode} ${financial.financial?.monthlyCosts?.toFixed(2) || '0.00'}`)
        .moveDown(0.25)
        .text(`Monthly Profit: ${currencyCode} ${financial.financial?.monthlyProfit?.toFixed(2) || '0.00'}`)
        .moveDown(1.5);
      
      console.log('Adding Herd Overview section');
      // Overview Section
      doc
        .fontSize(16)
        .text('Herd Overview', { underline: true })
        .moveDown(0.5);
      
      doc
        .fontSize(12)
        .text(`Total Animals: ${financial.overview?.totalAnimals || 0}`)
        .moveDown(0.25)
        .text(`Active Animals: ${financial.overview?.activeAnimals || 0}`)
        .moveDown(0.25)
        .text(`Total Pastures: ${financial.overview?.totalPastures || 0}`)
        .moveDown(0.25)
        .text(`Average Weight: ${financial.overview?.averageWeight || 0} lbs`)
        .moveDown(0.25)
        .text(`Average Utilization: ${(financial.overview?.averageUtilization || 0).toFixed(2)}%`)
        .moveDown(2);
        
    } catch (contentError: any) {
      console.error('Error adding basic PDF content:', contentError);
      errorOccurred = true;
      if (!res.headersSent) {
        res.status(500).json({ error: { message: 'Error adding basic content: ' + (contentError?.message || contentError) } });
      }
      return;
    }
    
    // Trend Data
    try {
      console.log('Adding trends section, trends count:', financial.financial?.trends?.length || 0);
      if (financial.financial?.trends && financial.financial.trends.length > 0) {
        doc
          .fontSize(16)
          .text('Monthly Trends', { underline: true })
          .moveDown(0.5);
        
        // Create a simple table
        const trends = financial.financial.trends;
        const tableTop = doc.y;
        const tableLeft = 50;
        const colWidth = 75;
        
        // Table headers
        doc.fontSize(10);
        doc.text('Month', tableLeft, tableTop);
        doc.text('Revenue', tableLeft + colWidth, tableTop);
        doc.text('Costs', tableLeft + colWidth * 2, tableTop);
        doc.text('Profit', tableLeft + colWidth * 3, tableTop);
        doc.text('Sales', tableLeft + colWidth * 4, tableTop);
        
        // Horizontal line
        doc
          .moveTo(tableLeft, tableTop + 15)
          .lineTo(tableLeft + colWidth * 5, tableTop + 15)
          .stroke();
        
        // Table data
        trends.forEach((trend, i) => {
          try {
            const rowY = tableTop + 25 + (i * 20);
            const profit = (trend.revenue || 0) - (trend.costs || 0);
            
            doc.text(trend.month || '-', tableLeft, rowY);
            doc.text(`${currencyCode} ${(trend.revenue || 0).toFixed(2)}`, tableLeft + colWidth, rowY);
            doc.text(`${currencyCode} ${(trend.costs || 0).toFixed(2)}`, tableLeft + colWidth * 2, rowY);
            doc.text(`${currencyCode} ${profit.toFixed(2)}`, tableLeft + colWidth * 3, rowY);
            doc.text((trend.sales || 0).toString(), tableLeft + colWidth * 4, rowY);
          } catch (trendError: any) {
            console.error('Error adding trend row:', trend, trendError);
          }
        });
        console.log('Trends table completed successfully');
      }
    } catch (trendsError: any) {
      console.error('Error in trends section:', trendsError);
      errorOccurred = true;
      if (!res.headersSent) {
        res.status(500).json({ error: { message: 'Error in trends section: ' + (trendsError?.message || trendsError) } });
      }
      return;
    }
    
    // Add Balance Sheet Section
    try {
      console.log('Adding balance sheet section, entries count:', balanceSheetEntries.length);
      if (balanceSheetEntries.length > 0) {
        doc.addPage();
        
        doc.fontSize(16)
          .text('Balance Sheet', { align: 'center' })
          .moveDown(0.5);
        
        // Group entries by type for summary
        const assets = balanceSheetEntries.filter(e => e.type === 'ASSET');
        const liabilities = balanceSheetEntries.filter(e => e.type === 'LIABILITY');
        const equity = balanceSheetEntries.filter(e => e.type === 'EQUITY');
        
        console.log('Balance sheet groups:', { assets: assets.length, liabilities: liabilities.length, equity: equity.length });
        
        // Calculate totals
        const totalAssets = assets.reduce((sum, entry) => sum + (entry.value || 0), 0);
        const totalLiabilities = liabilities.reduce((sum, entry) => sum + (entry.value || 0), 0);
        const totalEquity = equity.reduce((sum, entry) => sum + (entry.value || 0), 0);
        
        // Draw summary section
        doc.fontSize(12)
          .text('Summary', { underline: true })
          .moveDown(0.25);
        
        doc.fontSize(10)
          .text(`Total Assets: ${currencyCode} ${totalAssets.toFixed(2)}`)
          .moveDown(0.15)
          .text(`Total Liabilities: ${currencyCode} ${totalLiabilities.toFixed(2)}`)
          .moveDown(0.15)
          .text(`Total Equity: ${currencyCode} ${totalEquity.toFixed(2)}`)
          .moveDown(0.15)
          .text(`Net Worth: ${currencyCode} ${(totalAssets - totalLiabilities).toFixed(2)}`)
          .moveDown(1);
        
        // Draw Assets Table
        if (assets.length > 0) {
          console.log('Drawing assets table');
          drawBalanceSheetTable(doc, 'Assets', assets, currencyCode);
        }
        
        // Draw Liabilities Table
        if (liabilities.length > 0) {
          console.log('Drawing liabilities table');
          doc.moveDown(1);
          drawBalanceSheetTable(doc, 'Liabilities', liabilities, currencyCode);
        }
        
        // Draw Equity Table
        if (equity.length > 0) {
          console.log('Drawing equity table');
          doc.moveDown(1);
          drawBalanceSheetTable(doc, 'Equity', equity, currencyCode);
        }
        
        console.log('Balance sheet section completed');
      }
    } catch (balanceSheetError: any) {
      console.error('Error in balance sheet section:', balanceSheetError);
      errorOccurred = true;
      if (!res.headersSent) {
        res.status(500).json({ error: { message: 'Error in balance sheet section: ' + (balanceSheetError?.message || balanceSheetError) } });
      }
      return;
    }
    
    // Add Asset Valuation Section
    if (assetValuationEntries.length > 0) {
      doc.addPage();
      
      doc.fontSize(16)
        .text('Asset Valuation', { align: 'center' })
        .moveDown(0.5);
      
      // Group assets by type
      const assetsByType = assetValuationEntries.reduce((acc, entry) => {
        const type = entry.assetType;
        if (!acc[type]) acc[type] = [];
        acc[type].push(entry);
        return acc;
      }, {} as Record<string, AssetValuationEntry[]>);
      
      // Show total asset value
      doc.fontSize(12)
        .text(`Total Asset Value: ${currencyCode} ${financial.assetValuation.totalValue.toFixed(2)}`, { underline: true })
        .moveDown(1);
      
      // Draw asset table by type
      Object.entries(assetsByType).forEach(([type, entries], index) => {
        if (index > 0) doc.moveDown(1);
        
        // Calculate total for this asset type
        const typeTotal = entries.reduce((sum, entry) => sum + entry.value, 0);
        
        doc.fontSize(11)
          .text(`${type} (${entries.length} entries, total: ${currencyCode} ${typeTotal.toFixed(2)})`, { underline: true })
          .moveDown(0.5);
        
        // Asset valuation table
        const tableTop = doc.y;
        const tableLeft = 50;
        const colWidths = [150, 80, 100, 150];
        
        // Table headers
        doc.fontSize(9);
        doc.text('Date', tableLeft, tableTop);
        doc.text('Value', tableLeft + colWidths[0], tableTop);
        doc.text('Source', tableLeft + colWidths[0] + colWidths[1], tableTop);
        
        // Horizontal line
        doc
          .moveTo(tableLeft, tableTop + 15)
          .lineTo(tableLeft + colWidths[0] + colWidths[1] + colWidths[2], tableTop + 15)
          .stroke();
        
        // Table rows
        let rowY = tableTop + 20;
        entries.forEach((entry, i) => {
          // Check if we need a new page
          if (rowY + 20 > doc.page.height - 50) {
            doc.addPage();
            rowY = 50; // Reset to top of new page
            
            // Add headers again on new page
            doc.fontSize(9);
            doc.text('Date', tableLeft, rowY);
            doc.text('Value', tableLeft + colWidths[0], rowY);
            doc.text('Source', tableLeft + colWidths[0] + colWidths[1], rowY);
            
            // Horizontal line
            doc
              .moveTo(tableLeft, rowY + 15)
              .lineTo(tableLeft + colWidths[0] + colWidths[1] + colWidths[2], rowY + 15)
              .stroke();
            
            rowY += 20;
          }
          
          doc.fontSize(8);
          doc.text(new Date(entry.date).toLocaleDateString(), tableLeft, rowY);
          doc.text(`${currencyCode} ${entry.value.toFixed(2)}`, tableLeft + colWidths[0], rowY);
          doc.text(entry.source || '-', tableLeft + colWidths[0] + colWidths[1], rowY);
          
          rowY += 15;
        });
      });
    }
    
    // Add page numbers - but avoid this as it can cause issues with bufferedPageRange
    // Instead, we'll add page numbers as we create each page in the future
    // For now, skip page numbering to avoid the switchToPage error
    
    console.log('Skipping page numbering to avoid switchToPage errors');
      
      // Finalize PDF - this will trigger the 'end' event above
      console.log('Finalizing PDF...');
      doc.end();
      
      // Add a timeout to prevent hanging requests
      setTimeout(() => {
        if (!pdfComplete && !errorOccurred && !res.headersSent) {
          console.error('PDF generation timeout after 30 seconds');
          res.status(500).json({ error: { message: 'PDF generation timeout' } });
        }
      }, 30000);
      
    } catch (pdfError: any) {
      console.error('Error setting up PDF generation:', pdfError);
      if (!res.headersSent) {
        res.status(500).json({ error: { message: 'Error generating PDF document: ' + (pdfError?.message || pdfError) } });
      }
      return;
    }
  } catch (error: any) {
    res.status(500).json({ error: { message: error.message || 'Internal server error' } });
  }
};
