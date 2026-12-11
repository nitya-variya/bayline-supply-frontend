import React, { createContext, useContext, useState } from "react";
import styles from "./Tabs.module.scss";

// 1. Context to share active tab state among child components implicitly
interface TabsContextType {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error("Tabs subcomponents must be used within a <Tabs> container.");
  }
  return context;
}

// 2. Root Component: <Tabs defaultValue="...">
export interface TabsProps {
  defaultValue: string;
  children: React.ReactNode;
  className?: string;
}

export function Tabs({ defaultValue, children, className = "" }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={`${styles.tabsRoot} ${className}`.trim()}>{children}</div>
    </TabsContext.Provider>
  );
}

// 3. Tab List: <Tabs.List>
export interface TabListProps {
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function TabList({
  children,
  className = "",
  ariaLabel = "Technical Navigation Tabs",
}: TabListProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${styles.tabList} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

// 4. Tab Trigger Button: <Tabs.Trigger value="...">
export interface TabTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  badge?: string | number;
}

export function TabTrigger({
  value,
  children,
  className = "",
  badge,
}: TabTriggerProps) {
  const { activeTab, setActiveTab } = useTabsContext();
  const isActive = activeTab === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      className={`${styles.tabTrigger} ${isActive ? styles.active : ""} ${className}`.trim()}
      onClick={() => setActiveTab(value)}
    >
      <span>{children}</span>
      {badge !== undefined && <span className={styles.triggerBadge}>{badge}</span>}
    </button>
  );
}

// 5. Tab Content Panel: <Tabs.Content value="...">
export interface TabContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function TabContent({ value, children, className = "" }: TabContentProps) {
  const { activeTab } = useTabsContext();
  if (activeTab !== value) return null;

  return (
    <div
      role="tabpanel"
      tabIndex={0}
      className={`${styles.tabContent} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

// Attach subcomponents to the main Tabs export for clean dot-notation syntax:
Tabs.List = TabList;
Tabs.Trigger = TabTrigger;
Tabs.Content = TabContent;

export default Tabs;
