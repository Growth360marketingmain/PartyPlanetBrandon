// Crawlers that bring the store no customers and were the bulk of product-list
// traffic (TikTok's Bytespider, Baidu). Google, Bing and social previews pass.
const BLOCKED = /bytespider|bytedance|baiduspider/i;

export const isBlockedCrawler = (req: Request) => BLOCKED.test(req.headers.get("user-agent") ?? "");
