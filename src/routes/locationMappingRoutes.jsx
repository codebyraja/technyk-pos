import React from "react";
import { Route } from "react-router-dom";

import LocationMapping from "../feature-module/restaurant/location-mapping/locationmapping";
import TableLocationMapping from "../feature-module/restaurant/location-mapping/TableLocationMapping";
import WaiterLocationMapping from "../feature-module/restaurant/location-mapping/WaiterLocationMapping";
import CounterLocationMapping from "../feature-module/restaurant/location-mapping/CounterLocationMapping";

const LocationMappingRoutes = (
  <>
    <Route path="location-menu" element={<LocationMapping />} />

    <Route
      path="location-menu/table-mapping"
      element={<TableLocationMapping />}
    />

    <Route
      path="location-menu/waiter-mapping"
      element={<WaiterLocationMapping />}
    />

    <Route
      path="location-menu/counter-mapping"
      element={<CounterLocationMapping />}
    />
    <Route
      path="location-menu/payment-mapping"
      element={<CounterLocationMapping />}
    />
  </>
);

export default LocationMappingRoutes;
