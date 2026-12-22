const configuredSiteUrl = process.env.SITE_URL?.trim();

export const SITE_URL = (
  configuredSiteUrl || "https://spyfall.aidencarrera.com"
).replace(/\/$/, "");

export const SITE_NAME = "Spyfall";

export const SITE_DESCRIPTION =
  "Play Spyfall online with 3-12 players, free in your browser. Create a room, share the link, and find the spy. No ads, account, or download.";
