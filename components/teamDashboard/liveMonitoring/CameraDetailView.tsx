import React from 'react';
import LiveMonitoring from '../LiveMonitoring';
import RecentDetections from '../RecentDetections';
import CameraStatusTile from '../CameraStatusTile';
import { Camera } from './types';

// Update the interface to handle the new data structure
interface CameraDetailViewProps {
  selectedCamera: string;
  selectedCameraDetails: Camera | undefined;
  camerasData: Camera[] | undefined;
  onBackClick: () => void;
  onCameraSelect: (id: string) => void;
}

const CameraDetailView: React.FC<CameraDetailViewProps> = ({
  selectedCamera,
  selectedCameraDetails,
  camerasData,
  onBackClick,
  onCameraSelect
}) => {
  // Ensure camerasData is an array
  const safeCamerasData = Array.isArray(camerasData) ? camerasData : [];
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="flex items-center mb-2">
          <button
            onClick={onBackClick}
            className="flex items-center text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-3 py-1.5 rounded-md border border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-150"
          >
            <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to All Cameras
          </button>
        </div>
        <div className="bg-white dark:bg-surfaceColor shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="p-6">
            <LiveMonitoring
              selectedZone={selectedCameraDetails?.zone || 'Unknown Zone'}
              onZoneChange={() => {}}
              cameraName={selectedCameraDetails?.name || 'Unknown Camera'}
              cameraId={selectedCamera || 'unknown'}
            />
          </div>
        </div>
        <div className="mt-6">
          <RecentDetections />
        </div>
      </div>
      <div className="lg:col-span-1">
        <div className="bg-white dark:bg-surfaceColor shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 p-4">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Camera Status</h3>
          <div className="max-h-[600px] overflow-y-auto pr-1">
            {safeCamerasData.length > 0 ? (
              safeCamerasData.map(camera => (
                <CameraStatusTile
                  key={camera.id || 'unknown'}
                  id={camera.id || 'unknown'}
                  name={camera.name || 'Unknown Camera'}
                  location={camera.location || 'Unknown Location'}
                  status={camera.status || 'offline'}
                  zone={camera.zone || 'Unknown Zone'}
                  isSelected={camera.id === selectedCamera}
                  onClick={onCameraSelect}
                />
              ))
            ) : (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                No camera data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraDetailView;
