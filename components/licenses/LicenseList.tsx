import { FiEdit2, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from '@/lib/toast';
import { deleteLicense } from 'services/licenseService';
import { License } from 'types/license';
import { Table } from '@/components/shared/table/Table';
import { TableBodyType } from '@/components/shared/table/TableBody';

interface LicenseListProps {
  licenses: License[];
  isLoading: boolean;
  onEdit: (license: License) => void;
  onRefresh: () => void;
}

export const LicenseList = ({ licenses, isLoading, onEdit, onRefresh }: LicenseListProps) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { slug } = router.query;
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm(t('confirm_delete_license'))) {
      try {
        setDeletingId(id);
        await deleteLicense(slug as string, id);
        toast.success(t('license_deleted'));
        onRefresh();
      } catch (error) {
        toast.error(t('error_deleting_license'));
      } finally {
        setDeletingId(null);
      }
    }
  };

  // Define table columns
  const columns = [
    t('name'),
    t('type'),
    t('key'),
    t('expire_date'),
    t('status'),
    t('actions')
  ];

  // Format license data for the Table component
  const tableData: TableBodyType[] = licenses.map(license => ({
    id: license.id,
    cells: [
      // Name
      {
        text: license.name,
        wrap: false
      },
      // Type
      {
        text: license.licenseType,
        wrap: false
      },
      // License Key
      {
        wrap: true,
        text: license.licenseKey,
        minWidth: 200
      },
      // Expiry Date
      {
        text: new Date(license.expiryDate).toLocaleDateString(),
        wrap: false
      },
      // Status
      {
        badge: {
          text: license.active ? t('active') : t('inactive'),
          color: license.active ? 'success' : 'error'
        }
      },
      // Actions
      {
        actions: [
          {
            text: t('edit'),
            icon: <FiEdit2 className="w-4 h-4" />,
            onClick: () => onEdit(license)
          },
          {
            text: t('delete'),
            icon: deletingId === license.id ? 
              <span className="loading loading-spinner loading-xs"></span> : 
              <FiTrash2 className="w-4 h-4" />,
            onClick: () => handleDelete(license.id),
            destructive: true
          }
        ]
      }
    ]
  }));

  if (isLoading) {
    return (
      <div className="dark:bg-backgroundColor rounded-lg p-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton h-12 my-2 dark:bg-surfaceColor"></div>
        ))}
      </div>
    );
  }

  if (!licenses || licenses.length === 0) {
    return (
      <div className="p-5 text-center bg-gray-50 dark:bg-backgroundColor rounded-lg">
        <p className="text-gray-600 dark:text-textColor">{t('no_licenses_found')}</p>
        <button 
          className="btn btn-ghost btn-circle mt-4 dark:text-textColor dark:hover:bg-surfaceColor"
          onClick={onRefresh}
          aria-label="Refresh"
        >
          <FiRefreshCw className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <Table 
      heading={
        <div className="flex justify-between items-center w-full">
          <h2 className="text-md font-normal dark:text-textColor">{t('license_management')}</h2>
          <button 
            className="btn btn-ghost btn-sm btn-circle dark:text-textColor"
            onClick={onRefresh}
            aria-label="Refresh"
          >
            <FiRefreshCw className="w-4 h-4" />
          </button>
        </div>
      }
      cols={columns}
      body={tableData}
    />
  );
};
