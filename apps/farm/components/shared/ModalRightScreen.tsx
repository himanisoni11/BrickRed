import React from 'react';
import { IoMdClose } from 'react-icons/io';

interface ModalRightScreenProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: string;
}

const ModalRightScreen = ({
  isOpen,
  onClose,
  children,
  width = 'w-1/2',
}: ModalRightScreenProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-end z-50">
      <div
        className={`bg-white dark:bg-surfaceColor ${width} h-full rounded-l-lg relative flex flex-col justify-between overflow-auto`}
      >
        <div className="flex flex-col flex-grow overflow-auto p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

// Header component
const Header = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const { onClose } = React.useContext(ModalContext);

  return (
    <div className={`mt-4 mr-12 ${className}`}>
      <div className="flex flex-col border-b-2 pb-3 border-b-[#707070]">
        <div className="flex items-start gap-3">
          <button
            onClick={onClose}
            className="text-[#707070] text-4xl font-thin mt-1"
          >
            <IoMdClose />
          </button>
          <div className="flex-1 flex flex-col">{children}</div>
        </div>
      </div>
    </div>
  );
};

// Context to pass onClose to Header
const ModalContext = React.createContext<{ onClose: () => void }>({
  onClose: () => {},
});

// Update main component to provide context
const ModalRightScreenWithContext = ({
  isOpen,
  onClose,
  children,
  width = 'w-1/2',
}: ModalRightScreenProps) => {
  if (!isOpen) return null;

  return (
    <ModalContext.Provider value={{ onClose }}>
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-end z-50">
        <div
          className={`bg-white dark:bg-surfaceColor ${width} h-full rounded-l-lg relative flex flex-col justify-between overflow-auto`}
        >
          <div className="flex flex-col flex-grow overflow-auto p-4">
            {children}
          </div>
        </div>
      </div>
    </ModalContext.Provider>
  );
};

// Content component
const Content = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={`flex-grow overflow-auto mt-4 ${className}`}>
      {children}
    </div>
  );
};

// Footer component
const Footer = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={`flex gap-4 mt-auto pt-4 ${className}`}>{children}</div>
  );
};

// Title component
const Title = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <h2
      className={`text-2xl font-bold leading-relaxed tracking-tight ${className}`}
    >
      {children}
    </h2>
  );
};

// Subtitle component
const Subtitle = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <p className={`text-md text-gray-500 dark:text-gray-400  ${className}`}>
      {children}
    </p>
  );
};

// Attach subcomponents to the main component
ModalRightScreenWithContext.Header = Header;
ModalRightScreenWithContext.Content = Content;
ModalRightScreenWithContext.Footer = Footer;
ModalRightScreenWithContext.Title = Title;
ModalRightScreenWithContext.Subtitle = Subtitle;

export default ModalRightScreenWithContext;
