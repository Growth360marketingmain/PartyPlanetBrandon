import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  NAV_BAR_LINKS,
  NAV_DEPARTMENTS,
  NAV_SERVICE_LINKS,
  currentSeason,
  indexCategoryTree,
  resolveNavMenu,
  type CategoryTreeNode,
} from "./nav-menu";

const node = (slug: string, count: number, children: CategoryTreeNode[] = []): CategoryTreeNode => ({
  slug,
  descendant_product_count: count,
  children,
});

const tree: CategoryTreeNode[] = [
  node("balloons", 10, [node("latex", 5), node("bouquets", 3)]),
  node("costumes", 9, [node("pet-costumes", 0), node("kids-costumes", 4)]),
  node("seasonal", 8, [node("christmas-seasonal", 4), node("halloween", 4), node("easter", 2)]),
  node("birthdays", 6, [node("star-wars", 6)]),
  node("themes-occasions", 5, [node("baby-shower", 5)]),
];

const dept = (id: string, menu = resolveNavMenu(indexCategoryTree(tree))) =>
  menu.find((d) => d.id === id)!;
const allHrefs = (id: string) => dept(id).columns.flat().flatMap((g) => g.links.map((l) => l.href));

describe("shop navigation menu", () => {
  it("shows the six departments in order", () => {
    expect(NAV_DEPARTMENTS.map((d) => d.label)).toEqual([
      "Balloons",
      "Party Supplies",
      "Birthdays & Themes",
      "Costumes",
      "Holidays",
      "Shop by Color",
    ]);
  });

  it("links categories through their full storefront path", () => {
    expect(allHrefs("balloons")).toContain("/shop/balloons/latex");
    expect(dept("balloons").href).toBe("/shop/balloons");
  });

  it("never promotes a category with no products", () => {
    expect(allHrefs("costumes")).not.toContain("/shop/costumes/pet-costumes");
    expect(allHrefs("costumes")).toContain("/shop/costumes/kids-costumes");
  });

  it("drops categories that do not exist in the store", () => {
    // "mylar" is not in the test tree, so it must not appear.
    expect(allHrefs("balloons").some((h) => h.includes("mylar"))).toBe(false);
  });

  it("keeps Star Wars reachable when it has products", () => {
    const index = indexCategoryTree(tree);
    expect(index.get("star-wars")).toEqual({ path: "birthdays/star-wars", count: 6 });
  });

  it("gives Birthdays & Themes a view-all link for both departments", () => {
    const d = dept("birthdays-themes");
    expect(d.viewAll.href).toBe("/shop/birthdays");
    expect(d.alsoViewAll.map((l) => l.href)).toEqual(["/shop/themes-occasions"]);
  });

  it("leads the Holidays menu with the current season", () => {
    const nov = resolveNavMenu(indexCategoryTree(tree), { now: new Date("2026-11-23T18:00:00Z") });
    expect(dept("holidays", nov).columns[0][0].heading).toBe("Christmas & winter");
    const oct = resolveNavMenu(indexCategoryTree(tree), { now: new Date("2026-10-05T18:00:00Z") });
    expect(dept("holidays", oct).columns[0][0].heading).toBe("Halloween & fall");
    const apr = resolveNavMenu(indexCategoryTree(tree), { now: new Date("2026-04-05T18:00:00Z") });
    expect(dept("holidays", apr).columns[0][0].heading).toBe("Spring & summer");
    expect(currentSeason(new Date("2027-01-10T12:00:00Z"))).toBe("winter");
  });

  it("uses /shop/<slug> while the category list is still loading", () => {
    const loading = resolveNavMenu(null);
    expect(dept("costumes", loading).columns.flat().flatMap((g) => g.links.map((l) => l.href))).toContain(
      "/shop/pet-costumes",
    );
  });

  it("keeps Balloon Book and Balloon Menu as buttons in the menu bar", () => {
    expect(NAV_BAR_LINKS.map((l) => l.href)).toEqual(["/balloon-book", "/balloon-menu"]);
    // They live in the bar, so the Balloons menu must not list them again.
    expect(allHrefs("balloons")).not.toContain("/balloon-book");
    expect(allHrefs("balloons")).not.toContain("/balloon-menu");
  });

  it("only links to pages that exist on the site", () => {
    const app = readFileSync("src/App.tsx", "utf8");
    const pages = [
      ...NAV_SERVICE_LINKS.map((l) => l.href),
      ...NAV_BAR_LINKS.map((l) => l.href),
      ...NAV_DEPARTMENTS.flatMap((d) => d.columns.flat().flatMap((g) => g.links))
        .filter((l) => l.href)
        .map((l) => l.href as string),
    ];
    for (const href of pages) expect(app).toContain(`path="${href}"`);
  });
});
