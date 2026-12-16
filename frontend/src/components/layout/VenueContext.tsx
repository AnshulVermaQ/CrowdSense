import { createContext, useContext } from "react";
export const VenueContext = createContext<{
  venueId: string;
  bumpNotifications: (n: number) => void;
}>({
  venueId: "v1",
  bumpNotifications: () => {},
});
export const useVenue = () => useContext(VenueContext);
