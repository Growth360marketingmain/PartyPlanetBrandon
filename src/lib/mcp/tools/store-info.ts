import { defineTool } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "store_info",
  title: "Store info",
  description:
    "Return Party Planet store information: location, fulfillment options, and key policies (final-sale, no local delivery, mylar inflation rules).",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const info = {
      name: "Party Planet",
      location: "Tampa, FL",
      website: "https://partyplanetbrandon.lovable.app",
      fulfillment: ["Shipping", "Local pickup"],
      no_local_delivery: true,
      policies: {
        latex_balloons: "Sold by the bag only. Shipping or local pickup. All sales final.",
        mylar_foil_balloons:
          "Inflation selector required (Non-inflated or Inflated). Inflated adds a size-tiered fee ($1.50-$7.00) and is pickup-only. Non-inflated ships or picks up. All sales final.",
        returns: "All balloon sales are final - no returns, refunds, or exchanges.",
      },
    };
    return {
      content: [{ type: "text", text: JSON.stringify(info, null, 2) }],
      structuredContent: info,
    };
  },
});