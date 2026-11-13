import { describe, expect, it } from "vitest";
import { isBlockedCrawler } from "./public-fetch";

describe("isBlockedCrawler", () => {
  it("blocks TikTok's Bytespider", () => {
    expect(isBlockedCrawler("Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)")).toBe(true);
  });
  it("blocks Baidu's crawler", () => {
    expect(isBlockedCrawler("Mozilla/5.0 (compatible; Baiduspider-render/2.0; +http://www.baidu.com/search/spider.html)")).toBe(true);
  });
  it("lets Googlebot through", () => {
    expect(isBlockedCrawler("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(false);
  });
  it("lets a normal iPhone shopper through", () => {
    expect(isBlockedCrawler("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")).toBe(false);
  });
});
