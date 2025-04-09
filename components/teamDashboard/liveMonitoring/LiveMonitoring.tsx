import React, { useState, useEffect } from 'react';
import { FaHardHat, FaVest, FaHandPaper } from 'react-icons/fa';
import { FiWifi, FiServer } from 'react-icons/fi';

interface LiveMonitoringProps {
  selectedZone: string;
  onZoneChange: (zone: string) => void;
  cameraName?: string;
  cameraId?: string;
  cameraConnection?: {
    connectionType: string;
    rtspUrl?: string;
    fps?: number;
    resolution?: string;
    authenticated?: boolean;
    username?: string;
    password?: string;
    streamOptions?: {
      main?: string;
      sub?: string;
    };
  };
}

const LiveMonitoring: React.FC<LiveMonitoringProps> = ({ 
  selectedZone, 
  onZoneChange,
  cameraName = 'Camera 1',
  cameraId = 'cam-1',
  cameraConnection
}) => {
  // Array of available video sources
  const videoSources = [
    "https://brickred-my.sharepoint.com/personal/akshat_brickredsys_com/_layouts/15/embed.aspx?UniqueId=ea8d9c0f-9e2e-4dea-82e4-ada9e6f72ba8&embed=%7B%22af%22%3Atrue%2C%22hvm%22%3Atrue%2C%22ust%22%3Atrue%7D&referrer=StreamWebApp&referrerScenario=EmbedDialog.Create",
  ];

  // State to hold the selected video source
  const [selectedVideoSource, setSelectedVideoSource] = useState<string>("");

  // Select a random video source when component mounts
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * videoSources.length);
    setSelectedVideoSource(videoSources[randomIndex]);
  }, []);
  
  // Generate random detection counts for today
  // This will be replaced by real API data in the future
  const detectionCounts = {
    helmet: Math.floor(Math.random() * 5) + 1,
    vest: Math.floor(Math.random() * 7) + 1,
    gloves: Math.floor(Math.random() * 4) + 1
  };
  
  // In a real implementation, we'd check if zone is active via API
  const isActive = true;

  return (
    <div>
      {/* Streamlined camera feed with requested elements */}
      <div className="relative h-72 bg-gray-400 dark:bg-gray-600 rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden shadow-inner">
        {/* Top right: Detection status and LIVE flag */}
        <div className="absolute top-3 right-3 flex space-x-2 z-10">
          <span className="bg-red-600 text-white text-xs font-medium px-2 py-1 rounded-full shadow-sm flex items-center">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse mr-1"></span>
            Missing Helmet
          </span>
          {isActive && (
            <span className="bg-gray-500 text-white text-xs font-medium px-2 py-1 rounded-full shadow-sm flex items-center">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse mr-1"></span>
              LIVE
            </span>
          )}
        </div>
        
        {/* Randomly selected SharePoint video embed */}
        <div className="absolute inset-0">
          {selectedVideoSource && (
            <iframe 
              src={selectedVideoSource}
              className="w-full h-full"
              title="PPE Demo Video"
              frameBorder="0"
              scrolling="no"
              allowFullScreen
            ></iframe>
          )}
        </div>
        
        {/* Connection info overlay */}
        {cameraConnection && (
          <div className="absolute bottom-3 left-3 z-10 flex space-x-3">
            <div className="bg-black/40 backdrop-blur-sm px-2.5 py-1.5 rounded-full flex items-center">
              <FiWifi className="text-blue-400 h-4 w-4 mr-1.5" />
              <span className="text-white text-xs font-medium">
                {cameraConnection.connectionType?.toUpperCase()}
              </span>
            </div>
            {cameraConnection.resolution && (
              <div className="bg-black/40 backdrop-blur-sm px-2.5 py-1.5 rounded-full flex items-center">
                <FiServer className="text-gray-300 h-4 w-4 mr-1.5" />
                <span className="text-white text-xs font-medium">
                  {cameraConnection.resolution}
                </span>
              </div>
            )}
          </div>
        )}
        
        {/* Bottom right: Detection counts for today */}
        <div className="absolute bottom-3 right-3 z-10 flex space-x-3">
          <div className="bg-black/40 bg-white px-2.5 py-1.5 rounded-full flex items-center">
            <FaHardHat className="text-yellow-400 h-4 w-4 mr-1.5" />
            <span className="text-black text-xs font-medium">Helmet {detectionCounts.helmet}</span>
          </div>
          <div className="bg-black/40 bg-white px-2.5 py-1.5 rounded-full flex items-center">
            <FaVest className="text-blue-400 h-4 w-4 mr-1.5" />
            <span className="text-black text-xs font-medium">Vest {detectionCounts.vest}</span>
          </div>
          <div className="bg-black/40 bg-white px-2.5 py-1.5 rounded-full flex items-center">
            <FaHandPaper className="text-pink-400 h-4 w-4 mr-1.5" />
            <span className="text-black text-xs font-medium">Gloves {detectionCounts.gloves}</span>
          </div>
        </div>
      </div>

      {/* Connection details card */}
      {cameraConnection && (
        <div className="mt-4 bg-white dark:bg-surfaceColor rounded-md p-4 border border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-medium text-gray-900 dark:text-textColor mb-2">Connection Details</h4>
          
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Type:</span>
              <span className="ml-2 text-gray-900 dark:text-textColor font-medium">{cameraConnection.connectionType.toUpperCase()}</span>
            </div>
            {cameraConnection.rtspUrl && (
              <div>
                <span className="text-gray-500 dark:text-gray-400">URL:</span>
                <span className="ml-2 text-gray-900 dark:text-textColor font-mono text-xs">{cameraConnection.rtspUrl}</span>
              </div>
            )}
            {cameraConnection.fps && (
              <div>
                <span className="text-gray-500 dark:text-gray-400">FPS:</span>
                <span className="ml-2 text-gray-900 dark:text-textColor font-medium">{cameraConnection.fps}</span>
              </div>
            )}
            {cameraConnection.resolution && (
              <div>
                <span className="text-gray-500 dark:text-gray-400">Resolution:</span>
                <span className="ml-2 text-gray-900 dark:text-textColor font-medium">{cameraConnection.resolution}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveMonitoring;
