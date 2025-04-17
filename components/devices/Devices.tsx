import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import Link from 'next/link';
import Loading from '../shared/Loading';
import { DeviceFormData } from './DeviceForm';

interface Device extends DeviceFormData {
  id: string;
  createdAt: string;
  updatedAt: string;
  teamId: string;
}

const Devices: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { slug } = router.query;

  useEffect(() => {
    if (slug) {
      fetchDevices();
    }
  }, [slug]);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/teams/${slug}/devices`);
      if (!response.ok) {
        throw new Error('Failed to fetch devices');
      }
      const data = await response.json();
      setDevices(data.devices || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="text-center text-red-500 my-4">{error}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Devices</h1>
        <Link href={`/teams/${slug}/devices/new`} passHref>
          <ButtonFromTheme>Add Device</ButtonFromTheme>
        </Link>
      </div>

      {devices.length === 0 ? (
        <div className="bg-white dark:bg-surfaceColor p-8 rounded-lg shadow-sm text-center border dark:border-borderColor">
          <h2 className="text-xl font-medium mb-4">No devices found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start by adding your first device to monitor your equipment.
          </p>
          <Link href={`/teams/${slug}/devices/new`} passHref>
            <ButtonFromTheme>Add Your First Device</ButtonFromTheme>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white dark:bg-surfaceColor border border-gray-200 dark:border-borderColor rounded-lg">
            <thead className="bg-gray-50 dark:bg-backgroundColor">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Serial Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-borderColor">
              {devices.map((device) => (
                <tr
                  key={device.id}
                  className="hover:bg-gray-50 dark:hover:bg-backgroundColor"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {device.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {device.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {device.serialNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${
                        device.status === 'ONLINE'
                          ? 'bg-green-100 text-green-800'
                          : device.status === 'OFFLINE'
                            ? 'bg-gray-100 text-gray-800'
                            : device.status === 'MAINTENANCE'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {device.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link
                        href={`/teams/${slug}/devices/${device.id}`}
                        className="text-indigo-600 hover:text-indigo-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        View
                      </Link>
                      <Link
                        href={`/teams/${slug}/devices/${device.id}/edit`}
                        className="text-indigo-600 hover:text-indigo-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Devices;
