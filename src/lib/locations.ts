import gameData from "./game-data.json";

export interface LocationEntry {
  location: string;
  roles: string[];
}

const alphabetical = (locations: LocationEntry[]) =>
  [...locations].sort((a, b) => a.location.localeCompare(b.location));

export const LOCATION_PACKS = Object.entries(gameData).map(
  ([name, locations]) => ({ name, locations: alphabetical(locations) }),
);

export const ALL_LOCATIONS = alphabetical(Object.values(gameData).flat());

/** Locations a freshly created lobby starts with. */
export const DEFAULT_LOCATION_NAMES = gameData.spyfall1.map(
  (entry) => entry.location,
);
