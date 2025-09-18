import React, { useState } from "react";
import { useDispatch } from "react-redux";
import {
  setCompanyData,
  setDistrictData,
  setLocationData,
  setModelData,
} from "../redux/adminSlices/adminDashboardSlice/CarModelDataSlice";

const useFetchLocationsLov = () => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);

  const fetchLov = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/getVehicleModels", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        const data = await res.json();

        // models
        const models = data.filter((cur) => cur.type === "car").map((cur) => cur.model);
        dispatch(setModelData(models));

        // brands
        const brand = data.filter((cur) => cur.type === "car").map((cur) => cur.brand);
        const uniqueBrand = [...new Set(brand)];
        dispatch(setCompanyData(uniqueBrand));

        // locations
        const locations = data.filter((cur) => cur.type === "location").map((cur) => cur.location);
        dispatch(setLocationData(locations));

        // districts
        const districts = data.filter((cur) => cur.type === "location").map((cur) => cur.district);
        const uniqueDistricts = [...new Set(districts)];
        dispatch(setDistrictData(uniqueDistricts));

      } else {
        console.warn("No data found");
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return { fetchLov, isLoading };
};

export default useFetchLocationsLov;
