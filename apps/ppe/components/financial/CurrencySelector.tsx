import React from 'react';

interface CurrencySelectorProps {
  selectedCurrency: string;
  onCurrencyChange: (currency: string) => void;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  selectedCurrency,
  onCurrencyChange,
}) => {
  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  ];

  return (
    <div className="space-y-3">
      <h3
        style={{
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 600,
          fontSize: '18px',
          lineHeight: '27px',
          color: '#17355D',
          margin: 0,
        }}
      >
        Currency
      </h3>
      <div className="space-y-2">
        {currencies.map((currency) => (
          <label
            key={currency.code}
            className="flex items-center space-x-3 cursor-pointer"
          >
            <input
              type="radio"
              name="currency"
              value={currency.code}
              checked={selectedCurrency === currency.code}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
            />
            <span
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 400,
                fontSize: '14px',
                lineHeight: '21px',
                color: '#333333',
              }}
            >
              {currency.symbol} {currency.name} ({currency.code})
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default CurrencySelector;
