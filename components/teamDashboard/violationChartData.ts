import { format, subWeeks } from 'date-fns';

// Updated interface to include incident counts for each PPE type
export interface ComplianceTrendData {
  week: string;
  date: string;
  helmet: number; // Helmet incidents count
  vest: number;   // Vest incidents count
  gloves: number; // Gloves incidents count
}

// Generate weekly data with three separate incident lines
export const weeklyTrendData: ComplianceTrendData[] = Array.from({ length: 6 }).map((_, i) => {
  const date = subWeeks(new Date(), 5 - i);
  
  // Generate incident counts that decrease over time to show improvement trend
  // More incidents in earlier weeks, fewer in later weeks
  const weekFactor = 6 - i; // Higher for earlier weeks
  
  return {
    week: `Week ${i + 1}`,
    date: format(date, 'MMM d'),
    helmet: Math.max(2, Math.floor(5 + weekFactor * 0.8 + Math.random() * 3)), // Fewer incidents
    vest: Math.max(4, Math.floor(7 + weekFactor * 1.2 + Math.random() * 4)),   // Medium incidents
    gloves: Math.max(6, Math.floor(10 + weekFactor * 1.5 + Math.random() * 5)), // More incidents
  };
});
