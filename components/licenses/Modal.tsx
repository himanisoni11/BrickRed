import { CheckBadgeIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';

const BuyingLicenseModal = ({ isOpen, onClose, license, onPurchase }) => {
  const { t } = useTranslation('common');
  const [quantity, setQuantity] = useState(1);

  if (!isOpen) return null;

  const handlePurchase = () => {
    onPurchase(license, quantity);
  };

  const incrementQuantity = () => setQuantity(quantity + 1);
  const decrementQuantity = () => setQuantity(quantity > 1 ? quantity - 1 : 1);

  return (
    /* eslint-disable i18next/no-literal-string */
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded shadow-lg w-1/2 h-1/2 overflow-auto">
        <h2 className="text-xl font-bold mb-4">{t('buy-multiple-licenses')}</h2>
        <div className="mb-4">
          <h3 className="text-lg font-bold">{license.type}</h3>
          <p>
            {t('price')}: ${license.price}
          </p>
          <ul className="mt-2 mb-4">
            {license.features.map((feature, index) => (
              <li key={index} className="flex items-center">
                <CheckBadgeIcon className="text-green-500 mr-2 h-5 w-5" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          <label>{t('quantity')}</label>
          <div className="flex items-center space-x-2">
            <button onClick={decrementQuantity} className="btn btn-secondary">
              -
            </button>
            <input
              type="number"
              value={quantity}
              readOnly
              className="border p-2 rounded w-16 text-center bg-white text-black"
            />
            <button onClick={incrementQuantity} className="btn btn-secondary">
              +
            </button>
          </div>
        </div>
        <div className="mt-6 flex justify-end space-x-4">
          <button onClick={onClose} className="btn btn-secondary">
            {t('close')}
          </button>
          <button onClick={handlePurchase} className="btn btn-primary">
            {t('buy')}
          </button>
        </div>
      </div>
    </div>
  );
  /* eslint-disable i18next/no-literal-string */
};

export default BuyingLicenseModal;
