import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const OutletContext = createContext(null);

const STORAGE_KEY = "technyk_selected_outlet";

export const ALL_OUTLETS_OPTION = {
  id: 0,
  outletId: 0,
  name: "All Outlets",
  code: "ALL",
  status: "Active",
  isAllOutlets: true,
};

// Normalize outlet received from API or modal
const normalizeOutlet = (outlet) => {
  if (!outlet) return null;

  const outletId = Number(
    outlet.outletId ?? outlet.OutletId ?? outlet.id ?? outlet.Id ?? 0,
  );

  if (!Number.isSafeInteger(outletId) || outletId < 0) {
    return null;
  }

  if (outletId === 0) {
    return ALL_OUTLETS_OPTION;
  }

  return {
    ...outlet,
    id: outletId,
    outletId,
    name: outlet.name ?? outlet.outletName ?? outlet.OutletName ?? "",
    code: outlet.code ?? outlet.outletCode ?? outlet.OutletCode ?? "",
  };
};

// Read selected outlet from localStorage
const getSavedOutlet = () => {
  try {
    const savedOutlet = localStorage.getItem(STORAGE_KEY);

    if (!savedOutlet) {
      return ALL_OUTLETS_OPTION;
    }

    return normalizeOutlet(JSON.parse(savedOutlet)) ?? ALL_OUTLETS_OPTION;
  } catch (error) {
    console.error("Error reading selected outlet:", error);
    return ALL_OUTLETS_OPTION;
  }
};

export const OutletProvider = ({ children }) => {
  const [selectedOutlet, setSelectedOutlet] = useState(getSavedOutlet);

  // Change selected outlet globally
  const changeOutlet = useCallback((outlet) => {
    const normalizedOutlet = normalizeOutlet(outlet);

    if (!normalizedOutlet) {
      console.error("Invalid outlet selected.");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedOutlet));

      // Existing event preserved
      window.dispatchEvent(new Event("outletChanged"));
    } catch (error) {
      console.error("Error saving selected outlet:", error);
    }
  }, []);

  // Reset selection to All Outlets
  const resetOutlet = useCallback(() => {
    changeOutlet(ALL_OUTLETS_OPTION);
  }, [changeOutlet]);

  // Update Context when outletChanged event is fired
  useEffect(() => {
    const handleOutletChange = () => {
      setSelectedOutlet(getSavedOutlet());
    };

    window.addEventListener("outletChanged", handleOutletChange);

    return () => {
      window.removeEventListener("outletChanged", handleOutletChange);
    };
  }, []);

  const value = useMemo(
    () => ({
      selectedOutlet,
      outletId: selectedOutlet?.outletId ?? 0,
      outletName: selectedOutlet?.name ?? "All Outlets",
      isAllOutlets: selectedOutlet?.outletId === 0,
      changeOutlet,
      resetOutlet,
    }),
    [selectedOutlet, changeOutlet, resetOutlet],
  );

  return (
    <OutletContext.Provider value={value}>{children}</OutletContext.Provider>
  );
};

export default OutletContext;
