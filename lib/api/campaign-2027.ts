const baseUrl = process.env.NEXT_PUBLIC_CAMPAIGN_2027_API_BASE_URL?.trim() || "https://api-xtn.lcdkhoacntt-dut.page"

export const campaign2027Api = `${baseUrl.replace(/\/+$/, "").replace(/\/api$/, "")}/api/campaigns/2027`
