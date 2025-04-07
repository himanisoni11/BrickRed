import React from 'react';
import { IconType } from 'react-icons';

interface StatusTileItem {
  title: string;
  value: number;
  icon: IconType;
  iconBgColor: string;
  iconColor: string;
  showDot: boolean;
  dotColor?: string;
  headingColor: string;
}

interface StatusTilesProps {
  tiles: StatusTileItem[];
}

const StatusTiles: React.FC<StatusTilesProps> = ({ tiles }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 relative z-10">
      {tiles.map((tile, index) => (
        <div 
          key={index} 
          className="rounded-xl p-4 flex items-center bg-white dark:bg-surfaceColor border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 h-[84px] w-full"
        >
          <div className="mr-4 flex-shrink-0">
            <div className={`h-12 w-12 rounded-full ${tile.iconBgColor} flex items-center justify-center shadow-sm`}>
              <tile.icon className={`h-5 w-5 ${tile.iconColor}`} />
            </div>
          </div>
          <div>
            <h4 className={`text-xs font-medium ${tile.headingColor} flex items-center`}>
              {tile.showDot && (
                <span className={`inline-block w-1.5 h-1.5 rounded-full ${tile.dotColor} mr-1.5`}></span>
              )}
              {tile.title}
            </h4>
            <p className={`text-xl font-bold mt-1 text-gray-800 dark:text-gray-200`}>
              {tile.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatusTiles;
