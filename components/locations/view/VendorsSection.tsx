import React from 'react';
import Link from 'next/link';
import { ImPencil } from 'react-icons/im';
import { useRouter } from 'next/router';
import { Table } from '@/components/shared/table/Table';

interface Vendor {
  id: string;
  vendor: {
    id: string;
    contactName: string;
    companyName: string;
  };
  active: boolean;
  createdAt: string;
}

interface VendorsSectionProps {
  vendors: Vendor[];
  teamSlug: string;
  onEdit: (vendorId: string) => void;
}

const VendorsSection: React.FC<VendorsSectionProps> = ({ vendors, teamSlug, onEdit }) => (
  <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
    <div className="flex justify-between border-b pb-3 items-center">
      <h2 className="font-semibold text-xl">Vendors</h2>
    </div>
    <ul className="mt-4">
      <Table
        cols={['Vendor Name', 'Company Name', 'Status', 'Created At', 'Actions']}
        body={vendors.map((locationVendor) => ({
          id: locationVendor.id,
          cells: [
            {
              wrap: true,
              element: (
                <Link
                  href={`/teams/${teamSlug}/vendors/${locationVendor.vendor.id}/view`}
                  className="text-primary hover:underline cursor-pointer"
                >
                  {locationVendor.vendor.contactName}
                </Link>
              ),
            },
            { wrap: true, text: locationVendor.vendor.companyName },
            {
              wrap: true,
              element: (
                <span className={`px-2 py-1 rounded ${locationVendor.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {locationVendor.active ? 'Active' : 'Inactive'}
                </span>
              ),
            },
            { wrap: true, text: new Date(locationVendor.createdAt).toLocaleDateString() },
            {
              wrap: false,
              actions: [
                {
                  text: 'Edit Vendor',
                  icon: <ImPencil className="text-[#606060] dark:text-textColor" />,
                  onClick: () => onEdit(locationVendor.vendor.id),
                },
              ],
            },
          ],
        }))}
      />
    </ul>
  </div>
);

export default VendorsSection;
