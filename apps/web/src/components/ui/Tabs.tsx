import React, { createContext, useContext, useState, useId } from 'react';

interface TabsContextType {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  baseId: string;
  variant: 'underline' | 'pill';
}

const TabsContext = createContext<TabsContextType | null>(null);

export interface TabsProps {
  defaultTab: string;
  value?: string;
  onChange?: (tabId: string) => void;
  variant?: 'underline' | 'pill';
  children: React.ReactNode;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  defaultTab,
  value,
  onChange,
  variant = 'underline',
  children,
  className = '',
}) => {
  const [internalTab, setInternalTab] = useState(defaultTab);
  const baseId = useId();

  const activeTab = value !== undefined ? value : internalTab;

  const setActiveTab = (tabId: string) => {
    if (value === undefined) {
      setInternalTab(tabId);
    }
    onChange?.(tabId);
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab, baseId, variant }}>
      <div className={`w-full ${className}`}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabList: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabList must be used within Tabs');

  return (
    <div
      role="tablist"
      className={`flex items-center space-x-1 ${
        context.variant === 'underline'
          ? 'border-b border-surface-border'
          : 'bg-slate-100 p-1 rounded-xl'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export interface TabProps {
  id: string;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export const Tab: React.FC<TabProps> = ({ id, children, disabled = false, className = '' }) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error('Tab must be used within Tabs');

  const isSelected = context.activeTab === id;
  const tabId = `${context.baseId}-tab-${id}`;
  const panelId = `${context.baseId}-panel-${id}`;

  return (
    <button
      role="tab"
      id={tabId}
      aria-selected={isSelected}
      aria-controls={panelId}
      disabled={disabled}
      tabIndex={isSelected ? 0 : -1}
      onClick={() => context.setActiveTab(id)}
      className={`relative px-4 py-2 text-sm font-medium transition-all duration-150 select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded-lg ${
        context.variant === 'underline'
          ? isSelected
            ? 'text-brand-blue font-semibold border-b-2 border-brand-blue -mb-px'
            : 'text-slate-600 hover:text-brand-navy border-b-2 border-transparent'
          : isSelected
            ? 'bg-white text-brand-navy shadow-subtle font-semibold'
            : 'text-slate-600 hover:text-brand-navy'
      } ${className}`}
    >
      {children}
    </button>
  );
};

export interface TabPanelProps {
  id: string;
  children: React.ReactNode;
  className?: string;
}

export const TabPanel: React.FC<TabPanelProps> = ({ id, children, className = '' }) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabPanel must be used within Tabs');

  const isSelected = context.activeTab === id;
  const tabId = `${context.baseId}-tab-${id}`;
  const panelId = `${context.baseId}-panel-${id}`;

  if (!isSelected) return null;

  return (
    <div
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
      tabIndex={0}
      className={`pt-4 focus:outline-none ${className}`}
    >
      {children}
    </div>
  );
};
