import { convertToUserLocalDate } from "@/lib/stream/streamHelper";
import { useEffect, useState } from "react";

export const useGetLatestEntry = () => {
  const baseUrl = `http://132.145.163.159:8002`;
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchLatestEntry = async () => {
      try {
        const response = await fetch(`${baseUrl}/latest-entry`);
        const result = await response.json();

        if (result.end === null) {
          setData({
            ...result,
            vendor_date: convertToUserLocalDate(result.vendor_date),
          });
        } else {
          setData(null);
        }
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching latest entry:", error);
        setIsError(true);
        setIsLoading(false);
      }
    };

    fetchLatestEntry();
  }, []);

  return { data, isLoading, isError };
};