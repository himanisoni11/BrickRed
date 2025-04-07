// // THIS FILE IS FULLY DEPRECATED
// // All data is now fetched directly from the database via API endpoints
// // This file should be removed once all components have been migrated

// // Keep these interfaces here temporarily for reference only
// export interface ComplianceData {
//   overall: number;
//   hardHat: number;
//   vest: number;
//   safetyGlasses: number;
// }

// export interface Alert {
//   id: number;
//   type: string;
//   message?: string;
//   location: string;
//   user: string;
//   time: string;
//   severity: 'low' | 'medium' | 'high';
// }

// export interface ZoneMonitoringStatus {
//   status: 'offline' | 'active' | 'no-activity' | 'alert';
//   lastUpdated: string;
//   deviceCount: number;
//   activePersonnelCount: number;
//   violation: boolean;
//   violationCount?: number;
//   image?: string;
// }

// export interface CameraStatus {
//   total: number;
//   online: number;
//   offline: number;
// }

// // All functions below are deprecated and should not be used
// // They are kept here for reference only

// // ===== DEPRECATED FUNCTIONS ======
// // These functions are no longer used and should be removed
// export const getEnvironmentData = () => ({
//   complianceData: {
//     overall: 0,
//     hardHat: 0,
//     vest: 0,
//     safetyGlasses: 0
//   },
//   alerts: [],
//   trends: {
//     overall: "",
//     hardHat: "",
//     vest: "",
//     safetyGlasses: ""
//   }
// });

// export const getUpdatedComplianceData = () => ({
//   overall: 0,
//   hardHat: 0,
//   vest: 0,
//   safetyGlasses: 0
// });

// export const getZoneData = () => ({
//   status: 'active',
//   lastUpdated: '',
//   deviceCount: 0,
//   activePersonnelCount: 0,
//   violation: false
// });

// export const getCameraStatus = () => ({
//   total: 0,
//   online: 0,
//   offline: 0
// });
