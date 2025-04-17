import React from 'react';
import LiveMonitoring from './LiveMonitoring';
import RecentDetections from '../RecentDetections';
import CameraStatusTile from '../CameraStatusTile';
import { Camera } from './types';
import { IoIosArrowBack } from 'react-icons/io';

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
  onCameraSelect,
}) => {
  // Get the location name from the selected camera
  const locationName = selectedCameraDetails?.location || 'All Locations';

  // Ensure camerasData is an array
  const safeCamerasData = Array.isArray(camerasData)
    ? camerasData.filter((cam) => cam.location === locationName)
    : [];
  // Count total cameras
  const totalCameras = safeCamerasData.length;

  // Count cameras by location
  const locationCameras =
    locationName === 'All Locations'
      ? totalCameras
      : safeCamerasData.filter((cam) => cam.location === locationName).length;

  // Find the index of the selected camera among online cameras
  const onlineCameras = safeCamerasData.filter(
    (cam) => cam.status === 'online'
  );
  const onlineCameraIndex = onlineCameras.findIndex(
    (cam) => cam.id === selectedCamera
  );

  return (
    <div>
      {/* Back button positioned outside the grid to not affect vertical alignment */}
      <div className="mb-4">
        <button
          onClick={onBackClick}
          className="flex items-start md:text-lg text-gray-600 dark:text-gray-300"
        >
          <IoIosArrowBack className="h-5 w-5 md:text-lg mr-2 mt-1" />
          <div className="flex flex-col items-start">
            <p className="text-lg font-semibold text-gray-900 dark:text-textColor">
              {selectedCameraDetails?.name || 'Unknown Camera'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {selectedCameraDetails?.zone || 'Unknown Zone'}
            </p>
          </div>
        </button>
      </div>

      {/* Main content grid - both components will start at same vertical level */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* LiveMonitoring component */}
          <div className="bg-white dark:bg-surfaceColor shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-6">
              <LiveMonitoring
                selectedZone={selectedCameraDetails?.zone || 'Unknown Zone'}
                onZoneChange={() => {}}
                cameraName={selectedCameraDetails?.name || 'Unknown Camera'}
                cameraId={selectedCamera || 'unknown'}
                status={selectedCameraDetails?.status || 'offline'}
                cameraIndex={onlineCameraIndex !== -1 ? onlineCameraIndex : 0}
                cameraConnection={selectedCameraDetails?.connection}
              />
            </div>
          </div>

          {/* RecentDetections component */}
          <div className="mt-6">
            <RecentDetections />
          </div>
        </div>

        {/* Camera Status section - now aligned vertically with LiveMonitoring */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-surfaceColor shadow-md rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Updated header styling to match RealtimeAlertCard */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex flex-col">
                <h2 className="font-medium text-[22px] leading-8 font-['Poppins'] text-gray-900 dark:text-textColor">
                  Camera Status
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-3">
                  {locationName} ({locationCameras})
                </p>
              </div>
            </div>

            {/* Camera list content */}
            <div className="p-4">
              <div className="max-h-[600px] overflow-y-auto pr-1">
                {safeCamerasData.length > 0 ? (
                  safeCamerasData.map((camera) => (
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
      </div>
    </div>
  );
};

export default CameraDetailView;
