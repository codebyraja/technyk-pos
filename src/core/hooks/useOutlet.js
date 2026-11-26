import { useContext } from "react";
import OutletContext from "../context/OutletContext";

const useOutlet = () => {
  const context = useContext(OutletContext);

  if (!context) {
    throw new Error("useOutlet must be used inside an OutletProvider");
  }

  return context;
};

export default useOutlet;
