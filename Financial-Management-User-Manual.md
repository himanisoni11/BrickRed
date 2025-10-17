# Financial Management User Manual

## Overview

The Financial Management system is a comprehensive module designed specifically for agricultural and livestock operations. It provides tools for tracking assets, liabilities, revenue, expenses, and generating detailed financial reports to help you manage your farm's financial health.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Financial Dashboard](#financial-dashboard)
3. [Balance Sheet Management](#balance-sheet-management)
4. [Asset Valuation](#asset-valuation)
5. [Financial Events](#financial-events)
6. [Quick Actions](#quick-actions)
7. [Data Import/Export](#data-importexport)
8. [Financial Reports](#financial-reports)
9. [Charts and Analytics](#charts-and-analytics)
10. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Prerequisites
- Access to a Farm tenant account
- Proper permissions for financial management features
- Basic understanding of financial accounting concepts

### Accessing Financial Management
1. Navigate to your team dashboard
2. Click on "Financial Management" in the main navigation
3. You'll be taken to the financial overview dashboard

---

## Financial Dashboard

### Overview Cards
The dashboard displays four key financial metrics at the top:

- **Total Assets Value**: Sum of all assets (livestock, land, equipment, inventory)
- **Monthly Revenue**: Income from sales and other sources for the current month
- **Monthly Expenses**: Costs and expenditures for the current month
- **Net Worth**: Total assets minus total liabilities

### Key Features
- **Real-time Updates**: Data refreshes automatically to show current financial status
- **Filtering Options**: Use the dropdown filter to view specific categories (All, Assets, Liabilities)
- **Export Capability**: Generate reports for external use

---

## Balance Sheet Management

### Understanding the Balance Sheet
The balance sheet shows your farm's financial position at a specific point in time, divided into three categories:

#### Assets
- **Livestock Value**: Current market value of your animals
- **Land & Buildings**: Property and infrastructure value
- **Equipment**: Machinery, tools, and farming equipment
- **Inventory**: Feed, supplies, and other stock
- **Cash & Receivables**: Money in bank accounts and owed to you

#### Liabilities
- **Loans**: Outstanding debts and financing
- **Accounts Payable**: Money owed to suppliers
- **Taxes**: Outstanding tax obligations

#### Equity
- **Owner's Capital**: Initial investment and retained earnings
- **Retained Earnings**: Accumulated profits over time

### Adding Balance Sheet Entries

#### Manual Entry
1. Navigate to the Balance Sheet section
2. Click "Add Entry" (if available)
3. Fill in the required fields:
   - **Type**: Select ASSET, LIABILITY, or EQUITY
   - **Name**: Descriptive name for the entry
   - **Value**: Dollar amount
   - **Description**: Additional details
   - **Date**: Date of the entry

#### CSV Upload
1. Use the upload section in the right sidebar
2. Select "Balance Sheet" as upload type
3. Format your CSV with columns: Type, Name, Value, Description, Date
4. Upload your file

### Sample Balance Sheet CSV Format
```csv
Type,Name,Value,Description,Date
ASSET,Cash and Cash Equivalents,25000.00,Operating cash and short-term investments,2024-01-01
ASSET,Livestock Inventory,125000.00,Current market value of dairy cattle herd,2024-01-01
LIABILITY,Bank Loan,85000.00,Outstanding farm equipment loan,2024-01-01
EQUITY,Owner's Capital,250000.00,Initial farm investment capital,2024-01-01
```

---

## Asset Valuation

### Purpose
Asset valuation tracks the changing value of your farm assets over time, particularly livestock and equipment that may fluctuate in value.

### Adding Asset Valuations

#### Manual Entry
1. Use the Quick Actions panel
2. Click "Asset Valuation" (→ arrow)
3. Enter:
   - **Asset Type**: Category of asset (e.g., "Cattle", "Equipment")
   - **Value**: Current market value
   - **Source**: Valuation source (e.g., "USDA", "Manual")
   - **Date**: Valuation date

#### CSV Upload
1. Select "Asset Valuation" in the upload section
2. Format: Asset Type, Value, Source, Date
3. Upload your CSV file

### Sample Asset Valuation CSV
```csv
Asset Type,Value,Source,Date
Cattle,125000.00,USDA Market Report,2024-01-15
Farm Equipment,45000.00,Manual Appraisal,2024-01-15
Land,150000.00,County Assessment,2024-01-01
```

### Asset Valuation Chart
The system automatically generates charts showing:
- **Trend Analysis**: Value changes over time
- **Current vs. Average**: Comparison with historical averages
- **Per-Head Values**: For livestock, shows average value per animal

---

## Financial Events

### What are Financial Events?
Financial events track income and expenses related to specific farm activities and animals.

### Event Types
- **SALE**: Revenue from selling animals or products
- **PURCHASE**: Costs for buying animals, feed, or supplies
- **TREATMENT**: Veterinary and medical expenses
- **VACCINATION**: Prevention and health program costs
- **OTHER**: General farm expenses and income

### Adding Financial Events

#### Quick Actions Method
1. Use "Add Income" or "Record Expense" buttons
2. Enter amount and description
3. System automatically creates the appropriate event

#### CSV Upload Method
1. Select "Financial Events" upload type
2. Use the following format:

```csv
Date,Event Type,Animal Tag,Cost,Revenue,Description
2024-07-15,PURCHASE,"",2500.00,,Purchase of 5 cattle from local ranch
2024-07-20,SALE,"",,1800.00,Sale of beef cattle to processing plant
2024-07-25,OTHER,"",450.00,,Feed and nutrition supplies for July
2024-08-02,SALE,"",,2200.00,Premium beef cattle sale
```

### Important Notes
- **Animal Tag**: Leave empty ("") for herd-level events
- **Cost**: Enter amount for expenses
- **Revenue**: Enter amount for income
- **Event Type**: Must be one of: PURCHASE, SALE, TREATMENT, VACCINATION, OTHER

---

## Quick Actions

### Available Actions

#### Add Income (+)
- Quickly record revenue from sales
- Creates a SALE event automatically
- Enter amount and description

#### Record Expense (+)
- Quickly record farm expenses
- Creates an OTHER event for costs
- Enter amount and description

#### Asset Valuation (→)
- Update asset values
- Useful for periodic livestock valuations
- Enter asset type, value, and source

#### Generate Report (→)
- Export current financial data
- Downloads CSV with key metrics
- Includes animals, revenue, costs, and profit data

---

## Data Import/Export

### Supported File Formats
- **CSV**: Comma-separated values (recommended)
- **Excel**: Can be converted to CSV before upload

### Upload Process
1. **Select Upload Type**: Choose between Balance Sheet, Asset Valuation, or Financial Events
2. **Prepare Your File**: Follow the column format requirements
3. **Upload**: Click to select your CSV file
4. **Validation**: System checks for errors and confirms upload
5. **Success**: Data is imported and dashboard updates

### Export Options
- **Financial Report**: Comprehensive overview of key metrics
- **Balance Sheet Data**: Detailed asset and liability information
- **Monthly Trends**: Revenue and expense trends over time

### Column Requirements

#### Balance Sheet Upload
- **Required**: Type, Name, Value, Date
- **Optional**: Description
- **Type Values**: ASSET, LIABILITY, EQUITY

#### Asset Valuation Upload
- **Required**: Asset Type, Value, Date
- **Optional**: Source
- **Source Examples**: "USDA", "Manual", "Appraisal"

#### Financial Events Upload
- **Required**: Date, Event Type
- **Cost or Revenue**: At least one must have a value
- **Optional**: Animal Tag, Description
- **Event Types**: PURCHASE, SALE, TREATMENT, VACCINATION, OTHER

---

## Financial Reports

### Monthly Trends Report
Shows performance over the last 6 months:
- **Revenue Trends**: Monthly income patterns
- **Expense Trends**: Monthly cost patterns
- **Profit Analysis**: Net profit/loss by month
- **Activity Metrics**: Number of purchases, sales, treatments

### Balance Sheet Report
Current financial position showing:
- **Asset Breakdown**: Detailed asset categories and values
- **Liability Summary**: Outstanding debts and obligations
- **Equity Position**: Owner investment and retained earnings
- **Net Worth Calculation**: Total assets minus total liabilities

### Livestock Valuation Report
Specialized report for livestock operations:
- **Animal Count**: Total and active animals
- **Average Weight**: Current livestock weight metrics
- **Per-Head Value**: Average value per animal
- **Total Livestock Value**: Complete herd valuation

---

## Charts and Analytics

### Asset Valuation Chart
- **Timeline View**: Shows asset value changes over 6 months
- **Trend Indicators**: Green/red arrows showing increases/decreases
- **Hover Details**: Click any point for specific values and percentages
- **Highlight Points**: Important months are highlighted with special markers

### Monthly Trends Chart
- **Multi-Line Chart**: Shows revenue, costs, and profit simultaneously
- **Color Coding**: Green for revenue, red for expenses, blue for profit
- **Comparative Analysis**: Easy to spot trends and patterns
- **Interactive Tooltips**: Hover for exact values

### Livestock Value Distribution
- **Pie Chart**: Shows value distribution by animal classification
- **Classification Types**: Calves, Stockers, Feeders, Other
- **Count Information**: Number of animals in each category
- **Value Breakdown**: Dollar value for each classification

---

## Troubleshooting

### Common Issues

#### Upload Failures
**Problem**: CSV upload fails with error message
**Solutions**:
- Check column headers match required format exactly
- Ensure dates are in YYYY-MM-DD format
- Verify numeric values don't contain special characters
- Make sure required fields are not empty

#### Missing Data in Charts
**Problem**: Charts show no data or zeros
**Solutions**:
- Verify you have uploaded financial events with cost/revenue values
- Check that events are within the last 6 months
- Ensure event types are valid (PURCHASE, SALE, etc.)
- Refresh the page to reload data

#### Incorrect Calculations
**Problem**: Financial totals don't match expectations
**Solutions**:
- Verify all balance sheet entries are categorized correctly (ASSET/LIABILITY/EQUITY)
- Check for duplicate entries that might be double-counting values
- Ensure dates are entered correctly
- Review and verify all uploaded data

### Data Validation Errors

#### Balance Sheet Validation
- **Type Field**: Must be exactly "ASSET", "LIABILITY", or "EQUITY"
- **Value Field**: Must be a valid number without currency symbols
- **Date Field**: Must be in YYYY-MM-DD format

#### Financial Events Validation
- **Event Type**: Must be one of the valid types listed above
- **Cost/Revenue**: At least one must have a positive value
- **Date**: Must be a valid date
- **Animal Tag**: Can be empty for herd-level events

### Getting Help
If you continue to experience issues:
1. Check the upload format requirements carefully
2. Try uploading a smaller sample file first
3. Verify your user permissions include financial management access
4. Contact your system administrator for assistance

---

## Best Practices

### Data Entry
- **Consistent Naming**: Use consistent names for similar assets/accounts
- **Regular Updates**: Update asset valuations monthly or quarterly
- **Detailed Descriptions**: Include helpful descriptions for future reference
- **Date Accuracy**: Enter transactions on the correct dates

### File Management
- **Backup Data**: Keep copies of your uploaded CSV files
- **File Naming**: Use descriptive names with dates (e.g., "balance-sheet-jan-2024.csv")
- **Regular Exports**: Export financial reports regularly for backup

### Financial Tracking
- **Monthly Reviews**: Review financial dashboard monthly
- **Trend Analysis**: Pay attention to chart trends and patterns
- **Asset Updates**: Update livestock valuations when market prices change
- **Event Recording**: Record financial events promptly when they occur

---

## Frequently Asked Questions

### Q: How often should I update my asset valuations?
**A**: For livestock, update valuations monthly or when market prices change significantly. For equipment and land, quarterly or annually is usually sufficient.

### Q: Can I edit or delete uploaded data?
**A**: Currently, data modification is done through the tables interface. Check the Balance Sheet and Asset Valuation tables for edit options.

### Q: What happens if I upload duplicate data?
**A**: The system will create new entries, so avoid uploading the same data multiple times. Review existing data before uploading.

### Q: How far back can I upload historical data?
**A**: You can upload data for any date, but charts and trends focus on the most recent 6 months of activity.

### Q: What's the difference between Financial Events and Balance Sheet entries?
**A**: Financial Events track specific transactions and activities over time. Balance Sheet entries represent your financial position at specific points in time.

### Q: Can I export data for my accountant?
**A**: Yes, use the "Export Report" button to generate CSV files that can be shared with your accountant or imported into other software.

---

## Conclusion

The Financial Management system provides comprehensive tools for tracking your farm's financial health. By regularly updating your data and reviewing the reports and charts, you can make informed decisions about your operation's financial future.

For additional support or questions not covered in this manual, please contact your system administrator or support team.
