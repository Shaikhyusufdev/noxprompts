export const SITE = process.env.SITE_URL || "https://www.noxzone111.online";
export const LOGO = "https://s3-noi.aces3.ai/noxhub/NOXFLIXLOGO/20261213-75dad6ea4dbb.png";
export const ld = (o: object) => ({ __html: JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003c") });
