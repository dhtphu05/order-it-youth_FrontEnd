// The landing reads both settings at build time.
export const campaign2027DonationsVisible = (process.env.CAMPAIGN_2027_SHOW_DONATIONS ?? "1") === "1"
export const campaign2027Demo = process.env.CAMPAIGN_2027_DEMO === "1"
