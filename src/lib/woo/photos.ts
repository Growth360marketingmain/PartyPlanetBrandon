// Curated Unsplash product photography for placeholder catalog.
// Each category has 3 hotlinked images used as gallery shots site-wide.

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1250&h=1250&q=80&auto=format&fit=crop`;

export const PHOTOS: Record<string, string[]> = {
  balloons: [
    u("1530103862676-de8c9debad1d"),
    u("1464349095431-e9a21285b5f3"),
    u("1492684223066-81342ee5ff30"),
  ],
  costumes: [
    u("1509248961158-e54f6934749c"),
    u("1604431696980-07e518647bcc"),
    u("1572804013427-4d3ca7a9b1c0"),
  ],
  pinatas: [
    u("1517457373958-b7bdd4587205"),
    u("1527529482837-4698179dc6ce"),
    u("1513151233558-d860c5398176"),
  ],
  decorations: [
    u("1513151233558-d860c5398176"),
    u("1481253127861-082f01ba6e88"),
    u("1543589077-47d81606c1bf"),
  ],
  tableware: [
    u("1556910103-1c02745aae4d"),
    u("1565538810643-b5bdb714032a"),
    u("1578991624414-276ef23a534f"),
  ],
  gifts: [
    u("1549465220-1a8b9238cd48"),
    u("1513885535751-8b9238bd345a"),
    u("1607344645866-009c320b63e0"),
  ],
};

export const photosFor = (category: string): string[] =>
  PHOTOS[category] ?? PHOTOS.balloons;