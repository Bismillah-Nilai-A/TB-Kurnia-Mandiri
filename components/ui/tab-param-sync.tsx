"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

function TabParamReader({
  allowedTabs,
  paramName = "tab",
  defaultTab,
  onTab,
}: {
  allowedTabs: readonly string[];
  paramName?: string;
  defaultTab?: string;
  onTab: (tab: string) => void;
}) {
  const searchParams = useSearchParams();
  const value = searchParams.get(paramName);

  useEffect(() => {
    if (value && allowedTabs.includes(value)) {
      onTab(value);
    } else if (!value && defaultTab) {
      onTab(defaultTab);
    }
  }, [value, allowedTabs, defaultTab, onTab]);

  return null;
}

export function TabParamSync({
  allowedTabs,
  paramName = "tab",
  defaultTab,
  onTab,
}: {
  allowedTabs: readonly string[];
  paramName?: string;
  defaultTab?: string;
  onTab: (tab: string) => void;
}) {
  return (
    <Suspense fallback={null}>
      <TabParamReader
        allowedTabs={allowedTabs}
        paramName={paramName}
        defaultTab={defaultTab}
        onTab={onTab}
      />
    </Suspense>
  );
}
