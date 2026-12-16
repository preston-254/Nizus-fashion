const BASE_PRICE = 1400;
const NAME_FEE = 200;
const NUMBER_FEE = 200;
const BRAND_PRICE = 800;
const BRAND_BULK_10 = 700;
const BRAND_BULK_25 = 600;
const SHOP = {
  name: "Nizu's Fashion",
  address: "Shop B25, Tashmara Mall, Meru",
  lat: -0.04735,
  lng: 37.65542,
};
const DELIVERY_BASE = 90;
const DELIVERY_PER_KM = 38;
const DROPS = [
  { label: "Makutano", lat: -0.0475, lng: 37.655 },
  { label: "Meru town · Gakoromone", lat: -0.0462, lng: 37.6498 },
  { label: "Milimani, Meru", lat: -0.0384, lng: 37.6548 },
  { label: "Kaaga", lat: -0.0318, lng: 37.6622 },
  { label: "Kithoka", lat: -0.0176, lng: 37.6704 },
  { label: "Nchiru", lat: 0.0028, lng: 37.6481 },
  { label: "Nkubu", lat: -0.0724, lng: 37.6628 },
  { label: "Maua", lat: 0.2331, lng: 37.9402 },
  { label: "Timau", lat: 0.0852, lng: 37.2754 },
  { label: "Nanyuki", lat: 0.0106, lng: 37.0737 },
  { label: "Chuka", lat: -0.3334, lng: 37.6466 },
  { label: "Isiolo", lat: 0.3552, lng: 37.5833 },
  
];
const RIDERS = [
  { name: "James Mutuma", phone: "0712 448 210", bike: "Boda", plate: "KMD 412J" },
  { name: "Faith Kawira", phone: "0708 331 904", bike: "Boda", plate: "KME 881C" },
  { name: "Brian Gitonga", phone: "0792 556 018", bike: "Scooter", plate: "KMF 220A" },
  { name: "Peter Mutuma", phone: "0722 109 443", bike: "Boda", plate: "KMD 774B" },
  { name: "Lucy Nkirote", phone: "0741 220 090", bike: "Boda", plate: "KME 331D" },
];
function loadExtraRiders() {
  return (loadJson("nizu-riders", []) || []).filter((rider) => rider && rider.name && rider.phone);
}
function shopRiders() {
  const seen = new Set();
  const rows = [];
  [...RIDERS, ...loadExtraRiders()].forEach((rider) => {
    const key = kenyaPhone(rider.phone) || String(rider.phone || "").replace(/\D/g, "");
    if (!key || seen.has(key)) return;
    seen.add(key);
    rows.push(rider);
  });
  return rows;
}
const orderBus = typeof BroadcastChannel === "function" ? new BroadcastChannel("nizu-orders") : null;
const AGE_SIZES = {
  kids: ["4", "5", "6", "7"],
  youth: ["YS", "YM", "YL", "YXL"],
  adult: ["XS", "S", "M", "L", "XL", "XXL"],
};
const GENDERS = [
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
];
const AGES = [
  { id: "kids", label: "Kids 4–7" },
  { id: "youth", label: "Youth 8–17" },
  { id: "adult", label: "Adult 18+" },
];
const SIZE_SCALE = {
  "4": 0.64, "5": 0.68, "6": 0.72, "7": 0.76,
  YS: 0.8, YM: 0.84, YL: 0.88, YXL: 0.92,
  XS: 0.94, S: 0.97, M: 1, L: 1.07, XL: 1.14, XXL: 1.22,
};
const SHORTS_PRICE = 2500;
const TROUSER_PRICE = 3500;
const GYM_PRICE = 2800;
const BALL_PRICE = 1800;
const SHOE_PRICE = 5500;
const CURRENT_SEASON = "26/27";
const OLD_KIT_PRICE = 500;
const GIFT_WRAP = 400;
const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45"];
const FILTERS = [
  { id: "all", label: "All" },
  { id: "kits", label: "Jerseys" },
  { id: "rugby", label: "Rugby" },
  { id: "brand", label: "Brand tees" },
  { id: "tshirt", label: "Club kits" },
  { id: "jersey", label: "Basketball" },
  { id: "gk", label: "Keepers" },
  { id: "gym", label: "Gym wear" },
  { id: "ball", label: "Balls" },
  { id: "shoes", label: "Shoes" },
  { id: "retro", label: "Retro" },
  { id: "gift", label: "Gifts" },
  { id: "shorts", label: "Shorts" },
  { id: "trousers", label: "Trousers" },
  { id: "league", label: "Club" },
  { id: "nation", label: "Nations" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "kids", label: "Kids" },
];
const KIND_RANK = { tshirt: 0, jersey: 1, gk: 2, brand: 2.5, gym: 3, ball: 4, shoes: 5, shorts: 6, trousers: 7, gift: 8 };
const LEAGUES = [
  { id: "pl", name: "Premier League", short: "Premier League", country: "England", color: "#3d195b", logo: "images/leagues/pl-mark.svg", note: "United · Chelsea · Liverpool · Arsenal · City · Spurs · Newcastle" },
  { id: "laliga", name: "La Liga", country: "Spain", color: "#ee8700", logo: "images/leagues/laliga.svg", note: "Barcelona · Real Madrid · Atlético · Sevilla" },
  { id: "seriea", name: "Serie A", country: "Italy", color: "#024494", logo: "images/leagues/seriea.svg", note: "Juventus · Milan · Inter · Napoli · Roma" },
  { id: "ligue1", name: "Ligue 1", country: "France", color: "#12233f", logo: "images/leagues/ligue1.svg", note: "PSG · Marseille · Monaco · Lyon" },
  { id: "bundesliga", name: "Bundesliga", country: "Germany", color: "#d20515", logo: "images/badges/bundesliga.svg", note: "Bayern · Dortmund" },
  { id: "international", name: "International", country: "Nations", color: "#006600", logo: "images/leagues/international.svg", note: "Kenya · Morocco · Nigeria · Brazil" },
  { id: "rugby", name: "Rugby", short: "Rugby", country: "World", color: "#006B3F", logo: "images/leagues/international.svg", note: "Kenya · Springboks · All Blacks · Six Nations · clubs" },
  { id: "spl", name: "Saudi Pro League", short: "Saudi", country: "Saudi Arabia", color: "#00a651", logo: "images/leagues/international.svg", note: "Al Nassr · Al Hilal" },
  { id: "nba", name: "NBA", country: "USA", color: "#111111", logo: "images/leagues/nba.svg", note: "Lakers · Bulls · Warriors" },
  { id: "mls", name: "MLS / Inter Miami", short: "MLS", country: "USA", color: "#f7b5cd", logo: "images/leagues/mls.svg", note: "Inter Miami" },
];
const BADGES = [
  { id: "none", name: "None", price: 0, mark: "" },
  { id: "pl", name: "Premier League", price: 400, mark: "images/badges/pl-sleeve.png", spot: "sleeve" },
  { id: "nrr", name: "No Room For Racism", price: 200, mark: "images/badges/no-room-for-racism.png", spot: "sleeve", wide: true },
  { id: "laliga", name: "La Liga", price: 400, mark: "images/badges/laliga.png", spot: "sleeve" },
  { id: "seriea", name: "Serie A", price: 400, mark: "images/badges/seriea.png", spot: "sleeve" },
  { id: "ligue1", name: "Ligue 1", price: 400, mark: "images/badges/ligue1.png", spot: "sleeve" },
  { id: "bundesliga", name: "Bundesliga", price: 400, mark: "images/badges/bundesliga.png", spot: "sleeve" },
  { id: "ucl", name: "Champions League", price: 500, mark: "images/badges/ucl.png", spot: "sleeve-l" },
  { id: "cwc", name: "Club World Cup", price: 500, mark: "images/badges/cwc.png", spot: "chest" },
  { id: "afcon", name: "AFCON", price: 500, mark: "images/badges/afcon.svg", spot: "chest" },
  { id: "world", name: "World Cup", price: 500, mark: "images/badges/world.svg", spot: "chest" },
  { id: "nba", name: "NBA", price: 400, mark: "images/leagues/nba.svg", spot: "chest" },
];
const CLUB_BADGES = {
  "man-utd": ["pl", "nrr"],
  chelsea: ["pl", "nrr", "cwc"],
  liverpool: ["pl", "nrr", "ucl"],
  arsenal: ["pl", "nrr", "ucl"],
  "man-city": ["pl", "nrr", "ucl", "cwc"],
  tottenham: ["pl", "nrr", "ucl"],
  newcastle: ["pl", "nrr", "ucl"],
  "aston-villa": ["pl", "nrr"],
  "west-ham": ["pl", "nrr"],
  barcelona: ["laliga", "ucl"],
  "real-madrid": ["laliga", "ucl", "cwc"],
  atletico: ["laliga", "ucl", "cwc"],
  sevilla: ["laliga"],
  juventus: ["seriea", "ucl", "cwc"],
  "ac-milan": ["seriea", "ucl"],
  inter: ["seriea", "ucl", "cwc"],
  napoli: ["seriea", "ucl"],
  roma: ["seriea"],
  psg: ["ligue1", "ucl", "cwc"],
  marseille: ["ligue1"],
  monaco: ["ligue1", "ucl"],
  lyon: ["ligue1"],
  bayern: ["bundesliga", "ucl", "cwc"],
  dortmund: ["bundesliga", "ucl", "cwc"],
  brazil: ["world"],
  argentina: ["world"],
  france: ["world"],
  kenya: ["afcon"],
  "kenya-rugby": [],
  springboks: [],
  "all-blacks": [],
  "england-rugby": [],
  "ireland-rugby": [],
  "wales-rugby": [],
  wallabies: [],
  "france-rugby": [],
  "scotland-rugby": [],
  pumas: [],
  "fiji-rugby": [],
  leinster: [],
  munster: [],
  stormers: [],
  crusaders: [],
  harlequins: [],
  sharks: [],
  saracens: [],
  "leicester-tigers": [],
  bulls: [],
  morocco: ["afcon"],
  nigeria: ["afcon"],
  senegal: ["afcon"],
  egypt: ["afcon"],
  "south-africa": ["afcon"],
  "al-nassr": ["cwc"],
  "al-hilal": ["cwc"],
  "al-ittihad": ["cwc"],
  "inter-miami": [],
  lakers: ["nba"],
  bulls: ["nba"],
  warriors: ["nba"],
};
const CLUB_LEAGUE = {
  "man-utd": "pl", chelsea: "pl", liverpool: "pl", arsenal: "pl", "man-city": "pl",
  tottenham: "pl", newcastle: "pl", "aston-villa": "pl", "west-ham": "pl",
  bournemouth: "pl", brentford: "pl", brighton: "pl", burnley: "pl",
  "crystal-palace": "pl", everton: "pl", fulham: "pl", leeds: "pl",
  forest: "pl", sunderland: "pl", wolves: "pl",
  "al-nassr": "spl", "al-hilal": "spl", "al-ittihad": "spl",
  barcelona: "laliga", "real-madrid": "laliga", atletico: "laliga", sevilla: "laliga",
  "real-sociedad": "laliga", athletic: "laliga", villarreal: "laliga", valencia: "laliga",
  betis: "laliga", girona: "laliga",
  juventus: "seriea", "ac-milan": "seriea", inter: "seriea", napoli: "seriea", roma: "seriea",
  lazio: "seriea", atalanta: "seriea", fiorentina: "seriea", torino: "seriea", bologna: "seriea",
  psg: "ligue1", marseille: "ligue1", monaco: "ligue1", lyon: "ligue1",
  lille: "ligue1", nice: "ligue1", rennes: "ligue1", lens: "ligue1",
  bayern: "bundesliga", dortmund: "bundesliga", leverkusen: "bundesliga",
  leipzig: "bundesliga", frankfurt: "bundesliga", stuttgart: "bundesliga", wolfsburg: "bundesliga",
  "inter-miami": "mls",
  brazil: "international", argentina: "international", france: "international", kenya: "international",
  "kenya-rugby": "rugby",
  springboks: "rugby", "all-blacks": "rugby", "england-rugby": "rugby", "ireland-rugby": "rugby",
  "wales-rugby": "rugby", wallabies: "rugby", "france-rugby": "rugby", "scotland-rugby": "rugby",
  pumas: "rugby", "fiji-rugby": "rugby", leinster: "rugby", munster: "rugby", stormers: "rugby",
  crusaders: "rugby", harlequins: "rugby", sharks: "rugby", saracens: "rugby",
  "leicester-tigers": "rugby", bulls: "rugby",
  morocco: "international", nigeria: "international", senegal: "international", egypt: "international", "south-africa": "international",
  portugal: "international", spain: "international", germany: "international", england: "international",
  lakers: "nba", bulls: "nba", warriors: "nba",
};
const CLUB_UPDATES = {
  "man-utd": [
    { date: "Nov 2026", text: "25/26 home kit with Snapdragon is in Meru." },
    { date: "Oct 2026", text: "Third black kit just landed. Youth sizes too." },
  ],
  chelsea: [
    { date: "Nov 2026", text: "Home blue restocked. IFS chest print as worn." },
    { date: "Sep 2026", text: "Away white is back in adult XS–XXL." },
  ],
  liverpool: [
    { date: "Nov 2026", text: "Teal away is selling through — extra M and L in shop." },
  ],
  arsenal: [
    { date: "Oct 2026", text: "24/25 home still the one fans ask for." },
  ],
  "man-city": [
    { date: "Nov 2026", text: "Sky home and ink away both on the rail." },
  ],
};
const SEASONS = [
  { id: "all", label: "All seasons" },
  { id: "19/20", label: "19/20" },
  { id: "23/24", label: "23/24" },
  { id: "24/25", label: "24/25" },
  { id: "25/26", label: "25/26" },
  { id: "26/27", label: "26/27" },
];
const FILTER_TITLES = {
  all: { title: "Shop", note: "Jerseys, gym wear, balls and shoes from Tashmara Mall." },
  kits: { title: "Jerseys", note: "Club, nation and keeper shirts. Season sits on the price line." },
  rugby: { title: "Rugby", note: "Kenya, Springboks, All Blacks, Six Nations and club shirts at this season price." },
  brand: { title: "Brand tees", note: "Real crew tees and polo shirts you can print. 10+ KES 700, 25+ KES 600 each." },
  tshirt: { title: "Club kits", note: "Home, away and third shirts for clubs across the leagues." },
  jersey: { title: "Basketball", note: "NBA jerseys. Last season shirts are KES 500." },
  gk: { title: "Keepers", note: "Goalkeeper shirts. This season KES 1,400, older seasons KES 500." },
  gym: { title: "Gym wear", note: "Sets, hoodies, tights, bags and training kit." },
  ball: { title: "Balls", note: "Match, training, kids and indoor balls." },
  shoes: { title: "Shoes", note: "Football boots, turf, indoor, trainers and basketball shoes." },
  retro: { title: "Retro", note: "Classic kits with season labels. Retro shirts sell at KES 500." },
  gift: { title: "Gifts", note: "Nizu gift cards from KES 2,000." },
  shorts: { title: "Shorts", note: "Club shorts to finish the kit." },
  trousers: { title: "Trousers", note: "Track trousers in club colours." },
  league: { title: "Club", note: "Club kits by team." },
  nation: { title: "Nations", note: "National team shirts." },
  men: { title: "Men", note: "Adult sizes across the shop." },
  women: { title: "Women", note: "Women’s fits and gym wear." },
  kids: { title: "Kids", note: "Youth and kids sizes." },
};
const TEMPLATES = [
  { id: "pl-24", label: "24/25 Premier League", season: "24/25", sport: "football", note: "Name and number on the back only. No print on the chest.", nameY: 98, numberY: 160, nameSize: 16, numberSize: 68, tracking: 3, frontNumber: false },
  { id: "pl-25", label: "25/26 Premier League", season: "25/26", sport: "football", note: "Name sits high on the back. Number below. Chest stays clean.", nameY: 96, numberY: 158, nameSize: 17, numberSize: 72, tracking: 3, frontNumber: false },
  { id: "pl-26", label: "26/27 Club World", season: "26/27", sport: "football", note: "Wider back letters. Number centred. No name on the front.", nameY: 94, numberY: 156, nameSize: 16, numberSize: 70, tracking: 3.5, frontNumber: false },
  { id: "nba", label: "NBA court", season: "25/26", sport: "basketball", note: "Name on the back. Number on the front and the back.", nameY: 88, numberY: 154, nameSize: 14, numberSize: 68, tracking: 2.5, frontNumber: true },
  { id: "brand", label: "Brand tee", season: "open", sport: "brand", note: "Print a name, company or slogan on the chest. Number is optional.", nameY: 118, numberY: 168, nameSize: 18, numberSize: 44, tracking: 2, frontNumber: true },
];

const PRODUCTS = [
  kit("man-utd", "Manchester United", "T-shirt", "league", "Bestseller", "MU", "images/jerseys/man-utd.png", [
    color("home", "Home Red", "#da291c", "#fbe122", "solid", "v", "7"),
    color("away", "Away White", "#f4f4f4", "#da291c", "solid", "v", "7"),
    color("third", "Third Black", "#141414", "#da291c", "panels", "v", "7"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("chelsea", "Chelsea", "T-shirt", "league", "New", "CFC", "images/jerseys/chelsea.png", [
    color("home", "Home Blue", "#034694", "#f5c518", "solid", "crew", "8"),
    color("away", "Away Black", "#111111", "#f5c518", "solid", "v", "8"),
    color("third", "Third White", "#f7f7f7", "#034694", "stripes", "crew", "8"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("liverpool", "Liverpool", "T-shirt", "league", "", "LFC", "images/jerseys/clubs/liverpool/home.png", [
    color("home", "Home Red", "#c8102e", "#f4f4f4", "solid", "v", "11", "images/jerseys/clubs/liverpool/home.png"),
    color("away", "Away White", "#f4f4f4", "#c8102e", "solid", "v", "11", "images/jerseys/clubs/liverpool/away.png"),
    color("third", "Third Black", "#141414", "#c8102e", "solid", "v", "11", "images/jerseys/clubs/liverpool/third.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("arsenal", "Arsenal", "T-shirt", "league", "", "AFC", "images/jerseys/clubs/arsenal/home.png", [
    color("home", "Home Red", "#ef0107", "#f4f4f4", "panels", "crew", "8", "images/jerseys/clubs/arsenal/home.png"),
    color("away", "Away Navy", "#023474", "#f5c518", "solid", "crew", "8", "images/jerseys/clubs/arsenal/away.png"),
    color("third", "Third Yellow", "#f5d000", "#023474", "solid", "crew", "8", "images/jerseys/clubs/arsenal/third.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("man-city", "Manchester City", "T-shirt", "league", "", "MC", "images/jerseys/clubs/man-city/home.png", [
    color("home", "Home Sky", "#6cabdd", "#1c2c5b", "solid", "v", "17", "images/jerseys/clubs/man-city/home.png"),
    color("away", "Away Black", "#111111", "#f5c518", "stripes", "v", "17", "images/jerseys/clubs/man-city/away.png"),
    color("third", "Third White", "#f4f4f4", "#6cabdd", "solid", "v", "17", "images/jerseys/clubs/man-city/third.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("barcelona", "Barcelona", "T-shirt", "league", "", "FCB", "images/jerseys/clubs/barcelona/home.png", [
    color("home", "Blaugrana", "#a50044", "#004d98", "stripes", "v", "10", "images/jerseys/clubs/barcelona/home.png"),
    color("away", "Away Black", "#111111", "#a50044", "solid", "v", "10", "images/jerseys/clubs/barcelona/away.png"),
    color("third", "Third Green", "#7dce9a", "#004d98", "solid", "v", "10", "images/jerseys/clubs/barcelona/third.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("real-madrid", "Real Madrid", "T-shirt", "league", "", "RM", "images/jerseys/real-madrid.png", [
    color("home", "Home White", "#f4f4f4", "#febe10", "solid", "crew", "9"),
    color("away", "Away Navy", "#0b1d4a", "#febe10", "panels", "v", "9"),
  ], "football", { kind: "tshirt", season: "25/26" }),
  kit("al-nassr", "Al Nassr", "T-shirt", "league", "New", "NAS", "images/jerseys/clubs/al-nassr/home.png", [
    color("home", "Home Yellow", "#f5d000", "#003da5", "solid", "crew", "7", "images/jerseys/clubs/al-nassr/home.png"),
    color("away", "Away Blue", "#003da5", "#f5d000", "solid", "crew", "7", "images/jerseys/clubs/al-nassr/away.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("inter-miami", "Inter Miami", "T-shirt", "league", "New", "MIA", "images/jerseys/clubs/inter-miami/home-front.png", [
    color("home", "Home Pink", "#f7b5cd", "#111111", "solid", "crew", "10", "images/jerseys/clubs/inter-miami/home-front.png"),
    color("away", "Away Black", "#111111", "#f7b5cd", "solid", "v", "10"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("juventus", "Juventus", "T-shirt", "league", "", "JUV", "images/jerseys/clubs/juventus/home.png", [
    color("home", "Zebra", "#141414", "#f4f4f4", "stripes", "crew", "10", "images/jerseys/clubs/juventus/home.png"),
    color("away", "Away Pink", "#ffb6c1", "#141414", "solid", "crew", "10", "images/jerseys/clubs/juventus/away.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("psg", "Paris Saint-Germain", "T-shirt", "league", "", "PSG", "images/jerseys/clubs/psg/home.png", [
    color("home", "Home Navy", "#004170", "#da291c", "panels", "v", "30", "images/jerseys/clubs/psg/home.png"),
    color("away", "Jordan White", "#f4f4f4", "#004170", "solid", "v", "30", "images/jerseys/clubs/psg/away.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("ac-milan", "AC Milan", "T-shirt", "league", "", "ACM", "images/jerseys/clubs/ac-milan/home.png", [
    color("home", "Rossoneri", "#fb090b", "#141414", "stripes", "v", "9", "images/jerseys/clubs/ac-milan/home.png"),
    color("away", "Away White", "#f4f4f4", "#fb090b", "solid", "v", "9", "images/jerseys/clubs/ac-milan/away.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("brazil", "Brazil", "T-shirt", "nation", "", "BRA", "images/jerseys/brazil.png", [
    color("home", "Canarinho", "#ffdf00", "#009c3b", "solid", "v", "10"),
    color("away", "Away Blue", "#002776", "#ffdf00", "solid", "v", "10"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("argentina", "Argentina", "T-shirt", "nation", "", "ARG", "images/jerseys/argentina.png", [
    color("home", "Albiceleste", "#74acdf", "#f4f4f4", "hoops", "v", "10"),
    color("away", "Away Ink", "#141414", "#74acdf", "solid", "v", "10"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("france", "France", "T-shirt", "nation", "", "FRA", "images/jerseys/france.png", [
    color("home", "Les Bleus", "#2133e0", "#f4f4f4", "solid", "crew", "10"),
    color("away", "Away White", "#f4f4f4", "#2133e0", "panels", "crew", "10"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("kenya", "Kenya Harambee Stars", "T-shirt", "nation", "AFCON", "KEN", "images/jerseys/international/kenya/home.png", [
    color("home", "Home Green", "#006B3F", "#ffffff", "solid", "v", "12", "images/jerseys/international/kenya/home.png"),
    color("away", "Away White", "#f4f4f4", "#006B3F", "solid", "v", "12", "images/jerseys/international/kenya/away.png"),
    color("third", "Third Orange", "#e85d04", "#111111", "solid", "v", "12", "images/jerseys/international/kenya/third.png"),
  ], "football", { kind: "tshirt", season: "26/27" }),
  kit("kenya-rugby", "Kenya Rugby Union", "shirt", "league", "Rugby", "KRU", "images/jerseys/kenya-rugby/home.png", [
    color("home", "Home Sevens", "#006B3F", "#111111", "solid", "crew", "7", "images/jerseys/kenya-rugby/home.png"),
    color("away", "Away Orange", "#e85d04", "#111111", "solid", "v", "7", "images/jerseys/kenya-rugby/away.png"),
    color("third", "Away White", "#f4f4f4", "#141414", "solid", "crew", "7", "images/jerseys/kenya-rugby/third.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("springboks", "South Africa Springboks", "shirt", "nation", "Rugby", "RSA", "images/jerseys/rugby/springboks/home.png", [
    color("home", "Home Green", "#007a4d", "#fdb913", "solid", "crew", "7", "images/jerseys/rugby/springboks/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("all-blacks", "New Zealand All Blacks", "shirt", "nation", "Rugby", "NZL", "images/jerseys/rugby/all-blacks/home.png", [
    color("home", "Māori home", "#111111", "#f4f4f4", "solid", "v", "7", "images/jerseys/rugby/all-blacks/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("england-rugby", "England Rugby", "shirt", "nation", "Rugby", "ENG", "images/jerseys/rugby/england-rugby/home.png", [
    color("home", "Home White", "#f4f4f4", "#cf0820", "solid", "crew", "7", "images/jerseys/rugby/england-rugby/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("ireland-rugby", "Ireland Rugby", "shirt", "nation", "Rugby", "IRE", "images/jerseys/rugby/ireland-rugby/home.png", [
    color("home", "Home Green", "#169b62", "#f4f4f4", "solid", "crew", "7", "images/jerseys/rugby/ireland-rugby/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("wales-rugby", "Wales Rugby", "shirt", "nation", "Rugby", "WAL", "images/jerseys/rugby/wales-rugby/home.png", [
    color("home", "Home Red", "#c8102e", "#f4f4f4", "solid", "v", "7", "images/jerseys/rugby/wales-rugby/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("wallabies", "Australia Wallabies", "shirt", "nation", "Rugby", "AUS", "images/jerseys/rugby/wallabies/home.png", [
    color("home", "Home Gold", "#ffcd00", "#014c2a", "solid", "v", "7", "images/jerseys/rugby/wallabies/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("france-rugby", "France Rugby", "shirt", "nation", "Rugby", "FRA", "images/jerseys/rugby/france-rugby/home.png", [
    color("home", "Home Blue", "#0055a4", "#de0023", "solid", "crew", "7", "images/jerseys/rugby/france-rugby/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("scotland-rugby", "Scotland Rugby", "shirt", "nation", "Rugby", "SCO", "images/jerseys/rugby/scotland-rugby/home.png", [
    color("home", "Sevens Navy", "#1d3557", "#c77dff", "solid", "crew", "7", "images/jerseys/rugby/scotland-rugby/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("pumas", "Argentina Pumas", "shirt", "nation", "Rugby", "ARG", "images/jerseys/rugby/pumas/home.png", [
    color("home", "Home Hoops", "#74acdf", "#f4f4f4", "hoops", "crew", "7", "images/jerseys/rugby/pumas/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("fiji-rugby", "Fiji Rugby", "shirt", "nation", "Rugby", "FIJ", "images/jerseys/rugby/fiji-rugby/home.png", [
    color("home", "Home Black", "#111111", "#f4f4f4", "solid", "v", "7", "images/jerseys/rugby/fiji-rugby/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("leinster", "Leinster", "shirt", "league", "Rugby", "LEI", "images/jerseys/rugby/leinster/home.png", [
    color("home", "Home Blue", "#0038a8", "#f4f4f4", "solid", "v", "7", "images/jerseys/rugby/leinster/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("munster", "Munster", "shirt", "league", "Rugby", "MUN", "images/jerseys/rugby/munster/home.png", [
    color("home", "Home Red", "#c8102e", "#f4e5c2", "solid", "v", "7", "images/jerseys/rugby/munster/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("stormers", "Stormers", "shirt", "league", "Rugby", "STO", "images/jerseys/rugby/stormers/home.png", [
    color("home", "Home Blue", "#1d4ed8", "#facc15", "solid", "v", "7", "images/jerseys/rugby/stormers/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("crusaders", "Crusaders", "shirt", "league", "Rugby", "CRU", "images/jerseys/rugby/crusaders/home.png", [
    color("home", "Home Teal", "#334155", "#22d3ee", "solid", "crew", "7", "images/jerseys/rugby/crusaders/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("harlequins", "Harlequins", "shirt", "league", "Rugby", "HAR", "images/jerseys/rugby/harlequins/home.png", [
    color("home", "Quarters", "#e11d48", "#7dd3fc", "panels", "crew", "7", "images/jerseys/rugby/harlequins/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("sharks", "Sharks", "shirt", "league", "Rugby", "SHA", "images/jerseys/rugby/sharks/home.png", [
    color("home", "Home Black", "#111111", "#f97316", "solid", "crew", "7", "images/jerseys/rugby/sharks/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("saracens", "Saracens", "shirt", "league", "Rugby", "SAR", "images/jerseys/rugby/saracens/home.png", [
    color("home", "Home Black", "#111111", "#dc2626", "solid", "crew", "7", "images/jerseys/rugby/saracens/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("leicester-tigers", "Leicester Tigers", "shirt", "league", "Rugby", "TIG", "images/jerseys/rugby/leicester-tigers/home.png", [
    color("home", "Home Hoops", "#0f3d2e", "#c8102e", "hoops", "crew", "7", "images/jerseys/rugby/leicester-tigers/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("bulls", "Bulls", "shirt", "league", "Rugby", "BUL", "images/jerseys/rugby/bulls/home.png", [
    color("home", "Home Blue", "#38bdf8", "#0b1d4a", "solid", "v", "7", "images/jerseys/rugby/bulls/home.png"),
  ], "rugby", { kind: "tshirt", season: "26/27" }),
  kit("nizu-tee", "Nizu", "crew tee", "brand", "Brand", "N", "images/shop/brand-tee-black.png", [
    color("home", "Black", "#141414", "#ffffff", "solid", "crew", ""),
    color("away", "White", "#f4f4f4", "#111111", "solid", "crew", ""),
    color("third", "Kenya Green", "#006B3F", "#ffffff", "solid", "crew", ""),
    color("red", "Harambee Red", "#bb0000", "#ffffff", "solid", "crew", ""),
    color("navy", "Navy", "#0b1d4a", "#ffffff", "solid", "crew", ""),
    color("orange", "Orange", "#e85d04", "#ffffff", "solid", "crew", ""),
  ], "brand", { kind: "brand", season: "open", price: BRAND_PRICE, plain: true }),
  kit("nizu-polo", "Nizu", "polo", "brand", "Brand", "N", "images/shop/brand-polo-black.png", [
    color("home", "Black", "#141414", "#ffffff", "solid", "polo", ""),
    color("away", "White", "#f4f4f4", "#111111", "solid", "polo", ""),
    color("third", "Kenya Green", "#006B3F", "#ffffff", "solid", "polo", ""),
    color("red", "Harambee Red", "#bb0000", "#ffffff", "solid", "polo", ""),
    color("navy", "Navy", "#0b1d4a", "#ffffff", "solid", "polo", ""),
    color("orange", "Orange", "#e85d04", "#ffffff", "solid", "polo", ""),
  ], "brand", { kind: "brand", season: "open", price: BRAND_PRICE, plain: true }),
  kit("utd-gk", "Manchester United", "GK kit", "league", "GK", "MU", "images/jerseys/utd-gk.png", [
    color("home", "Keeper Orange", "#ff6a00", "#141414", "solid", "crew", "1"),
    color("away", "Keeper Green", "#7cfc00", "#141414", "solid", "crew", "1"),
  ], "football", { kind: "gk", season: "25/26" }),
  kit("chelsea-gk", "Chelsea", "Goalkeeper shirt", "league", "GK", "CFC", "images/jerseys/chelsea-gk.png", [
    color("home", "Goalkeeper", "#12343c", "#111111", "solid", "crew", "1"),
  ], "football", { kind: "gk", season: "26/27" }),
  kit("liverpool-gk", "Liverpool", "GK kit", "league", "GK", "LFC", "images/jerseys/liverpool-gk.png", [
    color("home", "Keeper Orange", "#ff5a1f", "#00b2a9", "solid", "crew", "1"),
    color("away", "Keeper Teal", "#00b2a9", "#0b1d4a", "solid", "crew", "1"),
  ], "football", { kind: "gk", season: "25/26" }),
  kit("arsenal-gk", "Arsenal", "GK kit", "league", "GK", "AFC", "images/jerseys/arsenal-gk.png", [
    color("home", "Keeper Yellow", "#f5d000", "#023474", "solid", "crew", "1"),
    color("away", "Keeper Navy", "#023474", "#f5d000", "panels", "crew", "1"),
  ], "football", { kind: "gk", season: "24/25" }),
  kit("city-gk", "Manchester City", "GK kit", "league", "GK", "MC", "images/jerseys/city-gk.png", [
    color("home", "Keeper Lime", "#c5e86c", "#1c2c5b", "solid", "crew", "1"),
    color("away", "Keeper Ink", "#1c2c5b", "#c5e86c", "solid", "crew", "1"),
  ], "football", { kind: "gk", season: "24/25" }),
  kit("kenya-gk", "Kenya Harambee Stars", "GK kit", "nation", "GK", "KEN", "images/jerseys/kenya-gk.png", [
    color("home", "Keeper Green", "#9fd400", "#111111", "solid", "crew", "1"),
    color("away", "Keeper Black", "#141414", "#9fd400", "panels", "crew", "1"),
  ], "football", { kind: "gk", season: "26/27" }),
  kit("lakers", "Los Angeles Lakers", "Jersey", "basketball", "", "LAL", "images/jerseys/lakers.png", [
    color("home", "Home White", "#f4f4f4", "#552583", "solid", "crew", "23"),
    color("away", "Away Purple", "#552583", "#fdb927", "hoops", "crew", "23"),
  ], "basketball", { kind: "jersey", season: "25/26" }),
  kit("bulls", "Chicago Bulls", "Jersey", "basketball", "", "CHI", "images/jerseys/bulls.png", [
    color("home", "Home White", "#f4f4f4", "#ce1141", "solid", "crew", "23"),
    color("away", "Away Red", "#ce1141", "#141414", "solid", "crew", "23"),
  ], "basketball", { kind: "jersey", season: "25/26" }),
  kit("warriors", "Golden State Warriors", "Jersey", "basketball", "", "GSW", "images/jerseys/warriors.png", [
    color("home", "Home White", "#f4f4f4", "#1d428a", "solid", "crew", "30"),
    color("away", "Away Blue", "#1d428a", "#ffc72c", "solid", "crew", "30"),
  ], "basketball", { kind: "jersey", season: "24/25" }),
  kit("utd-shorts", "Manchester United", "Shorts", "league", "", "MU", "images/shop/united-shorts.jpg", [
    color("home", "Home Red", "#da291c", "#ffffff", "solid", "crew", ""),
  ], "football", { kind: "shorts", season: "25/26", price: SHORTS_PRICE }),
  kit("chelsea-shorts", "Chelsea", "Shorts", "league", "", "CFC", "images/shop/chelsea-shorts.jpg", [
    color("home", "Home Blue", "#034694", "#ffffff", "solid", "crew", ""),
  ], "football", { kind: "shorts", season: "25/26", price: SHORTS_PRICE }),
  kit("lfc-shorts", "Liverpool", "Shorts", "league", "", "LFC", "images/shop/liverpool-shorts.jpg", [
    color("home", "Home Red", "#c8102e", "#ffffff", "solid", "crew", ""),
  ], "football", { kind: "shorts", season: "25/26", price: SHORTS_PRICE }),
  kit("lakers-shorts", "Los Angeles Lakers", "Shorts", "basketball", "", "LAL", "images/shop/lakers-shorts.jpg", [
    color("home", "Home White", "#f4f4f4", "#552583", "solid", "crew", ""),
  ], "basketball", { kind: "shorts", season: "25/26", price: SHORTS_PRICE }),
  kit("black-trousers", "Club", "Track trousers", "league", "", "N", "images/shop/black-trousers.jpg", [
    color("home", "Black", "#141414", "#ffffff", "solid", "crew", ""),
  ], "football", { kind: "trousers", season: "25/26", price: TROUSER_PRICE }),
  kit("navy-trousers", "Club", "Navy trousers", "league", "", "N", "images/shop/navy-trousers.jpg", [
    color("home", "Navy", "#0b1d4a", "#ffffff", "solid", "crew", ""),
  ], "football", { kind: "trousers", season: "24/25", price: TROUSER_PRICE }),
  kit("grey-trousers", "Club", "Grey trousers", "league", "", "N", "images/shop/grey-trousers.jpg", [
    color("home", "Grey", "#6b7280", "#141414", "solid", "crew", ""),
  ], "football", { kind: "trousers", season: "26/27", price: TROUSER_PRICE }),
  kit("red-trousers", "Manchester United", "Trousers", "league", "", "MU", "images/shop/red-trousers.jpg", [
    color("home", "Red", "#da291c", "#ffffff", "solid", "crew", ""),
  ], "football", { kind: "trousers", season: "25/26", price: TROUSER_PRICE }),
  kit("gift-2k", "Nizu", "Gift card", "gift", "Gift", "N", "", [
    color("home", "Gift", "#111111", "#f4f4f4", "solid", "crew", ""),
  ], "gift", { kind: "gift", season: "open", price: 2000, giftTheme: "obsidian" }),
  kit("gift-5k", "Nizu", "Gift card", "gift", "Gift", "N", "", [
    color("home", "Gift", "#3b1d73", "#f4f4f4", "solid", "crew", ""),
  ], "gift", { kind: "gift", season: "open", price: 5000, giftTheme: "violet" }),
  kit("gift-10k", "Nizu", "Gift card", "gift", "Gift", "N", "", [
    color("home", "Gift", "#3d3118", "#f4e5c2", "solid", "crew", ""),
  ], "gift", { kind: "gift", season: "open", price: 10000, giftTheme: "gold" }),
  kit("gym-set", "Training", "Gym set", "gym", "New", "GYM", "images/shop/gym-set.jpg", [
    color("home", "Black / lime", "#111111", "#c8ff00", "solid", "crew", ""),
    color("away", "Navy", "#12315a", "#ffffff", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: GYM_PRICE }),
  kit("gym-tank", "Compression", "Tank", "gym", "", "GYM", "images/shop/gym-tank.jpg", [
    color("home", "Charcoal", "#2a2a2a", "#ff4d00", "solid", "crew", ""),
    color("away", "White", "#f4f4f4", "#111111", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 2200 }),
  kit("gym-hoodie", "Club", "Gym hoodie", "gym", "", "GYM", "images/shop/gym-hoodie.jpg", [
    color("home", "Black", "#111111", "#ffffff", "solid", "crew", ""),
    color("away", "Grey", "#6b7280", "#111111", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "25/26", price: 3500 }),
  kit("gym-tights", "Women", "Gym tights", "gym", "New", "GYM", "images/shop/gym-tights.jpg", [
    color("home", "Black", "#111111", "#e11d48", "solid", "crew", ""),
    color("away", "Plum", "#4a154b", "#ffffff", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 2400 }),
  kit("ball-pl", "Premier League", "Match ball", "ball", "New", "PL", "images/shop/ball-afcon.jpg", [
    color("home", "White / purple", "#f4f4f4", "#3d195b", "solid", "crew", ""),
  ], "football", { kind: "ball", season: "25/26", price: BALL_PRICE }),
  kit("ball-ucl", "Champions League", "Ball", "ball", "", "UCL", "images/shop/ball-indoor.jpg", [
    color("home", "White / star", "#f4f4f4", "#0e1a4a", "solid", "crew", ""),
  ], "football", { kind: "ball", season: "25/26", price: 2200 }),
  kit("ball-nba", "NBA", "Basketball", "ball", "", "NBA", "images/shop/ball-wilson-nba.png", [
    color("home", "Wilson orange", "#c2410c", "#111111", "solid", "crew", "", "images/shop/ball-wilson-nba.png"),
  ], "basketball", { kind: "ball", season: "25/26", price: 2000 }),
  kit("ball-train", "Mikasa", "Football", "ball", "", "N", "images/shop/ball-mikasa-ft5.png", [
    color("home", "White / black", "#f4f4f4", "#111111", "solid", "crew", "", "images/shop/ball-mikasa-ft5.png"),
  ], "football", { kind: "ball", season: "26/27", price: 1200 }),
  kit("ball-afcon", "AFCON", "Match ball", "ball", "New", "CAF", "images/shop/ball-afcon.jpg", [
    color("home", "White / gold", "#f4f4f4", "#c8102e", "solid", "crew", ""),
  ], "football", { kind: "ball", season: "25/26", price: 2000 }),
  kit("ball-kids", "Academy", "Kids ball", "ball", "", "N", "images/shop/ball-kids.jpg", [
    color("home", "White / black", "#f4f4f4", "#111111", "solid", "crew", ""),
  ], "football", { kind: "ball", season: "26/27", price: 800 }),
  kit("ball-indoor", "Futsal", "Indoor ball", "ball", "", "N", "images/shop/ball-indoor.jpg", [
    color("home", "Yellow / black", "#f5d000", "#111111", "solid", "crew", ""),
  ], "football", { kind: "ball", season: "26/27", price: 1500 }),
  kit("ball-wc", "FIFA World Cup", "Match ball", "ball", "New", "FIFA", "images/shop/ball-al-rihla.png", [
    color("home", "Al Rihla", "#f4f4f4", "#2563eb", "solid", "crew", "", "images/shop/ball-al-rihla.png"),
  ], "football", { kind: "ball", season: "25/26", price: 2000 }),
  kit("ball-volley", "Mikasa", "Volleyball", "ball", "New", "MKS", "images/shop/ball-mikasa-volley.png", [
    color("home", "Yellow / blue", "#f5d000", "#1d4ed8", "solid", "crew", "", "images/shop/ball-mikasa-volley.png"),
  ], "volleyball", { kind: "ball", season: "26/27", price: 1800 }),
  kit("shoe-fg", "Mercurial", "FG boots", "shoes", "New", "FG", "images/shop/shoe-mercurial.png", [
    color("home", "Sunset Pink", "#ff4d6d", "#2dd4bf", "solid", "crew", "", "images/shop/shoe-mercurial.png"),
  ], "football", { kind: "shoes", season: "26/27", price: SHOE_PRICE, shoeType: "fg" }),
  kit("shoe-ag", "Phantom", "AG boots", "shoes", "New", "AG", "images/shop/shoe-phantom-pink.png", [
    color("home", "Sunset Pink", "#ff8fab", "#111111", "solid", "crew", "", "images/shop/shoe-phantom-pink.png"),
    color("away", "Mint", "#9ff0e0", "#ff4d6d", "solid", "crew", "", "images/shop/shoe-phantom-mint.png"),
  ], "football", { kind: "shoes", season: "26/27", price: SHOE_PRICE, shoeType: "fg" }),
  kit("shoe-street", "Street", "Trainers", "shoes", "", "ST", "images/shop/shoe-street.jpg", [
    color("home", "White", "#f4f4f4", "#111111", "solid", "crew", ""),
    color("away", "Black", "#111111", "#c8ff00", "solid", "crew", ""),
  ], "training", { kind: "shoes", season: "26/27", price: 4800, shoeType: "trainers" }),
  kit("shoe-hoop", "Court", "Basketball shoes", "shoes", "", "BB", "images/shop/shoe-hoop.jpg", [
    color("home", "Black / red", "#111111", "#ce1141", "solid", "crew", ""),
    color("away", "White / gold", "#f4f4f4", "#fdb927", "solid", "crew", ""),
  ], "basketball", { kind: "shoes", season: "25/26", price: 6200, shoeType: "hoop" }),
  kit("shoe-tf", "Tiempo", "Turf trainers", "shoes", "New", "TF", "images/shop/shoe-tf.jpg", [
    color("home", "Black / white", "#111111", "#f4f4f4", "solid", "crew", ""),
  ], "football", { kind: "shoes", season: "26/27", price: 4800, shoeType: "tf" }),
  kit("shoe-indoor", "Streetgato", "Indoor shoes", "shoes", "", "IN", "images/shop/shoe-indoor.jpg", [
    color("home", "White / navy", "#f4f4f4", "#0b1d4a", "solid", "crew", ""),
  ], "football", { kind: "shoes", season: "26/27", price: 4500, shoeType: "indoor" }),
  kit("shoe-run", "Pegasus", "Running trainers", "shoes", "", "RN", "images/shop/shoe-run.jpg", [
    color("home", "Grey / volt", "#6b7280", "#c8ff00", "solid", "crew", ""),
  ], "training", { kind: "shoes", season: "26/27", price: 4200, shoeType: "trainers" }),
  kit("gym-shorts", "Training", "Gym shorts", "gym", "", "GYM", "images/shop/gym-shorts.jpg", [
    color("home", "Black / lime", "#111111", "#c8ff00", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 1800 }),
  kit("gym-joggers", "Club", "Gym joggers", "gym", "", "GYM", "images/shop/gym-joggers.jpg", [
    color("home", "Charcoal", "#2a2a2a", "#c8ff00", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 3200 }),
  kit("gym-tee", "Dry-fit", "Training tee", "gym", "New", "GYM", "images/shop/gym-tee.jpg", [
    color("home", "Navy", "#12315a", "#ffffff", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 1600 }),
  kit("gym-bra", "Women", "Sports bra", "gym", "", "GYM", "images/shop/gym-bra.jpg", [
    color("home", "Black", "#111111", "#e11d48", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 1800 }),
  kit("gym-bag", "Club", "Gym bag", "gym", "", "GYM", "images/shop/gym-bag.jpg", [
    color("home", "Black / lime", "#111111", "#c8ff00", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 2500 }),
  kit("gym-gloves", "Lift", "Training gloves", "gym", "", "GYM", "images/shop/gym-gloves.jpg", [
    color("home", "Black / lime", "#111111", "#c8ff00", "solid", "crew", ""),
  ], "training", { kind: "gym", season: "26/27", price: 900 }),
];

const TRACK = {
  "NZ-1048": "Printed and packed. Rider is heading out from Tashmara Mall.",
  "NZ-1102": "In the Meru shop. Custom name is on press now.",
  "NZ-0991": "Delivered on Friday to Tashmara Mall, Shop B25.",
};

const $ = (sel, root = document) => (root || document).querySelector(sel);
const $$ = (sel, root = document) => [...(root || document).querySelectorAll(sel)];
const money = (n) => `KES ${n.toLocaleString("en-KE")}`;
const lettersOf = (name) => (name || "").replace(/[^a-zA-Z]/g, "").length;
const digitsOf = (number) => (number || "").replace(/\D/g, "").length;
const hasName = (name) => lettersOf(name) > 0;
const hasNumber = (number) => digitsOf(number) > 0;
const printCost = (name, number) => (hasName(name) ? NAME_FEE : 0) + (hasNumber(number) ? NUMBER_FEE : 0);
const priceOf = (name, number) => BASE_PRICE + printCost(name, number);
const genderLabel = (id) => GENDERS.find((g) => g.id === id)?.label || "Men";
const ageLabel = (id) => AGES.find((a) => a.id === id)?.label || "Adult 18+";
const sizesFor = (age) => AGE_SIZES[age] || AGE_SIZES.adult;

const loadJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || "") ?? fallback; } catch { return fallback; }
};

const state = {
  view: "home",
  query: "",
  filter: "all",
  season: "all",
  shoeType: "all",
  filtersOpen: false,
  league: "",
  club: "",
  side: "front",
  spin: 0,
  pitch: 14,
  design: defaultDesign(),
  cart: migrateCart(loadJson("nizu-bag", [])),
  favs: loadJson("nizu-favs", []),
  discounts: {},
  alerts: loadJson("nizu-alerts", {}),
  gift: loadJson("nizu-gift", { wrap: false, to: "", note: "" }),
  wallet: loadJson("nizu-wallet", []),
  giftBuy: "",
  giftWho: "me",
  transferFor: "",
  flipped: {},
  giftQr: {},
  payLive: { live: false, mpesa: false, card: false, provider: "sandbox" },
  payApi: "",
  payConfigTried: false,
  payingGift: false,
  payRef: "",
  revealed: {},
  alertClub: "",
  sheet: null,
  releasedKits: [],
  kitKey: "",
  kitFetched: "",
  kitNote: "",
  kitSource: "",
  printOn: false,
  printShown: { name: "", number: "" },
  chelseaFontOk: null,
  retroCut: "all",
  retroDecade: "",
  retroRegion: "",
  clubLogos: {},
  logoFetched: {},
  cardSeason: {},
  account: loadJson("nizu-account", null),
  accounts: loadJson("nizu-accounts", []),
  authToken: "",
  orders: loadJson("nizu-orders", []),
  checkout: {
    ship: "delivery",
    pay: "mpesa",
    name: "",
    phone: "",
    note: "",
    address: "",
    drop: null,
    cardId: "",
    addingCard: false,
  },
  trackId: "",
  orderTab: "live",
};

let svgCount = 0;
let toastTimer = 0;
const saveBag = () => localStorage.setItem("nizu-bag", JSON.stringify(state.cart));
function saveFavs(optIn) {
  localStorage.setItem("nizu-favs", JSON.stringify(state.favs));
  if (state.account && authToken()) {
    payFetch("/api/auth/favorites", {
      method: "POST",
      body: { favorites: state.favs, optIn: Boolean(optIn) },
    }).catch(() => {});
  }
}
const saveAlerts = () => localStorage.setItem("nizu-alerts", JSON.stringify(state.alerts));
const saveGift = () => localStorage.setItem("nizu-gift", JSON.stringify(state.gift));
const saveWallet = () => localStorage.setItem("nizu-wallet", JSON.stringify(state.wallet));
const AUTH_TOKEN_KEY = "nizu-token";
const saveAccount = () => {
  if (state.account) localStorage.setItem("nizu-account", JSON.stringify(state.account));
  else localStorage.removeItem("nizu-account");
};
function authToken() {
  if (state.authToken) return state.authToken;
  try { return sessionStorage.getItem(AUTH_TOKEN_KEY) || ""; } catch { return ""; }
}
function setAuthToken(token) {
  state.authToken = token || "";
  try {
    if (token) sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    else sessionStorage.removeItem(AUTH_TOKEN_KEY);
  } catch { /* ignore */ }
}
function applyUser(user) {
  if (!user) {
    state.account = null;
    saveAccount();
    return null;
  }
  state.account = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    role: user.role || "customer",
    google: Boolean(user.google),
    needsPhone: Boolean(user.needsPhone) || (Boolean(user.google) && !kenyaPhone(user.phone || "")),
    marketing: user.marketing !== false,
    favorites: Array.isArray(user.favorites) ? user.favorites : [],
  };
  saveAccount();
  const extra = state.account.favorites.filter((id) => CLUB_LEAGUE[id]);
  state.favs = [...new Set([...extra, ...(state.favs || [])])];
  saveFavs(false);
  void syncWallet();
  return state.account;
}
const saveOrders = () => {
  localStorage.setItem("nizu-orders", JSON.stringify(state.orders));
  try {
    localStorage.setItem("nizu-order-ping", JSON.stringify({ at: Date.now(), id: state.orders[0]?.id || "", n: state.orders.length }));
  } catch (err) { /* ignore */ }
  try { orderBus?.postMessage({ type: "orders", at: Date.now() }); } catch (err) { /* ignore */ }
};
function riderTel(phone) {
  const digits = String(phone || "").replace(/\D/g, "").replace(/^254/, "").replace(/^0/, "");
  return digits ? `tel:+254${digits}` : "";
}
function findRider(value) {
  const key = String(value || "").trim();
  const digits = kenyaPhone(key);
  return shopRiders().find((rider) => rider.phone === key || rider.name === key || kenyaPhone(rider.phone) === digits) || null;
}
function digest(value) {
  let hash = 0;
  for (const ch of String(value)) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
  return hash.toString(16);
}

function kit(id, team, cut, group, tag, crest, image, colors, sport = "football", extra = {}) {
  const kind = extra.kind || (sport === "basketball" ? "jersey" : "tshirt");
  return {
    id,
    name: `${team} ${cut}`,
    team,
    sport,
    group,
    tag,
    crest,
    image,
    colors,
    kind,
    season: extra.season || "25/26",
    price: extra.price || BASE_PRICE,
    plain: Boolean(extra.plain),
    shoeType: extra.shoeType || "",
    giftTheme: extra.giftTheme || "",
  };
}
function addExtraClubs() {
  const photos = {
    tottenham: "images/jerseys/clubs/tottenham/home.png",
    newcastle: "images/jerseys/clubs/newcastle/home.png",
    inter: "images/jerseys/clubs/inter/home.png",
    "inter-miami": "images/jerseys/clubs/inter-miami/home-front.png",
    lyon: "images/jerseys/clubs/lyon/home.png",
    napoli: "images/jerseys/clubs/napoli/home.png",
    "west-ham": "images/jerseys/west-ham.png",
    "aston-villa": "images/jerseys/clubs/aston-villa/home.png",
    atletico: "images/jerseys/clubs/atletico/home.png",
    roma: "images/jerseys/clubs/roma/home.png",
    bayern: "images/jerseys/clubs/bayern/home.png",
    dortmund: "images/jerseys/clubs/dortmund/home.png",
    "crystal-palace": "images/jerseys/clubs/crystal-palace/home.png",
    everton: "images/jerseys/clubs/everton/home.png",
    leeds: "images/jerseys/clubs/leeds/home.png",
    forest: "images/jerseys/clubs/forest/home.png",
    fulham: "images/jerseys/clubs/fulham/home.png",
    brentford: "images/jerseys/clubs/brentford/home.png",
    brighton: "images/jerseys/clubs/brighton/home.png",
    bournemouth: "images/jerseys/clubs/bournemouth/home.png",
    sunderland: "images/jerseys/clubs/sunderland/home.png",
  };
  const rows = [
    ["tottenham", "Tottenham Hotspur", "TH", "#f4f4f4", "#132257", "solid", "v", "26/27"],
    ["newcastle", "Newcastle United", "NU", "#111111", "#f4f4f4", "stripes", "v", "26/27"],
    ["aston-villa", "Aston Villa", "AV", "#670e36", "#95bfe5", "solid", "crew", "26/27"],
    ["west-ham", "West Ham United", "WH", "#7a263a", "#1bb1e7", "solid", "v", "25/26"],
    ["bournemouth", "AFC Bournemouth", "BOU", "#da291c", "#111111", "solid", "v", "26/27"],
    ["brentford", "Brentford", "BRE", "#e30613", "#f4f4f4", "stripes", "v", "26/27"],
    ["brighton", "Brighton", "BHA", "#0057b8", "#f4f4f4", "solid", "v", "26/27"],
    ["burnley", "Burnley", "BUR", "#6c1d45", "#81d8d0", "solid", "v", "26/27"],
    ["crystal-palace", "Crystal Palace", "CRY", "#1b458f", "#c4122e", "stripes", "v", "26/27"],
    ["everton", "Everton", "EVE", "#003399", "#f4f4f4", "solid", "crew", "26/27"],
    ["fulham", "Fulham", "FUL", "#f4f4f4", "#111111", "solid", "v", "26/27"],
    ["leeds", "Leeds United", "LEE", "#f4f4f4", "#ffcd00", "solid", "v", "26/27"],
    ["forest", "Nottingham Forest", "NFO", "#e53233", "#f4f4f4", "solid", "v", "26/27"],
    ["sunderland", "Sunderland", "SUN", "#eb172b", "#f4f4f4", "stripes", "v", "26/27"],
    ["wolves", "Wolverhampton", "WOL", "#fdb913", "#111111", "solid", "v", "26/27"],
    ["atletico", "Atlético Madrid", "ATM", "#cb3524", "#f4f4f4", "stripes", "v", "26/27"],
    ["sevilla", "Sevilla", "SEV", "#f4f4f4", "#d4a017", "solid", "v", "25/26"],
    ["real-sociedad", "Real Sociedad", "RSO", "#0067b1", "#f4f4f4", "stripes", "v", "26/27"],
    ["athletic", "Athletic Club", "ATH", "#ee2523", "#f4f4f4", "stripes", "v", "26/27"],
    ["villarreal", "Villarreal", "VIL", "#ffe14d", "#005ca5", "solid", "v", "26/27"],
    ["valencia", "Valencia", "VAL", "#f4f4f4", "#ee3524", "solid", "crew", "26/27"],
    ["betis", "Real Betis", "BET", "#00954c", "#f4f4f4", "stripes", "v", "26/27"],
    ["girona", "Girona", "GIR", "#e20613", "#f4f4f4", "stripes", "v", "25/26"],
    ["inter", "Inter", "INT", "#010e80", "#111111", "stripes", "v", "26/27"],
    ["napoli", "Napoli", "NAP", "#12a0d7", "#f4f4f4", "solid", "v", "26/27"],
    ["roma", "Roma", "ROM", "#8e1f2f", "#f0bc42", "solid", "v", "26/27"],
    ["lazio", "Lazio", "LAZ", "#87d8f7", "#f4f4f4", "solid", "v", "26/27"],
    ["atalanta", "Atalanta", "ATA", "#1e71b8", "#111111", "stripes", "v", "26/27"],
    ["fiorentina", "Fiorentina", "FIO", "#482888", "#f4f4f4", "solid", "v", "26/27"],
    ["torino", "Torino", "TOR", "#8a1538", "#f4f4f4", "solid", "v", "26/27"],
    ["bologna", "Bologna", "BOL", "#a52a2a", "#1e3a8a", "stripes", "v", "26/27"],
    ["marseille", "Marseille", "OM", "#f4f4f4", "#2faee0", "solid", "v", "25/26"],
    ["monaco", "Monaco", "ASM", "#e30613", "#f4f4f4", "solid", "v", "25/26"],
    ["lyon", "Lyon", "OL", "#f4f4f4", "#0033a0", "solid", "v", "25/26"],
    ["lille", "Lille", "LIL", "#e01a22", "#0a1f44", "solid", "v", "26/27"],
    ["nice", "Nice", "NIC", "#111111", "#e30613", "stripes", "v", "26/27"],
    ["rennes", "Rennes", "REN", "#e01a22", "#111111", "solid", "v", "26/27"],
    ["lens", "Lens", "RCL", "#e30613", "#f5d000", "solid", "v", "26/27"],
    ["bayern", "Bayern Munich", "FCB", "#dc052d", "#f4f4f4", "solid", "v", "26/27"],
    ["dortmund", "Borussia Dortmund", "BVB", "#fde100", "#111111", "solid", "v", "26/27"],
    ["leverkusen", "Bayer Leverkusen", "B04", "#e32219", "#111111", "solid", "v", "26/27"],
    ["leipzig", "RB Leipzig", "RBL", "#dd0741", "#f4f4f4", "solid", "v", "26/27"],
    ["frankfurt", "Eintracht Frankfurt", "SGE", "#e1000f", "#111111", "solid", "v", "26/27"],
    ["stuttgart", "VfB Stuttgart", "VFB", "#f4f4f4", "#e30613", "stripes", "v", "26/27"],
    ["wolfsburg", "Wolfsburg", "WOB", "#65b32e", "#f4f4f4", "solid", "v", "26/27"],
    ["al-hilal", "Al Hilal", "HIL", "#005eb8", "#f4f4f4", "solid", "v", "26/27"],
    ["al-ittihad", "Al Ittihad", "ITT", "#111111", "#f5d000", "stripes", "v", "25/26"],
    ["morocco", "Morocco", "MAR", "#c1272d", "#006233", "solid", "v", "26/27"],
    ["nigeria", "Nigeria", "NGA", "#008751", "#f4f4f4", "solid", "v", "26/27"],
    ["senegal", "Senegal", "SEN", "#f4f4f4", "#00853f", "solid", "v", "26/27"],
    ["egypt", "Egypt", "EGY", "#ce1126", "#f4f4f4", "solid", "v", "26/27"],
    ["south-africa", "South Africa", "RSA", "#fcd116", "#007a4d", "solid", "v", "26/27"],
    ["portugal", "Portugal", "POR", "#006600", "#ff0000", "solid", "v", "26/27"],
    ["spain", "Spain", "ESP", "#c60b1e", "#f4f4f4", "solid", "v", "26/27"],
    ["germany", "Germany", "GER", "#f4f4f4", "#111111", "solid", "crew", "26/27"],
    ["england", "England", "ENG", "#f4f4f4", "#c8102e", "solid", "crew", "26/27"],
  ];
  rows.forEach(([id, team, crest, base, accent, pattern, neck, season]) => {
    const group = CLUB_LEAGUE[id] === "international" ? "nation" : "league";
    const photo = photos[id] || "";
    PRODUCTS.push(kit(id, team, "T-shirt", group, "New", crest, photo, [
      color("home", "Home", base, accent, pattern, neck, "10"),
      color("away", "Away", accent, base, "solid", neck, "10"),
    ], "football", { kind: "tshirt", season }));
  });
}
addExtraClubs();
function addShopPad() {
  const gym = [
    ["gym-run", "Road", "Run tee", "images/shop/gym-tee.jpg", "#12315a", "#c8ff00", 1500],
    ["gym-zip", "Club", "Zip hoodie", "images/shop/gym-hoodie.jpg", "#111111", "#f4f4f4", 3600],
    ["gym-cycle", "Training", "Cycle shorts", "images/shop/gym-shorts.jpg", "#111111", "#c8ff00", 1700],
    ["gym-lift", "Lift", "Stringer", "images/shop/gym-tank.jpg", "#2a2a2a", "#ff4d00", 2100],
  ];
  gym.forEach(([id, team, cut, image, base, accent, price]) => {
    PRODUCTS.push(kit(id, team, cut, "gym", "", "GYM", image, [
      color("home", cut, base, accent, "solid", "crew", ""),
    ], "training", { kind: "gym", season: CURRENT_SEASON, price }));
  });
  const balls = [
    ["ball-laliga", "La Liga", "Match ball", "images/shop/ball-afcon.jpg", "#f4f4f4", "#ee8700", 1900],
    ["ball-seriea", "Serie A", "Match ball", "images/shop/ball-indoor.jpg", "#f4f4f4", "#024494", 1900],
    ["ball-mls", "MLS", "Match ball", "images/shop/ball-kids.jpg", "#f7b5cd", "#111111", 1800],
    ["ball-pl-train", "Premier League", "Training ball", "images/shop/ball-kids.jpg", "#f4f4f4", "#3d195b", 1100],
  ];
  balls.forEach(([id, team, cut, image, base, accent, price]) => {
    PRODUCTS.push(kit(id, team, cut, "ball", "", "N", image, [
      color("home", cut, base, accent, "solid", "crew", ""),
    ], "football", { kind: "ball", season: CURRENT_SEASON, price }));
  });
  const shoes = [
    ["shoe-street-navy", "Street", "Navy trainers", "images/shop/shoe-street.jpg", "#0b1d4a", "#f4f4f4", 4600, "trainers"],
    ["shoe-hoop-white", "Court", "Home hoop", "images/shop/shoe-hoop.jpg", "#f4f4f4", "#552583", 6000, "hoop"],
  ];
  shoes.forEach(([id, team, cut, image, base, accent, price, shoeType]) => {
    PRODUCTS.push(kit(id, team, cut, "shoes", "", "SH", image, [
      color("home", cut, base, accent, "solid", "crew", ""),
    ], "football", { kind: "shoes", season: CURRENT_SEASON, price, shoeType }));
  });
  const shorts = [
    ["ars-shorts", "Arsenal", "#ef0107", "#f4f4f4"],
    ["city-shorts", "Manchester City", "#6cabdd", "#1c2c5b"],
    ["barca-shorts", "Barcelona", "#a50044", "#004d98"],
    ["miami-shorts", "Inter Miami", "#f7b5cd", "#111111"],
    ["bayern-shorts", "Bayern Munich", "#dc052d", "#f4f4f4"],
  ];
  shorts.forEach(([id, team, base, accent]) => {
    PRODUCTS.push(kit(id, team, "Shorts", "league", "", team.slice(0, 3).toUpperCase(), "", [
      color("home", "Home", base, accent, "solid", "crew", ""),
    ], "football", { kind: "shorts", season: CURRENT_SEASON, price: SHORTS_PRICE }));
  });
}
addShopPad();

const RETRO_OPTIONS = [
  { id: "all", label: "Retro shirts" },
  { id: "home", label: "Home shirts" },
  { id: "away", label: "Away shirts" },
  { id: "third", label: "Third shirts" },
  { id: "gk", label: "Goalkeeper" },
  { id: "hero", label: "Hero shirts" },
  { id: "jacket", label: "Jackets" },
  { id: "jersey", label: "Jerseys" },
  { id: "shorts", label: "Shorts" },
  { id: "tshirt", label: "T-shirts" },
  { id: "hoodie", label: "Hoodies" },
  { id: "socks", label: "Socks" },
  { id: "customise", label: "Customise" },
];
const RETRO_REGIONS = [
  { id: "", label: "All teams" },
  { id: "national", label: "National teams" },
  { id: "english", label: "English clubs" },
  { id: "european", label: "European clubs" },
  { id: "world", label: "Rest of the world" },
];
const RETRO_DECADES = [
  { id: "", label: "All decades" },
  { id: "1960s", label: "1960s" },
  { id: "1970s", label: "1970s" },
  { id: "1980s", label: "1980s" },
  { id: "1990s", label: "1990s" },
  { id: "2000s", label: "2000s" },
  { id: "2010s", label: "2010s" },
];
const RETRO_PRINTABLE = new Set(["home", "away", "third", "gk", "hero", "jersey"]);

function addRetroCatalog() {
  const rows = [
    ["eng-66-h", "England", "1966 home", "ENG", "home", "national", "1960s", "#f4f4f4", "#c8102e", "solid", "crew", 5200],
    ["eng-82-h", "England", "1982 home", "ENG", "home", "national", "1980s", "#f4f4f4", "#0b1d4a", "solid", "v", 5200],
    ["eng-82-a", "England", "1982 away", "ENG", "away", "national", "1980s", "#c8102e", "#f4f4f4", "solid", "v", 5200],
    ["eng-90-t", "England", "1990 third", "ENG", "third", "national", "1990s", "#7eb6d9", "#f4f4f4", "solid", "crew", 5200],
    ["bra-70-h", "Brazil", "1970 home", "BRA", "home", "national", "1970s", "#ffdf00", "#009c3b", "solid", "crew", 5400],
    ["arg-86-h", "Argentina", "1986 home", "ARG", "home", "national", "1980s", "#75aadb", "#f4f4f4", "stripes", "v", 5400],
    ["fra-98-h", "France", "1998 home", "FRA", "home", "national", "1990s", "#2133e0", "#f4f4f4", "solid", "v", 5400],
    ["bra-70-hero", "Brazil", "1970 Pelé 10", "BRA", "hero", "national", "1970s", "#ffdf00", "#009c3b", "solid", "crew", 5800, { name: "PELE", number: "10" }],
    ["arg-86-hero", "Argentina", "1986 Maradona 10", "ARG", "hero", "national", "1980s", "#75aadb", "#f4f4f4", "stripes", "v", 5800, { name: "MARADONA", number: "10" }],
    ["fra-98-hero", "France", "1998 Zidane 10", "FRA", "hero", "national", "1990s", "#2133e0", "#f4f4f4", "solid", "v", 5800, { name: "ZIDANE", number: "10" }],
    ["eng-66-hero", "England", "1966 Moore 6", "ENG", "hero", "national", "1960s", "#f4f4f4", "#c8102e", "solid", "crew", 5800, { name: "MOORE", number: "6" }],
    ["liv-78-h", "Liverpool", "1978 home", "LFC", "home", "english", "1970s", "#c8102e", "#f4f4f4", "solid", "v", 5200],
    ["liv-86-h", "Liverpool", "1986 home", "LFC", "home", "english", "1980s", "#c8102e", "#f4f4f4", "solid", "crew", 5200],
    ["liv-82-a", "Liverpool", "1982 away", "LFC", "away", "english", "1980s", "#f5d76e", "#c8102e", "solid", "v", 5200],
    ["che-94-a", "Chelsea", "1994 away", "CFC", "away", "english", "1990s", "#f4f4f4", "#034694", "solid", "v", 5200],
    ["che-00-h", "Chelsea", "2000 home", "CFC", "home", "english", "2000s", "#034694", "#f4f4f4", "solid", "v", 5200],
    ["utd-99-h", "Manchester United", "1999 home", "MU", "home", "english", "1990s", "#da291c", "#f4f4f4", "solid", "v", 5400],
    ["city-94-t", "Manchester City", "1994 third", "MC", "third", "english", "1990s", "#111111", "#6cabdd", "solid", "v", 5200],
    ["ars-91-h", "Arsenal", "1991 home", "AFC", "home", "english", "1990s", "#ef0107", "#f4f4f4", "solid", "crew", 5200],
    ["liv-gk-80", "Liverpool", "1980s keeper", "LFC", "gk", "english", "1980s", "#1f7a3a", "#f4f4f4", "solid", "v", 5000],
    ["utd-gk-90", "Manchester United", "1990s keeper", "MU", "gk", "english", "1990s", "#0b6b3a", "#fbe122", "solid", "v", 5000],
    ["ajax-73-h", "Ajax", "1973 home", "AJA", "home", "european", "1970s", "#f4f4f4", "#d2122e", "panels", "v", 5400],
    ["mil-90-h", "AC Milan", "1990 home", "ACM", "home", "european", "1990s", "#fb090b", "#111111", "stripes", "v", 5400],
    ["bar-92-h", "Barcelona", "1992 home", "FCB", "home", "european", "1990s", "#a50044", "#004d98", "stripes", "v", 5400],
    ["san-70-h", "Santos", "1970 home", "SAN", "home", "world", "1970s", "#f4f4f4", "#111111", "solid", "v", 5200],
    ["ken-80-h", "Kenya", "1980s home", "KEN", "home", "world", "1980s", "#bb0000", "#006600", "solid", "v", 4800],
    ["kai-90-h", "Kaizer Chiefs", "1990s home", "KC", "home", "world", "1990s", "#f5c518", "#111111", "solid", "v", 4800],
    ["liv-jacket", "Liverpool", "1980s jacket", "LFC", "jacket", "english", "1980s", "#c8102e", "#f4f4f4", "solid", "crew", 6800],
    ["eng-jacket", "England", "1990 jacket", "ENG", "jacket", "national", "1990s", "#f4f4f4", "#0b1d4a", "solid", "crew", 6800],
    ["liv-65-ls", "Liverpool", "1965 long sleeve", "LFC", "jersey", "english", "1960s", "#c8102e", "#f4f4f4", "solid", "crew", 5400],
    ["cel-67-ls", "Celtic", "1967 long sleeve", "CFC", "jersey", "european", "1960s", "#009a44", "#f4f4f4", "hoops", "crew", 5400],
    ["liv-shorts", "Liverpool", "1980s shorts", "LFC", "shorts", "english", "1980s", "#c8102e", "#f4f4f4", "solid", "v", 2200],
    ["eng-shorts", "England", "1982 shorts", "ENG", "shorts", "national", "1980s", "#f4f4f4", "#0b1d4a", "solid", "v", 2200],
    ["liv-tee", "Liverpool", "12th man tee", "LFC", "tshirt", "english", "1980s", "#c8102e", "#f4f4f4", "solid", "crew", 3200],
    ["che-tee", "Chelsea", "crest tee", "CFC", "tshirt", "english", "1970s", "#034694", "#f4f4f4", "solid", "crew", 3200],
    ["utd-hood", "Manchester United", "retro hoodie", "MU", "hoodie", "english", "1990s", "#da291c", "#f4f4f4", "solid", "crew", 4500],
    ["ars-hood", "Arsenal", "retro hoodie", "AFC", "hoodie", "english", "1990s", "#ef0107", "#f4f4f4", "solid", "crew", 4500],
    ["liv-socks", "Liverpool", "1980s socks", "LFC", "socks", "english", "1980s", "#c8102e", "#f4f4f4", "solid", "v", 900],
    ["che-socks", "Chelsea", "1970s socks", "CFC", "socks", "english", "1970s", "#034694", "#f4f4f4", "solid", "v", 900],
  ];
  rows.forEach((row) => {
    const [id, team, cut, crest, retroCut, region, decade, base, accent, pattern, neck, price, legend] = row;
    const printable = RETRO_PRINTABLE.has(retroCut);
    const jerseyCut = ["home", "away", "third", "gk", "hero", "jersey"].includes(retroCut);
    const item = kit(id, team, cut, "retro", "Retro", crest, "", [
      color("home", cut, base, accent, pattern, neck, legend?.number || "10"),
    ], "football", { kind: printable ? "tshirt" : "gear", season: decade, price: jerseyCut ? BASE_PRICE : price, plain: true });
    item.retroCut = retroCut;
    item.region = region;
    item.decade = decade;
    item.legend = legend || null;
    PRODUCTS.push(item);
  });
}
addRetroCatalog();
function addPhotoRetro() {
  const rows = [
    ["man-utd-retro", "man-utd", "Manchester United", "19/20 home", "english", "2010s", "#da291c", "#ffffff", "images/jerseys/retro/man-utd.png"],
    ["chelsea-retro", "chelsea", "Chelsea", "19/20 home", "english", "2010s", "#034694", "#ffffff", "images/jerseys/retro/chelsea.png"],
    ["arsenal-retro", "arsenal", "Arsenal", "19/20 home", "english", "2010s", "#ef0107", "#ffffff", "images/jerseys/retro/arsenal.png"],
    ["liverpool-retro", "liverpool", "Liverpool", "19/20 home", "english", "2010s", "#c8102e", "#ffffff", "images/jerseys/retro/liverpool.png"],
    ["man-city-retro", "man-city", "Manchester City", "19/20 home", "english", "2010s", "#6cabdd", "#1c2c5b", "images/jerseys/retro/man-city.png"],
    ["barcelona-retro", "barcelona", "Barcelona", "19/20 home", "european", "2010s", "#a50044", "#004d98", "images/jerseys/retro/barcelona.png"],
    ["real-madrid-retro", "real-madrid", "Real Madrid", "19/20 home", "european", "2010s", "#f4f4f4", "#febe10", "images/jerseys/retro/real-madrid.png"],
    ["tottenham-retro", "tottenham", "Tottenham Hotspur", "Classic home", "english", "2010s", "#f4f4f4", "#132257", "images/jerseys/retro/tottenham.png"],
    ["newcastle-retro", "newcastle", "Newcastle United", "Classic home", "english", "2010s", "#111111", "#f4f4f4", "images/jerseys/retro/newcastle.png"],
    ["inter-retro", "inter", "Inter", "Classic home", "european", "2010s", "#010e80", "#111111", "images/jerseys/retro/inter.png"],
    ["al-nassr-retro", "al-nassr", "Al Nassr", "Classic home", "world", "2010s", "#f5d000", "#003da5", "images/jerseys/retro/al-nassr.png"],
  ];
  rows.forEach(([id, club, team, cut, region, decade, base, accent, image]) => {
    const item = kit(id, team, cut, "retro", "Retro", club.slice(0, 3).toUpperCase(), image, [
      color("home", cut, base, accent, "solid", "v", "7"),
    ], "football", { kind: "tshirt", season: "19/20", price: OLD_KIT_PRICE });
    item.retroCut = "home";
    item.region = region;
    item.decade = decade;
    PRODUCTS.push(item);
  });
}
addPhotoRetro();
function addSeasonCatalog() {
  const rows = [
    ["chelsea-2526", "Chelsea", "25/26 home", "CFC", "images/jerseys/premier-league/chelsea/2025-26-home-front.png", "#034694", "#f5c518", "25/26"],
    ["chelsea-2526-away", "Chelsea", "25/26 away", "CFC", "images/jerseys/premier-league/chelsea/2025-26-away-front.png", "#f4f4f4", "#034694", "25/26"],
    ["chelsea-2526-third", "Chelsea", "25/26 third", "CFC", "images/jerseys/premier-league/chelsea/2025-26-third-front.png", "#111111", "#f5c518", "25/26"],
    ["utd-2627-away", "Manchester United", "26/27 away", "MU", "images/jerseys/premier-league/manchester-united/2026-27-away-front.png", "#f4f4f4", "#da291c", "26/27"],
    ["utd-2627-third", "Manchester United", "26/27 third", "MU", "images/jerseys/premier-league/manchester-united/2026-27-third-front.png", "#141414", "#da291c", "26/27"],
    ["liverpool-2425", "Liverpool", "24/25 home", "LFC", "images/banners/kits/liverpool.png", "#c8102e", "#f4f4f4", "24/25"],
    ["arsenal-2324", "Arsenal", "23/24 home", "AFC", "images/banners/kits/arsenal.png", "#ef0107", "#f4f4f4", "23/24"],
    ["city-2324", "Manchester City", "23/24 home", "MC", "images/banners/kits/city.png", "#6cabdd", "#1c2c5b", "23/24"],
    ["barca-2324", "Barcelona", "23/24 home", "FCB", "images/banners/kits/barcelona.png", "#a50044", "#004d98", "23/24"],
    ["madrid-2425", "Real Madrid", "24/25 home", "RM", "images/banners/kits/madrid.png", "#f4f4f4", "#febe10", "24/25"],
    ["spurs-2425", "Tottenham Hotspur", "24/25 home", "TH", "images/banners/kits/tottenham.png", "#f4f4f4", "#132257", "24/25"],
    ["newcastle-2425", "Newcastle United", "24/25 home", "NU", "images/banners/kits/newcastle.png", "#111111", "#f4f4f4", "24/25"],
    ["inter-2425", "Inter", "24/25 home", "INT", "images/banners/kits/inter.png", "#010e80", "#111111", "24/25"],
    ["nassr-2425", "Al Nassr", "24/25 home", "NAS", "images/banners/kits/al-nassr.png", "#f5d000", "#003da5", "24/25"],
  ];
  rows.forEach(([id, team, cut, crest, image, base, accent, season]) => {
    PRODUCTS.push(kit(id, team, cut, "league", season === CURRENT_SEASON ? "New" : "Last season", crest, image, [
      color("home", cut, base, accent, "solid", "v", "7"),
    ], "football", { kind: "tshirt", season, price: season === CURRENT_SEASON ? BASE_PRICE : OLD_KIT_PRICE }));
  });
}
addSeasonCatalog();
function attachLivePhotos() {
  const map = {
    chelsea: "images/jerseys/premier-league/chelsea/2026-27-home-front.png",
    kenya: "images/jerseys/international/kenya/home.png",
    "kenya-rugby": "images/jerseys/kenya-rugby/home.png",
    springboks: "images/jerseys/rugby/springboks/home.png",
    "all-blacks": "images/jerseys/rugby/all-blacks/home.png",
    "england-rugby": "images/jerseys/rugby/england-rugby/home.png",
    "ireland-rugby": "images/jerseys/rugby/ireland-rugby/home.png",
    "wales-rugby": "images/jerseys/rugby/wales-rugby/home.png",
    wallabies: "images/jerseys/rugby/wallabies/home.png",
    "france-rugby": "images/jerseys/rugby/france-rugby/home.png",
    "scotland-rugby": "images/jerseys/rugby/scotland-rugby/home.png",
    pumas: "images/jerseys/rugby/pumas/home.png",
    "fiji-rugby": "images/jerseys/rugby/fiji-rugby/home.png",
    leinster: "images/jerseys/rugby/leinster/home.png",
    munster: "images/jerseys/rugby/munster/home.png",
    stormers: "images/jerseys/rugby/stormers/home.png",
    crusaders: "images/jerseys/rugby/crusaders/home.png",
    harlequins: "images/jerseys/rugby/harlequins/home.png",
    sharks: "images/jerseys/rugby/sharks/home.png",
    saracens: "images/jerseys/rugby/saracens/home.png",
    "leicester-tigers": "images/jerseys/rugby/leicester-tigers/home.png",
    bulls: "images/jerseys/rugby/bulls/home.png",
    "nizu-tee": "images/shop/brand-tee-black.png",
    "nizu-polo": "images/shop/brand-polo-black.png",
    "man-utd": "images/jerseys/premier-league/manchester-united/2026-27-home-front.png",
    liverpool: "images/jerseys/clubs/liverpool/home.png",
    arsenal: "images/jerseys/clubs/arsenal/home.png",
    "man-city": "images/jerseys/clubs/man-city/home.png",
    barcelona: "images/jerseys/clubs/barcelona/home.png",
    "real-madrid": "images/banners/kits/madrid.png",
    tottenham: "images/jerseys/clubs/tottenham/home.png",
    newcastle: "images/jerseys/clubs/newcastle/home.png",
    inter: "images/jerseys/clubs/inter/home.png",
    "al-nassr": "images/jerseys/clubs/al-nassr/home.png",
    juventus: "images/jerseys/clubs/juventus/home.png",
    psg: "images/jerseys/clubs/psg/home.png",
    "ac-milan": "images/jerseys/clubs/ac-milan/home.png",
    bayern: "images/jerseys/clubs/bayern/home.png",
    dortmund: "images/jerseys/clubs/dortmund/home.png",
    atletico: "images/jerseys/clubs/atletico/home.png",
    napoli: "images/jerseys/clubs/napoli/home.png",
    roma: "images/jerseys/clubs/roma/home.png",
    "aston-villa": "images/jerseys/clubs/aston-villa/home.png",
    "inter-miami": "images/jerseys/clubs/inter-miami/home-front.png",
  };
  PRODUCTS.forEach((product) => {
    const src = map[product.id];
    if (!src) return;
    product.image = src;
    product.verifiedOnly = false;
  });
}
function isJerseyKind(product) {
  return product.kind === "tshirt" || product.kind === "jersey" || product.kind === "gk";
}
function isOldKit(product) {
  return isJerseyKind(product) && (product.group === "retro" || product.season !== CURRENT_SEASON);
}
function applySeasonPrices() {
  PRODUCTS.forEach((product) => {
    if (!isJerseyKind(product)) return;
    if (isOldKit(product)) product.price = OLD_KIT_PRICE;
    else product.price = product.price || BASE_PRICE;
    product.listPrice = product.price;
    product.dealPercent = 0;
  });
}
function applyDiscounts() {
  applySeasonPrices();
  const deals = state.discounts || {};
  PRODUCTS.forEach((product) => {
    const club = clubKey(product);
    const season = product.season || "";
    const deal = deals[`${product.id}|${season}`] || deals[`${club}|${season}`] || deals[product.id] || deals[club];
    if (!deal || !deal.percent) return;
    if (deal.season && deal.season !== "all" && deal.season !== season) return;
    const was = Number(deal.was) || product.listPrice || product.price;
    product.listPrice = was;
    product.dealPercent = Number(deal.percent) || 0;
    product.price = Number(deal.price) || Math.round(was * (100 - product.dealPercent) / 100);
  });
}
async function loadDiscounts() {
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/discounts");
    if (data?.ok && data.discounts && typeof data.discounts === "object") {
      state.discounts = data.discounts;
      applyDiscounts();
      if (document.body.dataset.app === "shop") {
        state.cart.forEach((item) => {
          const product = findProduct(item.productId);
          if (product) item.kitPrice = product.price;
          repriceLine(item);
        });
        saveBag();
        if (state.view === "shop") renderShop();
        if (state.view === "browse") renderBrowse();
        if (state.view === "home") renderHome();
        paintBagCount();
      }
    }
  } catch { /* shop still uses season prices */ }
}
function isBrand(product) {
  return product?.kind === "brand" || product?.group === "brand";
}
function brandUnitPrice(qty) {
  const n = Math.max(1, Number(qty) || 1);
  if (n >= 25) return BRAND_BULK_25;
  if (n >= 10) return BRAND_BULK_10;
  return BRAND_PRICE;
}
function bulkQtyOptions(selected) {
  return [1, 5, 10, 15, 20, 25, 50, 100].map((n) => {
    const unit = brandUnitPrice(n);
    const label = n === 1 ? `1 tee · ${money(unit)}` : `${n} tees · ${money(unit)} each`;
    return `<option value="${n}" ${Number(selected) === n ? "selected" : ""}>${label}</option>`;
  }).join("");
}
function canPrint(product) {
  if (product?.group === "retro") return RETRO_PRINTABLE.has(product.retroCut);
  return product && (product.kind === "tshirt" || product.kind === "jersey" || product.kind === "gk" || isBrand(product));
}
function clubKey(product) {
  if (!product) return "";
  if (CLUB_LEAGUE[product.id]) return product.id;
  if (typeof parentClubId === "function") {
    const parent = parentClubId(product);
    if (CLUB_LEAGUE[parent]) return parent;
  }
  const match = PRODUCTS.find((p) => (p.kind === "tshirt" || p.kind === "jersey") && p.team === product.team && CLUB_LEAGUE[p.id]);
  return match ? match.id : product.id;
}
function leagueOf(product) {
  return CLUB_LEAGUE[clubKey(product)] || "";
}
function leagueById(id) {
  return LEAGUES.find((row) => row.id === id);
}
function clubsForLeague(leagueId) {
  const map = new Map();
  PRODUCTS.forEach((product) => {
    if (leagueOf(product) !== leagueId) return;
    if (product.kind !== "tshirt" && product.kind !== "jersey") return;
    const id = clubKey(product);
    if (map.has(id)) return;
    map.set(id, { id, team: product.team, image: product.image, productId: product.id, league: leagueId, crest: product.crest, color: product.colors[0]?.base || "#111" });
  });
  return [...map.values()];
}
function clubMeta(clubId) {
  const product = PRODUCTS.find((p) => clubKey(p) === clubId && (p.kind === "tshirt" || p.kind === "jersey"))
    || PRODUCTS.find((p) => clubKey(p) === clubId);
  if (!product) return null;
  return { id: clubId, team: product.team, image: product.image, productId: product.id, league: leagueOf(product), crest: product.crest, color: product.colors[0]?.base || "#111" };
}
function badgeById(id) {
  return BADGES.find((badge) => badge.id === id) || BADGES[0];
}
function badgePriceOf(id) {
  return badgeById(id).price || 0;
}
function badgesFor(product) {
  const id = clubKey(product);
  const allowed = CLUB_BADGES[id] || [];
  return BADGES.filter((badge) => badge.id === "none" || allowed.includes(badge.id));
}
function selectedBadges(design = state.design) {
  const ids = Array.isArray(design?.badgeIds) && design.badgeIds.length
    ? design.badgeIds
    : (design?.badgeId && design.badgeId !== "none" ? [design.badgeId] : []);
  return [...new Set(ids.filter((id) => id && id !== "none"))];
}
function syncBadges(product) {
  const allowed = new Set(badgesFor(product).map((badge) => badge.id));
  const ids = selectedBadges().filter((id) => allowed.has(id));
  state.design.badgeIds = ids;
  state.design.badgeId = ids[0] || "none";
  return ids;
}
function badgeFeeOf(ids) {
  return ids.reduce((sum, id) => sum + badgePriceOf(id), 0);
}
function besideHtml(ids) {
  const ordered = [...ids].sort((a, b) => BADGES.findIndex((badge) => badge.id === a) - BADGES.findIndex((badge) => badge.id === b));
  const marks = ordered.map((id) => {
    const badge = badgeById(id);
    if (!badge.mark) return "";
    return `<img class="${badge.wide ? "is-wide" : ""}" src="${assetUrl(badge.mark)}" alt="${badge.name}">`;
  }).join("");
  return marks ? `<div class="beside-badges">${marks}</div>` : "";
}
function mountBeside(root) {
  if (!root) return;
  root.querySelector(":scope > .beside-badges")?.remove();
  const html = besideHtml(selectedBadges());
  if (html) root.insertAdjacentHTML("beforeend", html);
}
function badgeHtml(badgeId) {
  const badge = badgeById(badgeId);
  if (!badge.mark) return "";
  const spot = badge.spot || "sleeve";
  return `<span class="kit-badge is-${spot}"><img src="${assetUrl(badge.mark)}" alt="${badge.name}"></span>`;
}
function canFollow(product) {
  return Boolean(CLUB_LEAGUE[clubKey(product)]);
}
function isFav(clubId) {
  return state.favs.includes(clubId);
}
function heartSvg() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6 10.7 19.4C5.4 14.7 2 11.6 2 8.5 2 6 4 4 6.5 4c1.5 0 3 .7 3.9 1.8C11.3 4.7 12.8 4 14.3 4 16.8 4 18.8 6 18.8 8.5c0 3.1-3.4 6.2-8.7 10.9L12 20.6z"/></svg>`;
}
function favButton(clubId, team) {
  if (!clubId || !CLUB_LEAGUE[clubId]) return "";
  const on = isFav(clubId);
  return `<button type="button" class="fav-btn" data-fav="${clubId}" aria-pressed="${on}" aria-label="${on ? `Remove ${team} from favourites` : `Add ${team} to favourites`}">${heartSvg()}</button>`;
}
function updatesFor(clubId) {
  return CLUB_UPDATES[clubId] || [{ date: "Soon", text: "We’ll ping you when the next kit lands in Meru." }];
}
function color(id, label, base, accent, pattern, neck, number, image) {
  return { id, label, base, accent, pattern, neck, number, image: image || "" };
}
function defaultDesign() {
  const first = PRODUCTS[0].colors[0];
  return {
    productId: PRODUCTS[0].id,
    garment: "football",
    pattern: first.pattern,
    neck: first.neck,
    base: first.base,
    accent: first.accent,
    name: "",
    number: "",
    size: "M",
    gender: "men",
    age: "adult",
    qty: 1,
    colorId: first.id,
    crest: PRODUCTS[0].crest,
    templateId: templateForProduct(PRODUCTS[0]).id,
    badgeId: "none",
    badgeIds: [],
  };
}
function migrateCart(items) {
  return (items || []).map((item) => {
    const product = PRODUCTS.find((row) => row.id === item.productId);
    const printName = item.printName || "";
    const number = item.number || item.preview?.number || "";
    let kitPrice = item.kitPrice;
    if (product) kitPrice = isBrand(product) ? brandUnitPrice(item.qty || 1) : product.price;
    else if (kitPrice === 4500) kitPrice = BASE_PRICE;
    kitPrice = kitPrice || BASE_PRICE;
    const print = printCost(printName, number);
    return {
      gender: "men",
      age: "adult",
      colorLabel: "Home",
      ...item,
      printName,
      number,
      letters: lettersOf(printName),
      digits: digitsOf(number),
      print,
      kitPrice,
      price: kitPrice + print + (item.badgePrice || 0),
    };
  });
}

function parseHex(hex) {
  const raw = String(hex || "#141414").replace("#", "");
  const n = raw.length === 3 ? raw.split("").map((ch) => ch + ch).join("") : raw;
  return {
    r: parseInt(n.slice(0, 2), 16) || 0,
    g: parseInt(n.slice(2, 4), 16) || 0,
    b: parseInt(n.slice(4, 6), 16) || 0,
  };
}
function lumOf(hex) {
  const { r, g, b } = parseHex(hex);
  return (r * 299 + g * 587 + b * 114) / 1000;
}
function hueOf(hex) {
  const { r, g, b } = parseHex(hex);
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  if (!d) return 0;
  let h = 0;
  if (max === rr) h = ((gg - bb) / d) % 6;
  else if (max === gg) h = (bb - rr) / d + 2;
  else h = (rr - gg) / d + 4;
  return (h * 60 + 360) % 360;
}
function satOf(hex) {
  const { r, g, b } = parseHex(hex);
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  if (max === min) return 0;
  const l = (max + min) / 2;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}
function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}
function contrast(hex) {
  return lumOf(hex) > 168 ? "#111111" : "#f7f7f7";
}
function photoFilter(fromHex, toHex) {
  return tintAttrs(fromHex, toHex).filter;
}
function tintAttrs(fromHex, toHex) {
  if (!fromHex || !toHex || hexEq(fromHex, toHex)) {
    return { filter: "none" };
  }
  const fromLum = lumOf(fromHex);
  const toLum = lumOf(toHex);
  const fromSat = satOf(fromHex);
  const toSat = satOf(toHex);
  if (toLum > 210 && toSat < 0.25) {
    return { filter: "grayscale(1) brightness(3.05) contrast(0.72)" };
  }
  if (toLum < 45) {
    return { filter: "grayscale(1) brightness(0.42) contrast(1.12)" };
  }
  if (fromSat < 0.12 || fromLum > 215) {
    return { filter: `sepia(1) saturate(${clamp(2 + toSat * 5, 2, 8).toFixed(2)}) hue-rotate(${Math.round(hueOf(toHex) - 40)}deg) brightness(${clamp(0.55 + toLum / 500, 0.5, 1.2).toFixed(2)})` };
  }
  const hueShift = Math.round(hueOf(toHex) - hueOf(fromHex));
  const bright = clamp(toLum / Math.max(fromLum, 8), 0.45, 1.7);
  const sat = clamp((toSat + 0.18) / Math.max(fromSat, 0.18), 0.5, 2.2);
  return { filter: `hue-rotate(${hueShift}deg) saturate(${sat.toFixed(2)}) brightness(${bright.toFixed(2)})` };
}
function hexEq(a, b) {
  return String(a || "").replace("#", "").toLowerCase() === String(b || "").replace("#", "").toLowerCase();
}

const VERIFIED_CLUBS = new Set(["real-madrid", "barcelona", "man-utd", "man-city", "arsenal", "liverpool", "chelsea", "psg", "bayern", "juventus", "ac-milan", "inter"]);
const CATALOG_SEASONS = ["24/25", "25/26", "26/27"];
const CATALOG_FEED = {
  "real-madrid|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133738-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "real-madrid|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/xzjfda-133738-Jersey.png", apiSeason: "2019-2020", type: "2nd" },
  "barcelona|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133739-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "barcelona|20/21|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/93bmu61614946524.png", apiSeason: "2020-2021", type: "1st" },
  "man-utd|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133612-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "man-utd|18/19|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2017-133612-Jersey.png", apiSeason: "2018-2019", type: "1st" },
  "man-city|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133613-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "man-city|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/abkumf1587053604.png", apiSeason: "2019-2020", type: "2nd" },
  "arsenal|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133604-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "arsenal|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/svssgp1586874381.png", apiSeason: "2019-2020", type: "2nd" },
  "liverpool|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133602-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "liverpool|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/ixz23v1586814785.png", apiSeason: "2019-2020", type: "2nd" },
  "chelsea|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133610-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "chelsea|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/hcq0231587040325.png", apiSeason: "2019-2020", type: "2nd" },
  "psg|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133714-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "psg|20/21|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/59nm541613402518.png", apiSeason: "2020-2021", type: "1st" },
  "juventus|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133676-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "juventus|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/1yctl81586985025.png", apiSeason: "2019-2020", type: "2nd" },
  "ac-milan|19/20|home": { front: "https://r2.thesportsdb.com/images/media/team/equipment/2019-133667-Jersey.png", apiSeason: "2019-2020", type: "1st" },
  "ac-milan|19/20|away": { front: "https://r2.thesportsdb.com/images/media/team/equipment/ionst91598887230.png", apiSeason: "2019-2020", type: "2nd" },
};

function isInventedFile(url) {
  return typeof url === "string" && /images\/jerseys\/[^/]+$/.test(url);
}
const SHOP_PHOTOS = {
  "chelsea|25/26|home|front": {
    src: "images/jerseys/premier-league/chelsea/2025-26-home-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea 25/26 home shirt.",
  },
  "chelsea|25/26|away|front": {
    src: "images/jerseys/premier-league/chelsea/2025-26-away-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea 25/26 away shirt.",
  },
  "chelsea|25/26|third|front": {
    src: "images/jerseys/premier-league/chelsea/2025-26-third-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea 25/26 third shirt. The Club World Cup patch is printed on this shirt.",
  },
  "chelsea-gk|26/27|home|front": {
    src: "images/jerseys/premier-league/chelsea/2026-27-gk-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea 26/27 goalkeeper shirt.",
  },
  "chelsea|26/27|home|front": {
    src: "images/jerseys/premier-league/chelsea/2026-27-home-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea 26/27 home shirt.",
  },
  "chelsea|26/27|home|back": {
    src: "images/jerseys/premier-league/chelsea/2026-27-home-back.jpg",
    source: "shop",
    note: "Back photo supplied for the Chelsea 26/27 home shirt.",
  },
  "chelsea|25/26|away|back": {
    src: "images/jerseys/premier-league/chelsea/2026-27-away-back.png",
    source: "shop",
    note: "Back photo supplied for the Chelsea away shirt.",
  },
  "chelsea|26/27|away|front": {
    src: "images/jerseys/premier-league/chelsea/2025-26-away-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea away shirt.",
  },
  "chelsea|26/27|away|back": {
    src: "images/jerseys/premier-league/chelsea/2026-27-away-back.png",
    source: "shop",
    note: "Back photo supplied for the Chelsea away shirt.",
  },
  "chelsea|25/26|third|back": {
    src: "images/jerseys/premier-league/chelsea/2026-27-third-back.png",
    source: "shop",
    light: true,
    note: "Back photo supplied for the Chelsea third shirt.",
  },
  "chelsea|26/27|third|front": {
    src: "images/jerseys/premier-league/chelsea/2025-26-third-front.png",
    source: "shop",
    note: "Front photo supplied for the Chelsea third shirt. The Club World Cup patch is printed on this shirt.",
  },
  "chelsea|26/27|third|back": {
    src: "images/jerseys/premier-league/chelsea/2026-27-third-back.png",
    source: "shop",
    light: true,
    note: "Back photo supplied for the Chelsea third shirt.",
  },
  "man-utd|26/27|home|front": {
    src: "images/jerseys/premier-league/manchester-united/2026-27-home-front.png",
    source: "shop",
    note: "Front photo supplied for the Manchester United 26/27 home shirt.",
  },
  "man-utd|26/27|home|back": {
    src: "images/jerseys/premier-league/manchester-united/2026-27-home-back.png",
    source: "shop",
    note: "Back photo supplied for the Manchester United 26/27 home shirt.",
  },
  "man-utd|26/27|away|front": {
    src: "images/jerseys/premier-league/manchester-united/2026-27-away-front.png",
    source: "shop",
    note: "Front photo supplied for the Manchester United 26/27 away shirt.",
  },
  "man-utd|26/27|away|back": {
    src: "images/jerseys/premier-league/manchester-united/2026-27-away-back.png",
    source: "shop",
    note: "Back photo supplied for the Manchester United 26/27 away shirt.",
  },
  "man-utd|26/27|third|front": {
    src: "images/jerseys/premier-league/manchester-united/2026-27-third-front.png",
    source: "shop",
    note: "Front photo supplied for the Manchester United 26/27 third shirt.",
  },
  "man-utd|26/27|third|back": {
    src: "images/jerseys/premier-league/manchester-united/2026-27-third-back.png",
    source: "shop",
    note: "Back photo supplied for the Manchester United 26/27 third shirt.",
  },
  "kenya|26/27|home|front": {
    src: "images/jerseys/international/kenya/home.png",
    source: "shop",
    note: "Harambee Stars home green with Federation crest.",
  },
  "kenya|26/27|away|front": {
    src: "images/jerseys/international/kenya/away.png",
    source: "shop",
    note: "Harambee Stars away white.",
  },
  "kenya|26/27|third|front": {
    src: "images/jerseys/international/kenya/third.png",
    source: "shop",
    note: "Harambee Stars third orange.",
  },
  "kenya-rugby|26/27|home|front": {
    src: "images/jerseys/kenya-rugby/home.png",
    source: "shop",
    note: "Kenya Rugby Union World Cup Sevens home.",
  },
  "kenya-rugby|26/27|away|front": {
    src: "images/jerseys/kenya-rugby/away.png",
    source: "shop",
    note: "Kenya Rugby Union SportPesa away.",
  },
  "kenya-rugby|26/27|third|front": {
    src: "images/jerseys/kenya-rugby/third.png",
    source: "shop",
    note: "Kenya Rugby Union white geometric shirt.",
  },
  "springboks|26/27|home|front": { src: "images/jerseys/rugby/springboks/home.png", source: "shop", note: "Springboks home green." },
  "all-blacks|26/27|home|front": { src: "images/jerseys/rugby/all-blacks/home.png", source: "shop", note: "New Zealand rugby home." },
  "england-rugby|26/27|home|front": { src: "images/jerseys/rugby/england-rugby/home.png", source: "shop", note: "England Rugby home white." },
  "ireland-rugby|26/27|home|front": { src: "images/jerseys/rugby/ireland-rugby/home.png", source: "shop", note: "Ireland Rugby home green." },
  "wales-rugby|26/27|home|front": { src: "images/jerseys/rugby/wales-rugby/home.png", source: "shop", note: "Wales Rugby home red." },
  "wallabies|26/27|home|front": { src: "images/jerseys/rugby/wallabies/home.png", source: "shop", note: "Wallabies home gold." },
  "france-rugby|26/27|home|front": { src: "images/jerseys/rugby/france-rugby/home.png", source: "shop", note: "France Rugby home blue." },
  "scotland-rugby|26/27|home|front": { src: "images/jerseys/rugby/scotland-rugby/home.png", source: "shop", note: "Scotland Rugby sevens navy." },
  "pumas|26/27|home|front": { src: "images/jerseys/rugby/pumas/home.png", source: "shop", note: "Argentina Pumas home hoops." },
  "fiji-rugby|26/27|home|front": { src: "images/jerseys/rugby/fiji-rugby/home.png", source: "shop", note: "Fiji Rugby home black." },
  "leinster|26/27|home|front": { src: "images/jerseys/rugby/leinster/home.png", source: "shop", note: "Leinster home blue." },
  "munster|26/27|home|front": { src: "images/jerseys/rugby/munster/home.png", source: "shop", note: "Munster home red." },
  "stormers|26/27|home|front": { src: "images/jerseys/rugby/stormers/home.png", source: "shop", note: "Stormers home blue." },
  "crusaders|26/27|home|front": { src: "images/jerseys/rugby/crusaders/home.png", source: "shop", note: "Crusaders home teal." },
  "harlequins|26/27|home|front": { src: "images/jerseys/rugby/harlequins/home.png", source: "shop", note: "Harlequins quarters." },
  "sharks|26/27|home|front": { src: "images/jerseys/rugby/sharks/home.png", source: "shop", note: "Sharks home black." },
  "saracens|26/27|home|front": { src: "images/jerseys/rugby/saracens/home.png", source: "shop", note: "Saracens home black." },
  "leicester-tigers|26/27|home|front": { src: "images/jerseys/rugby/leicester-tigers/home.png", source: "shop", note: "Leicester Tigers home hoops." },
  "bulls|26/27|home|front": { src: "images/jerseys/rugby/bulls/home.png", source: "shop", note: "Bulls home blue." },
  "inter-miami|26/27|home|front": {
    src: "images/jerseys/clubs/inter-miami/home-front.png",
    source: "shop",
    note: "Inter Miami home pink front with crest and crown.",
  },
  "inter-miami|26/27|home|back": {
    src: "images/jerseys/clubs/inter-miami/home-back.png",
    source: "shop",
    note: "Inter Miami home pink back. Freedom to Dream on the collar.",
  },
  "liverpool|26/27|home|front": { src: "images/jerseys/clubs/liverpool/home.png", source: "shop", note: "Liverpool 26/27 home." },
  "liverpool|26/27|away|front": { src: "images/jerseys/clubs/liverpool/away.png", source: "shop", note: "Liverpool 26/27 away." },
  "liverpool|26/27|third|front": { src: "images/jerseys/clubs/liverpool/third.png", source: "shop", note: "Liverpool 26/27 third." },
  "arsenal|26/27|home|front": { src: "images/jerseys/clubs/arsenal/home.png", source: "shop", note: "Arsenal 26/27 home." },
  "arsenal|26/27|away|front": { src: "images/jerseys/clubs/arsenal/away.png", source: "shop", note: "Arsenal 26/27 away." },
  "arsenal|26/27|third|front": { src: "images/jerseys/clubs/arsenal/third.png", source: "shop", note: "Arsenal 26/27 third." },
  "man-city|26/27|home|front": { src: "images/jerseys/clubs/man-city/home.png", source: "shop", note: "Man City 26/27 home." },
  "man-city|26/27|away|front": { src: "images/jerseys/clubs/man-city/away.png", source: "shop", note: "Man City 26/27 away." },
  "man-city|26/27|third|front": { src: "images/jerseys/clubs/man-city/third.png", source: "shop", note: "Man City 26/27 third." },
  "tottenham|26/27|home|front": { src: "images/jerseys/clubs/tottenham/home.png", source: "shop", note: "Tottenham 26/27 home." },
  "tottenham|26/27|away|front": { src: "images/jerseys/clubs/tottenham/away.png", source: "shop", note: "Tottenham 26/27 away." },
  "tottenham|26/27|third|front": { src: "images/jerseys/clubs/tottenham/third.png", source: "shop", note: "Tottenham 26/27 third." },
  "newcastle|26/27|home|front": { src: "images/jerseys/clubs/newcastle/home.png", source: "shop", note: "Newcastle 26/27 home." },
  "newcastle|26/27|away|front": { src: "images/jerseys/clubs/newcastle/away.png", source: "shop", note: "Newcastle 26/27 away." },
  "newcastle|26/27|third|front": { src: "images/jerseys/clubs/newcastle/third.png", source: "shop", note: "Newcastle 26/27 third." },
  "barcelona|26/27|home|front": { src: "images/jerseys/clubs/barcelona/home.png", source: "shop", note: "Barcelona 26/27 home." },
  "barcelona|26/27|away|front": { src: "images/jerseys/clubs/barcelona/away.png", source: "shop", note: "Barcelona 26/27 away." },
  "barcelona|26/27|third|front": { src: "images/jerseys/clubs/barcelona/third.png", source: "shop", note: "Barcelona 26/27 third." },
  "inter|26/27|home|front": { src: "images/jerseys/clubs/inter/home.png", source: "shop", note: "Inter 26/27 home." },
  "inter|26/27|away|front": { src: "images/jerseys/clubs/inter/away.png", source: "shop", note: "Inter 26/27 away." },
  "inter|26/27|third|front": { src: "images/jerseys/clubs/inter/third.png", source: "shop", note: "Inter 26/27 third." },
  "al-nassr|26/27|home|front": { src: "images/jerseys/clubs/al-nassr/home.png", source: "shop", note: "Al Nassr 26/27 home." },
  "al-nassr|26/27|away|front": { src: "images/jerseys/clubs/al-nassr/away.png", source: "shop", note: "Al Nassr 26/27 away." },
  "juventus|26/27|home|front": { src: "images/jerseys/clubs/juventus/home.png", source: "shop", note: "Juventus 26/27 home." },
  "juventus|26/27|away|front": { src: "images/jerseys/clubs/juventus/away.png", source: "shop", note: "Juventus 26/27 away." },
  "psg|26/27|home|front": { src: "images/jerseys/clubs/psg/home.png", source: "shop", note: "PSG 26/27 home." },
  "psg|26/27|away|front": { src: "images/jerseys/clubs/psg/away.png", source: "shop", note: "PSG 26/27 away." },
  "ac-milan|26/27|home|front": { src: "images/jerseys/clubs/ac-milan/home.png", source: "shop", note: "AC Milan 26/27 home." },
  "ac-milan|26/27|away|front": { src: "images/jerseys/clubs/ac-milan/away.png", source: "shop", note: "AC Milan 26/27 away." },
  "bayern|26/27|home|front": { src: "images/jerseys/clubs/bayern/home.png", source: "shop", note: "Bayern 26/27 home." },
  "dortmund|26/27|home|front": { src: "images/jerseys/clubs/dortmund/home.png", source: "shop", note: "Dortmund 26/27 home." },
  "atletico|26/27|home|front": { src: "images/jerseys/clubs/atletico/home.png", source: "shop", note: "Atlético 26/27 home." },
  "napoli|26/27|home|front": { src: "images/jerseys/clubs/napoli/home.png", source: "shop", note: "Napoli 26/27 home." },
  "roma|26/27|home|front": { src: "images/jerseys/clubs/roma/home.png", source: "shop", note: "Roma 26/27 home." },
  "aston-villa|26/27|home|front": { src: "images/jerseys/clubs/aston-villa/home.png", source: "shop", note: "Aston Villa 26/27 home." },
  "crystal-palace|26/27|home|front": { src: "images/jerseys/clubs/crystal-palace/home.png", source: "shop", note: "Crystal Palace 26/27 home." },
  "everton|26/27|home|front": { src: "images/jerseys/clubs/everton/home.png", source: "shop", note: "Everton 26/27 home." },
  "leeds|26/27|home|front": { src: "images/jerseys/clubs/leeds/home.png", source: "shop", note: "Leeds 26/27 home." },
  "forest|26/27|home|front": { src: "images/jerseys/clubs/forest/home.png", source: "shop", note: "Nottingham Forest 26/27 home." },
  "fulham|26/27|home|front": { src: "images/jerseys/clubs/fulham/home.png", source: "shop", note: "Fulham 26/27 home." },
  "brentford|26/27|home|front": { src: "images/jerseys/clubs/brentford/home.png", source: "shop", note: "Brentford 26/27 home." },
  "brighton|26/27|home|front": { src: "images/jerseys/clubs/brighton/home.png", source: "shop", note: "Brighton 26/27 home." },
  "bournemouth|26/27|home|front": { src: "images/jerseys/clubs/bournemouth/home.png", source: "shop", note: "Bournemouth 26/27 home." },
  "sunderland|26/27|home|front": { src: "images/jerseys/clubs/sunderland/home.png", source: "shop", note: "Sunderland 26/27 home." },
};
function loadKitPhotos() {
  return loadJson("nizu-kit-photos", {});
}
function saveKitPhotos(photos) {
  localStorage.setItem("nizu-kit-photos", JSON.stringify(photos));
}
function photoKey(club, season, slot, side) {
  return `${club}|${season}|${slot}|${side}`;
}
function feedRecord(club, season, slot) {
  return CATALOG_FEED[`${club}|${season}|${slot}`] || null;
}
function seasonsFor(product) {
  if (product?.kind === "gk") return [product.season];
  if (product?.group === "retro") return [product.season];
  const club = clubKey(product);
  if (!VERIFIED_CLUBS.has(club)) return [product.season];
  const extra = Object.keys(CATALOG_FEED)
    .filter((key) => key.startsWith(`${club}|`))
    .map((key) => key.split("|")[1]);
  return [...new Set([...extra, ...CATALOG_SEASONS])];
}
function photoRecord(product, season, slot, side) {
  if (product?.id) {
    const ownSaved = loadKitPhotos()[photoKey(product.id, season, slot, side)];
    if (ownSaved?.src && !isInventedFile(ownSaved.src)) return ownSaved;
    const ownShop = SHOP_PHOTOS[photoKey(product.id, season, slot, side)];
    if (ownShop?.src && !isInventedFile(ownShop.src)) return ownShop;
  }
  if (product?.kind === "gk") return null;
  const club = clubKey(product);
  const saved = loadKitPhotos()[photoKey(club, season, slot, side)];
  if (saved?.src && !isInventedFile(saved.src)) return saved;
  const shop = SHOP_PHOTOS[photoKey(club, season, slot, side)];
  if (shop?.src && !isInventedFile(shop.src)) return shop;
  if (side === "front") {
    const feed = feedRecord(club, season, slot);
    if (feed?.front) return { src: feed.front, source: "TheSportsDB", note: `${feed.apiSeason} ${feed.type} equipment record. Not labelled an official manufacturer photo.` };
  }
  return null;
}
function activeSeason(product) {
  const seasons = seasonsFor(product);
  const want = state.design?.catalogSeason;
  return seasons.includes(want) ? want : (seasons.includes(product.season) ? product.season : seasons[0]);
}
function listingCopy(product, season, slot) {
  const record = photoRecord(product, season, slot, "front");
  const back = photoRecord(product, season, slot, "back");
  const sizes = sizesFor("adult").join(", ");
  const price = `Shop price ${money(product.price || BASE_PRICE)}. Adult sizes ${sizes}.`;
  if (!VERIFIED_CLUBS.has(clubKey(product)) && product.group !== "retro") {
    return price;
  }
  const shot = record
    ? (record.source === "admin"
      ? `Front photo was uploaded by the shop. ${record.note || "Not labelled official."}`
      : record.source === "shop"
        ? `${record.note} Not labelled an official manufacturer photo.`
        : `Front image is from TheSportsDB (${record.note || "equipment record"}).`)
    : "No verified product photo is on file, so no shirt image is shown.";
  const backNote = back ? "A back photo is on file." : "No back photo is on file.";
  return `${product.team} ${slot || "home"} ${season}. ${shot} ${backNote} ${price}`;
}
function cardSeason(product) {
  const seasons = seasonsFor(product);
  const want = state.cardSeason?.[product.id];
  if (seasons.includes(want)) return want;
  return seasons.includes(product.season) ? product.season : seasons[0];
}
function shotFor(product, season, slot, className = "") {
  let record = photoRecord(product, season, slot, "front");
  let side = slot;
  if (!record?.src || isInventedFile(record.src)) {
    const back = photoRecord(product, season, slot, "back");
    if (back?.src && !isInventedFile(back.src)) {
      record = back;
      side = `${slot} back`;
    }
  }
  if (!record?.src || isInventedFile(record.src)) {
    if (product.image && !isInventedFile(product.image)) {
      return `<img class="${className}" src="${assetUrl(product.image)}" alt="${product.name}" loading="lazy">`;
    }
    return noPhotoBox(className);
  }
  return `<img class="${className}" src="${assetUrl(record.src)}" alt="${product.name} ${season} ${side}" loading="lazy">`;
}
function noPhotoBox(className = "") {
  return `<div class="no-photo ${className}"><span>Photo not on file</span><em>No verified image</em></div>`;
}
function applyVerifiedPolicy() {
  PRODUCTS.forEach((product) => {
    product.verifiedOnly = false;
  });
}

function kitStillInfo(product, color) {
  const season = activeSeason(product);
  const slot = color?.id || "home";
  if (isBrand(product) && product.image) {
    return { src: product.image, fromHex: "#141414", dedicated: false };
  }
  if (product?.verifiedOnly || VERIFIED_CLUBS.has(clubKey(product))) {
    const record = photoRecord(product, season, slot, "front");
    return { src: record?.src || "", fromHex: color?.base, dedicated: true, record };
  }
  const clubId = typeof parentClubId === "function" ? parentClubId(product) : product.id;
  const entry = (typeof KIT_STILLS === "object" && slot !== "home") ? KIT_STILLS[`${clubId}|${slot}`] : null;
  if (entry?.src && !isInventedFile(entry.src)) return { src: entry.src, fromHex: entry.base, dedicated: true };
  if (color?.image && !isInventedFile(color.image)) return { src: color.image, fromHex: color.stillBase || color.base, dedicated: true };
  if (slot !== "home" && color?.photo && !isInventedFile(color.photo)) return { src: color.photo, fromHex: color.base, dedicated: true };
  if (product.image && !isInventedFile(product.image)) {
    return { src: product.image, fromHex: product.colors?.[0]?.base || "#141414", dedicated: false };
  }
  return { src: "", fromHex: product.colors?.[0]?.base || "#141414", dedicated: true };
}

const ASSET_V = "55";
function assetUrl(url) {
  if (!url) return url;
  if (url.startsWith("data:") || url.startsWith("blob:") || /^https?:/i.test(url) || url.startsWith("/")) return url;
  const rooted = document.body?.dataset.desk && !url.startsWith("../") ? `../${url}` : url;
  return `${rooted}${rooted.includes("?") ? "&" : "?"}v=${ASSET_V}`;
}
function mpesaLogo(extra = "") {
  return `<img class="mpesa-mark${extra ? ` ${extra}` : ""}" src="${assetUrl("images/mpesa-logo.png")}" alt="M-PESA" decoding="async">`;
}

function tintedShot(product, toHex, extras = {}) {
  const src = extras.src || product.image;
  const fromHex = extras.fromHex || product.colors[0].base;
  const skip = extras.skipTint || hexEq(fromHex, toHex);
  const filter = skip ? "none" : tintAttrs(fromHex, toHex).filter;
  return `<div class="tinted-shot">
    ${productShot(product, extras.imgClass || "", filter, src)}
    ${extras.overlay || ""}
  </div>`;
}

function sportOf(product) {
  if (product?.sport === "basketball") return "basketball";
  if (isBrand(product) || product?.sport === "brand") return "brand";
  return "football";
}
function templatesFor(product) {
  const sport = sportOf(product);
  return TEMPLATES.filter((t) => t.sport === sport);
}
function templateOf(id, product) {
  const list = templatesFor(product);
  return list.find((t) => t.id === id) || list.find((t) => t.season === product?.season) || list[0];
}
function templateForProduct(product) {
  return templateOf(null, product);
}

function jerseySVG(opts) {
  const {
    base = "#141414",
    accent = "#e5ff4d",
    pattern = "solid",
    neck = "v",
    garment = "football",
    name = "",
    number = "",
    side = "front",
    crest = "N",
    className = "jersey-svg",
    template,
    frontNumber = false,
    kitBody = "",
  } = opts;
  const layout = template || TEMPLATES[1];
  const id = `j${++svgCount}`;
  const ink = contrast(base);
  const hoop = contrast(accent);
  const basketball = garment === "basketball";
  const body = basketball
    ? "M70 46 C88 32 112 32 130 46 L154 70 L148 102 L146 208 C120 222 80 222 54 208 L52 102 L46 70 Z"
    : "M68 44 C88 30 112 30 132 44 L150 58 L192 82 L178 122 L150 104 L148 208 C120 222 80 222 52 208 L50 104 L22 122 L8 82 L50 58 Z";
  const sleeveTrim = basketball ? "" : `
    <path d="M50 58 L8 82 L14 100 L52 82 Z" fill="${accent}" opacity="0.95"/>
    <path d="M150 58 L192 82 L186 100 L148 82 Z" fill="${accent}" opacity="0.95"/>`;
  const collarFront = neck === "crew"
    ? `<path d="M78 42 C92 54 108 54 122 42 L114 58 C106 66 94 66 86 58 Z" fill="${accent}"/>`
    : `<path d="M78 42 L100 72 L122 42 L112 58 L100 70 L88 58 Z" fill="${accent}"/>`;
  const collarBack = `<path d="M80 48 C92 64 108 64 120 48 L112 62 C106 70 94 70 88 62 Z" fill="${accent}"/><path d="M88 62 C96 72 104 72 112 62" fill="none" stroke="${ink}" stroke-width="1.2" opacity="0.35"/>`;
  const collar = side === "back" ? collarBack : collarFront;
  const stripes = `
    <g clip-path="url(#${id}-body)">
      <rect x="52" y="30" width="16" height="200" fill="${accent}"/>
      <rect x="84" y="30" width="16" height="200" fill="${accent}"/>
      <rect x="116" y="30" width="16" height="200" fill="${accent}"/>
      <rect x="148" y="30" width="16" height="200" fill="${accent}"/>
    </g>`;
  const panels = `
    <g clip-path="url(#${id}-body)">
      <path d="M100 48 L148 210 L100 222 L52 210 Z" fill="${accent}" opacity="0.92"/>
    </g>`;
  const hoops = `
    <g clip-path="url(#${id}-body)">
      <rect x="20" y="78" width="160" height="16" fill="${accent}"/>
      <rect x="20" y="110" width="160" height="16" fill="${accent}"/>
      <rect x="20" y="142" width="160" height="16" fill="${accent}"/>
      <rect x="20" y="174" width="160" height="16" fill="${accent}"/>
    </g>`;
  const fill = kitBody ? "" : pattern === "stripes" ? stripes : pattern === "panels" ? panels : pattern === "hoops" ? hoops : "";
  const kitOverlay = kitBody && side === "front"
    ? `<g clip-path="url(#${id}-body)"><image href="${escapeXml(kitBody)}" xlink:href="${escapeXml(kitBody)}" x="50" y="40" width="100" height="172" preserveAspectRatio="none" opacity="0.95" referrerpolicy="no-referrer"/></g>`
    : "";
  const printFill = Math.abs(lumOf(accent) - lumOf(base)) > 70 ? accent : (pattern === "panels" ? hoop : ink);
  const shade = side === "back"
    ? `<path d="${body}" fill="rgba(0,0,0,0.10)"/>`
    : "";
  const displayName = String(name || "").trim().toUpperCase();
  const nameChars = displayName.replace(/\s/g, "").length;
  const nameSize = nameChars > 11 ? 12 : nameChars > 8 ? 14 : Math.max(layout.nameSize, 16);
  const nameTrack = nameChars > 10 ? 0.6 : nameChars > 7 ? 1.4 : layout.tracking;
  let marks = "";
  if (side === "back") {
    if (displayName) {
      const arcId = `${id}-name-arc`;
      const nameLen = Math.max(40, Math.min(84, displayName.length * 6.2));
      marks += `<path id="${arcId}" d="M 62 ${layout.nameY} Q 100 ${layout.nameY - 10} 138 ${layout.nameY}" fill="none"/>`;
      marks += `<text font-family="Barlow Condensed, Arial Narrow, Impact, sans-serif" font-size="${nameSize}" font-weight="800" letter-spacing="${nameTrack}" fill="${printFill}"><textPath href="#${arcId}" startOffset="50%" text-anchor="middle" lengthAdjust="spacingAndGlyphs" textLength="${nameLen}">${escapeXml(displayName)}</textPath></text>`;
    }
    if (number) {
      marks += `<text x="100" y="${layout.numberY}" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, Impact, sans-serif" font-size="${layout.numberSize}" font-weight="800" fill="${printFill}" letter-spacing="2">${escapeXml(number)}</text>`;
    }
  } else if (number && (frontNumber || layout.frontNumber)) {
    marks += `<text x="100" y="${basketball ? 148 : 142}" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, Impact, sans-serif" font-size="${basketball ? 56 : 42}" font-weight="800" fill="${printFill}" letter-spacing="1">${escapeXml(number)}</text>`;
  }
  const badge = side === "front" && !kitBody
    ? `<circle cx="78" cy="86" r="11" fill="${accent}"/><text x="78" y="90" text-anchor="middle" font-size="7" font-family="Barlow Condensed, sans-serif" font-weight="700" fill="${contrast(accent)}">${escapeXml(crest)}</text>`
    : "";

  return `<svg class="${className}" viewBox="0 0 200 240" aria-hidden="true">
    <defs><clipPath id="${id}-body"><path d="${body}"/></clipPath></defs>
    <path d="${body}" fill="${base}" stroke="rgba(0,0,0,0.18)" stroke-width="1.5"/>
    ${fill}${kitOverlay}${sleeveTrim}${collar}${shade}
    <path d="${body}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
    <g clip-path="url(#${id}-body)">${badge}${marks}</g>
  </svg>`;
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

function findProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}
function activeColors(product) {
  if (state.releasedKits?.length && state.kitKey.startsWith(`${product.id}|`)) return state.releasedKits;
  return product.colors;
}
function colorway(product, colorId) {
  const list = activeColors(product);
  return list.find((c) => c.id === colorId) || list[0];
}
function previewFrom(product, color, extras = {}) {
  return {
    garment: product.sport === "basketball" ? "basketball" : "football",
    pattern: color.pattern,
    neck: color.neck,
    base: color.base,
    accent: color.accent,
    crest: product.crest,
    colorId: color?.id,
    name: extras.name || "",
    number: extras.number || color.number || "",
    side: extras.side || "front",
  };
}

function optionList(items, selected, getValue, getLabel) {
  return items.map((item) => {
    const value = getValue ? getValue(item) : item;
    const label = getLabel ? getLabel(item) : item;
    return `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`;
  }).join("");
}

function releaseFront(product, design, release, template, number, overlay) {
  if (release?.photo) {
    return `<div class="live-photo kit-photo">
      <img src="${release.photo}" alt="${release.label || product.name}" referrerpolicy="no-referrer">
      ${overlay || ""}
    </div>`;
  }
  if (release?.body) {
    return `<div class="live-photo kit-season">
      ${jerseySVG({
        ...design,
        name: "",
        number: template.frontNumber ? number : "",
        side: "front",
        crest: product.crest,
        template,
        frontNumber: template.frontNumber,
        kitBody: release.body,
        className: "jersey-svg live-svg",
      })}
      ${overlay || ""}
    </div>`;
  }
  if (product.image) {
    return `<div class="live-photo">${tintedShot(product, design.base, { overlay })}</div>`;
  }
  return jerseySVG({
    ...design,
    name: "",
    number: template.frontNumber ? number : "",
    side: "front",
    crest: product.crest,
    template,
    frontNumber: template.frontNumber,
    className: "jersey-svg live-svg",
  });
}

function retroGear(product, className) {
  const base = product.colors?.[0]?.base || "#111";
  const accent = product.colors?.[0]?.accent || "#fff";
  const cut = product.retroCut;
  const label = { jacket: "JACKET", hoodie: "HOODIE", shorts: "SHORTS", tshirt: "TEE", socks: "SOCKS" }[cut] || cut;
  const shape = cut === "shorts"
    ? `<path d="M58 48 h84 l8 120 h-28 l-14-78 h-16 l-14 78 h-28 z" fill="${base}" stroke="${accent}" stroke-width="3"/>`
    : cut === "socks"
      ? `<path d="M70 36 h22 v100 l28 18 v16 h-62 z" fill="${base}"/><path d="M118 36 h22 v100 l-8 18 v16 h-28 z" fill="${accent}"/>`
      : cut === "hoodie"
        ? `<path d="M70 70 C80 28 120 28 130 70 L168 92 L150 118 L138 100 V190 H62 V100 L50 118 L32 92 Z" fill="${base}" stroke="${accent}" stroke-width="3"/>`
        : cut === "jacket"
          ? `<path d="M78 42 C92 28 108 28 122 42 L158 64 L146 96 L132 78 V188 H68 V78 L54 96 L42 64 Z" fill="${base}" stroke="${accent}" stroke-width="3"/><path d="M100 46 V188" stroke="${accent}" stroke-width="3"/>`
          : `<path d="M74 46 C90 30 110 30 126 46 L150 62 L138 96 L128 78 V188 H72 V78 L62 96 L50 62 Z" fill="${base}" stroke="${accent}" stroke-width="3"/>`;
  return `<svg class="retro-gear ${className}" viewBox="0 0 200 220" aria-hidden="true">${shape}<text x="100" y="208" text-anchor="middle" font-size="14" font-family="Barlow Condensed, sans-serif" font-weight="700" fill="${contrast(base)}">${label}</text></svg>`;
}

function gearShot(product, className = "") {
  const tone = product?.colors?.[0] || { base: "#111", accent: "#fff" };
  const base = tone.base || "#111";
  const accent = tone.accent || "#fff";
  if (product.kind === "ball" && product.sport === "basketball") {
    return `<svg class="gear-svg ${className}" viewBox="0 0 200 220" aria-hidden="true">
      <circle cx="100" cy="110" r="68" fill="${base}"/>
      <path d="M100 42c0 136 0 136 0 136M38 90c124 0 124 40 124 40M48 150c104-20 104-20 104-20M62 58c76 40 76 104 76 104" fill="none" stroke="#1a1a1a" stroke-width="5"/>
    </svg>`;
  }
  if (product.kind === "ball") {
    return `<svg class="gear-svg ${className}" viewBox="0 0 200 220" aria-hidden="true">
      <circle cx="100" cy="110" r="68" fill="${base}" stroke="${accent}" stroke-width="4"/>
      <path d="M100 48l18 14-7 22-22 0-7-22zM62 92l22-8 16 18-16 18-22-8zM138 92l-22-8-16 18 16 18 22-8zM78 148l22-8 22 8-8 22h-28z" fill="${accent}" opacity=".9"/>
    </svg>`;
  }
  if (product.kind === "shoes") {
    return `<svg class="gear-svg ${className}" viewBox="0 0 200 220" aria-hidden="true">
      <path d="M28 142c8-28 28-46 62-50 18-2 28-18 48-22 22-4 38 6 46 22 4 8 8 20 4 28-18 8-92 14-132 8-18-2-32 2-28 14z" fill="${base}"/>
      <path d="M90 94c12 6 28 8 44 4 10 10 26 16 38 22" fill="none" stroke="${accent}" stroke-width="4"/>
      <path d="M34 148h128c8 0 14 8 10 16H42c-10 0-16-8-8-16z" fill="#1a1a1a"/>
      <circle cx="58" cy="126" r="3" fill="${accent}"/><circle cx="74" cy="118" r="3" fill="${accent}"/><circle cx="90" cy="114" r="3" fill="${accent}"/>
    </svg>`;
  }
  return `<svg class="gear-svg ${className}" viewBox="0 0 200 220" aria-hidden="true">
    <path d="M70 38c12-10 48-10 60 0l12 18 10-6 6 16-16 10v52H58V76L42 66l6-16 10 6z" fill="${base}"/>
    <path d="M58 128h84v18c0 8-8 14-18 14H76c-10 0-18-6-18-14z" fill="${accent}"/>
    <rect x="64" y="152" width="28" height="40" rx="8" fill="${base}"/>
    <rect x="108" y="152" width="28" height="40" rx="8" fill="${base}"/>
  </svg>`;
}

function productShot(product, className = "", filter = "", src = "") {
  if (product?.kind === "gift") {
    return `<div class="gift-plastic ${className}">${nizuPlastic({ amount: product.price, holder: "Gift card", pan: "8800000000001400", theme: product.giftTheme }, { compact: true, reveal: false })}</div>`;
  }
  if ((product?.kind === "gym" || product?.kind === "ball" || product?.kind === "shoes") && !(src || product?.image)) {
    return gearShot(product, className);
  }
  const raw = src || product?.image;
  if (raw) {
    const url = assetUrl(raw);
    const style = filter && filter !== "none" ? ` style="filter:${filter}"` : "";
    return `<img class="${className}" src="${url}" alt="${product.name}" loading="lazy"${style}>`;
  }
  const season = activeSeason(product);
  const record = photoRecord(product, season, product.colors?.[0]?.id || "home", "front");
  if (record?.src) {
    return `<img class="${className}" src="${assetUrl(record.src)}" alt="${product.name}" loading="lazy">`;
  }
  if (product?.group === "retro" && product.retroCut && !RETRO_PRINTABLE.has(product.retroCut)) {
    return noPhotoBox(className);
  }
  const tone = product?.colors?.[0] || {};
  return jerseySVG({
    base: tone.base,
    accent: tone.accent,
    pattern: tone.pattern,
    neck: tone.neck,
    crest: product?.crest || "N",
    garment: product?.sport === "basketball" ? "basketball" : "football",
    className: className || "jersey-svg",
  });
}

let printUid = 0;

function curvedNameMarks(name, ink, basketball) {
  const chars = [...String(name || "")];
  const n = chars.length;
  if (!n) return "";
  const letters = chars.filter((ch) => ch !== " ").length;
  const font = letters > 14 ? 8.2 : letters > 11 ? 9.4 : letters > 8 ? 11.2 : letters > 5 ? 13 : 15.5;
  const spread = basketball ? 24 : 28;
  const y0 = basketball ? 54 : 58;
  return chars.map((ch, i) => {
    if (ch === " ") return "";
    const t = n <= 1 ? 0 : (i / (n - 1) - 0.5) * 2;
    const x = 100 + t * spread;
    const y = y0 + t * t * 8;
    const rot = t * 18;
    const sx = Math.max(0.58, Math.cos(t * 0.78));
    return `<text text-anchor="middle" dominant-baseline="middle" fill="${ink}" font-family="Barlow Condensed, Arial Narrow, Impact, sans-serif" font-weight="800" font-size="${font}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} 1)">${escapeXml(ch)}</text>`;
  }).join("");
}

function printOverlay(name, number, side = "back", ink = "#fff", extras = {}) {
  const nm = (name || "").trim().toUpperCase();
  const num = (number || "").trim();
  if (!nm && !num) return "";
  const basketball = !!extras.basketball;
  const uid = `prt${++printUid}`;
  const torso = basketball
    ? "M80 28 C94 18 106 18 120 28 L132 52 L128 64 L126 172 C110 186 90 186 74 172 L72 64 L68 52 Z"
    : "M76 30 C92 18 108 18 124 30 L136 50 L132 62 L130 174 C112 188 88 188 70 174 L68 62 L64 50 Z";
  const nameMarks = nm && side === "back" ? curvedNameMarks(nm, ink, basketball) : "";
  const numSize = basketball ? 40 : (num.length > 1 ? 44 : 50);
  const numY = basketball ? 108 : 114;
  const numMarks = num
    ? `<text x="100" y="${numY}" text-anchor="middle" fill="${ink}" font-family="Barlow Condensed, Arial Narrow, Impact, sans-serif" font-size="${numSize}" font-weight="800" letter-spacing="1.5">${escapeXml(num)}</text>`
    : "";
  return `<svg class="print-layer print-svg print-${side}" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><clipPath id="${uid}-clip"><path d="${torso}"/></clipPath></defs>
    <g clip-path="url(#${uid}-clip)">${nameMarks}${numMarks}</g>
  </svg>`;
}

function printedShot(product, name, number, side = "back", baseHex, design) {
  const color = colorway(product, design?.colorId) || product.colors[0];
  const hex = baseHex || color?.base || product.colors[0].base;
  const still = kitStillInfo(product, color);
  const src = still.src;
  if (src && !isInventedFile(src)) {
    const mark = (name || number)
      ? `<span class="bag-print">${escapeXml([name, number ? `#${number}` : ""].filter(Boolean).join(" "))}</span>`
      : "";
    return `<div class="print-shot bag-shot">${tintedShot(product, hex, {
      src,
      fromHex: still.fromHex || hex,
      skipTint: true,
      overlay: mark,
      imgClass: "bag-img",
    })}</div>`;
  }
  if (name || number) {
    return jerseySVG({
      garment: product.sport === "basketball" ? "basketball" : "football",
      pattern: design?.pattern || color.pattern,
      neck: design?.neck || color.neck,
      base: hex,
      accent: design?.accent || color.accent,
      name,
      number,
      side: "back",
      crest: product.crest,
      template: templateOf(design?.templateId, product),
    });
  }
  return `<div class="print-shot">${tintedShot(product, hex)}</div>`;
}

function fileNameOf(url) {
  return String(url || "").split("?")[0].split("/").pop();
}

const BAKED_SPONSOR = new Set([
  "man-utd.png", "man-utd-away.png", "man-utd-third.png",
  "chelsea.png", "chelsea-away.png", "chelsea-third.png",
  "liverpool.png", "liverpool-away.png", "liverpool-third.png",
  "arsenal.png", "arsenal-away.png", "arsenal-third.png",
  "man-city.png", "man-city-away.png", "man-city-third.png",
  "barcelona.png", "barcelona-away.png", "barcelona-third.png",
  "real-madrid.png", "real-madrid-away.png", "real-madrid-third.png",
  "juventus.png", "juventus-away.png", "juventus-third.png",
  "psg.png", "psg-away.png", "psg-third.png",
  "ac-milan.png", "ac-milan-away.png", "ac-milan-third.png",
  "kenya.png", "kenya-away.png", "kenya-third.png",
]);

function sponsorOverlay(product, color) {
  return "";
}

function actualJersey(product, hex, extras = {}) {
  const color = extras.color || colorway(product, extras.colorId || state.design.colorId);
  const still = kitStillInfo(product, color);
  const skipTint = still.dedicated || hexEq(hex, still.fromHex || color?.base);
  const shirt = still.src && !isInventedFile(still.src)
    ? tintedShot(product, hex, { src: still.src, fromHex: still.fromHex, skipTint })
    : noPhotoBox("live-svg");
  const mayOverlay = Boolean(still.src) && !product?.verifiedOnly;
  return `<div class="live-photo actual-jersey">
    <div class="shirt-frame">
      ${shirt}
      ${mayOverlay ? sponsorOverlay(product, color) : ""}
      ${mayOverlay ? badgeHtml(extras.badgeId) : ""}
      ${extras.overlay || ""}
    </div>
  </div>`;
}

function printInk(base) {
  return contrast(base);
}

const KIT_BACK = {
  football: { src: "images/jerseys/kit-back.png", from: "#da291c" },
  basketball: { src: "images/jerseys/kit-back-bball.png", from: "#f4f4f4" },
};

function tintedBackShot(product, toHex) {
  const look = sportOf(product) === "basketball" ? KIT_BACK.basketball : KIT_BACK.football;
  const filter = tintAttrs(look.from, toHex).filter;
  const style = filter && filter !== "none" ? ` style="filter:${filter}"` : "";
  return `<div class="tinted-shot">
    <img src="${assetUrl(look.src)}" alt="" loading="eager"${style}>
  </div>`;
}

function lionMark(fill) {
  return `<path fill="${fill}" d="M7 1.2c1.2 0 2.2.7 2.6 1.8.5-.3 1.1-.2 1.5.2.6.6.4 1.5-.2 2 .4.5.5 1.2.2 1.8L9.6 9.2 11 14H8.4l-.7-3.2L6.6 14H4.1l1.6-4.4c-.5-.4-.8-1-.7-1.7.2-.3.1-.8-.2-1.1C3.8 6 3.6 4.8 4.4 4c.4-.4 1-.5 1.5-.3C6.2 2.4 6.6 1.2 7 1.2z"/>`;
}

function chelseaLion() {
  return `<path d="M16 1.5c1.6 1.8.2 3.6-1.2 4 .9.8 1.6 2 .6 3.2-.4.6 1.5 1.1 1.8 2.4.5 1.6-.8 2.8-2.2 3l1.4 4.2-2.8-.4-1 4.1h-2.6l.4-3.4-2 3.4H6.2l1.3-4.4C5.6 14 4.4 13.2 4.2 11.8c-.6-2 .8-3.2 2-3.8-1-1.1-.6-2.6.6-3.6.8-1.6 2.6-2.8 4.2-2.2C12.2 1.2 14.2.4 16 1.5z"/>`;
}

const PL_PRINT_WIDTH = {
  A: 0.564, B: 0.564, C: 0.547, D: 0.618, E: 0.554, F: 0.546, G: 0.635, H: 0.656, I: 0.287,
  J: 0.351, K: 0.629, L: 0.526, M: 0.803, N: 0.650, O: 0.612, P: 0.583, Q: 0.658, R: 0.631,
  S: 0.543, T: 0.500, U: 0.628, V: 0.585, W: 0.850, X: 0.593, Y: 0.598, Z: 0.549,
  0: 0.508, 1: 0.254, 2: 0.452, 3: 0.474, 4: 0.509, 5: 0.494, 6: 0.523, 7: 0.477, 8: 0.508, 9: 0.523
};

function plPrintWidth(ch) {
  return PL_PRINT_WIDTH[ch] || 0.56;
}

function chelseaBackPrint(name, number, ink, prevName, prevNumber) {
  const nm = String(name || "").trim().toUpperCase();
  const num = String(number || "").trim();
  const oldName = String(prevName || "").trim().toUpperCase();
  const oldNum = String(prevNumber || "").trim();
  if (!nm && !num) return "";
  if (state.chelseaFontOk !== true) {
    return backPrintMark(nm, num, ink, "#f5c518", prevName, prevNumber, false);
  }
  const letters = [...nm].filter((ch) => ch !== " ");
  const count = letters.length;
  const gapEm = 0.14;
  const maxSpan = 40;
  let size = 9.2;
  const ems = letters.map(plPrintWidth);
  let total = ems.reduce((sum, w) => sum + w, 0) * size + gapEm * size * Math.max(0, count - 1);
  if (total > maxSpan && total > 0) {
    size *= maxSpan / total;
    total = maxSpan;
  }
  const radius = 48;
  const y0 = 23.6;
  const baselineShift = 0.395 * size;
  const gap = gapEm * size;
  let cursor = 50 - total / 2;
  const nameMarks = letters.map((ch, i) => {
    const w = ems[i] * size;
    const x = cursor + w / 2;
    cursor += w + gap;
    const dx = x - 50;
    const y = y0 + (dx * dx) / (2 * radius);
    const rot = (dx / radius) * (180 / Math.PI);
    const fresh = nm !== oldName;
    return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)})"><g class="${fresh ? "print-ch" : "print-set"}"><text y="${baselineShift.toFixed(2)}" text-anchor="middle" fill="${ink}" font-family="Chelsea Print" font-size="${size.toFixed(2)}">${escapeXml(ch)}</text></g></g>`;
  }).join("");
  const digits = [...num].filter((ch) => ch >= "0" && ch <= "9");
  let numSize = 40;
  let numGap = 0.05 * numSize;
  const nems = digits.map(plPrintWidth);
  let nTotal = nems.reduce((sum, w) => sum + w, 0) * numSize + numGap * Math.max(0, digits.length - 1);
  if (nTotal > 40 && nTotal > 0) {
    const fit = 40 / nTotal;
    numSize *= fit;
    numGap *= fit;
    nTotal = 40;
  }
  let ncursor = 50 - nTotal / 2;
  const numMarks = digits.map((ch, i) => {
    const w = nems[i] * numSize;
    const x = ncursor + w / 2;
    ncursor += w + numGap;
    const fresh = num.slice(0, i + 1) !== oldNum.slice(0, i + 1);
    return `<g class="${fresh ? "print-ch" : "print-set"}"><text x="${x.toFixed(2)}" y="62" text-anchor="middle" fill="${ink}" font-family="Chelsea Print" font-size="${numSize.toFixed(2)}">${escapeXml(ch)}</text></g>`;
  }).join("");
  return `<svg class="back-mark chelsea-print" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${nameMarks}${numMarks}</svg>`;
}

function backPrintMark(name, number, ink, lion, prevName, prevNumber, chelsea) {
  const nm = String(name || "").trim().toUpperCase();
  const num = String(number || "").trim();
  const oldName = String(prevName || "").trim().toUpperCase();
  const oldNum = String(prevNumber || "").trim();
  if (!nm && !num) return "";
  if (chelsea) return chelseaBackPrint(nm, num, ink, prevName, prevNumber);
  const letters = [...nm];
  const count = letters.length;
  const nameSize = count > 12 ? 15 : count > 8 ? 20 : 26;
  const nameMarks = letters.map((ch, i) => {
    if (ch === " ") return "";
    const t = count <= 1 ? 0 : (i / (count - 1) - 0.5) * 2;
    const x = 100 + t * 50;
    const y = 16 + t * t * 22;
    const rot = t * 22;
    const fresh = nm.slice(0, i + 1) !== oldName.slice(0, i + 1);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><g class="${fresh ? "print-ch" : "print-set"}"><text text-anchor="middle" dominant-baseline="middle" fill="${ink}" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${nameSize}">${escapeXml(ch)}</text></g></g>`;
  }).join("");
  const digits = [...num];
  const numMarks = digits.map((ch, i) => {
    const x = 100 + (i - (digits.length - 1) / 2) * 48;
    const fresh = num.slice(0, i + 1) !== oldNum.slice(0, i + 1);
    return `<g transform="translate(${x.toFixed(1)} 108)"><g class="${fresh ? "print-ch" : "print-set"}"><text text-anchor="middle" dominant-baseline="middle" fill="${ink}" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="86">${escapeXml(ch)}</text><g transform="translate(-4 14) scale(0.55)">${lionMark(lion)}</g></g></g>`;
  }).join("");
  return `<svg class="back-mark" viewBox="0 0 200 170" aria-hidden="true">${nameMarks}${numMarks}</svg>`;
}

function kitBackFace(product, design, extras = {}) {
  const name = (extras.name ?? design.name ?? "").trim().toUpperCase();
  const number = (extras.number ?? design.number ?? "").trim();
  const color = colorway(product, design.colorId);
  const record = photoRecord(product, activeSeason(product), color?.id || "home", "back");
  const shot = record?.src
    ? `<img src="${assetUrl(record.src)}" alt="Back of ${product.name}">`
    : noPhotoBox("live-svg");
  const ink = record?.light ? "#202962" : contrast(color?.base || "#034694");
  const lion = lumOf(color?.base || "#034694") > 180 ? "#034694" : "#f5c518";
  const prev = state.printShown || { name: "", number: "" };
  const print = backPrintMark(name, number, ink, lion, prev.name, prev.number, CLUB_LEAGUE[clubKey(product)] === "pl");
  return `<div class="live-photo actual-jersey kit-back-photo">
    <div class="shirt-frame">
      <div class="shirt-fit">
        ${shot}
        ${print}
      </div>
    </div>
  </div>`;
}

function renderPrintPop(turn) {
  const host = $("#print-pop-shirt");
  if (!host) return;
  const product = findProduct(state.design.productId) || PRODUCTS[0];
  const name = (state.design.name || "").trim().toUpperCase();
  const number = (state.design.number || "").trim();
  host.innerHTML = `<div class="print-pop-stage ${turn ? "print-pop-turn" : ""}">${kitBackFace(product, state.design, { name, number })}${besideHtml(selectedBadges())}</div>`;
  const nameInput = $("#pop-name");
  const numberInput = $("#pop-number");
  if (nameInput && document.activeElement !== nameInput) nameInput.value = state.design.name || "";
  if (numberInput && document.activeElement !== numberInput) numberInput.value = state.design.number || "";
  const badgeHost = $("#print-pop-badges");
  if (badgeHost) {
    const chosen = new Set(selectedBadges());
    badgeHost.innerHTML = badgesFor(product).map((badge) => {
      const pressed = badge.id === "none" ? chosen.size === 0 : chosen.has(badge.id);
      return `<button type="button" data-badge="${badge.id}" aria-pressed="${pressed}">${badge.name}${badge.price ? ` · ${money(badge.price)}` : ""}</button>`;
    }).join("");
  }
}

function openPrintPop(focusId) {
  const pop = $("#print-pop");
  if (!pop) return;
  state.printShown = { name: "", number: "" };
  showSide("back");
  renderCustomizer();
  renderPrintPop(true);
  state.printShown = {
    name: (state.design.name || "").trim().toUpperCase(),
    number: (state.design.number || "").trim(),
  };
  if (!pop.open) pop.showModal();
  $(focusId || "#pop-name")?.focus();
}

function rememberPrint() {
  state.printShown = {
    name: (state.design.name || "").trim().toUpperCase(),
    number: (state.design.number || "").trim(),
  };
}

function liveKitKey(product, design) {
  const still = kitStillInfo(product, colorway(product, design.colorId));
  return [product.id, design.colorId, still.src, design.base, design.accent, design.size, design.pattern, design.neck, design.garment, design.badgeId || "none"].join("|");
}

function kitVolume(depth) {
  const n = 8;
  const slices = Array.from({ length: n }, (_, i) => {
    const z = -depth / 2 + (i / (n - 1)) * depth;
    return `<span class="kit-slice" style="transform:translateZ(${z.toFixed(2)}px)"></span>`;
  }).join("");
  return `${slices}
    <span class="kit-side kit-side-l"></span>
    <span class="kit-side kit-side-r"></span>
    <span class="kit-side kit-side-hem"></span>`;
}

function liveKit(product, design, extras = {}) {
  const size = extras.size || design.size || "M";
  const name = extras.name ?? design.name ?? "";
  const number = extras.number ?? design.number ?? "";
  const scale = SIZE_SCALE[size] || 1;
  const template = templateOf(design.templateId, product);
  const ink = contrast(design.base);
  const basketball = (design.garment || sportOf(product)) === "basketball";
  const depth = basketball ? 30 : 48;
  const frontOverlay = template.frontNumber && number
    ? printOverlay("", number, "front", ink, { basketball })
    : "";
  const release = colorway(product, design.colorId);
  const front = actualJersey(product, design.base, { overlay: frontOverlay, color: release, badgeId: design.badgeId });
  const back = kitBackFace(product, design, { name, number });
  if (extras.compact) {
    return `<div class="live-kit compact">${name || number ? kitBackFace(product, design, { name, number }) : front}</div>`;
  }
  const spin = typeof state.spin === "number" ? state.spin : (state.side === "back" ? 180 : 0);
  const pitch = typeof state.pitch === "number" ? state.pitch : 14;
  const light = lumOf(design.base) > 188;
  return `<div class="live-kit${light ? " is-light-kit" : ""}" style="--kit-scale:${scale};--kit-base:${design.base};--kit-accent:${design.accent}">
    <div class="kit-3d ${basketball ? "is-bball" : "is-foot"}${light ? " is-light-kit" : ""}" style="--spin:${spin}deg;--pitch:${pitch}deg;--kit-depth:${depth}px">
      <div class="kit-orbit">
        <div class="kit-rig">
          <div class="kit-mesh">
            ${kitVolume(depth)}
            <div class="kit-face kit-front">${front}</div>
            <div class="kit-face kit-back">${back}</div>
          </div>
        </div>
      </div>
      <span class="kit-ground"></span>
    </div>
    <span class="size-chip">${size}</span>
  </div>`;
}

function updateKitPrint(product, design) {
  const template = templateOf(design.templateId, product);
  const ink = contrast(design.base);
  const name = (design.name || "").trim().toUpperCase();
  const number = (design.number || "").trim();
  const backHost = $("#jersey-stage .kit-back");
  if (backHost) backHost.innerHTML = kitBackFace(product, design, { name, number });
  const frontHost = $("#jersey-stage .kit-front .actual-jersey");
  const frontLayer = $("#jersey-stage .kit-front .print-layer");
  if (template.frontNumber && number) {
    const html = printOverlay("", number, "front", ink, { basketball: sportOf(product) === "basketball" });
    if (frontLayer) frontLayer.outerHTML = html;
    else if (frontHost) frontHost.insertAdjacentHTML("beforeend", html);
  } else if (frontLayer) {
    frontLayer.remove();
  }
  applyKitPose();
  mountBeside($("#jersey-stage"));
}

function paintStage(product, design) {
  const stage = $("#jersey-stage");
  const key = liveKitKey(product, design);
  if (stage.dataset.kitKey === key && stage.querySelector(".kit-3d")) {
    updateKitPrint(product, design);
    return;
  }
  stage.dataset.kitKey = key;
  stage.innerHTML = liveKit(product, design);
  mountBeside(stage);
  bindKitDrag();
}

function productCard(product, extras = {}) {
  const intent = parseKitQuery(state.query);
  const queried = intent.slot && intent.slot !== "gk"
    ? product.colors.find((color) => color.id === intent.slot)
    : null;
  const selected = product.colors.find((color) => color.id === extras.colorId) || queried || product.colors[0];
  const gift = product.kind === "gift";
  const ball = product.kind === "ball";
  const shoe = product.kind === "shoes";
  const sizeOptions = shoe
    ? optionList(SHOE_SIZES, "42")
    : optionList(sizesFor(state.design.age), "M");
  const colorOptions = optionList(product.colors, selected.id, (c) => c.id, (c) => c.label);
  const brand = isBrand(product);
  const still = kitStillInfo(product, selected);
  const customize = !gift && canPrint(product)
    ? `<button type="button" class="btn line" data-customize="${product.id}">${brand ? (product.cut === "polo" ? "Brand this polo" : "Brand this tee") : "Customize"}</button>`
    : "";
  const action = `<button type="button" class="btn dark" data-add="${product.id}">${gift ? "Buy gift card" : brand ? "Add bulk / bag" : "Add to bag"}</button>`;
  return `<article class="card" data-id="${product.id}">
    <div class="card-visual" data-open="${product.id}">
      ${product.verifiedOnly ? shotFor(product, cardSeason(product), selected.id) : productShot(product, "", still.dedicated ? "" : photoFilter(still.fromHex, selected.base), still.src || product.image)}
      ${gift || product.verifiedOnly ? "" : sponsorOverlay(product, selected)}
      ${product.dealPercent ? `<span class="pill deal">${product.dealPercent}% off</span>` : product.tag && product.tag !== product.season && product.tag !== "Last season" ? `<span class="pill">${product.tag}</span>` : ""}
      ${canFollow(product) ? favButton(clubKey(product), product.team) : ""}
    </div>
    <div class="card-meta">
      <h3>${gift ? `Gift card · ${money(product.price)}` : product.name}</h3>
      <p class="price">${gift ? "Spend on any kit" : brand
        ? `${money(product.price)} each · 10+ ${money(BRAND_BULK_10)} · 25+ ${money(BRAND_BULK_25)}`
        : product.dealPercent
        ? `${money(product.price)} · ${product.season || ""}<span class="was">was ${money(product.listPrice || BASE_PRICE)}</span>`
        : isOldKit(product)
        ? `${money(product.price)} · ${product.season}<span class="was">was ${money(BASE_PRICE)}</span>`
        : `${money(product.price)}${product.season && product.season !== "open" ? ` · ${product.verifiedOnly ? cardSeason(product) : product.season}` : ""}`}</p>
      ${product.verifiedOnly ? `<p class="fine">${photoRecord(product, cardSeason(product), selected.id, "front") ? "Front photo on file" : "No verified photo"} · ${photoRecord(product, cardSeason(product), selected.id, "back") ? "back on file" : "no back photo"} · ${sizesFor("adult").join(" ")}</p>${seasonsFor(product).length > 1 ? `<select data-card-season aria-label="Season for ${product.name}">${seasonsFor(product).map((season) => `<option value="${season}" ${season === cardSeason(product) ? "selected" : ""}>${season}</option>`).join("")}</select>` : ""}` : ""}
    </div>
    ${extras.hideActions || gift ? (gift && !extras.hideActions ? `<div class="card-actions">${action}</div>` : "") : `<div class="card-actions">
      ${ball ? "" : `<select data-card-size aria-label="Size for ${product.name}">${sizeOptions}</select>`}
      ${product.colors.length > 1 ? `<select data-card-color aria-label="Colour for ${product.name}">${colorOptions}</select>` : ""}
      ${brand ? `<select data-card-qty aria-label="How many ${product.name}">${bulkQtyOptions(1)}</select>` : ""}
      ${customize}${action}
    </div>`}
  </article>`;
}

function parseKitQuery(query) {
  let text = String(query || "").trim().toLowerCase();
  let slot = "";
  [
    ["goalkeeper", "gk"],
    ["keeper", "gk"],
    ["gk", "gk"],
    ["3rd", "third"],
    ["third", "third"],
    ["away", "away"],
    ["home", "home"],
  ].forEach(([word, id]) => {
    const next = text.replace(new RegExp(`\\b${word}\\b`, "g"), " ");
    if (next !== text) {
      if (!slot) slot = id;
      text = next;
    }
  });
  text = text.replace(/\b(kits|kit|shirts|shirt|jerseys|jersey|t-shirts|t-shirt|tshirts|tshirt)\b/g, " ");
  return { text: text.replace(/\s+/g, " ").trim(), slot };
}

function productHay(product) {
  const colors = (product.colors || []).map((color) => `${color.id} ${color.label}`).join(" ");
  const kindWords = {
    gym: "gym wear training compression hoodie tights joggers bag gloves",
    ball: "ball balls football basketball volleyball match training futsal mikasa wilson",
    shoes: "shoes boots trainers sneakers turf indoor running",
    shorts: "shorts",
    trousers: "trousers pants",
    gift: "gift card",
    tshirt: "jersey shirt kit",
    jersey: "basketball jersey",
    gk: "goalkeeper keeper gk",
  }[product.kind] || "";
  const retro = product.group === "retro" ? "retro classic" : "";
  return `${product.name} ${product.team} ${product.sport} ${product.group} ${product.kind} ${kindWords} ${retro} ${product.shoeType || ""} ${product.retroCut || ""} ${product.region || ""} ${product.decade || ""} ${product.season} ${product.tag || ""} ${product.legend?.name || ""} ${colors}`.toLowerCase();
}

function productMatchesKitQuery(product, intent) {
  if (intent.slot === "gk") {
    if (product.kind !== "gk") return false;
  } else if (intent.slot && !(product.colors || []).some((color) => color.id === intent.slot)) {
    return false;
  }
  if (!intent.text) return Boolean(intent.slot);
  return intent.text.split(" ").every((word) => productHay(product).includes(word));
}

function kitSearchHits(query) {
  const intent = parseKitQuery(query);
  if (!intent.text && !intent.slot) return [];
  return PRODUCTS.filter((product) => productMatchesKitQuery(product, intent))
    .sort((a, b) => (KIND_RANK[a.kind] ?? 9) - (KIND_RANK[b.kind] ?? 9))
    .map((product) => ({
      product,
      slot: intent.slot === "gk" ? (product.colors[0]?.id || "home") : (intent.slot || ""),
    }));
}

function filteredProducts() {
  const query = state.query.trim().toLowerCase();
  const intent = parseKitQuery(query);
  return PRODUCTS.filter((product) => {
    const matchQuery = (!intent.text && !intent.slot) || productMatchesKitQuery(product, intent);
    if (product.group === "retro" && state.filter !== "retro" && !query) return false;
    const filter = state.filter;
    const matchFilter =
      filter === "all" ||
      filter === "men" ||
      filter === "women" ||
      filter === "kids" ||
      filter === "club" ||
      (filter === "kits" && isJerseyKind(product) && product.group !== "retro") ||
      (filter === "gift" && product.kind === "gift") ||
      (filter === "retro" && product.group === "retro" && product.image && !isInventedFile(product.image)) ||
      product.kind === filter ||
      product.sport === filter ||
      (product.group === filter && filter !== "retro");
    const matchShoe = filter !== "shoes" || state.shoeType === "all" || product.shoeType === state.shoeType;
    const matchSeason = state.season === "all" || product.kind === "gift" || isBrand(product) || ["gym", "ball", "shoes"].includes(product.kind) || product.group === "retro" || product.season === state.season;
    const matchLeague = !state.league || leagueOf(product) === state.league;
    const matchClub = !state.club || clubKey(product) === state.club;
    return matchQuery && matchFilter && matchShoe && matchSeason && matchLeague && matchClub;
  }).sort((a, b) => (KIND_RANK[a.kind] ?? 9) - (KIND_RANK[b.kind] ?? 9));
}

function audienceFromFilter() {
  if (state.filter === "women") return { gender: "women", age: "adult" };
  if (state.filter === "kids") return { gender: "unisex", age: "kids" };
  if (state.filter === "men") return { gender: "men", age: "adult" };
  return { gender: state.design.gender, age: state.design.age };
}

function shopHeading() {
  const league = leagueById(state.league);
  const club = state.club ? clubMeta(state.club) : null;
  const crumb = `<p class="crumb">
    <button type="button" data-go="home">Home</button>
    ${league ? ` / <button type="button" data-league="${league.id}">${league.name}</button>` : ""}
    ${club ? ` / <span>${club.team}</span>` : ""}
  </p>`;
  const dept = FILTER_TITLES[state.filter] || FILTER_TITLES.all;
  const title = club ? club.team : league ? league.name : dept.title;
  const note = club
    ? "Home, away, keepers and shorts for this club. Last season shirts are KES 500."
    : league ? league.note : dept.note;
  return `${crumb}<h1>${title}</h1>${note ? `<p class="page-note">${note}</p>` : ""}`;
}

function renderShop() {
  const head = $("#shop-head");
  if (head) head.innerHTML = shopHeading();
  paintFilterDock();
  const items = filteredProducts();
  $("#shop-grid").innerHTML = items.length
    ? items.map((product) => productCard(product)).join("")
    : `<p class="empty">No kits match that search. Try United, shorts, or 25/26.</p>`;
  $("#result-count").textContent = state.query
    ? `${items.length} result${items.length === 1 ? "" : "s"} for “${state.query}”`
    : `${items.length} item${items.length === 1 ? "" : "s"}`;
}

const PL_BANNER_KITS = [
  ["man-utd", "home", "Manchester United home", "images/jerseys/man-utd.png"],
  ["chelsea", "home", "Chelsea home", "images/jerseys/chelsea.png"],
  ["liverpool", "home", "Liverpool home", "images/jerseys/liverpool.png"],
  ["arsenal", "home", "Arsenal home", "images/jerseys/arsenal.png"],
  ["man-city", "home", "Manchester City home", "images/jerseys/man-city.png"],
  ["man-utd", "away", "Manchester United away", "images/jerseys/man-utd-away.png"],
  ["chelsea", "away", "Chelsea away", "images/jerseys/chelsea-away.png"],
  ["liverpool", "away", "Liverpool away", "images/jerseys/liverpool-away.png"],
  ["arsenal", "away", "Arsenal away", "images/jerseys/arsenal-away.png"],
  ["man-city", "away", "Manchester City away", "images/jerseys/man-city-away.png"],
  ["man-utd", "third", "Manchester United third", "images/jerseys/man-utd-third.png"],
  ["chelsea", "third", "Chelsea third", "images/jerseys/chelsea-third.png"],
  ["liverpool", "third", "Liverpool third", "images/jerseys/liverpool-third.png"],
  ["arsenal", "third", "Arsenal third", "images/jerseys/arsenal-third.png"],
  ["man-city", "third", "Manchester City third", "images/jerseys/man-city-third.png"],
];

function plBannerItem(kit) {
  const [id, color, label] = kit;
  const product = findProduct(id);
  const season = product ? cardSeason(product) : "";
  const record = product
    ? (photoRecord(product, season, color, "front") || photoRecord(product, season, color, "back"))
    : null;
  const visual = record?.src && !isInventedFile(record.src)
    ? `<img src="${assetUrl(record.src)}" alt="${label}" loading="lazy">`
    : `<span class="no-photo">${label}</span>`;
  return `<button type="button" class="pl-kit" data-open="${id}" data-colorway="${color}" aria-label="${label}">
    ${visual}
  </button>`;
}

function renderPlBanner() {
  const track = $("#pl-banner-track");
  if (!track) return;
  const row = PL_BANNER_KITS.map(plBannerItem).join("");
  track.innerHTML = row + row;
}

function christmasOn() {
  const now = new Date();
  const month = now.getMonth();
  return month === 11 || (month === 0 && now.getDate() <= 6);
}

const KIT_HERO_DARK = new Set(["city", "madrid", "spurs", "nassr", "miami"]);
const KIT_HERO = [
  { id: "kenya", theme: "kenya", league: "international", lines: ["HARAM", "BEE"], season: "Harambee Stars", cta: "Shop Kenya", kit: "images/banners/kits/kenya.png", cutout: true },
  { id: "kenya-rugby", theme: "rugby", league: "rugby", lines: ["KENYA", "RUGBY"], season: "Kenya Rugby Union", cta: "Shop rugby", kit: "images/banners/kits/kenya-rugby.png", cutout: true },
  { id: "springboks", theme: "boks", league: "rugby", lines: ["SPRING", "BOKS"], season: "South Africa rugby", cta: "Shop Springboks", kit: "images/jerseys/rugby/springboks/home.png", cutout: true },
  { id: "chelsea", theme: "chelsea", league: "pl", lines: ["CHEL", "SEA"], season: "2026/27 jerseys", cta: "Shop Chelsea", kit: "images/banners/kits/chelsea.png", cutout: true },
  { id: "inter-miami", theme: "miami", league: "mls", lines: ["INTER", "MIAMI"], season: "2026/27 jerseys", cta: "Shop Inter Miami", kit: "images/banners/kits/inter-miami.png", cutout: true },
  { id: "man-utd", theme: "united", league: "pl", lines: ["MAN", "UNITED"], season: "2026/27 jerseys", cta: "Shop United", kit: "images/banners/kits/united.png", cutout: true },
  { id: "arsenal", theme: "arsenal", league: "pl", lines: ["ARSE", "NAL"], season: "2026/27 jerseys", cta: "Shop Arsenal", kit: "images/jerseys/clubs/arsenal/home.png", cutout: true },
  { id: "liverpool", theme: "liverpool", league: "pl", lines: ["LIVER", "POOL"], season: "2026/27 jerseys", cta: "Shop Liverpool", kit: "images/jerseys/clubs/liverpool/home.png", cutout: true },
  { id: "man-city", theme: "city", league: "pl", lines: ["MAN", "CITY"], season: "2026/27 jerseys", cta: "Shop Man City", kit: "images/jerseys/clubs/man-city/home.png", cutout: true },
  { id: "tottenham", theme: "spurs", league: "pl", lines: ["TOTTEN", "HAM"], season: "2026/27 jerseys", cta: "Shop Spurs", kit: "images/jerseys/clubs/tottenham/home.png", cutout: true },
  { id: "newcastle", theme: "newcastle", league: "pl", lines: ["NEW", "CASTLE"], season: "2026/27 jerseys", cta: "Shop Newcastle", kit: "images/jerseys/clubs/newcastle/home.png", cutout: true },
  { id: "barcelona", theme: "barca", league: "laliga", lines: ["BARCE", "LONA"], season: "2026/27 jerseys", cta: "Shop Barcelona", kit: "images/jerseys/clubs/barcelona/home.png", cutout: true },
  { id: "real-madrid", theme: "madrid", league: "laliga", lines: ["REAL", "MADRID"], season: "2025/26 jerseys", cta: "Shop Real Madrid", kit: "images/banners/kits/madrid.png", cutout: true },
  { id: "inter", theme: "inter", league: "seriea", lines: ["INTER", "MILAN"], season: "2026/27 jerseys", cta: "Shop Inter", kit: "images/jerseys/clubs/inter/home.png", cutout: true },
  { id: "al-nassr", theme: "nassr", league: "spl", lines: ["AL", "NASSR"], season: "2026/27 jerseys", cta: "Shop Al Nassr", kit: "images/jerseys/clubs/al-nassr/home.png", cutout: true },
];

function heroKitUrl(src) {
  return assetUrl(src.replace(/\.(png|jpe?g)$/i, ".webp"));
}

function kitHeroSlide(club, index) {
  const league = leagueById(club.league);
  const src = heroKitUrl(club.kit);
  const fallback = assetUrl(club.kit);
  const eager = index === 0;
  const action = club.go ? `data-go="${club.go}"` : `data-open="${club.id}" data-colorway="home"`;
  const img = eager
    ? `<img src="${src}" data-full="${fallback}" alt="${escapeXml(club.lines.join(" "))} home jersey" fetchpriority="high" decoding="async" onerror="this.onerror=null;this.src=this.dataset.full">`
    : `<img data-src="${src}" data-full="${fallback}" alt="${escapeXml(club.lines.join(" "))} home jersey" decoding="async" onerror="this.onerror=null;this.src=this.dataset.full">`;
  return `<article class="kit-poster is-${club.theme}${eager ? " is-on" : ""}${club.cutout ? "" : " is-studio"}${club.banner ? " is-banner" : ""}" data-hero="${index}">
    <div class="kit-poster-art" aria-hidden="true"></div>
    <div class="kit-poster-copy">
      <p class="kit-poster-kicker">${league ? `<img src="${assetUrl(league.logo)}" alt="" decoding="async">` : ""} ${escapeXml(club.season)}</p>
      <h2 class="kit-poster-name">${club.lines.map((line) => `<span>${escapeXml(line)}</span>`).join("")}</h2>
      <button type="button" class="btn ${KIT_HERO_DARK.has(club.theme) ? "dark" : "light"}" ${action}>${escapeXml(club.cta)}</button>
    </div>
    <button type="button" class="kit-poster-kit" ${action} aria-label="${escapeXml(club.cta)}">
      ${img}
    </button>
  </article>`;
}

function hydrateHeroSlide(slide) {
  if (!slide) return;
  slide.querySelectorAll("img[data-src]").forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
}

function renderKitHero() {
  const host = $("#kit-hero-slides");
  const dots = $("#kit-hero-dots");
  if (!host || !dots) return;
  host.innerHTML = KIT_HERO.map(kitHeroSlide).join("");
  dots.innerHTML = KIT_HERO.map((club, index) =>
    `<button type="button" class="kit-hero-dot${index === 0 ? " is-on" : ""}" data-hero-dot="${index}" aria-label="${club.lines.join(" ")}"></button>`
  ).join("");
}

function startKitHero() {
  const host = $("#kit-hero-slides");
  if (!host || host.dataset.bound) return;
  host.dataset.bound = "1";
  let index = 0;
  let timer = 0;
  hydrateHeroSlide($$(".kit-poster", host)[1]);
  const show = (next) => {
    const slides = $$(".kit-poster", host);
    if (!slides.length) return;
    index = (next + slides.length) % slides.length;
    hydrateHeroSlide(slides[index]);
    hydrateHeroSlide(slides[(index + 1) % slides.length]);
    slides.forEach((slide, n) => slide.classList.toggle("is-on", n === index));
    $$("[data-hero-dot]").forEach((dot, n) => dot.classList.toggle("is-on", n === index));
  };
  const play = () => {
    clearInterval(timer);
    timer = setInterval(() => {
      if (document.body.dataset.view !== "home") return;
      show(index + 1);
    }, 4200);
  };
  const holdPlace = (event) => event.preventDefault();
  $("#kit-hero-dots")?.addEventListener("mousedown", holdPlace);
  $("#kit-hero-prev")?.addEventListener("mousedown", holdPlace);
  $("#kit-hero-next")?.addEventListener("mousedown", holdPlace);
  $("#kit-hero-dots")?.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-hero-dot]");
    if (!dot) return;
    event.preventDefault();
    show(Number(dot.dataset.heroDot));
    play();
  });
  $("#kit-hero-prev")?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    show(index - 1);
    play();
  });
  $("#kit-hero-next")?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    show(index + 1);
    play();
  });
  host.addEventListener("pointerenter", () => clearInterval(timer));
  host.addEventListener("pointerleave", play);
  play();
}

function leagueTile(league) {
  return `<button type="button" class="league-badge" data-league="${league.id}" aria-label="${league.name}">
    <span class="league-mark"><img src="${assetUrl(league.logo)}" alt=""></span>
    <strong>${league.short || league.name}</strong>
  </button>`;
}

function seedClubLogos() {
  if (typeof CLUB_API !== "object") return;
  Object.keys(CLUB_API).forEach((id) => {
    if (state.clubLogos[id]) return;
    const badge = CLUB_API[id]?.badge;
    if (badge) state.clubLogos[id] = badge;
  });
}
function clubCrestSrc(clubId) {
  if (state.clubLogos[clubId]) return state.clubLogos[clubId];
  if (typeof clubBadgeUrl === "function") return clubBadgeUrl(clubId);
  return `images/crests/${clubId}.svg`;
}
function crestImgSrc(src) {
  return /^https?:/i.test(src) ? src : assetUrl(src);
}
function clubCrestMark(club) {
  const src = clubCrestSrc(club.id);
  const letters = club.crest || (club.team || "").slice(0, 2);
  const color = club.color || "#12315a";
  const local = assetUrl(`images/crests/${club.id}.svg`);
  return `<img class="club-crest" src="${crestImgSrc(src)}" alt="" referrerpolicy="no-referrer" data-local="${local}" data-letters="${escapeXml(letters)}" data-color="${escapeXml(color)}" onerror="crestImgError(this)">`;
}
function crestImgError(img) {
  if (!(img instanceof HTMLImageElement)) return;
  const local = img.dataset.local;
  if (local && img.dataset.tried !== "local") {
    img.dataset.tried = "local";
    img.src = local;
    return;
  }
  const span = document.createElement("span");
  span.className = "crest-letters";
  span.style.background = img.dataset.color || "#12315a";
  span.textContent = img.dataset.letters || "";
  img.replaceWith(span);
}
window.crestImgError = crestImgError;

function teamCard(club) {
  return `<article class="club-pick">
    ${favButton(club.id, club.team)}
    <button type="button" class="club-logo" data-club="${club.id}">
      <span class="league-mark">${clubCrestMark(club)}</span>
      <strong>${club.team}</strong>
    </button>
  </article>`;
}
function refreshClubMedia(clubs) {
  const key = clubs.map((club) => club.id).join(",");
  if (state.logoFetched[key] || typeof loadSportsDb !== "function") return;
  state.logoFetched[key] = true;
  (async () => {
    for (const club of clubs) {
      const meta = typeof CLUB_API === "object" ? CLUB_API[club.id] : null;
      if (!meta) continue;
      try {
        const data = await loadSportsDb(meta);
        const team = data?.team;
        const badge = team?.strTeamBadge || team?.strBadge;
        if (badge) state.clubLogos[club.id] = badge;
        const product = findProduct(club.productId);
        if (product?.plain && team?.strEquipment) {
          product.image = team.strEquipment;
          product.plain = false;
        }
      } catch { /* keep the static crest if the feed is busy */ }
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    if (state.view === "browse") renderBrowse();
    if (state.view === "shop") renderShop();
  })();
}

function renderBrowse() {
  const head = $("#browse-head");
  const grid = $("#browse-grid");
  if (!head || !grid) return;
  const league = leagueById(state.league);
  if (!league) {
    head.innerHTML = `<div class="shop-leagues-copy">
      <h1>Shop Leagues</h1>
      <p>Choose your league &amp; teams</p>
    </div>`;
    grid.className = "league-grid";
    grid.innerHTML = LEAGUES.map(leagueTile).join("");
    return;
  }
  const clubs = clubsForLeague(league.id);
  head.innerHTML = `<p class="crumb"><button type="button" data-browse-reset>Leagues</button> / <span>${league.name}</span></p>
    <h1>${league.name}</h1>
    <p class="page-note">${clubs.length} clubs. Choose a crest to shop that team.</p>`;
  grid.className = "club-grid";
  grid.innerHTML = clubs.map(teamCard).join("");
  refreshClubMedia(clubs);
}

function giftThemeOf(amount) {
  if (amount >= 10000) return "gold";
  if (amount >= 5000) return "violet";
  return "obsidian";
}
function formatPan(pan) {
  return String(pan || "").replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
}
function maskPan(pan) {
  const digits = String(pan || "").replace(/\D/g, "").padEnd(16, "0");
  return `${digits.slice(0, 4)} •••• •••• ${digits.slice(-4)}`;
}
function luhnDigit(num) {
  let sum = 0;
  let alt = true;
  for (let i = num.length - 1; i >= 0; i -= 1) {
    let n = Number(num[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return String((10 - (sum % 10)) % 10);
}
function mintPan() {
  const base = `88${Date.now().toString().slice(-10)}${String(Math.floor(Math.random() * 90) + 10)}`.slice(0, 15);
  return base + luhnDigit(base);
}
function nizuPlastic(card, opts = {}) {
  const reveal = Boolean(opts.reveal);
  const theme = card.theme || giftThemeOf(card.amount || 0);
  const holder = card.holder || "Your name";
  const pan = reveal ? formatPan(card.pan) : maskPan(card.pan || "8800000000000000");
  const front = `<article class="nizu-plastic is-${theme}${opts.compact ? " is-compact" : ""}">
    <div class="plastic-top"><span class="plastic-brand">Nizu</span><span class="plastic-mark">N</span></div>
    <div class="plastic-mid"><span class="plastic-chip" aria-hidden="true"></span><span class="plastic-wave" aria-hidden="true"></span></div>
    <p class="plastic-value">${money(card.amount || 0)}</p>
    <p class="plastic-pan">${pan}</p>
    <div class="plastic-foot">
      <div><em>Card holder</em><strong>${escapeXml(holder)}</strong></div>
      <div><em>Spend</em><strong>Any kit</strong></div>
    </div>
  </article>`;
  if (!opts.flip || !card.id) return front;
  const flipped = Boolean(state.flipped[card.id]);
  const qr = state.giftQr[card.id] || "";
  return `<button type="button" class="gift-flip${flipped ? " is-back" : ""}" data-flip-card="${escapeXml(card.id)}" aria-label="Tap to show the till QR">
    <span class="gift-flip-inner">
      <span class="gift-flip-face gift-flip-front">${front}</span>
      <span class="gift-flip-face gift-flip-back">
        <span class="plastic-brand">Nizu till</span>
        <span class="gift-qr" data-gift-qr="${escapeXml(card.id)}">${qr ? drawGiftQr(qr) : "<span class='fine'>Loading QR…</span>"}</span>
        <span class="fine">Unique to you. Admin scan only. Expires in 5 minutes.</span>
      </span>
    </span>
  </button>`;
}
function drawGiftQr(text) {
  if (typeof qrcode !== "function") return `<span class="fine">${escapeXml(text)}</span>`;
  try {
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createSvgTag(4, 2);
  } catch {
    return `<span class="fine">${escapeXml(text)}</span>`;
  }
}
async function loadGiftQr(id, root) {
  const host = root?.querySelector("[data-gift-qr]") || document.querySelector(`[data-gift-qr="${CSS.escape(id)}"]`);
  try {
    const data = await payFetch("/api/gift/qr", { method: "POST", body: { id } });
    if (!data?.ok) {
      if (host) host.innerHTML = `<span class="fine">${escapeXml(data?.error || "Could not make a QR.")}</span>`;
      return;
    }
    state.giftQr[id] = data.payload;
    if (host) host.innerHTML = drawGiftQr(data.payload);
  } catch {
    if (host) host.innerHTML = `<span class="fine">Could not reach the shop for a till QR.</span>`;
  }
}
function issueWalletCard({ amount, holder, email, phone, note, payRef, sendTo, theirName }) {
  const card = {
    id: `GC-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`,
    pan: mintPan(),
    pin: String(Math.floor(1000 + Math.random() * 9000)),
    amount,
    balance: amount,
    holder: holder || "Nizu customer",
    email: email || "",
    phone: phone || "",
    note: note || "",
    theme: giftThemeOf(amount),
    payRef: payRef || "",
    at: new Date().toISOString(),
  };
  state.wallet.unshift(card);
  saveWallet();
  void persistGift(card, { sendTo, theirName });
  return card;
}

async function sendGiftTransfer(form) {
  if (!state.account) {
    toast("Sign in to transfer a gift card.");
    return;
  }
  const id = form.dataset.transferForm;
  const card = state.wallet.find((row) => row.id === id);
  const email = (new FormData(form).get("email") || "").toString().trim().toLowerCase();
  const name = (new FormData(form).get("name") || "").toString().trim();
  if (!card) return toast("That card is not on this profile.");
  try {
    const data = await payFetch("/api/gift/transfer", {
      method: "POST",
      body: { id, email, name, card },
    });
    if (!data?.ok) return toast(data?.error || "Could not send the code.");
    if (data.card) mergeWallet([data.card]);
    state.transferFor = "";
    renderWallet();
    toast(data.message || "We emailed you a code. Key it in to confirm this transfer.");
  } catch {
    toast("Could not reach the shop to send the code.");
  }
}

async function confirmGiftTransfer(form) {
  if (!state.account) {
    toast("Sign in to confirm this transfer.");
    return;
  }
  const id = form.dataset.confirmForm || "";
  const code = (new FormData(form).get("code") || "").toString().trim();
  try {
    const data = await payFetch("/api/gift/confirm", { method: "POST", body: { id, code } });
    if (!data?.ok) return toast(data?.error || "That code did not match.");
    if (data.card) mergeWallet([data.card]);
    form.reset?.();
    renderWallet();
    toast(data.message || "Transfer confirmed.");
  } catch {
    toast("Could not reach the shop to confirm the transfer.");
  }
}

async function submitWalletCode(form) {
  if (!state.account) {
    toast("Sign in to use a gift code.");
    setView("account", "sign-in");
    return;
  }
  const code = (new FormData(form).get("code") || "").toString().trim();
  const outgoing = state.wallet.find((row) => row.confirming || row.sent);
  if (outgoing) {
    try {
      const data = await payFetch("/api/gift/confirm", { method: "POST", body: { id: outgoing.id, code } });
      if (data?.ok) {
        if (data.card) mergeWallet([data.card]);
        form.reset?.();
        renderWallet();
        toast(data.message || "Transfer confirmed.");
        return;
      }
      if (data?.error && /match|emailed you/i.test(data.error || "")) {
        return toast(data.error);
      }
    } catch {
      /* try redeem below */
    }
  }
  if ($("#gift-redeem-code")) $("#gift-redeem-code").value = code;
  await redeemGiftCode();
}

async function cancelGiftTransfer(id) {
  if (!state.account) return;
  try {
    const data = await payFetch("/api/gift/cancel", { method: "POST", body: { id } });
    if (!data?.ok) return toast(data?.error || "Could not cancel.");
    if (data.card) mergeWallet([data.card]);
    renderWallet();
    toast(data.message || "Transfer cancelled.");
  } catch {
    toast("Could not reach the shop to cancel.");
  }
}

async function redeemGiftCode() {
  if (!state.account) {
    toast("Sign in to add a gift card.");
    setView("account", "sign-in");
    return;
  }
  const code = ($("#gift-redeem-code")?.value || "").trim();
  const note = $("#gift-redeem-note");
  try {
    const data = await payFetch("/api/gift/redeem", { method: "POST", body: { code } });
    if (!data?.ok) {
      if (note) note.textContent = data?.error || "That code did not work.";
      return toast(data?.error || "That code did not work.");
    }
    if (data.card) mergeWallet([data.card]);
    if ($("#gift-redeem-code")) $("#gift-redeem-code").value = "";
    if (note) note.textContent = "Gift card is on your profile.";
    renderWallet();
    toast(data.message || "Gift card is on your profile.");
    setView("account");
  } catch {
    toast("Could not reach the shop to add the card.");
  }
}

async function persistGift(card, extra = {}) {
  if (!state.account) return;
  try {
    const data = await payFetch("/api/gift/issue", {
      method: "POST",
      body: {
        id: card.id,
        pan: card.pan,
        pin: card.pin,
        amount: card.amount,
        balance: card.balance,
        holder: card.holder,
        phone: card.phone,
        note: card.note,
        theme: card.theme,
        payRef: card.payRef,
        at: card.at,
        sendTo: extra.sendTo || "",
        theirName: extra.theirName || "",
      },
    });
    if (data?.ok && data.card) mergeWallet([data.card]);
    if (data?.ok && extra.sendTo) toast(data.message || "We emailed you a code. Key it in to confirm this transfer.");
  } catch { /* keep the local card if the pay API is briefly down */ }
}

async function syncWallet() {
  if (!state.account) return;
  try {
    const data = await payFetch("/api/gift/list");
    if (data?.ok && Array.isArray(data.cards)) mergeWallet(data.cards);
  } catch { /* keep local cards */ }
  renderWallet();
}

function mergeWallet(cards) {
  const byId = new Map(state.wallet.map((card) => [card.id, card]));
  cards.forEach((card) => {
    const prev = byId.get(card.id) || {};
    byId.set(card.id, { ...prev, ...card });
  });
  state.wallet = [...byId.values()].sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
  saveWallet();
}
function visibleWallet() {
  if (!state.account) return [];
  const email = (state.account.email || "").toLowerCase();
  const phone = kenyaPhone(state.account.phone || "");
  return state.wallet.filter((card) => {
    if (card.sent || card.confirming) return true;
    if (!card.email && !card.phone) return true;
    if (email && (card.email || "").toLowerCase() === email) return true;
    if (phone && kenyaPhone(card.phone) === phone) return true;
    return false;
  });
}
function renderWallet() {
  const host = $("#wallet-wrap");
  if (!host) return;
  if (!state.account) {
    host.innerHTML = "";
    return;
  }
  const cards = visibleWallet();
  if (!cards.length) {
    host.innerHTML = "";
    return;
  }
  host.innerHTML = `<div class="wallet-head"><div><p class="kicker">Nizu cards</p><h2>Your gift cards</h2></div><p class="fine">Enter the code from your email here to confirm a transfer, or to add a card someone sent you.</p></div>
    <form class="gift-redeem wallet-code" data-wallet-code-form>
      <label class="field">Enter gift code
        <input name="code" maxlength="24" required autocomplete="off" spellcheck="false" placeholder="NIZU-XXXX-XXXX">
      </label>
      <button type="submit" class="btn dark">Confirm code</button>
      <p class="fine">If you sent a card, this confirms the transfer. If you received one, it adds it to your profile.</p>
    </form>
    <div class="wallet-list">${cards.map((card) => {
      const open = Boolean(state.revealed[card.id]);
      const confirming = Boolean(card.confirming);
      const sent = Boolean(card.sent) && !confirming;
      const formOpen = state.transferFor === card.id;
      const who = card.pendingName || card.pendingEmail || "them";
      let meta = `Issued ${new Date(card.at).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}`;
      if (confirming) meta = `Key in the code from your email to confirm the transfer to ${escapeXml(who)}.`;
      if (sent) meta = `Transfer confirmed. Code sent to ${escapeXml(card.pendingEmail || "their email")}. Waiting for them to key it in.`;
      return `<article class="wallet-card${open ? "" : " wallet-hidden"}${sent ? " is-sent" : ""}" data-wallet="${card.id}">
        ${nizuPlastic(card, { reveal: open && !sent && !confirming, flip: !sent })}
        <div class="wallet-meta">
          <p class="fine">${meta}</p>
          ${sent ? "" : confirming ? `<form class="transfer-form" data-confirm-form="${card.id}">
            <label class="field">Enter the code from your email <input name="code" maxlength="24" required autocomplete="off" spellcheck="false" placeholder="NIZU-XXXX-XXXX"></label>
            <div class="wallet-actions">
              <button type="submit" class="btn dark">Confirm transfer</button>
              <button type="button" class="btn line" data-cancel-transfer="${card.id}">Cancel</button>
            </div>
          </form>` : `<dl>
            <dt>Number</dt><dd class="wallet-secret">${open ? formatPan(card.pan) : maskPan(card.pan)}</dd>
            <dt>PIN</dt><dd class="wallet-secret">${open ? card.pin : "••••"}</dd>
            <dt>Balance</dt><dd>${money(card.balance)}</dd>
            ${card.note ? `<dt>Note</dt><dd>${escapeXml(card.note)}</dd>` : ""}
          </dl>
          <div class="wallet-actions">
            <button type="button" class="btn ${open ? "line" : "dark"}" data-unhide-card="${card.id}">${open ? "Hide details" : "Unhide"}</button>
            <button type="button" class="btn line" data-transfer-card="${card.id}">${formOpen ? "Cancel transfer" : "Transfer"}</button>
          </div>
          ${formOpen ? `<form class="transfer-form" data-transfer-form="${card.id}">
            <label class="field">Their name <input name="name" maxlength="28" required placeholder="Who it’s for"></label>
            <label class="field">Their email <input name="email" type="email" required placeholder="We’ll email you a confirm code"></label>
            <button type="submit" class="btn dark">Email me the code</button>
          </form>` : ""}`}
        </div>
      </article>`;
    }).join("")}</div>`;
}
function renderGifts() {
  const grid = $("#gift-grid");
  const gate = $("#gift-gate");
  const perks = document.querySelector(".gift-perks");
  if (!grid) return;
  const signedIn = Boolean(state.account);
  if (gate) gate.hidden = signedIn;
  if (perks) perks.hidden = false;
  const redeem = $("#gift-redeem-form");
  if (redeem) redeem.hidden = false;
  const note = $("#gift-redeem-note");
  if (note) {
    note.textContent = signedIn
      ? "If someone transferred a card to you, key in the code from their email."
      : "Sign in, then key in the code from the email.";
  }
  if (!signedIn) {
    grid.innerHTML = "";
    return;
  }
  grid.innerHTML = PRODUCTS.filter((p) => p.kind === "gift").map((product) => `
    <article class="gift-offer">
      ${nizuPlastic({ amount: product.price, holder: "Your name", pan: "8800000000001400", theme: product.giftTheme }, { reveal: false })}
      <div>
        <h3>${money(product.price)} gift card</h3>
        <p class="price">Spend on any jersey, gym wear or shoes.</p>
      </div>
      <button type="button" class="btn dark" data-gift-buy="${product.id}">Buy this card</button>
    </article>`).join("");
}
function giftBuyProduct() {
  return findProduct(state.giftBuy) || PRODUCTS.find((p) => p.kind === "gift");
}
function renderGiftPay() {
  const product = giftBuyProduct();
  const preview = $("#gift-pay-preview");
  if (!product || !preview) {
    setView("gifts");
    return;
  }
  const holder = $("#gift-holder")?.value || state.checkout.name || state.account?.name || "Your name";
  preview.innerHTML = nizuPlastic({ amount: product.price, holder, pan: "8800000000001400", theme: product.giftTheme });
  if ($("#gift-holder") && !$("#gift-holder").value) $("#gift-holder").value = state.account?.name || state.checkout.name || "";
  if ($("#gift-phone") && !$("#gift-phone").value) $("#gift-phone").value = state.account?.phone || state.checkout.phone || "";
  if ($("#gift-email") && !$("#gift-email").value) $("#gift-email").value = state.account?.email || "";
  paintPressed(document, "data-gift-pay", state.checkout.pay);
  if ($("#gift-who")) $("#gift-who").value = state.giftWho || "me";
  const them = $("#gift-them");
  if (them) them.hidden = state.giftWho !== "them";
  paintGiftPayReady();
}
function giftPayReady() {
  const holder = ($("#gift-holder")?.value || "").trim();
  const phone = kenyaPhone($("#gift-phone")?.value || "");
  if (!holder) return "Add the name that should be printed on the card.";
  if (!phone) return "Add a Kenyan phone for M-Pesa and the profile.";
  if (state.giftWho === "them") {
    const theirName = ($("#gift-their-name")?.value || "").trim();
    const theirEmail = ($("#gift-their-email")?.value || "").trim().toLowerCase();
    if (!theirName) return "Add the name of the person you’re gifting.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(theirEmail)) return "Add their email so we can send the redeem code.";
  }
  return "";
}
function openGiftPay(id) {
  if (!state.account) {
    toast("Sign in to buy a gift card.");
    setView("account", "sign-in");
    return;
  }
  state.giftBuy = id;
  state.payingGift = false;
  state.checkout.pay = state.checkout.pay || "mpesa";
  setView("gift-pay");
}
function paintGiftPayReady() {
  const ready = $("#gift-pay-ready");
  const pay = $("#gift-pay-now");
  const err = giftPayReady();
  const product = giftBuyProduct();
  if (ready) {
    ready.textContent = err || (state.checkout.pay === "card"
      ? (state.payLive.card
        ? "Visa / Mastercard on IntaSend. You leave the shop, pay, then come back."
        : "Card needs IntaSend live keys (ISPubKey_live_ / ISSecretKey_live_) in .env.")
      : (state.payLive.mpesa
        ? `M-Pesa STK on your phone · ${state.payLive.mpesaProvider || state.payLive.provider}`
        : "M-Pesa STK needs live IntaSend or Daraja keys in .env"));
  }
  if (pay) {
    pay.disabled = Boolean(err);
    pay.textContent = product ? `Pay ${money(product.price)}` : "Pay";
  }
}

function renderFavourites() {
  const grid = $("#fav-grid");
  if (!grid) return;
  const badge = $("#fav-count");
  if (badge) {
    badge.hidden = state.favs.length === 0;
    badge.textContent = String(state.favs.length);
  }
  $$(".fav-nav").forEach((btn) => btn.classList.toggle("has-favs", state.favs.length > 0));
  if (!state.favs.length) {
    grid.innerHTML = `<div class="fav-empty">
      <p>You haven’t followed a club yet.</p>
      <button type="button" class="btn dark" data-go="browse" style="margin-top:16px">Choose a league</button>
    </div>`;
    return;
  }
  grid.innerHTML = state.favs.map((id) => {
    const club = clubMeta(id);
    if (!club) return "";
    const league = leagueById(club.league);
    const alert = state.alerts[id];
    const jersey = club.image && typeof isInventedFile === "function" && !isInventedFile(club.image);
    const markSrc = jersey ? assetUrl(club.image) : crestImgSrc(clubCrestSrc(id));
    return `<article class="fav-club">
      <img class="${jersey ? "" : "fav-crest"}" src="${markSrc}" alt="${club.team}" referrerpolicy="no-referrer" data-local="${assetUrl(`images/crests/${id}.svg`)}" data-letters="${escapeXml(club.crest || club.team.slice(0, 2))}" data-color="${escapeXml(club.color || "#12315a")}" onerror="crestImgError(this)">
      <div>
        <h3>${club.team}</h3>
        <p class="price">${league?.name || ""} · ${alert ? `Updates on ${alert.email || alert.phone}` : "No alerts yet"}</p>
        <ul class="update-list">${updatesFor(id).map((row) => `<li><time>${row.date}</time>${row.text}</li>`).join("")}</ul>
        <div class="fav-actions">
          <button type="button" class="btn dark" data-club="${id}">Shop kits</button>
          <button type="button" class="btn line" data-alerts="${id}">${alert ? "Edit alerts" : "Get updates"}</button>
          <button type="button" class="text-btn" data-fav="${id}">Unfollow</button>
        </div>
      </div>
    </article>`;
  }).join("");
}

function renderRetroOptions(host, compact) {
  if (!host) return;
  host.innerHTML = RETRO_OPTIONS.map((opt) => {
    const on = !compact && state.retroCut === opt.id;
    return `<button type="button" class="retro-opt${on ? " is-on" : ""}" data-retro="${opt.id}" aria-pressed="${on}">${opt.label}</button>`;
  }).join("");
}

function retroList() {
  return PRODUCTS.filter((product) => {
    if (product.group !== "retro") return false;
    const cut = state.retroCut || "all";
    const matchCut = cut === "all" || (cut === "customise" ? RETRO_PRINTABLE.has(product.retroCut) : product.retroCut === cut);
    const matchDecade = !state.retroDecade || product.decade === state.retroDecade;
    const matchRegion = !state.retroRegion || product.region === state.retroRegion;
    return matchCut && matchDecade && matchRegion;
  });
}

function renderRetro() {
  renderRetroOptions($("#retro-options"), false);
  const decades = $("#retro-decades");
  if (decades) {
    decades.innerHTML = RETRO_DECADES.map((decade) =>
      `<button type="button" class="chip" data-retro="${state.retroCut || "all"}" data-decade="${decade.id}" aria-pressed="${state.retroDecade === decade.id}">${decade.label}</button>`
    ).join("");
  }
  const regions = $("#retro-regions");
  if (regions) {
    regions.innerHTML = RETRO_REGIONS.map((region) =>
      `<button type="button" class="chip" data-retro="${state.retroCut || "all"}" data-region="${region.id}" aria-pressed="${state.retroRegion === region.id}">${region.label}</button>`
    ).join("");
  }
  const items = retroList();
  const grid = $("#retro-grid");
  if (grid) {
    grid.innerHTML = items.length
      ? items.map((product) => productCard(product)).join("")
      : `<p class="empty">Nothing in that retro cut yet.</p>`;
  }
  const count = $("#retro-count");
  if (count) count.textContent = `${items.length} retro item${items.length === 1 ? "" : "s"}`;
}

function paintChristmas() {
  const strip = $("#xmas-strip");
  if (!strip) return;
  strip.hidden = true;
  strip.classList.remove("is-on");
}

function renderHome() {
  paintChristmas();
  renderPlBanner();
  renderKitHero();
  const homeLeagues = $("#home-leagues");
  if (homeLeagues) homeLeagues.innerHTML = LEAGUES.map(leagueTile).join("");
  const depts = $("#dept-grid");
  if (depts) depts.innerHTML = DEPT_CARDS.map(deptCard).join("");
  const jerseys = PRODUCTS.filter((p) => p.kind === "tshirt" && p.group !== "retro" && p.season === CURRENT_SEASON)
    .sort((a, b) => Number(Boolean(b.image && !isInventedFile(b.image))) - Number(Boolean(a.image && !isInventedFile(a.image))))
    .slice(0, 8);
  const fill = (id, items) => {
    const host = $(id);
    if (host) host.innerHTML = items.map((product) => productCard(product)).join("");
  };
  fill("#featured-top", jerseys);
}

const DEPT_CARDS = [
  { id: "kits", title: "Jerseys", note: "Club kits this season and last", image: "images/jerseys/premier-league/chelsea/2026-27-home-front.png" },
  { id: "rugby", title: "Rugby", note: "Kenya, nations and club shirts", image: "images/jerseys/kenya-rugby/home.png" },
  { id: "brand", title: "Brand tees", note: "Crew and polo. Print a name. Order in bulk", image: "images/shop/brand-tee-black.png" },
  { id: "gym", title: "Gym wear", note: "Sets, hoodies, bags", image: "images/shop/gym-set.jpg" },
  { id: "ball", title: "Balls", note: "Match, kids, indoor", image: "images/shop/ball-al-rihla.png" },
  { id: "shoes", title: "Shoes", note: "Boots, turf, trainers", image: "images/shop/shoe-mercurial.png" },
  { id: "retro", title: "Retro", note: "Classic kits at 500", image: "images/jerseys/retro/man-utd.png" },
  { id: "shorts", title: "Shorts", note: "Finish the kit", image: "images/shop/chelsea-shorts.jpg" },
];

function deptCard(dept) {
  return `<button type="button" class="dept-card" data-filter-jump="${dept.id}">
    <img src="${assetUrl(dept.image)}" alt="" loading="lazy">
    <span>${dept.title}</span>
    <em>${dept.note}</em>
  </button>`;
}

function renderSeeds() {
  const row = $("#seed-row");
  if (!row) return;
  row.innerHTML = PRODUCTS.slice(0, 3).map((product) => productCard(product, { hideActions: true })).join("");
}

const SHOE_TYPES = [
  { id: "all", label: "All shoes" },
  { id: "fg", label: "Football boots" },
  { id: "tf", label: "Turf" },
  { id: "indoor", label: "Indoor" },
  { id: "trainers", label: "Trainers" },
  { id: "hoop", label: "Basketball" },
];

function shoeChipHtml() {
  return SHOE_TYPES.map((type) =>
    `<button type="button" class="chip" data-shoe-type="${type.id}" aria-pressed="${state.shoeType === type.id}">${type.label}</button>`
  ).join("");
}

function renderShoeChips() {
  ["#shoe-chips", "#home-shoe-chips"].forEach((sel) => {
    const host = $(sel);
    if (!host) return;
    host.innerHTML = shoeChipHtml();
    if (sel === "#shoe-chips") host.hidden = state.filter !== "shoes";
  });
}

function paintFilterDock() {
  const dock = $(".filter-dock");
  if (dock) dock.hidden = !state.filtersOpen;
  $$("[data-filters]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(Boolean(state.filtersOpen)));
    btn.classList.toggle("is-on", Boolean(state.filtersOpen));
  });
}

function renderChips() {
  const chips = $("#chips");
  if (chips) {
    chips.innerHTML = FILTERS.map((filter) =>
      `<button type="button" class="chip" data-filter="${filter.id}" aria-pressed="${state.filter === filter.id}">${filter.label}</button>`
    ).join("");
  }
  renderShoeChips();
  const seasons = $("#season-chips");
  if (seasons) {
    seasons.innerHTML = SEASONS.map((season) =>
      `<button type="button" class="chip" data-season="${season.id}" aria-pressed="${state.season === season.id}">${season.label}</button>`
    ).join("");
  }
  const leagueChips = $("#league-chips");
  if (leagueChips) {
    const rows = [{ id: "", name: "All leagues" }, ...LEAGUES];
    leagueChips.innerHTML = rows.map((league) =>
      `<button type="button" class="chip" data-league-filter="${league.id}" aria-pressed="${state.league === league.id}">${league.name}</button>`
    ).join("");
  }
  paintFilterDock();
}

function paintPressed(root, attr, value) {
  $$(`[${attr}]`, root).forEach((btn) => btn.setAttribute("aria-pressed", String(btn.getAttribute(attr) === value)));
}

function applyKitPose() {
  const box = $("#jersey-stage .kit-3d");
  if (!box) return;
  box.style.setProperty("--spin", `${state.spin || 0}deg`);
  box.style.setProperty("--pitch", `${typeof state.pitch === "number" ? state.pitch : 14}deg`);
  const ang = ((state.spin % 360) + 360) % 360;
  const edge = Math.min(Math.abs(ang - 90), Math.abs(ang - 270), Math.abs(ang - 450));
  box.classList.toggle("is-back", state.side === "back");
  box.classList.toggle("is-edge", edge < 58);
}

function openingSide(product, colorId) {
  if (!product) return "front";
  const season = state.design.catalogSeason || cardSeason(product);
  if (photoRecord(product, season, colorId, "front")?.src) return "front";
  if (photoRecord(product, season, colorId, "back")?.src) return "back";
  return "front";
}

function showSide(side) {
  state.side = side;
  state.spin = side === "back" ? 180 : 0;
  if (typeof state.pitch !== "number") state.pitch = 14;
  applyKitPose();
  paintPressed(document, "data-side", side);
}

function bindKitDrag() {
  const box = $("#jersey-stage .kit-3d");
  if (!box || box.dataset.dragBound) return;
  box.dataset.dragBound = "1";
  let drag = false;
  let x0 = 0;
  let y0 = 0;
  let spin0 = 0;
  let pitch0 = 14;
  let vx = 0;
  let vy = 0;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let glide = 0;
  const syncCaption = () => {
    const ang = ((state.spin % 360) + 360) % 360;
    state.side = ang > 90 && ang < 270 ? "back" : "front";
    paintPressed(document, "data-side", state.side);
  };
  const pose = () => {
    applyKitPose();
    syncCaption();
  };
  box.addEventListener("pointerdown", (event) => {
    drag = true;
    cancelAnimationFrame(glide);
    x0 = lastX = event.clientX;
    y0 = lastY = event.clientY;
    lastT = performance.now();
    spin0 = state.spin || 0;
    pitch0 = typeof state.pitch === "number" ? state.pitch : 14;
    vx = 0;
    vy = 0;
    box.classList.add("is-drag");
    box.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  box.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    vx = (event.clientX - lastX) / dt;
    vy = (event.clientY - lastY) / dt;
    lastX = event.clientX;
    lastY = event.clientY;
    lastT = now;
    state.spin = spin0 + (event.clientX - x0) * 0.9;
    state.pitch = Math.max(-32, Math.min(38, pitch0 - (event.clientY - y0) * 0.42));
    pose();
  });
  const end = () => {
    if (!drag) return;
    drag = false;
    box.classList.remove("is-drag");
    let spinV = vx * 16;
    let pitchV = -vy * 10;
    const coast = () => {
      spinV *= 0.94;
      pitchV *= 0.9;
      if (Math.abs(spinV) < 0.08 && Math.abs(pitchV) < 0.08) return;
      state.spin = (state.spin || 0) + spinV;
      state.pitch = Math.max(-32, Math.min(38, (state.pitch || 14) + pitchV));
      pose();
      glide = requestAnimationFrame(coast);
    };
    glide = requestAnimationFrame(coast);
    pose();
  };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);
}

function fillSelect(el, html) {
  if (el) el.innerHTML = html;
}

function renderCustomizer() {
  const design = state.design;
  const product = findProduct(design.productId) || PRODUCTS[0];
  const template = templateOf(design.templateId, product);
  const key = `${product.id}|${template.season}`;
  const singleGk = product.kind === "gk" && product.colors.length < 2;
  const keepOwn = isBrand(product) || product.sport === "rugby" || product.id === "kenya" || product.id === "inter-miami";
  if (!singleGk && !keepOwn && typeof catalogKits === "function" && state.kitKey !== key) {
    state.kitKey = key;
    state.releasedKits = catalogKits(product, template.season);
    state.kitNote = `Reading ${product.team} ${template.season} kits…`;
    applyColorToDesign(product, colorway(product, design.colorId), { keepTemplate: true });
  }
  const kits = activeColors(product);
  const printOn = Boolean(String(design.name || "").trim() || String(design.number || "").trim());
  state.printOn = printOn;
  const liveDesign = printOn ? design : { ...design, name: "", number: "" };
  paintStage(product, liveDesign);
  const brand = isBrand(product);
  const qty = brand ? Math.max(1, Number(design.qty || $("#bulk-qty")?.value || 1)) : 1;
  if (brand) state.design.qty = qty;
  const kitPrice = brand ? brandUnitPrice(qty) : (product.price || BASE_PRICE);
  const chosenBadges = brand ? [] : syncBadges(product);
  const badgeFee = badgeFeeOf(chosenBadges);
  const extra = (printOn ? printCost(design.name, design.number) : 0) + badgeFee;
  const title = $("#custom-title");
  if (title) title.textContent = product.team;
  const priceEl = $("#custom-price");
  if (priceEl) {
    const unit = kitPrice + extra;
    priceEl.textContent = qty > 1 ? `${money(unit * qty)} · ${qty} × ${money(unit)}` : money(unit);
  }
  const printFee = printOn ? printCost(design.name, design.number) : 0;
  $("#badge-label")?.toggleAttribute("hidden", brand);
  $("#badge-picks")?.toggleAttribute("hidden", brand);
  document.querySelector(".pdp-or")?.toggleAttribute("hidden", brand);
  $("#bulk-order")?.toggleAttribute("hidden", !brand);
  if ($("#print-label")) $("#print-label").textContent = brand ? "Brand this tee" : "Add name and number";
  if ($("#open-print-pop")) $("#open-print-pop").textContent = brand ? "Place the print" : "Customise on the shirt";
  if ($("#name")) $("#name").placeholder = brand ? "Company / slogan" : "Enter name";
  if ($("#bulk-qty") && brand) $("#bulk-qty").innerHTML = bulkQtyOptions(qty);
  if ($("#bulk-note")) {
    $("#bulk-note").textContent = qty >= 25
      ? `${qty} tees at ${money(kitPrice)} each.`
      : qty >= 10
      ? `${qty} tees at ${money(kitPrice)} each. 25+ drop to ${money(BRAND_BULK_25)}.`
      : `1–9 tees ${money(BRAND_PRICE)} each. 10+ ${money(BRAND_BULK_10)}. 25+ ${money(BRAND_BULK_25)}. Print extra per shirt.`;
  }
  const seasonSelect = $("#catalog-season");
  if (seasonSelect) {
    const seasons = seasonsFor(product);
    const showSeason = Boolean(product.verifiedOnly) && seasons.length > 1;
    seasonSelect.parentElement.hidden = !showSeason;
    seasonSelect.hidden = !showSeason;
    if (showSeason) {
      seasonSelect.innerHTML = seasons.map((season) => `<option value="${season}" ${season === activeSeason(product) ? "selected" : ""}>${season}</option>`).join("");
    }
  }
  const colorSelect = $("#color-select");
  if (colorSelect) colorSelect.parentElement.hidden = kits.length < 2;
  $("#price-note").textContent = brand
    ? [`Slogan ${money(NAME_FEE)} · number ${money(NUMBER_FEE)}`, printFee ? `print ${money(printFee)}` : "plain tee", `${qty} × ${money(kitPrice)}`].join(" · ")
    : [
      `Name ${money(NAME_FEE)} · number ${money(NUMBER_FEE)}`,
      printFee ? `print ${money(printFee)}` : "plain print",
      badgeFee ? `${chosenBadges.map((id) => badgeById(id).name).join(" + ")} ${money(badgeFee)}` : "",
    ].filter(Boolean).join(" · ");
  const badgeHost = $("#badge-picks");
  if (badgeHost && !brand) {
    const options = badgesFor(product);
    const chosen = new Set(chosenBadges);
    badgeHost.innerHTML = options.map((badge) => {
      const pressed = badge.id === "none" ? chosen.size === 0 : chosen.has(badge.id);
      const mark = badge.mark
        ? `<img src="${assetUrl(badge.mark)}" alt="">`
        : `<span class="badge-none" aria-hidden="true">×</span>`;
      const cost = badge.price ? `+ ${money(badge.price)}` : money(0);
      return `<button type="button" class="badge-opt" data-badge="${badge.id}" aria-pressed="${pressed}">
        <i>${mark}</i>
        <span><strong>${badge.name}</strong><em>${cost}</em></span>
      </button>`;
    }).join("");
  }
  if ($("#name")) $("#name").value = design.name;
  if ($("#number")) $("#number").value = design.number;
  $("#gender-select").value = design.gender;
  $("#age-select").value = design.age;
  fillSelect($("#size-select"), optionList(sizesFor(design.age), design.size));
  fillSelect($("#color-select"), optionList(kits, design.colorId, (c) => c.id, (c) => c.label));
  $("#print-options")?.classList.toggle("is-open", printOn);
  paintPressed(document, "data-print", printOn ? "on" : "off");
  const picks = $("#color-picks");
  if (picks) {
    picks.innerHTML = kits.map((c) => {
      const still = kitStillInfo(product, c);
      const filter = still.dedicated ? "" : photoFilter(still.fromHex, c.base);
      return `<button type="button" class="color-pick kit-pick" data-colorway="${c.id}" aria-pressed="${c.id === design.colorId}" title="${c.label}">
        <span class="kit-thumb">
          ${productShot(product, "kit-thumb-img", filter, still.src)}
        </span>
        <span class="kit-pick-copy"><strong>${c.label}</strong><em>${brand ? (product.cut === "polo" ? "Polo" : "Crew tee") : template.season}</em></span>
      </button>`;
    }).join("");
  }
  const also = $("#also-add");
  if (also) {
    const extras = kitShortsFor(product).slice(0, 3);
    also.innerHTML = extras.length ? `<h3 class="also-title">Why not also add?</h3><div class="also-row">${extras.map((item) =>
      `<button type="button" class="also-card" data-open="${item.id}">${productShot(item, "also-img")}<span>${item.team}</span><strong>${money(item.price || 0)}</strong></button>`
    ).join("")}</div>` : "";
  }
  queueSeasonKits(product, template);
  paintPressed(document, "data-side", state.side);
}

function renderPhotoAdmin() {
  const host = $("#photo-admin");
  if (!host) return;
  const clubs = PRODUCTS.filter((product) => product.verifiedOnly && VERIFIED_CLUBS.has(clubKey(product)) && product.group !== "retro" && (product.kind === "tshirt" || product.kind === "gk"));
  host.innerHTML = clubs.map((product) => product.colors.map((color) => seasonsFor(product).map((season) => {
    const front = photoRecord(product, season, color.id, "front");
    const back = photoRecord(product, season, color.id, "back");
    const thumb = (record) => record?.src ? `<img src="${assetUrl(record.src)}" alt="">` : `<span class="no-photo">None</span>`;
    return `<article class="photo-row">
      <header><strong>${product.team}</strong> · ${color.label} · ${season} · ${money(product.price || BASE_PRICE)}</header>
      <p class="fine">${listingCopy(product, season, color.id)}</p>
      <div class="photo-pair">
        <label>Front ${thumb(front)}
          <input type="file" accept="image/*" data-photo-file="${product.id}" data-photo-season="${season}" data-photo-slot="${color.id}" data-photo-side="front">
        </label>
        <label>Back ${thumb(back)}
          <input type="file" accept="image/*" data-photo-file="${product.id}" data-photo-season="${season}" data-photo-slot="${color.id}" data-photo-side="back">
        </label>
      </div>
      ${front?.source === "admin" ? `<button type="button" data-photo-clear="${product.id}" data-photo-season="${season}" data-photo-slot="${color.id}" data-photo-side="front">Remove front upload</button>` : ""}
      ${back?.source === "admin" ? `<button type="button" data-photo-clear="${product.id}" data-photo-season="${season}" data-photo-slot="${color.id}" data-photo-side="back">Remove back upload</button>` : ""}
    </article>`;
  }).join("")).join("")).join("");
}

function setView(view, anchor) {
  state.view = view;
  document.body.dataset.view = view;
  $$("[data-page]").forEach((page) => { page.hidden = page.dataset.page !== view; });
  $$(".primary-nav button").forEach((btn) => {
    const jump = btn.dataset.filterJump;
    const on = btn.dataset.go === view || (view === "shop" && jump && jump === state.filter);
    if (on) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  paintFilterDock();
  closeMenu();
  closeAccountMenu();
  closeSearch();
  if (view === "shop") renderShop();
  if (view === "retro") renderRetro();
  if (view === "browse") renderBrowse();
  if (view === "gifts") renderGifts();
  if (view === "gift-pay") {
    if (!state.account) {
      toast("Sign in to buy a gift card.");
      return setView("account", "sign-in");
    }
    renderGiftPay();
  }
  if (view === "favourites") renderFavourites();
  if (view === "customize") {
    loadChelseaFont();
    renderCustomizer();
  }
  if (view === "home") renderHome();
  if (view === "account" || view === "profile") renderAccount();
  if (view === "photos") renderPhotoAdmin();
  if (view === "orders") renderOrders();
  if (view === "checkout") renderCheckout();
  if (view === "track") renderTrack(true);
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  if (anchor) {
    requestAnimationFrame(() => {
      const el = document.getElementById(anchor);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (el.matches(".faq")) el.setAttribute("aria-expanded", "true");
      }
    });
  }
}

function applyColorToDesign(product, color, opts = {}) {
  state.design.productId = product.id;
  state.design.garment = product.sport === "basketball" ? "basketball" : "football";
  state.design.pattern = color.pattern;
  state.design.neck = color.neck;
  state.design.base = color.base;
  state.design.accent = color.accent;
  state.design.colorId = color.id;
  state.design.crest = product.crest;
  if (!opts.keepTemplate) state.design.templateId = templateForProduct(product).id;
}

let kitLoadToken = 0;
function queueSeasonKits(product, template) {
  if (!canPrint(product) || typeof fetchClubKits !== "function") return;
  if (isBrand(product) || product.sport === "rugby" || product.id === "kenya" || product.id === "inter-miami") return;
  if (product.kind === "gk" && product.colors.length < 2) return;
  const key = `${product.id}|${template.season}`;
  if (state.kitFetched === key) return;
  const token = ++kitLoadToken;
  state.kitFetched = key;
  fetchClubKits(product, template.season).then((result) => {
    if (token !== kitLoadToken) return;
    state.releasedKits = result.kits;
    state.kitSource = result.source;
    const count = result.kits.length;
    state.kitNote = result.source === "api"
      ? `${count} official ${template.season} kits · home, away, third`
      : `${count} ${template.season} kits released · home, away and third`;
    const next = colorway(product, state.design.colorId);
    applyColorToDesign(product, next, { keepTemplate: true });
    if (state.view === "customize") renderCustomizer();
  }).catch(() => {
    if (token !== kitLoadToken) return;
    state.kitNote = `${state.releasedKits.length} ${template.season} kits · home, away and third`;
    if (state.view === "customize") renderCustomizer();
  });
}

function useProduct(id, colorId, opts = {}) {
  const product = findProduct(id);
  if (!product) return;
  if (product.kind === "gift") {
    openGiftPay(product.id);
    return;
  }
  if (!canPrint(product) || opts.sheetOnly) {
    openSheet({ productId: id, colorId, size: opts.size, gender: opts.gender, age: opts.age });
    return;
  }
  const color = colorway(product, colorId);
  state.kitKey = "";
  state.kitFetched = "";
  state.design.catalogSeason = cardSeason(product);
  applyColorToDesign(product, color);
  if (opts.size && sizesFor(state.design.age).includes(opts.size)) state.design.size = opts.size;
  if (opts.gender) state.design.gender = opts.gender;
  if (opts.age) {
    state.design.age = opts.age;
    if (!sizesFor(state.design.age).includes(state.design.size)) state.design.size = sizesFor(state.design.age)[0];
  }
  state.printOn = Boolean(opts.printOn || product.legend);
  if (opts.qty) state.design.qty = Math.max(1, Number(opts.qty) || 1);
  syncBadges(product);
  if (product.legend) {
    state.design.name = product.legend.name;
    state.design.number = product.legend.number;
  } else if (!state.printOn) {
    state.design.name = "";
    state.design.number = "";
  }
  showSide(openingSide(product, color.id));
  setView("customize");
}

function openSheet(config) {
  const product = findProduct(config.productId) || PRODUCTS[0];
  const audience = audienceFromFilter();
  const age = config.age || audience.age;
  const gender = config.gender || audience.gender;
  const size = config.size && sizesFor(age).includes(config.size) ? config.size : sizesFor(age)[age === "adult" ? 2 : 1];
  const color = colorway(product, config.colorId);
  state.sheet = {
    productId: product.id,
    gender,
    age,
    size,
    colorId: color.id,
    wantName: Boolean(config.name),
    wantNumber: Boolean(config.number),
    name: config.name || "",
    number: config.number || "",
    fromCustomizer: Boolean(config.fromCustomizer),
    design: config.fromCustomizer ? { ...state.design } : null,
  };
  $("#sheet").hidden = false;
  $("#sheet-scrim").hidden = false;
  document.body.classList.add("lock");
  renderSheet();
}

function closeSheet() {
  $("#sheet").hidden = true;
  $("#sheet-scrim").hidden = true;
  state.sheet = null;
  if ($("#cart").hidden) document.body.classList.remove("lock");
}

function sheetPreviewOpts() {
  const sheet = state.sheet;
  const product = findProduct(sheet.productId);
  if (sheet.fromCustomizer && sheet.design) {
    return {
      ...sheet.design,
      name: sheet.wantName ? sheet.name : "",
      number: sheet.wantNumber ? sheet.number : "",
      side: "back",
      crest: product.crest,
    };
  }
  const color = colorway(product, sheet.colorId);
  return previewFrom(product, color, {
    name: sheet.wantName ? sheet.name : "",
    number: sheet.wantNumber ? sheet.number : "",
    side: "back",
  });
}

function renderSheet() {
  const sheet = state.sheet;
  if (!sheet) return;
  const product = findProduct(sheet.productId);
  const color = colorway(product, sheet.colorId);
  const gift = product.kind === "gift";
  $$("#sheet-form .pair").forEach((el) => { el.hidden = gift; });
  const kitPrice = product.price || BASE_PRICE;
  const printName = sheet.name || sheet.design?.name || "";
  const printNumber = sheet.number || sheet.design?.number || "";
  const previewDesign = sheet.fromCustomizer && sheet.design
    ? { ...sheet.design, name: printName, number: printNumber, size: sheet.size, gender: sheet.gender, age: sheet.age, colorId: sheet.colorId }
    : { ...previewFrom(product, color), name: printName, number: printNumber, size: sheet.size, gender: sheet.gender, age: sheet.age, colorId: sheet.colorId };
  const showBack = Boolean(printName || printNumber);
  $("#sheet-preview").innerHTML = `<div class="sheet-preview">
    ${gift ? productShot(product, "suggest-shot") : liveKit(product, previewDesign, { side: showBack ? "back" : "front", name: printName, number: printNumber, size: sheet.size, compact: true })}
    <div>
      <strong>${gift ? `Gift card · ${money(kitPrice)}` : product.name}</strong>
      <p class="price">${gift ? "Redeem on any jersey" : `${color.label} · ${genderLabel(sheet.gender)} · ${ageLabel(sheet.age)} · ${sheet.size}`}</p>
    </div>
  </div>`;
  const customizeBtn = $("#sheet-customize");
  if (customizeBtn) customizeBtn.hidden = gift || !canPrint(product);
  fillSelect($("#sheet-gender"), optionList(GENDERS, sheet.gender, (g) => g.id, (g) => g.label));
  fillSelect($("#sheet-age"), optionList(AGES, sheet.age, (a) => a.id, (a) => a.label));
  fillSelect($("#sheet-size"), optionList(sizesFor(sheet.age), sheet.size));
  fillSelect($("#sheet-color"), optionList(product.colors, sheet.colorId, (c) => c.id, (c) => c.label));
  const extra = printCost(printName, printNumber);
  const sheetBadges = selectedBadges(sheet.design);
  const badgeFee = badgeFeeOf(sheetBadges);
  const badgeName = sheetBadges.map((id) => badgeById(id).name).join(" + ");
  $("#sheet-math").innerHTML = `
    <div><span>${gift ? "Gift card" : "Kit"}</span><span>${money(kitPrice)}</span></div>
    ${extra ? `<div><span>Print</span><span>${money(extra)}</span></div>` : ""}
    ${badgeFee ? `<div><span>${badgeName}</span><span>${money(badgeFee)}</span></div>` : ""}
    <div class="grand"><span>Total</span><span>${money(kitPrice + extra + badgeFee)}</span></div>`;
}

function addConfiguredKit(opts = {}) {
  const sheet = state.sheet;
  if (!sheet) return;
  const product = findProduct(sheet.productId);
  const color = colorway(product, sheet.colorId);
  const gift = product.kind === "gift";
  const printName = (sheet.name || sheet.design?.name || "").toUpperCase();
  const printNumber = sheet.number || sheet.design?.number || "";
  const preview = sheet.fromCustomizer && sheet.design
    ? { ...sheet.design, name: printName, number: printNumber, crest: product.crest }
    : previewFrom(product, color, { name: printName, number: printNumber });
  const sheetBadges = selectedBadges(sheet.design);
  addToBag({
    productId: product.id,
    title: gift ? `Gift card · ${money(product.price)}` : product.name,
    team: product.team,
    size: gift ? "—" : sheet.size,
    colorId: color.id,
    season: product.season,
    colorLabel: gift ? "Gift card" : (sheet.fromCustomizer ? "Custom mix" : color.label),
    gender: sheet.gender,
    age: sheet.age,
    printName,
    number: printNumber,
    preview,
    kitPrice: product.price,
    kind: product.kind,
    qty: isBrand(product) ? Math.max(1, Number($("#bulk-qty")?.value || sheet.qty || 1)) : 1,
    badgeId: sheetBadges[0] || "none",
    badgeIds: sheetBadges,
    badgePrice: badgeFeeOf(sheetBadges),
  }, true);
  const from = opts.from || $("#sheet-preview") || $("#jersey-stage");
  const goHome = Boolean(opts.goHome);
  flyKitToBag(from, () => {
    closeSheet();
    if (goHome) setView("home");
  });
}

function sheetFromDesign() {
  const printOn = Boolean(String(state.design.name || "").trim() || String(state.design.number || "").trim());
  const product = findProduct(state.design.productId) || PRODUCTS[0];
  const audience = audienceFromFilter();
  const age = state.design.age || audience.age;
  const gender = state.design.gender || audience.gender;
  const size = state.design.size && sizesFor(age).includes(state.design.size) ? state.design.size : (sizesFor(age)[age === "adult" ? 2 : 1] || "M");
  const color = colorway(product, state.design.colorId);
  return {
    productId: product.id,
    gender,
    age,
    size,
    colorId: color.id,
    wantName: printOn,
    wantNumber: printOn,
    name: printOn ? state.design.name : "",
    number: printOn ? state.design.number : "",
    fromCustomizer: true,
    design: { ...state.design },
  };
}

function flyKitToBag(fromEl, done) {
  const bag = $("#bag-btn");
  const finish = () => {
    bag?.classList.add("is-caught");
    setTimeout(() => bag?.classList.remove("is-caught"), 480);
    done?.();
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fromEl || !bag || reduce) {
    finish();
    return;
  }
  const src = fromEl.getBoundingClientRect();
  const dst = bag.getBoundingClientRect();
  if (src.width < 4 || src.height < 4 || dst.width < 4) {
    finish();
    return;
  }
  const img = fromEl.querySelector("img");
  const svg = fromEl.querySelector("svg");
  let inner = "";
  if (img?.currentSrc || img?.src) inner = `<img src="${img.currentSrc || img.src}" alt="">`;
  else if (svg) inner = svg.outerHTML;
  else inner = `<span class="bag-fly-fallback">KIT</span>`;
  const flyer = document.createElement("div");
  flyer.className = "bag-fly";
  flyer.setAttribute("aria-hidden", "true");
  flyer.innerHTML = `<div class="bag-fly-kit">${inner}</div>
    <div class="bag-fly-handle">
      <svg viewBox="0 0 64 40" aria-hidden="true">
        <path d="M16 16v-4a16 16 0 0 1 32 0v4" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>
        <rect x="8" y="16" width="48" height="20" rx="6" fill="#111"/>
      </svg>
    </div>`;
  const startX = src.left + src.width / 2;
  const startY = src.top + Math.min(src.height, 240) / 2;
  const endX = dst.left + dst.width / 2;
  const endY = dst.top + dst.height / 2;
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  flyer.style.transform = "translate(-50%, -50%)";
  document.body.appendChild(flyer);
  const dx = endX - startX;
  const dy = endY - startY;
  const anim = flyer.animate([
    { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
    { transform: `translate(calc(-50% + ${dx * 0.42}px), calc(-50% + ${dy * 0.22 - 88}px)) scale(.82) rotate(-10deg)`, opacity: 1, offset: 0.44 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.12) rotate(8deg)`, opacity: 0.2, offset: 1 },
  ], { duration: 820, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
  const end = () => {
    flyer.remove();
    finish();
  };
  if (anim.finished) anim.finished.then(end).catch(end);
  else setTimeout(end, 820);
}

function publicShopImage(path) {
  const clean = String(path || "").replace(/^\.\.\//, "").split("?")[0].replace(/\\/g, "/");
  if (!clean) return "";
  const png = clean.replace(/\.webp$/i, ".png");
  if (/^https?:/i.test(png)) return png;
  return `https://raw.githubusercontent.com/preston-254/Nizus-fashion/main/${png.replace(/^\//, "")}`;
}
function cartItemImage(item) {
  const product = findProduct(item.productId);
  if (!product) return publicShopImage(item.image);
  const season = item.season || product.season || CURRENT_SEASON;
  const slot = item.colorId || "home";
  const record = photoRecord(product, season, slot, "front");
  const still = kitStillInfo(product, colorway(product, slot));
  const src = (record?.src && !isInventedFile(record.src)) ? record.src : (still.src || product.image);
  return publicShopImage(src);
}
function addToBag(item, quiet) {
  const letters = lettersOf(item.printName);
  const digits = digitsOf(item.number);
  const print = printCost(item.printName, item.number);
  const badgePrice = item.badgePrice || 0;
  const product = findProduct(item.productId);
  const qty = Math.max(1, Number(item.qty) || 1);
  const kitPrice = isBrand(product)
    ? brandUnitPrice(qty)
    : (item.kitPrice || product?.price || BASE_PRICE);
  const line = {
    id: `${item.productId}-${item.size}-${item.printName}-${item.number}-${Date.now()}`,
    productId: item.productId,
    title: item.title,
    team: item.team,
    size: item.size,
    colorId: item.colorId || "",
    season: item.season || product?.season || "",
    colorLabel: item.colorLabel,
    gender: item.gender,
    age: item.age,
    printName: item.printName,
    number: item.number,
    qty: Math.max(1, Number(item.qty) || 1),
    letters,
    digits,
    print,
    kitPrice,
    badgeId: item.badgeId || "none",
    badgeIds: item.badgeIds || [],
    badgePrice,
    price: kitPrice + print + badgePrice,
    preview: item.preview,
    kind: item.kind || findProduct(item.productId)?.kind,
  };
  state.cart.push(line);
  saveBag();
  renderBag();
  if (!quiet) toast(`${line.title} added to bag`);
}

function kitShortsFor(product) {
  if (!product) return [];
  const sameTeam = PRODUCTS.filter((p) => p.kind === "shorts" && p.team === product.team);
  if (sameTeam.length) return sameTeam;
  return PRODUCTS.filter((p) => p.kind === "shorts" && p.sport === product.sport).slice(0, 2);
}

function suggestShorts() {
  const inBag = new Set(state.cart.map((item) => item.productId));
  const seen = new Set();
  const list = [];
  state.cart.forEach((item) => {
    const product = findProduct(item.productId);
    if (!product || !canPrint(product)) return;
    kitShortsFor(product).forEach((shorts) => {
      if (!inBag.has(shorts.id) && !seen.has(shorts.id)) {
        seen.add(shorts.id);
        list.push(shorts);
      }
    });
  });
  if (!list.length) {
    PRODUCTS.filter((p) => p.kind === "shorts" && !inBag.has(p.id)).slice(0, 3).forEach((p) => list.push(p));
  }
  return list.slice(0, 3);
}

function addSuggested(productId) {
  const product = findProduct(productId);
  if (!product) return;
  const source = state.cart.find((item) => canPrint(findProduct(item.productId)));
  const color = product.colors[0];
  addToBag({
    productId: product.id,
    title: product.name,
    team: product.team,
    size: source?.size || "M",
    colorId: color.id,
    season: product.season,
    colorLabel: color.label,
    gender: source?.gender || state.design.gender,
    age: source?.age || state.design.age,
    printName: "",
    number: "",
    preview: previewFrom(product, color),
    kitPrice: product.price,
  });
}

function bagTotals() {
  const kits = state.cart.reduce((sum, item) => sum + (item.kitPrice || BASE_PRICE) * item.qty, 0);
  const names = state.cart.reduce((sum, item) => sum + (hasName(item.printName) ? NAME_FEE : 0) * item.qty, 0);
  const numbers = state.cart.reduce((sum, item) => sum + (hasNumber(item.number) ? NUMBER_FEE : 0) * item.qty, 0);
  const badges = state.cart.reduce((sum, item) => sum + (item.badgePrice || 0) * item.qty, 0);
  const wrap = state.gift.wrap ? GIFT_WRAP : 0;
  return { kits, names, numbers, badges, wrap, print: names + numbers, total: kits + names + numbers + badges + wrap };
}

function paintBagTotals() {
  const empty = !state.cart.length;
  const { kits, names, numbers, badges, wrap, total } = bagTotals();
  $("#cart-totals").innerHTML = empty ? "" : `
    <div><span>Kits</span><strong>${money(kits)}</strong></div>
    ${names ? `<div><span>Name print · ${money(NAME_FEE)}</span><strong>${money(names)}</strong></div>` : ""}
    ${numbers ? `<div><span>Number print · ${money(NUMBER_FEE)}</span><strong>${money(numbers)}</strong></div>` : ""}
    ${badges ? `<div><span>Badges</span><strong>${money(badges)}</strong></div>` : ""}
    ${wrap ? `<div><span>Gift wrap</span><strong>${money(wrap)}</strong></div>` : ""}
    <div class="grand"><span>Bag total</span><strong>${money(total)}</strong></div>`;
  const checkout = $("#checkout");
  checkout.disabled = empty;
  checkout.setAttribute("aria-disabled", empty ? "true" : "false");
}

function repriceLine(item) {
  const product = findProduct(item.productId);
  if (isBrand(product)) item.kitPrice = brandUnitPrice(item.qty);
  item.letters = lettersOf(item.printName);
  item.digits = digitsOf(item.number);
  item.print = printCost(item.printName, item.number);
  item.price = (item.kitPrice || BASE_PRICE) + item.print + (item.badgePrice || 0);
}

function paintBagCount() {
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = $("#bag-count");
  if (!badge) return;
  badge.hidden = count === 0;
  badge.textContent = String(count);
}
function renderBag() {
  paintBagCount();
  const empty = !state.cart.length;
  $("#cart-items").innerHTML = empty
    ? `<p class="empty">Your bag is empty. Add a jersey, then print a name at checkout if you want.</p>`
    : state.cart.map((item) => {
      const product = findProduct(item.productId);
      const printable = canPrint(product);
      const gift = product?.kind === "gift" || item.kind === "gift";
      const colorOptions = product && !gift ? optionList(product.colors, product.colors.find((c) => c.label === item.colorLabel)?.id || product.colors[0].id, (c) => c.id, (c) => c.label) : "";
      const color = product && !gift
        ? product.colors.find((c) => c.label === item.colorLabel || c.id === item.preview?.colorId) || product.colors[0]
        : null;
      const shot = gift
        ? productShot(product, "suggest-shot")
        : product ? printedShot(
          product,
          item.printName,
          item.number,
          item.printName || item.number ? "back" : "front",
          item.preview?.base || color?.base,
          { ...item.preview, colorId: color?.id }
        ) : jerseySVG({ ...item.preview, side: "back" });
      return `<article class="cart-item" data-line="${item.id}">
        ${shot}
        <div class="meta">
          <div class="cart-line">
            <strong>${item.title}</strong>
            <button type="button" class="icon-remove" data-remove="${item.id}" aria-label="Remove ${item.title} from bag">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M8 7l1 13h6l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
          <p class="price">${gift ? "Gift card" : `${genderLabel(item.gender)} · ${ageLabel(item.age)} · ${item.colorLabel}`}</p>
          ${gift ? "" : `<div class="pair">
            <select data-cart-size aria-label="Size">${optionList(sizesFor(item.age), item.size)}</select>
            ${product ? `<select data-cart-color aria-label="Colour">${colorOptions}</select>` : ""}
          </div>`}
          <div class="qty">
            <button type="button" data-qty="-1" aria-label="Decrease quantity">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty="1" aria-label="Increase quantity">+</button>
          </div>
          ${printable ? `<div class="cart-print">
            <p class="kicker">Print on the back</p>
            <label class="field">Name · ${money(NAME_FEE)}
              <input data-cart-name maxlength="16" value="${item.printName || ""}" placeholder="YOUR NAME" autocomplete="off">
            </label>
            <label class="field">Number · ${money(NUMBER_FEE)}
              <input data-cart-number inputmode="numeric" maxlength="2" value="${item.number || ""}" placeholder="10" autocomplete="off">
            </label>
          </div>` : ""}
          <p class="price" data-line-price>${money(item.price)}${printable ? ` · name ${hasName(item.printName) ? money(NAME_FEE) : money(0)} · number ${hasNumber(item.number) ? money(NUMBER_FEE) : money(0)}` : ""}</p>
        </div>
      </article>`;
    }).join("");
  const wrap = $("#gift-wrap");
  const giftTo = $("#gift-to");
  const giftNote = $("#gift-note");
  if (wrap) wrap.checked = Boolean(state.gift.wrap);
  if (giftTo) giftTo.value = state.gift.to || "";
  if (giftNote) giftNote.value = state.gift.note || "";
  const suggest = $("#cart-suggest");
  if (suggest) {
    const extras = empty ? [] : suggestShorts();
    suggest.hidden = extras.length === 0;
    suggest.innerHTML = extras.length
      ? `<h3>Add shorts</h3>
        <p class="fine">Complete the kit — tap a pair to add it.</p>
        <div class="suggest-row">${extras.map((product) => `
          <button type="button" class="suggest-card" data-suggest="${product.id}">
            ${productShot(product, "suggest-shot")}
            <span><strong>${product.name}</strong><em>${money(product.price)}</em></span>
          </button>`).join("")}</div>`
      : "";
  }
  paintBagTotals();
}

function openLeague(id) {
  state.league = id || "";
  state.club = "";
  state.filter = "all";
  state.query = "";
  state.filtersOpen = false;
  renderChips();
  setView("browse");
}

function openClub(id) {
  const meta = clubMeta(id);
  if (!meta) return;
  state.club = id;
  state.league = meta.league || state.league;
  state.filter = "all";
  state.query = "";
  state.filtersOpen = false;
  renderChips();
  setView("shop");
}

function toggleFav(clubId) {
  if (!clubId || !CLUB_LEAGUE[clubId]) return;
  const adding = !isFav(clubId);
  state.favs = adding ? [...state.favs, clubId] : state.favs.filter((id) => id !== clubId);
  saveFavs(adding);
  toast(adding
    ? (state.account
      ? `${clubMeta(clubId)?.team || "Club"} saved — we'll email you if this club goes on sale`
      : `${clubMeta(clubId)?.team || "Club"} saved to favourites. Sign in so we can email you deals.`)
    : "Removed from favourites");
  if (adding && !state.alerts[clubId]) openAlerts(clubId);
  renderFavourites();
  if (state.view === "browse") renderBrowse();
  if (state.view === "home") renderHome();
  if (state.view === "shop") renderShop();
  if (state.view === "gifts") renderGifts();
}

function openAlerts(clubId) {
  const panel = $("#alerts");
  if (!panel) return;
  state.alertClub = clubId;
  const club = clubMeta(clubId);
  const saved = state.alerts[clubId] || {};
  panel.hidden = false;
  $("#alerts-scrim").hidden = false;
  $("#alerts-club").textContent = club ? `Follow ${club.team}` : "Follow this club";
  $("#alert-email").value = saved.email || "";
  $("#alert-phone").value = saved.phone || "";
  document.body.classList.add("lock");
}

function closeAlerts() {
  const panel = $("#alerts");
  if (!panel) return;
  panel.hidden = true;
  $("#alerts-scrim").hidden = true;
  state.alertClub = "";
  if ($("#cart").hidden && $("#sheet").hidden && $("#menu").hidden) document.body.classList.remove("lock");
}

function changeQty(id, delta) {
  const item = state.cart.find((line) => line.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty < 1) state.cart = state.cart.filter((line) => line.id !== id);
  else repriceLine(item);
  saveBag();
  renderBag();
}

function toast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

function toggleAccount(event) {
  event?.preventDefault();
  event?.stopPropagation();
  const menu = $("#account-menu");
  if (!menu) return;
  const open = menu.hidden;
  if (open) closeMenu();
  menu.hidden = !open;
  $("#account-btn")?.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("account-open", open);
}
function closeAccountMenu() {
  const menu = $("#account-menu");
  if (!menu) return;
  menu.hidden = true;
  $("#account-btn")?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("account-open");
}
function paintAccount() {
  const label = $("#account-label");
  const btn = $("#account-btn");
  const icon = $("#account-icon");
  const avatar = $("#account-avatar");
  if (label) label.textContent = state.account ? (state.account.name.split(" ")[0] || "Account") : "Login";
  if (btn) {
    btn.dataset.go = "account";
    btn.dataset.anchor = state.account ? "profile-card" : "sign-in";
    btn.setAttribute("aria-label", state.account ? "Account" : "Login");
    btn.classList.toggle("is-in", Boolean(state.account));
  }
  if (icon) icon.hidden = Boolean(state.account);
  if (avatar) {
    avatar.hidden = !state.account;
    if (state.account) avatar.textContent = initialsOf(state.account.name);
  }
  const out = $("#sign-out");
  if (out) out.hidden = !state.account;
  $$("[data-needs-auth]").forEach((el) => { el.hidden = !state.account; });
}
function authFail(noteEl, message) {
  if (noteEl) noteEl.textContent = message;
  toast(message);
}
function passwordScore(password) {
  const value = String(password || "");
  const checks = [
    value.length >= 10,
    /[a-z]/.test(value),
    /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ];
  const n = checks.filter(Boolean).length;
  return { n, strong: n === 5, missing: ["10+ characters", "a lowercase letter", "an uppercase letter", "a number", "a symbol"].filter((_, i) => !checks[i]) };
}
function paintPasswordMeter(input, meter, hint, submit) {
  if (!input) return;
  const { n, strong, missing } = passwordScore(input.value);
  const level = strong ? 4 : Math.min(3, n);
  if (meter) {
    meter.dataset.level = String(input.value ? level : 0);
    meter.classList.toggle("is-strong", strong);
  }
  input.classList.toggle("is-strong", strong);
  if (hint) {
    hint.classList.toggle("is-strong", strong);
    hint.textContent = strong
      ? "Strong password"
      : (input.value ? `Add ${missing.join(", ")}.` : "Use 10+ characters with upper, lower, a number and a symbol. Turns green when strong.");
  }
  if (submit) submit.disabled = !strong;
}
function hidePeekedPasswords() {
  $$(".secret-field").forEach((wrap) => {
    wrap.classList.remove("is-shown");
    const input = wrap.querySelector("input");
    if (input) input.type = "password";
  });
}
function bindPeekPass() {
  if (bindPeekPass.ready) return;
  bindPeekPass.ready = true;
  const show = (event) => {
    const btn = event.target.closest("[data-peek-pass]");
    if (!btn) return;
    event.preventDefault();
    const wrap = btn.closest(".secret-field");
    const input = wrap?.querySelector("input");
    if (!input) return;
    wrap.classList.add("is-shown");
    input.type = "text";
  };
  document.addEventListener("pointerdown", show);
  document.addEventListener("pointerup", hidePeekedPasswords);
  document.addEventListener("pointercancel", hidePeekedPasswords);
  window.addEventListener("blur", hidePeekedPasswords);
}
let googleAuthReady = null;
function loadGoogleSdk() {
  if (googleAuthReady) return googleAuthReady;
  googleAuthReady = new Promise((resolve) => {
    if (window.google?.accounts?.id) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return googleAuthReady;
}
async function onGoogleCredential(response) {
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/google", { method: "POST", body: { credential: response.credential } });
    if (!data?.ok || !data.user) {
      toast(data?.error || "Google sign-in failed.");
      return;
    }
    setAuthToken(data.token || "");
    applyUser(data.user);
    paintAccount();
    renderAccount();
    toast(`Welcome, ${state.account.name.split(" ")[0]}`);
    $("#profile-card")?.scrollIntoView({ block: "start" });
    if (state.account.needsPhone) {
      toast("Add your Kenyan mobile so we can text your orders.");
      $("#profile-phone")?.focus();
    }
  } catch {
    toast("Could not reach the shop. Is the server running?");
  }
}
function closeGooglePopup() {
  const overlay = $("#google-popup");
  if (overlay) overlay.hidden = true;
  document.body.classList.remove("lock");
}
function renderGoogleButton() {
  const host = $("#google-gis");
  const overlay = $("#google-popup");
  if (!host || !window.google?.accounts?.id) return;
  host.innerHTML = "";
  const width = Math.max(240, Math.min(400, Math.floor((host.clientWidth || overlay?.clientWidth || 320))));
  window.google.accounts.id.renderButton(host, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "continue_with",
    shape: "rectangular",
    width,
    logo_alignment: "left",
  });
}
async function startGoogleSignIn() {
  try {
    await fetchPayConfig();
    const clientId = state.payLive?.googleClientId;
    if (!clientId) {
      toast("Restart python server.py so it can read GOOGLE_CLIENT_ID from .env.");
      return;
    }
    if (location.hostname === "localhost") {
      toast("Open the shop at http://127.0.0.1:5500/ then try Google again.");
    }
    const ok = await loadGoogleSdk();
    if (!ok) {
      toast("Could not load Google sign-in.");
      return;
    }
    const overlay = $("#google-popup");
    const host = $("#google-gis");
    const note = $("#google-popup-note");
    if (overlay) overlay.hidden = false;
    document.body.classList.add("lock");
    if (host) host.innerHTML = "";
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        closeGooglePopup();
        void onGoogleCredential(response);
      },
      auto_select: false,
      cancel_on_tap_outside: true,
      itp_support: true,
      use_fedcm_for_prompt: false,
      ux_mode: "popup",
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(renderGoogleButton);
    });
    window.google.accounts.id.prompt((notification) => {
      if (!note) return;
      if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.() || notification?.isDismissedMoment?.()) {
        note.textContent = "Tap Continue with Google below. On a phone, allow pop-ups if the browser asks.";
      }
    });
  } catch {
    toast("Google sign-in is unavailable right now.");
  }
}
function openResetForm(opts = {}) {
  const form = $("#reset-form");
  const request = $("#reset-request");
  const confirm = $("#reset-confirm");
  if (!form) return;
  form.hidden = false;
  if ($("#reset-email") && opts.email) $("#reset-email").value = opts.email;
  if ($("#reset-token")) $("#reset-token").value = opts.token || "";
  if (request) request.hidden = Boolean(opts.token);
  if (confirm) confirm.hidden = !opts.token && !opts.code;
  if (opts.token && confirm) confirm.hidden = false;
  $("#reset-copy").textContent = opts.token
    ? "Choose a strong new password. Hold the eye icon to check what you typed."
    : "We’ll send a hidden code to your email and phone. It is never shown on this website.";
  $("#reset-form").scrollIntoView({ behavior: "smooth", block: "center" });
}
function closeResetForm() {
  const form = $("#reset-form");
  if (form) form.hidden = true;
  if ($("#reset-confirm")) $("#reset-confirm").hidden = true;
  if ($("#reset-request")) $("#reset-request").hidden = false;
  if ($("#reset-note")) $("#reset-note").textContent = "";
  if ($("#reset-token")) $("#reset-token").value = "";
}
async function sendPasswordReset(event) {
  event.preventDefault();
  const note = $("#reset-note");
  const email = $("#reset-email")?.value.trim() || "";
  const phone = $("#reset-phone")?.value.trim() || "";
  if (note) note.textContent = "";
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/forgot", { method: "POST", body: { email, phone }, timeout: 25000 });
    if (!data?.ok) {
      authFail(note, data?.error || "Could not start a reset.");
      return;
    }
    const confirm = $("#reset-confirm");
    if (confirm) confirm.hidden = false;
    if ($("#reset-code")) $("#reset-code").value = "";
    const sent = "If that account exists, we sent a hidden code to the email and phone on file. Check your inbox and SMS.";
    if (note) note.textContent = sent;
    toast(sent);
  } catch {
    authFail(note, "Could not reach the shop. Is the server running?");
  }
}
async function saveResetPassword() {
  const note = $("#reset-note");
  const password = $("#reset-pass")?.value || "";
  const { strong, missing } = passwordScore(password);
  if (!strong) {
    authFail(note, `Use a strong password. Add ${missing.join(", ")}.`);
    return;
  }
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/reset", {
      method: "POST",
      body: {
        password,
        token: $("#reset-token")?.value || "",
        code: $("#reset-code")?.value.trim() || "",
        email: $("#reset-email")?.value.trim() || $("#sign-email")?.value.trim() || "",
      },
    });
    if (!data?.ok || !data.user) {
      authFail(note, data?.error || "That reset code is not valid.");
      return;
    }
    setAuthToken(data.token || "");
    applyUser(data.user);
    paintAccount();
    closeResetForm();
    toast("Password updated");
    renderAccount();
  } catch {
    authFail(note, "Could not reach the shop. Is the server running?");
  }
}
function consumeResetLink() {
  const params = new URLSearchParams(location.search);
  const fromQuery = params.get("reset") || "";
  const fromHash = (location.hash.match(/reset=([^&]+)/) || [])[1] || "";
  const token = fromQuery || decodeURIComponent(fromHash);
  if (!token) return;
  setView("account");
  openResetForm({ token });
  try {
    params.delete("reset");
    const next = `${location.pathname}${params.toString() ? `?${params}` : ""}#account`;
    history.replaceState({}, "", next);
  } catch { /* ignore */ }
}
async function signIn(email, password) {
  const note = $("#sign-note");
  if (note) note.textContent = "";
  if (!email || !password) {
    authFail(note, "Email and password are required.");
    return;
  }
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/login", { method: "POST", body: { email, password } });
    if (!data?.ok || !data.user) {
      authFail(note, data?.error || "No account with that email and password.");
      return;
    }
    setAuthToken(data.token || "");
    applyUser(data.user);
    paintAccount();
    renderAccount();
    toast(`Welcome back, ${state.account.name.split(" ")[0]}`);
    $("#profile-card")?.scrollIntoView({ block: "start" });
  } catch {
    authFail(note, "Could not reach the shop. Is the server running?");
  }
}
async function registerAccount(form) {
  const note = $("#reg-note");
  if (note) note.textContent = "";
  if (!form.name || !form.email || !form.password) {
    authFail(note, "Name, email and a password are required.");
    return;
  }
  const strength = passwordScore(form.password);
  if (!strength.strong) {
    authFail(note, `Use a strong password. Add ${strength.missing.join(", ")}.`);
    return;
  }
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/register", {
      method: "POST",
      body: { name: form.name, email: form.email, phone: form.phone || "", password: form.password },
    });
    if (!data?.ok || !data.user) {
      authFail(note, data?.error || "Could not create that account.");
      return;
    }
    setAuthToken(data.token || "");
    applyUser(data.user);
    paintAccount();
    renderAccount();
    toast("Account created");
    $("#profile-card")?.scrollIntoView({ block: "start" });
    if (state.account.needsPhone) $("#profile-phone")?.focus();
  } catch {
    authFail(note, "Could not reach the shop. Is the server running?");
  }
}
function profilePhoneLocal(raw) {
  const d = kenyaPhone(raw);
  if (d) return d.slice(3);
  if (/[A-Za-z]/.test(String(raw || ""))) return "";
  return String(raw || "").replace(/\D/g, "").slice(0, 10);
}
function initialsOf(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "N";
  return ((parts[0][0] || "") + (parts[1]?.[0] || "")).toUpperCase();
}
async function saveProfile() {
  if (!state.account) return;
  const note = $("#profile-note");
  const name = $("#profile-name")?.value.trim() || state.account.name;
  const local = ($("#profile-phone")?.value || "").trim();
  if (note) note.textContent = "";
  if (local && !kenyaPhone(local)) {
    const msg = "Enter a Kenyan mobile like 07xx xxx xxx.";
    if (note) note.textContent = msg;
    toast(msg);
    return;
  }
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/profile", {
      method: "POST",
      body: { name, phone: local, marketing: Boolean($("#profile-marketing")?.checked) },
    });
    if (!data?.ok || !data.user) {
      const msg = data?.error || "Could not save profile.";
      if (note) note.textContent = msg;
      toast(msg);
      return;
    }
    applyUser(data.user);
    paintAccount();
    renderAccount();
    toast("Profile saved");
  } catch {
    const msg = "Could not reach the shop. Is the server running?";
    if (note) note.textContent = msg;
    toast(msg);
  }
}
async function signOut() {
  try { await payFetch("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }
  setAuthToken("");
  applyUser(null);
  paintAccount();
  toast("Signed out");
  renderAccount();
}
async function restoreSession() {
  state.authToken = authToken();
  if (!state.authToken) {
    paintAccount();
    return state.account;
  }
  try {
    const data = await payFetch("/api/auth/me");
    if (data?.ok && data.user) {
      applyUser(data.user);
      paintAccount();
      renderAccount();
      return data.user;
    }
    if (data?._status === 401) {
      setAuthToken("");
      applyUser(null);
      paintAccount();
      renderAccount();
    }
  } catch { /* keep cached shop name if the API is briefly down */ }
  return state.account;
}
function nextOrderId() {
  const nums = state.orders.map((order) => Number(String(order.id).replace(/\D/g, ""))).filter((n) => n > 0);
  return `NZ-${Math.max(1048, ...nums, 1047) + 1}`;
}
function pickRider(seed) {
  const rows = shopRiders();
  return rows[Math.abs(seed) % rows.length];
}
function issueGiftsFromCart(pay) {
  const holder = state.checkout.name || state.account?.name || "Nizu customer";
  const email = state.account?.email || "";
  const phone = state.checkout.phone || "";
  state.cart.forEach((item) => {
    const product = findProduct(item.productId);
    if (!(item.kind === "gift" || product?.kind === "gift")) return;
    const amount = item.kitPrice || product?.price || item.price;
    const qty = item.qty || 1;
    for (let n = 0; n < qty; n += 1) {
      issueWalletCard({ amount, holder, email, phone, note: state.gift.note || "", payRef: pay.ref });
    }
  });
}
function savePaidOrder(pay) {
  const bag = bagTotals();
  const giftOnly = cartIsGiftOnly();
  const quote = currentQuote() || { distanceKm: 0, fee: 0, minutes: 0 };
  const drop = giftOnly
    ? { mode: "digital", label: "Gift card on your profile", lat: SHOP.lat, lng: SHOP.lng, distanceKm: 0, fee: 0, minutes: 0 }
    : state.checkout.ship === "pickup"
    ? { mode: "pickup", label: SHOP.address, lat: SHOP.lat, lng: SHOP.lng, distanceKm: 0, fee: 0, minutes: 0 }
    : {
      mode: "delivery",
      label: state.checkout.drop?.label || "Pinned drop-off",
      lat: state.checkout.drop.lat,
      lng: state.checkout.drop.lng,
      distanceKm: quote.distanceKm,
      fee: quote.fee,
      minutes: quote.minutes,
      note: state.checkout.note || "",
    };
  issueGiftsFromCart(pay);
  const order = {
    id: nextOrderId(),
    at: new Date().toISOString(),
    email: state.account?.email || "",
    name: state.checkout.name || state.account?.name || "",
    phone: prettyPhone(kenyaPhone(state.checkout.phone || state.account?.phone || "")),
    pay: pay.method,
    payRef: pay.ref,
    payHint: pay.hint,
    bag: bag.total,
    delivery: drop.fee,
    total: bag.total + drop.fee,
    drop: {
      ...drop,
      address: state.checkout.address || "",
      note: state.checkout.note || drop.note || "",
    },
    rider: null,
    deskStatus: giftOnly ? "delivered" : "new",
    channel: "shop",
    courier: "",
    tracking: "",
    staffNote: "",
    items: state.cart.map((item) => ({
      title: item.title,
      qty: item.qty,
      size: item.size,
      price: item.price,
      printName: item.printName || "",
      number: item.number || "",
      badge: item.badgeIds?.length ? item.badgeIds.map((id) => badgeById(id).name).join(" + ") : (item.badgeId && item.badgeId !== "none" ? badgeById(item.badgeId).name : ""),
      productId: item.productId,
      colorId: item.colorId || "",
      season: item.season || "",
      image: cartItemImage(item),
    })),
  };
  state.orders.unshift(order);
  saveOrders();
  state.cart = [];
  saveBag();
  state.gift = { wrap: false, to: "", note: "" };
  saveGift();
  renderBag();
  return order;
}
function renderAccount() {
  const card = $("#profile-card");
  const signed = $("#account-signed");
  const forms = $("#account-forms");
  if (!card || !forms) return;
  const on = Boolean(state.account);
  forms.hidden = on;
  signed.hidden = !on;
  if (on) closeResetForm();
  if (on) {
    const name = state.account.name || "Account";
    if ($("#profile-name")) $("#profile-name").value = name;
    if ($("#profile-phone")) $("#profile-phone").value = profilePhoneLocal(state.account.phone || "");
    if ($("#profile-email")) $("#profile-email").textContent = state.account.email;
    if ($("#profile-display-name")) $("#profile-display-name").textContent = name;
    if ($("#profile-avatar")) $("#profile-avatar").textContent = initialsOf(name);
    const googleChip = $("#profile-google-chip");
    if (googleChip) googleChip.hidden = !state.account.google;
    const phoneChip = $("#profile-phone-chip");
    const pretty = prettyPhone(state.account.phone || "");
    if (phoneChip) {
      phoneChip.hidden = !pretty;
      phoneChip.textContent = pretty;
    }
    const need = $("#profile-phone-need");
    if (need) need.hidden = !state.account.needsPhone;
    const hint = $("#profile-phone-hint");
    if (hint) {
      hint.textContent = state.account.google
        ? "Google accounts need a Kenyan 07 or 01 number for order SMS and password help."
        : "Safaricom or Airtel, like 0711 392 840.";
    }
    const mail = $("#profile-marketing");
    if (mail) mail.checked = state.account.marketing !== false;
  }
  paintAccount();
  renderWallet();
}
function visibleOrders() {
  const rows = state.orders.filter((order) => order.channel !== "desk");
  if (state.account) return rows.filter((order) => order.email === state.account.email);
  return rows;
}
function isPastOrder(order) {
  if (order.deskStatus === "delivered") return true;
  return orderProgress(order).status === "delivered";
}
function sampleShopOrder({ id, deskStatus, hoursAgo, name, items, dropMode }) {
  const at = new Date(Date.now() - hoursAgo * 3600000).toISOString();
  const delivery = dropMode === "pickup" ? 0 : 274;
  return {
    id,
    at,
    email: state.account?.email || "",
    name: name || state.account?.name || "Guest",
    phone: state.account?.phone || "0711 392 840",
    pay: "mpesa",
    payRef: `NL${id.replace(/\D/g, "")}`,
    payHint: "0711 392 840",
    bag: 1800,
    delivery,
    total: 1800 + delivery,
    drop: dropMode === "pickup"
      ? { mode: "pickup", label: SHOP.address, lat: SHOP.lat, lng: SHOP.lng, distanceKm: 0, fee: 0, minutes: 0 }
      : { mode: "delivery", label: "Nchiru", lat: 0.0028, lng: 37.6481, distanceKm: 5.6, fee: 274, minutes: 27 },
    rider: (deskStatus === "dispatched" || deskStatus === "delivered") ? pickRider(Number(id.replace(/\D/g, "")) || 1) : null,
    deskStatus,
    channel: "shop",
    sample: true,
    courier: deskStatus === "dispatched" || deskStatus === "delivered" ? "Nizu rider" : "",
    tracking: "",
    staffNote: "",
    items: items || [{ title: "Manchester United T-shirt", qty: 1, size: "M", price: 1800, printName: "NIZU", number: "10", badge: "" }],
  };
}
function ensureCustomerOrderSamples() {
  if (state.orders.some((order) => order.sample && order.channel !== "desk")) return;
  const hasLive = visibleOrders().some((order) => !isPastOrder(order));
  const hasPast = visibleOrders().some((order) => isPastOrder(order));
  if (!hasLive) {
    state.orders.unshift(sampleShopOrder({ id: "NZ-LIVE", deskStatus: "preparing", hoursAgo: 0.15 }));
  }
  if (!hasPast) {
    state.orders.push(sampleShopOrder({
      id: "NZ-PAST",
      deskStatus: "delivered",
      hoursAgo: 80,
      items: [{ title: "Chelsea T-shirt", qty: 1, size: "L", price: 1400, printName: "", number: "", badge: "" }],
    }));
  }
  saveOrders();
}
function orderCardHtml(order) {
  const live = orderProgress(order);
  return `<article class="order-card">
    <header>
      <strong>${order.id}</strong>
      <span>${new Date(order.at).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
    </header>
    <p class="order-status is-${live.status}">${live.label}</p>
    <ul>${order.items.map((item) => `<li>${item.qty} × ${item.title}${item.size ? ` · ${item.size}` : ""}${item.printName || item.number ? ` · ${[item.printName, item.number ? "#" + item.number : ""].filter(Boolean).join(" ")}` : ""}${item.badge ? ` · ${item.badge}` : ""}</li>`).join("")}</ul>
    <p class="price">${money(order.total)}${order.drop?.mode === "delivery" ? ` · delivery ${money(order.delivery || 0)}` : " · pickup"}</p>
    <button type="button" class="btn dark" data-track="${order.id}">${isPastOrder(order) ? "View order" : "Track order"}</button>
  </article>`;
}
function renderOrders() {
  ensureCustomerOrderSamples();
  const liveHost = $("#orders-live");
  const pastHost = $("#orders-past");
  if (!liveHost || !pastHost) return;
  const rows = visibleOrders().sort((a, b) => new Date(b.at) - new Date(a.at));
  const live = rows.filter((order) => !isPastOrder(order));
  const past = rows.filter((order) => isPastOrder(order));
  liveHost.innerHTML = live.length
    ? live.map(orderCardHtml).join("")
    : `<p class="empty">No live orders. Paid kits that are packing or with a rider show up here.</p>`;
  pastHost.innerHTML = past.length
    ? past.map(orderCardHtml).join("")
    : `<p class="empty">No past orders yet. Delivered kits move here.</p>`;
  const tab = state.orderTab === "past" ? "past" : "live";
  liveHost.hidden = tab !== "live";
  pastHost.hidden = tab !== "past";
  $$(".order-tab").forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.orderTab === tab));
  });
}
function haversineKm(a, b) {
  const toRad = (n) => n * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(s)));
}
function deliveryQuote(from, to) {
  const km = haversineKm(from, to);
  const fee = Math.max(DELIVERY_BASE, Math.round(DELIVERY_BASE + Math.max(0, km - 0.8) * DELIVERY_PER_KM));
  const minutes = Math.max(8, Math.round(8 + km * 3.4));
  return { distanceKm: Math.round(km * 10) / 10, fee, minutes };
}
function currentQuote() {
  if (cartIsGiftOnly() || state.checkout.ship === "pickup") return { distanceKm: 0, fee: 0, minutes: 0 };
  if (!state.checkout.drop) return null;
  return deliveryQuote(SHOP, state.checkout.drop);
}
function kenyaPhone(raw) {
  const d = String(raw || "").replace(/\D/g, "");
  if (/^254(7|1)\d{8}$/.test(d)) return d;
  if (/^0(7|1)\d{8}$/.test(d)) return `254${d.slice(1)}`;
  if (/^(7|1)\d{8}$/.test(d)) return `254${d}`;
  return "";
}
function prettyPhone(msisdn) {
  const d = kenyaPhone(msisdn);
  if (!d) return msisdn || "";
  return `0${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}`;
}
function kenyaSmsHref(msisdn, text) {
  const body = encodeURIComponent(text);
  const apple = /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent);
  return apple ? `sms:+${msisdn}&body=${body}` : `sms:+${msisdn}?body=${body}`;
}
function dispatchSmsCopy(order) {
  const drop = order.drop?.address || order.drop?.label || "your drop-off";
  if (order.drop?.mode === "pickup") {
    return `Nizu's Fashion: Order ${order.id} is ready for pickup at Shop B25, Tashmara Mall, Meru.`;
  }
  const rider = order.rider || {};
  const phone = rider.phone ? `, call ${rider.phone}` : "";
  return `Nizu's Fashion: Order ${order.id} is on the way to ${drop}. Rider ${rider.name || "our rider"}${phone}.`;
}
function sendDispatchSms(order) {
  const msisdn = kenyaPhone(order.phone);
  const text = dispatchSmsCopy(order);
  order.smsText = text;
  order.smsAt = new Date().toISOString();
  if (!msisdn) return false;
  const href = kenyaSmsHref(msisdn, text);
  try {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 800);
  } catch (err) { /* ignore */ }
  return true;
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function riderPoint(order, t) {
  const drop = order.drop || SHOP;
  const midLat = (SHOP.lat + drop.lat) / 2 + (drop.lng - SHOP.lng) * 0.12;
  const midLng = (SHOP.lng + drop.lng) / 2 - (drop.lat - SHOP.lat) * 0.12;
  if (t <= 0) return { lat: SHOP.lat, lng: SHOP.lng };
  if (t >= 1) return { lat: drop.lat, lng: drop.lng };
  if (t < 0.5) {
    const u = t * 2;
    return { lat: lerp(SHOP.lat, midLat, u), lng: lerp(SHOP.lng, midLng, u) };
  }
  const u = (t - 0.5) * 2;
  return { lat: lerp(midLat, drop.lat, u), lng: lerp(midLng, drop.lng, u) };
}
function orderProgress(order) {
  const status = order.deskStatus || "new";
  const riderName = riderReleased(order) ? order.rider?.name : "";
  if (order.drop?.mode === "digital") {
    return { status: "delivered", label: "Gift card issued to your profile", t: 1 };
  }
  if (order.drop?.mode === "pickup") {
    const desk = {
      new: { status: "paid", label: "Paid · waiting at Tashmara Mall", t: 0 },
      preparing: { status: "packing", label: "Packing at Tashmara Mall", t: 0.4 },
      ready: { status: "ready", label: "Ready for pickup at Shop B25", t: 1 },
      dispatched: { status: "ready", label: "Ready for pickup at Shop B25", t: 1 },
      delivered: { status: "delivered", label: "Collected", t: 1 },
    };
    return desk[status] || desk.new;
  }
  const desk = {
    new: { status: "paid", label: "Paid · waiting at Tashmara Mall", t: 0 },
    preparing: { status: "packing", label: "Packing your kit", t: 0.35 },
    ready: { status: "packing", label: "Packing your kit", t: 0.35 },
    dispatched: { status: "on_the_way", label: riderName ? `On the way with ${riderName}` : "On the way", t: 0.7 },
    delivered: { status: "delivered", label: "Delivered", t: 1 },
  };
  return desk[status] || desk.new;
}
function hydrateOrder(order) {
  if (!order) return order;
  if (!order.drop) {
    order.drop = { mode: "pickup", label: SHOP.address, lat: SHOP.lat, lng: SHOP.lng, distanceKm: 0, fee: 0, minutes: 0 };
  }
  return order;
}
function findOrder(id) {
  const key = String(id || "").trim().toUpperCase();
  return hydrateOrder(state.orders.find((order) => order.id.toUpperCase() === key));
}
function goCheckout() {
  if (!state.cart.length) return;
  openCart(false);
  if (state.account) {
    state.checkout.name = state.checkout.name || state.account.name || "";
    state.checkout.phone = state.checkout.phone || state.account.phone || "";
  }
  setView("checkout");
  if (!cartIsGiftOnly() && state.checkout.ship === "delivery" && !state.checkout.drop) detectLocation({ auto: true });
}
function paintCheckoutSummary() {
  const host = $("#check-summary");
  if (!host) return;
  const bag = bagTotals();
  const giftOnly = cartIsGiftOnly();
  const quote = currentQuote();
  const delivery = giftOnly || state.checkout.ship === "pickup" ? 0 : (quote?.fee ?? null);
  const total = delivery == null ? null : bag.total + delivery;
  host.innerHTML = `
    <h2>Order</h2>
    ${state.cart.map((item) => `<div><span>${item.qty} × ${item.title}${hasName(item.printName) || hasNumber(item.number) ? ` · ${[item.printName, item.number ? "#" + item.number : ""].filter(Boolean).join(" ")}` : ""}</span><strong>${money(item.price * item.qty)}</strong></div>`).join("")}
    ${bag.wrap ? `<div><span>Gift wrap</span><strong>${money(bag.wrap)}</strong></div>` : ""}
    ${giftOnly ? `<div><span>Issued to profile</span><strong>Digital</strong></div>` : `<div><span>Delivery from Tashmara Mall</span><strong>${delivery == null ? "Pin a drop-off" : money(delivery)}</strong></div>`}
    ${!giftOnly && quote && state.checkout.ship === "delivery" ? `<p class="fine">${quote.distanceKm} km · about ${quote.minutes} min on a boda</p>` : ""}
    <div class="grand"><span>To pay</span><strong>${total == null ? "—" : money(total)}</strong></div>`;
}
function paintDropLabel() {
  const el = $("#drop-label");
  if (!el) return;
  const drop = state.checkout.drop;
  const quote = currentQuote();
  if (state.checkout.ship === "pickup") {
    el.textContent = `Pickup is free at ${SHOP.address}.`;
    return;
  }
  if (!drop) {
    el.textContent = "We’ll detect your GPS, or pick a place. The fee is quoted from Shop B25.";
    return;
  }
  el.textContent = quote
    ? `${drop.label} · ${quote.distanceKm} km · ${money(quote.fee)} · ~${quote.minutes} min`
    : drop.label;
}
function renderCheckout() {
  if (!state.cart.length) {
    toast("Your bag is empty.");
    setView("shop");
    return;
  }
  const giftOnly = cartIsGiftOnly();
  document.querySelector(".checkout-page")?.classList.toggle("is-gift", giftOnly);
  paintPressed(document, "data-ship", state.checkout.ship);
  paintPressed(document, "data-pay", state.checkout.pay);
  $$(".pay-tile").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.pay === state.checkout.pay)));
  const dropPanel = $("#drop-panel");
  const pickupPanel = $("#pickup-panel");
  if (dropPanel) dropPanel.hidden = giftOnly || state.checkout.ship !== "delivery";
  if (pickupPanel) pickupPanel.hidden = giftOnly || state.checkout.ship !== "pickup";
  if ($("#check-name")) $("#check-name").value = state.checkout.name;
  if ($("#check-phone")) $("#check-phone").value = state.checkout.phone;
  if ($("#drop-note")) $("#drop-note").value = state.checkout.note;
  if ($("#drop-address")) $("#drop-address").value = state.checkout.address || "";
  paintDropLabel();
  paintCheckoutSummary();
  paintDropChips();
  renderCardDesk();
  paintPayReady();
  const total = $("#pay-total-amt");
  if (total) total.textContent = money(checkoutTotal());
  if (!giftOnly && state.checkout.ship === "delivery") {
    setupDropMap();
    if (!state.checkout.drop && !state.locating) detectLocation({ auto: true });
  }
}
function setDrop(drop) {
  state.checkout.drop = drop;
  paintDropLabel();
  paintCheckoutSummary();
  paintPayReady();
  updateDropMarker();
}
let trackTimer = 0;
let mpesaTimer = 0;
let payPollTimer = 0;
function googleMapSrc({ from, to, marker, zoom = 15 }) {
  if (from && to) {
    return `https://maps.google.com/maps?saddr=${from.lat},${from.lng}&daddr=${to.lat},${to.lng}&hl=en&z=${zoom}&output=embed`;
  }
  const pin = marker || from || SHOP;
  return `https://maps.google.com/maps?q=${pin.lat},${pin.lng}&hl=en&z=${zoom}&output=embed`;
}
function googleOpenLink({ from, to, marker }) {
  if (from && to) return `https://www.google.com/maps/dir/${from.lat},${from.lng}/${to.lat},${to.lng}`;
  const pin = marker || from || SHOP;
  return `https://www.google.com/maps/search/?api=1&query=${pin.lat},${pin.lng}`;
}
function paintGoogleMap(el, opts = {}) {
  if (!el) return;
  const src = googleMapSrc(opts);
  const open = googleOpenLink(opts);
  const caption = opts.caption || "Google Maps";
  const frame = el.querySelector("iframe.gmap");
  if (!frame) {
    el.innerHTML = `<iframe class="gmap" title="Google Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="${src}"></iframe>
      <p class="map-legend">${caption}</p>
      <a class="map-open" target="_blank" rel="noopener" href="${open}">Open in Google Maps</a>`;
    return;
  }
  if (opts.updateSrc !== false && frame.getAttribute("src") !== src) frame.src = src;
  const cap = el.querySelector(".map-legend");
  if (cap) cap.textContent = caption;
  const link = el.querySelector(".map-open");
  if (link) link.href = open;
}
function setupDropMap() {
  updateDropMarker();
}
function updateDropMarker() {
  const el = $("#drop-map");
  if (!el) return;
  const drop = state.checkout.drop;
  paintGoogleMap(el, drop
    ? { from: SHOP, to: drop, caption: `Tashmara Mall → ${drop.label}` }
    : { marker: SHOP, caption: "Nizu's Fashion · Shop B25, Tashmara Mall" });
}
function paintDropChips() {
  const host = $("#drop-chips");
  if (!host) return;
  host.innerHTML = DROPS.slice(0, 8).map((place) =>
    `<button type="button" class="chip" data-drop-pick="${place.lat},${place.lng}" data-drop-label="${escapeXml(place.label)}" aria-pressed="${state.checkout.drop?.label === place.label}">${place.label}</button>`
  ).join("");
}
async function reversePlace(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`, { headers: { Accept: "application/json" } });
    const data = await res.json();
    const name = data.name || data.address?.suburb || data.address?.neighbourhood || data.address?.road;
    const area = data.address?.suburb || data.address?.town || data.address?.city || "Meru";
    return name ? `${name}, ${area}` : (data.display_name?.split("," ).slice(0, 3).join(", ") || "Pinned drop-off");
  } catch {
    const near = DROPS.slice().sort((a, b) => haversineKm({ lat, lng }, a) - haversineKm({ lat, lng }, b))[0];
    return near && haversineKm({ lat, lng }, near) < 4 ? near.label : "Pinned drop-off in Meru";
  }
}
async function searchPlaces(query) {
  const q = query.trim().toLowerCase();
  const local = DROPS.filter((place) => place.label.toLowerCase().includes(q) || q.includes(place.label.split(" ")[0].toLowerCase()));
  if (q.length < 2) return DROPS.slice(0, 6);
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=ke&q=${encodeURIComponent(`${query} Meru Kenya`)}`, { headers: { Accept: "application/json" } });
    const rows = await res.json();
    const remote = (rows || []).map((row) => ({
      label: row.display_name.split(",").slice(0, 3).join(",").trim(),
      lat: Number(row.lat),
      lng: Number(row.lon),
    }));
    const seen = new Set();
    return [...remote, ...local].filter((place) => {
      const key = `${place.lat.toFixed(3)}|${place.lng.toFixed(3)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 6);
  } catch {
    return local.length ? local : DROPS.slice(0, 6);
  }
}
function paintDropHits(places) {
  const host = $("#drop-hits");
  if (!host) return;
  host.hidden = !places?.length;
  host.innerHTML = (places || []).map((place) =>
    `<button type="button" data-drop-pick="${place.lat},${place.lng}" data-drop-label="${escapeXml(place.label)}">${place.label}</button>`
  ).join("");
}
function detectLocation({ auto } = {}) {
  const status = $("#loc-status");
  if (!navigator.geolocation) {
    if (status) status.textContent = "This phone cannot share GPS. Search a place below.";
    if (!auto) toast("Location is not available on this device.");
    return;
  }
  if (state.locating) return;
  state.locating = true;
  if (status) status.textContent = "Finding where you are…";
  navigator.geolocation.getCurrentPosition(async (pos) => {
    state.locating = false;
    const here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    state.here = here;
    const label = await reversePlace(here.lat, here.lng);
    if (state.view === "checkout" && state.checkout.ship === "delivery") {
      setDrop({ ...here, label: label || "Your location" });
      if (status) status.textContent = `Using your location · ${label}`;
      if (!auto) toast(`Delivering to ${label}`);
    }
  }, () => {
    state.locating = false;
    if (status) status.textContent = "Allow location, or pick a place on the list.";
    if (!auto) toast("Allow location so we can quote the rider from Tashmara Mall.");
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 20000 });
}
function useMyLocation() {
  detectLocation({ auto: false });
}
function cartIsGiftOnly() {
  return Boolean(state.cart.length) && state.cart.every((item) => item.kind === "gift" || findProduct(item.productId)?.kind === "gift");
}
function checkoutReady() {
  if (!state.cart.length) return "Your bag is empty.";
  if (!state.checkout.name.trim()) return "Add your name.";
  if (!kenyaPhone(state.checkout.phone)) return "Add a Kenyan phone number.";
  if (!cartIsGiftOnly() && state.checkout.ship === "delivery") {
    if (!state.checkout.drop) return "Choose your area or pin a drop-off.";
    if (!String(state.checkout.address || "").trim()) return "Add your delivery address.";
  }
  return "";
}
function paintPayReady() {
  const pay = $("#pay-now");
  const hint = $("#check-ready");
  const err = checkoutReady();
  if (pay) {
    pay.disabled = Boolean(err);
    pay.setAttribute("aria-disabled", err ? "true" : "false");
  }
  if (hint) {
    hint.hidden = !err;
    hint.textContent = err;
  }
}
function checkoutTotal() {
  const bag = bagTotals();
  if (cartIsGiftOnly()) return bag.total;
  const quote = currentQuote();
  const delivery = state.checkout.ship === "pickup" ? 0 : (quote?.fee || 0);
  return bag.total + delivery;
}
function payAmount() {
  if (state.payingGift) return giftBuyProduct()?.price || 0;
  return checkoutTotal();
}
function payApiBase() {
  if (state.payApi) return state.payApi;
  const { protocol, hostname, origin, port } = location;
  if (port === "5500") return `${protocol}//${hostname}:8787`;
  return origin;
}
async function fetchPayConfig() {
  if (state.payConfigTried && state.payApi) return state.payLive;
  const { protocol, hostname, origin } = location;
  const bases = [...new Set([origin, `${protocol}//${hostname}:8787`, `${protocol}//${hostname}:5500`])];
  for (const base of bases) {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 1200);
    try {
      const res = await fetch(`${base}/api/pay/config`, { cache: "no-store", signal: ctrl.signal });
      if (!res.ok) continue;
      const data = await res.json();
      if (typeof data.live === "undefined") continue;
      state.payLive = data;
      state.payApi = base;
      state.payConfigTried = true;
      if (state.view === "gift-pay") paintGiftPayReady();
      return data;
    } catch { /* try next */ }
    finally { window.clearTimeout(timer); }
  }
  state.payConfigTried = true;
  return state.payLive;
}
async function payFetch(path, opts = {}) {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), opts.timeout || 8000);
  const token = authToken();
  try {
    const res = await fetch(`${payApiBase()}${path}`, {
      cache: "no-store",
      signal: ctrl.signal,
      headers: {
        Accept: "application/json",
        ...(opts.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      method: opts.method || "GET",
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json();
    if (data && typeof data === "object") data._status = res.status;
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}
function openPay() {
  if (!state.payingGift) {
    const err = checkoutReady();
    if (err) return toast(err);
  }
  const box = $("#pay-box");
  const scrim = $("#pay-scrim");
  if (!box) return;
  box.hidden = false;
  if (scrim) scrim.hidden = false;
  document.body.classList.add("lock");
  renderPayBox("form");
}
function closePay() {
  clearTimeout(mpesaTimer);
  clearTimeout(payPollTimer);
  stopCardScan();
  state.payRef = "";
  state.payingGift = false;
  const box = $("#pay-box");
  const scrim = $("#pay-scrim");
  if (box) box.hidden = true;
  if (scrim) scrim.hidden = true;
  if ($("#cart").hidden && $("#sheet").hidden && $("#menu").hidden && $("#alerts")?.hidden !== false) {
    document.body.classList.remove("lock");
  }
}
function renderPayBox(phase, extra = {}) {
  const body = $("#pay-body");
  const title = $("#pay-title");
  if (!body) return;
  const amount = payAmount();
  const method = state.checkout.pay;
  if (title) title.textContent = method === "card" ? "Card payment" : "M-Pesa";
  if (phase === "wait") {
    if (method === "card") {
      body.innerHTML = `
        <p class="pay-wait">${extra.message || "Opening secure card checkout…"}</p>
        <p class="fine">Visa and Mastercard are taken by IntaSend. This shop never stores a card number.</p>
        <button type="button" class="btn dark" data-pay-confirm>I've paid</button>
        <button type="button" class="btn line" id="pay-cancel">Cancel</button>`;
      return;
    }
    body.innerHTML = `
      <div class="stk" data-stk>
        <div class="stk-phone">
          <div class="stk-notch"></div>
          <p class="stk-carrier">Safaricom</p>
          <p class="stk-brand">${mpesaLogo()}</p>
          <p class="stk-to">Lipa na M-Pesa</p>
          <p class="stk-merchant">Nizu's Fashion</p>
          <strong class="stk-amt">${money(amount)}</strong>
          <p class="stk-pin-label">Enter M-Pesa PIN</p>
          <div class="stk-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="stk-keys" aria-hidden="true"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b><b>7</b><b>8</b><b>9</b><b></b><b>0</b><b>OK</b></div>
          <div class="stk-progress"><span></span></div>
          <p class="stk-msg">${extra.phone || ""}</p>
          <div class="stk-paid-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/><path d="M14 25.5 21 32.5 34 16"/></svg>
            <span>Paid</span>
          </div>
        </div>
      </div>
      <p class="pay-wait">${extra.message || "Waiting for payment…"}</p>
      <button type="button" class="btn dark" data-pay-confirm>I've entered my PIN</button>
      <button type="button" class="btn line" id="pay-cancel">Cancel</button>`;
    return;
  }
  if (phase === "ok") {
    body.innerHTML = `<p class="pay-ok">Payment received. Order ${extra.id} is in.</p>
      <button type="button" class="btn dark" data-track="${extra.id}">View order</button>`;
    return;
  }
  if (method === "card") {
    body.innerHTML = `
      <p class="fine">${state.payLive.card
        ? `Pay ${money(amount)} with Visa or Mastercard on IntaSend. Nizu never sees the card number.`
        : "Card checkout needs IntaSend live keys in .env, then restart python server.py."}</p>
      <p class="fine" id="pay-err"></p>
      <button type="button" class="btn pay-now-go" data-pay-go>Pay with card</button>
      <button type="button" class="btn line" id="pay-cancel">Cancel</button>`;
    return;
  }
  body.innerHTML = `
    <p class="fine">We'll send an M-Pesa prompt to your phone for ${money(amount)} payable to Nizu's Fashion, Tashmara Mall.</p>
    <label class="field">M-Pesa number
      <input id="mpesa-phone" type="tel" inputmode="tel" value="${escapeXml(state.checkout.phone)}" placeholder="07xx xxx xxx">
    </label>
    <p class="fine" id="pay-err"></p>
    <button type="button" class="btn mpesa-go" data-pay-go>${mpesaLogo("mpesa-sm")} Send prompt</button>`;
}
function pollUntilPaid(ref, pay) {
  clearTimeout(payPollTimer);
  const started = Date.now();
  const limit = pay.method === "card" ? 300000 : 120000;
  const tick = async () => {
    if ($("#pay-box")?.hidden) return;
    try {
      const data = await payFetch(`/api/pay/status?ref=${encodeURIComponent(ref)}`);
      if (data.status === "paid") {
        const stk = $("#pay-box .stk");
        if (stk) stk.classList.add("is-paid");
        finishPayment({ method: pay.method, ref, hint: pay.hint });
        return;
      }
      if (data.status === "failed") {
        toast("Payment was not completed.");
        renderPayBox("form");
        return;
      }
    } catch { /* keep waiting */ }
    if (Date.now() - started > limit) {
      toast(pay.method === "card" ? "Still waiting for IntaSend. Tap I’ve paid after the card page finishes." : "Still waiting for the till. You can confirm after you enter your PIN.");
      return;
    }
    payPollTimer = window.setTimeout(tick, 2000);
  };
  payPollTimer = window.setTimeout(tick, 1800);
}
async function startMpesaPrompt() {
  const phone = kenyaPhone($("#mpesa-phone")?.value || state.checkout.phone);
  if (!phone) {
    if ($("#pay-err")) $("#pay-err").textContent = "Use a Safaricom number, like 07xx xxx xxx.";
    return;
  }
  state.checkout.phone = prettyPhone(phone);
  const amount = payAmount();
  clearTimeout(mpesaTimer);
  clearTimeout(payPollTimer);
  renderPayBox("wait", {
    phone: prettyPhone(phone),
    message: `Prompt sent to ${prettyPhone(phone)}. Enter your M-Pesa PIN on the phone to pay ${money(amount)}.`,
  });
  try {
    const data = await payFetch("/api/pay/stk", {
      method: "POST",
      timeout: 25000,
      body: { amount, phone, reference: `NZ${Date.now().toString().slice(-8)}` },
    });
    if (data?.ok) {
      state.payRef = data.ref;
      pollUntilPaid(data.ref, { method: "mpesa", hint: prettyPhone(phone) });
      return;
    }
    const msg = data?.error || "M-Pesa prompt failed. Add live IntaSend keys in .env.";
    toast(msg);
    renderPayBox("form");
    if ($("#pay-err")) $("#pay-err").textContent = msg;
  } catch {
    toast("Could not reach the payment server. Start python server.py.");
    renderPayBox("form");
  }
}
function luhnOk(num) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i -= 1) {
    let n = Number(num[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}
const CARDS_KEY = "nizu-cards";
function loadSavedCards() {
  return loadJson(CARDS_KEY, []);
}
function writeSavedCards(cards) {
  localStorage.setItem(CARDS_KEY, JSON.stringify(cards.slice(0, 6)));
}
function cardBrandOf(pan) {
  const d = String(pan || "").replace(/\D/g, "")[0];
  if (d === "4") return "visa";
  if (d === "5" || d === "2") return "mastercard";
  return "card";
}
function brandMark(brand) {
  if (brand === "visa") {
    return `<svg class="brand-visa" viewBox="0 0 48 16" aria-hidden="true"><text x="0" y="13" font-family="Arial Black, sans-serif" font-size="14" fill="#1a1f71">VISA</text></svg>`;
  }
  if (brand === "mastercard") {
    return `<svg class="brand-mc" viewBox="0 0 40 24" aria-hidden="true"><circle cx="15" cy="12" r="10" fill="#eb001b"/><circle cx="25" cy="12" r="10" fill="#f79e1b"/><path d="M20 4.4a10 10 0 0 1 0 15.2 10 10 0 0 1 0-15.2z" fill="#ff5f00"/></svg>`;
  }
  return `<span class="brand-generic">CARD</span>`;
}
function savedCardById(id) {
  return loadSavedCards().find((card) => card.id === id) || null;
}
function persistSavedCard({ pan, expiry, holder }) {
  const digits = String(pan || "").replace(/\D/g, "");
  if (digits.length < 13) return null;
  const brand = cardBrandOf(digits);
  const card = {
    id: `card-${Date.now().toString(36)}`,
    brand,
    last4: digits.slice(-4),
    masked: `•••• ${digits.slice(-4)}`,
    expiry: expiry || "",
    holder: (holder || "Card holder").slice(0, 40),
  };
  const cards = loadSavedCards().filter((row) => !(row.last4 === card.last4 && row.expiry === card.expiry));
  cards.unshift(card);
  writeSavedCards(cards);
  return card;
}
function payPlasticHtml(card = null) {
  const numEl = cardField("card-num");
  const nameEl = cardField("card-name");
  const expEl = cardField("card-exp");
  const digits = card ? `•••• •••• •••• ${card.last4}` : formatLivePan(numEl?.value || "");
  const holder = card ? card.holder : (nameEl?.value || "CARD HOLDER");
  const exp = card ? card.expiry : (expEl?.value || "MM/YY");
  const brand = card ? card.brand : cardBrandOf(numEl?.value || "");
  return `<article class="pay-plastic is-${brand}">
    <div class="pay-plastic-map" aria-hidden="true"></div>
    <span class="pay-plastic-chip" aria-hidden="true"></span>
    <p class="pay-plastic-pan">${escapeXml(digits)}</p>
    <div class="pay-plastic-foot">
      <div><em>CARD HOLDER</em><strong>${escapeXml(holder.toUpperCase() || "CARD HOLDER")}</strong></div>
      <div><em>VALID THRU</em><strong>${escapeXml(exp)}</strong></div>
      <span class="pay-plastic-brand">${brandMark(brand)}</span>
    </div>
  </article>`;
}
function formatLivePan(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 16);
  if (!digits) return "•••• •••• •••• ••••";
  const grouped = digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  if (digits.length < 16) return grouped + " " + "•".repeat(Math.max(0, 16 - digits.length)).replace(/(.{4})/g, "$1 ").trim();
  return grouped;
}
function paintPlasticPreview() {
  const box = $("#pay-box");
  const host = (box && !box.hidden ? box.querySelector("#plastic-preview") : null) || $("#plastic-preview");
  if (host) host.innerHTML = payPlasticHtml();
  const mark = (box && !box.hidden ? box.querySelector("#card-brand-mark") : null) || $("#card-brand-mark");
  if (mark) mark.innerHTML = brandMark(cardBrandOf(cardField("card-num")?.value || ""));
}
function savedCardTile(card) {
  const on = state.checkout.cardId === card.id;
  return `<button type="button" class="saved-card is-${card.brand}${on ? " is-on" : ""}" data-saved-card="${card.id}" role="listitem" aria-pressed="${on}">
    <span class="saved-card-face">
      <span class="pay-plastic-chip"></span>
      <strong>${escapeXml(card.masked)}</strong>
      <em>${escapeXml(card.holder)}</em>
      <span class="saved-card-brand">${brandMark(card.brand)}</span>
    </span>
  </button>`;
}
function renderCardDesk() {
  const desk = $("#card-desk");
  if (!desk) return;
  const cardPay = state.checkout.pay === "card";
  desk.hidden = !cardPay;
  const note = $("#card-live-note");
  if (note) {
    note.textContent = state.payLive.card
      ? "Pay Now opens a secure IntaSend page. Nizu never sees your card number."
      : "Card is off until live IntaSend keys are in .env (ISPubKey_live_ and ISSecretKey_live_), then restart python server.py.";
  }
  const total = $("#pay-total-amt");
  if (total) total.textContent = money(payAmount());
}
function cardField(id) {
  const box = $("#pay-box");
  if (box && !box.hidden) {
    const inner = box.querySelector(`#${id}`);
    if (inner) return inner;
  }
  return document.getElementById(id);
}
function readCardForm() {
  return {
    pan: (cardField("card-num")?.value || "").replace(/\s/g, ""),
    exp: (cardField("card-exp")?.value || "").trim(),
    cvv: (cardField("card-cvv")?.value || "").trim(),
    holder: (cardField("card-name")?.value || "").trim() || state.checkout.name || "Nizu customer",
    save: Boolean(cardField("save-card")?.checked),
  };
}
function cardFormError(form, { cvvOnly = false } = {}) {
  if (!cvvOnly) {
    if (!/^\d{13,19}$/.test(form.pan) || !luhnOk(form.pan)) return "Check the card number.";
    if (!/^\d{2}\/\d{2}$/.test(form.exp)) return "Use expiry as MM/YY.";
    const mm = Number(form.exp.slice(0, 2));
    if (mm < 1 || mm > 12) return "Expiry month must be 01–12.";
    if (!form.holder) return "Add the name on the card.";
  }
  if (!/^\d{3,4}$/.test(form.cvv)) return "Add the CVV.";
  return "";
}
function addCardFromForm() {
  const form = readCardForm();
  const err = cardFormError(form);
  const hint = $("#pay-err");
  if (err) {
    if (hint) hint.textContent = err;
    else toast(err);
    return null;
  }
  const saved = persistSavedCard({ pan: form.pan, expiry: form.exp, holder: form.holder });
  if (saved) {
    state.checkout.cardId = saved.id;
    state.checkout.addingCard = false;
    toast("Card saved. CVV is not stored.");
    renderCardDesk();
  }
  return saved;
}
let scanStream = null;
async function readCardFromFrame(canvas) {
  const hints = [];
  if (typeof BarcodeDetector === "function") {
    try {
      const detector = new BarcodeDetector({ formats: ["code_128", "code_39", "ean_13", "qr_code"] });
      const codes = await detector.detect(canvas);
      codes.forEach((code) => hints.push(String(code.rawValue || "")));
    } catch { /* detector missing formats */ }
  }
  if (typeof TextDetector === "function") {
    try {
      const detector = new TextDetector();
      const rows = await detector.detect(canvas);
      rows.forEach((row) => hints.push(String(row.rawValue || "")));
    } catch { /* experimental API */ }
  }
  const blob = hints.join(" ");
  const digits = blob.replace(/\D/g, "");
  const panMatch = digits.match(/\d{13,19}/);
  const expMatch = blob.match(/\b(0[1-9]|1[0-2])[\s/|-]*(\d{2})\b/);
  return {
    pan: panMatch ? panMatch[0] : "",
    exp: expMatch ? `${expMatch[1]}/${expMatch[2]}` : "",
  };
}
function fillCardFields({ pan, exp }) {
  const num = cardField("card-num");
  const expiry = cardField("card-exp");
  if (pan && num) num.value = pan.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  if (exp && expiry) expiry.value = exp;
  paintPlasticPreview();
}
function stopCardScan() {
  if (scanStream) {
    scanStream.getTracks().forEach((track) => track.stop());
    scanStream = null;
  }
  const video = $("#scan-video");
  if (video) video.srcObject = null;
  const box = $("#scan-box");
  const scrim = $("#scan-scrim");
  if (box) box.hidden = true;
  if (scrim) scrim.hidden = true;
}
async function openCardScan() {
  const box = $("#scan-box");
  const scrim = $("#scan-scrim");
  const video = $("#scan-video");
  const status = $("#scan-status");
  if (!box || !video) {
    toast("Enter the card details.");
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    toast("Camera is not available. Enter the number.");
    return;
  }
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    video.srcObject = scanStream;
    await video.play();
    box.hidden = false;
    if (scrim) scrim.hidden = false;
    if (status) status.textContent = "Line up the card number, then capture.";
  } catch {
    stopCardScan();
    toast("Camera access denied. Enter the card details.");
  }
}
async function captureCardScan() {
  const video = $("#scan-video");
  const canvas = $("#scan-canvas");
  const status = $("#scan-status");
  if (!video || !canvas || !video.videoWidth) {
    toast("Camera is not ready yet.");
    return;
  }
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  const found = await readCardFromFrame(canvas);
  if (found.pan || found.exp) {
    fillCardFields(found);
    stopCardScan();
    toast("Card details filled. Check them before you pay.");
    return;
  }
  if (status) status.textContent = "Could not read the number. Try closer, or type it.";
  toast("Could not read the card. Type the number.");
}
function stashPendingPay(ref) {
  try {
    sessionStorage.setItem("nizu-pending-pay", JSON.stringify({
      ref,
      gift: Boolean(state.payingGift),
      giftBuy: state.giftBuy || "",
      checkout: { ...state.checkout },
      cart: state.cart,
      at: Date.now(),
    }));
  } catch { /* private mode */ }
}
function loadPendingPay() {
  try {
    const row = JSON.parse(sessionStorage.getItem("nizu-pending-pay") || "null");
    if (!row?.ref) return null;
    if (Date.now() - Number(row.at || 0) > 30 * 60 * 1000) {
      sessionStorage.removeItem("nizu-pending-pay");
      return null;
    }
    return row;
  } catch {
    return null;
  }
}
function clearPendingPay() {
  try { sessionStorage.removeItem("nizu-pending-pay"); } catch { /* ignore */ }
}
function cardRedirectUrl(ref) {
  const shop = String(state.payLive.shopUrl || "").replace(/\/$/, "");
  const href = shop.startsWith("https://") ? `${shop}/` : location.href;
  const url = new URL(href, location.origin);
  url.searchParams.set("pay", "card");
  url.searchParams.set("ref", ref);
  url.hash = "";
  return url.toString();
}
async function startLiveCard() {
  await fetchPayConfig();
  if (!state.payLive.card) {
    toast("Add IntaSend live keys in .env for real Visa / Mastercard.");
    return false;
  }
  const amount = payAmount();
  const email = (state.payingGift ? $("#gift-email")?.value : state.account?.email) || "care@nizusfashion.co.ke";
  const ref = `CD${Date.now().toString().slice(-8)}`;
  openPay();
  renderPayBox("wait", { message: "Opening secure card checkout…" });
  try {
    const data = await payFetch("/api/pay/card", {
      method: "POST",
      timeout: 25000,
      body: {
        amount,
        email,
        phone: state.checkout.phone || state.account?.phone || "",
        name: state.checkout.name || state.account?.name || "Nizu customer",
        reference: ref,
        redirect: cardRedirectUrl(ref),
      },
    });
    if (!data?.ok) {
      toast(data?.error || "Card checkout failed.");
      renderPayBox("form");
      return true;
    }
    state.payRef = data.ref;
    stashPendingPay(data.ref);
    if (data.url) {
      location.assign(data.url);
      return true;
    }
    renderPayBox("wait", { message: "Finish card payment. This box updates when IntaSend confirms." });
    pollUntilPaid(data.ref, { method: "card", hint: "Card" });
    return true;
  } catch {
    toast("Could not reach the payment server. Start python server.py.");
    renderPayBox("form");
    return true;
  }
}
async function startCardPay() {
  await startLiveCard();
}
function beginCardCheckout() {
  startLiveCard();
}
function resumeCardReturn() {
  const params = new URLSearchParams(location.search);
  const pending = loadPendingPay();
  const ref = params.get("ref") || pending?.ref || "";
  const cardReturn = params.get("pay") === "card" || Boolean(pending?.ref);
  if (!cardReturn || !ref) return;
  if (pending?.checkout) Object.assign(state.checkout, pending.checkout);
  if (Array.isArray(pending?.cart) && pending.cart.length) {
    state.cart = pending.cart;
    saveBag();
    paintBagCount();
  }
  if (pending?.gift) {
    state.payingGift = true;
    state.giftBuy = pending.giftBuy || state.giftBuy;
  }
  state.checkout.pay = "card";
  state.payRef = ref;
  openPay();
  renderPayBox("wait", { message: "Checking your card payment with IntaSend…" });
  pollUntilPaid(ref, { method: "card", hint: "Card" });
  if (params.get("pay") === "card") {
    params.delete("pay");
    params.delete("ref");
    const next = `${location.pathname}${params.toString() ? `?${params}` : ""}${location.hash || ""}`;
    history.replaceState({}, "", next);
  }
}
function finishGiftPayment(pay) {
  const product = giftBuyProduct();
  if (!product) return;
  state.payingGift = false;
  const printed = ($("#gift-holder")?.value || "").trim() || state.checkout.name || "Nizu customer";
  const holder = (state.giftWho === "them" ? ($("#gift-their-name")?.value || "").trim() : "") || printed;
  const email = ($("#gift-email")?.value || "").trim() || state.account?.email || "";
  const phone = prettyPhone(kenyaPhone($("#gift-phone")?.value) || state.checkout.phone);
  const note = state.giftWho === "them" ? ($("#gift-msg")?.value || "").trim() : "";
  const sendTo = state.giftWho === "them" ? ($("#gift-their-email")?.value || "").trim().toLowerCase() : "";
  const theirName = state.giftWho === "them" ? ($("#gift-their-name")?.value || "").trim() : "";
  const card = issueWalletCard({ amount: product.price, holder, email, phone, note, payRef: pay.ref, sendTo, theirName });
  const order = {
    id: nextOrderId(),
    at: new Date().toISOString(),
    email,
    name: printed,
    phone,
    pay: pay.method,
    payRef: pay.ref,
    payHint: pay.hint,
    bag: product.price,
    delivery: 0,
    total: product.price,
    drop: { mode: "digital", label: "Gift card on your profile", lat: SHOP.lat, lng: SHOP.lng, distanceKm: 0, fee: 0, minutes: 0 },
    rider: null,
    deskStatus: "delivered",
    channel: "shop",
    courier: "",
    tracking: "",
    staffNote: "",
    items: [{ title: `Gift card · ${money(product.price)}`, qty: 1, size: "—", price: product.price, printName: holder, number: "", badge: "" }],
    giftCardId: card.id,
  };
  state.orders.unshift(order);
  saveOrders();
  closePay();
  toast(sendTo ? "We emailed you a code. Key it in on your gift cards to confirm the transfer." : `${money(product.price)} gift card is on your profile`);
  void notifyPaidOrder(order);
  setView("account");
}
function orderNotifyPayload(order, extra = {}) {
  const items = (order.items || []).slice(0, 8).map((item) => ({
    title: item.title,
    qty: item.qty,
    size: item.size,
    price: item.price,
    printName: item.printName || "",
    number: item.number || "",
    badge: item.badge || "",
    image: item.image || cartItemImage(item),
  }));
  return {
    orderId: order.id,
    name: order.name || state.account?.name || "",
    email: order.email || state.account?.email || "",
    phone: order.phone || state.checkout?.phone || state.account?.phone || "",
    pay: order.pay || "",
    bag: order.bag,
    delivery: order.delivery,
    total: order.total,
    drop: order.drop?.address || order.drop?.label || "",
    mode: order.drop?.mode || "",
    image: items[0]?.image || "",
    items,
    ...extra,
  };
}
async function notifyPaidOrder(order) {
  if (!order) return;
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/notify/order", {
      method: "POST",
      timeout: 25000,
      body: orderNotifyPayload(order),
    });
    if (data?.email && !data?.sms) toast(data.smsError || "Email sent. SMS did not reach the phone — check Africa's Talking credits.");
  } catch { /* checkout already succeeded */ }
}
async function notifyDispatch(order) {
  if (!order) return { ok: false };
  try {
    await fetchPayConfig();
    return await payFetch("/api/notify/dispatch", {
      method: "POST",
      timeout: 25000,
      body: orderNotifyPayload(order, { rider: order.rider || {} }),
    });
  } catch {
    return { ok: false };
  }
}
function finishPayment(pay) {
  clearTimeout(mpesaTimer);
  clearTimeout(payPollTimer);
  clearPendingPay();
  if (state.payingGift) {
    finishGiftPayment(pay);
    return;
  }
  if (!state.cart.length) return;
  const order = savePaidOrder(pay);
  closePay();
  openCart(false);
  toast(`Paid ${money(order.total)} · ${order.id}`);
  void notifyPaidOrder(order);
  if (order.drop?.mode === "digital") {
    setView("account");
    return;
  }
  openTrack(order.id);
}
function openTrack(id) {
  state.trackId = id;
  closePay();
  setView("track");
}
function trackSteps(order) {
  if (order.drop?.mode === "digital") {
    return [
      { id: "paid", label: "Paid" },
      { id: "delivered", label: "On your profile" },
    ];
  }
  return order.drop?.mode === "pickup"
    ? [
      { id: "paid", label: "Paid" },
      { id: "packing", label: "Packing" },
      { id: "ready", label: "Ready at Shop B25" },
    ]
    : [
      { id: "paid", label: "Paid" },
      { id: "packing", label: "Packing" },
      { id: "dispatched", label: "Dispatched" },
    ];
}
function trackReached(live) {
  return {
    paid: true,
    packing: ["packing", "on_the_way", "ready", "delivered"].includes(live.status),
    dispatched: ["on_the_way", "delivered"].includes(live.status),
    on_the_way: ["on_the_way", "delivered"].includes(live.status),
    ready: live.status === "ready" || live.status === "delivered",
    delivered: live.status === "delivered",
  };
}
function riderReleased(order) {
  const status = order?.deskStatus || "new";
  return Boolean(order?.rider && (status === "dispatched" || status === "delivered"));
}
function riderCardHtml(order, live) {
  if (order.drop?.mode === "pickup") {
    return `<article class="rider-card is-pack">
      <span class="pack-mark" aria-hidden="true">🏪</span>
      <div class="rider-copy">
        <p class="kicker">Pickup</p>
        <strong>Shop B25, Tashmara Mall</strong>
        <p>${live.status === "ready" ? "Your kit is ready. Bring order " + order.id + "." : "We’ll pack it at the shop and call when it’s ready."}</p>
      </div>
      <a class="btn line" href="tel:+254711392840">Call shop</a>
    </article>`;
  }
  if (riderReleased(order)) {
    const tel = riderTel(order.rider.phone);
    return `<article class="rider-card">
      <div class="rider-avatar" aria-hidden="true">${order.rider.name.split(" ").map((part) => part[0]).join("")}</div>
      <div class="rider-copy">
        <p class="kicker">${live.status === "delivered" ? "Delivered by" : "Your rider"}</p>
        <strong>${escapeXml(order.rider.name)}</strong>
        <p>${escapeXml(order.rider.phone)}${order.rider.bike ? ` · ${escapeXml(order.rider.bike)}` : ""}${order.rider.plate ? ` · ${escapeXml(order.rider.plate)}` : ""}</p>
        ${order.smsAt ? `<p class="fine">SMS sent to ${escapeXml(prettyPhone(order.phone))}.</p>` : ""}
      </div>
      ${tel ? `<a class="btn dark" href="${tel}">Call</a>` : ""}
    </article>`;
  }
  return `<article class="rider-card is-pack">
    <span class="pack-mark" aria-hidden="true">📦</span>
    <div class="rider-copy">
      <p class="kicker">Delivery</p>
      <strong>Packing at Shop B25</strong>
      <p>Your kit is being packed. Rider details appear after dispatch.</p>
    </div>
  </article>`;
}
function renderTrack() {
  const host = $("#track-view");
  if (!host) return;
  const order = findOrder(state.trackId);
  if (!order) {
    host.innerHTML = `<p class="empty">That order is not on this device.</p>`;
    return;
  }
  const live = orderProgress(order);
  const steps = trackSteps(order);
  const reached = trackReached(live);
  const address = [order.drop?.label, order.drop?.address, order.drop?.note].filter(Boolean).filter((part, i, arr) => arr.indexOf(part) === i).join(" · ");
  host.innerHTML = `
    <header class="page-head">
      <p class="kicker">${order.id} · ${order.pay === "card" ? "Card" : order.pay === "mpesa" ? "M-Pesa" : "Order"} ${order.payRef || ""}</p>
      <h1 id="track-title">${live.label}</h1>
      <p class="page-note">${order.drop?.mode === "pickup" ? SHOP.address : address || "Delivery"}</p>
    </header>
    <ol class="track-steps" id="track-steps">
      ${steps.map((step) => `<li data-step="${step.id}" class="${reached[step.id] || step.id === live.status ? "is-on" : ""} ${step.id === live.status ? "is-now" : ""}">${step.label}</li>`).join("")}
    </ol>
    ${riderCardHtml(order, live)}
    <ul class="track-items">${order.items.map((item) => `<li>${item.qty} × ${item.title}${item.size ? ` · ${item.size}` : ""}${item.printName || item.number ? ` · ${[item.printName, item.number ? "#" + item.number : ""].filter(Boolean).join(" ")}` : ""}</li>`).join("")}</ul>
    <p class="price">Paid ${money(order.total)}</p>`;
  clearInterval(trackTimer);
  if (!["delivered", "ready"].includes(live.status)) {
    trackTimer = setInterval(() => {
      if (state.view !== "track") {
        clearInterval(trackTimer);
        return;
      }
      state.orders = loadJson("nizu-orders", state.orders);
      renderTrack();
    }, 2000);
  }
}

function closeMenu() {
  $("#menu").hidden = true;
  $("#burger").setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
  if ($("#cart").hidden && $("#sheet").hidden && $("#alerts")?.hidden !== false) document.body.classList.remove("lock");
}

function toggleMenu() {
  const open = $("#menu").hidden;
  $("#menu").hidden = !open;
  $("#burger").setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
  document.body.classList.toggle("lock", open);
}

function closeSearch() {
  const pop = $("#search-pop");
  if (pop) pop.hidden = true;
}

function pickSearchHit(id, slot) {
  const product = findProduct(id);
  if (!product) return;
  state.query = $("#q")?.value || product.team;
  closeSearch();
  useProduct(product.id, slot || undefined);
}

function departmentFromQuery(query) {
  const text = String(query || "").trim().toLowerCase();
  if (!text) return "";
  const rows = [
    [/\b(shoes?|boots?|trainers?|sneakers?|turf|indoor)\b/, "shoes"],
    [/\b(gym|hoodie|tights|joggers?|sports bra)\b/, "gym"],
    [/\b(balls?|futsal)\b/, "ball"],
    [/\b(retro|classic kit)\b/, "retro"],
    [/\b(shorts)\b/, "shorts"],
    [/\b(trousers)\b/, "trousers"],
    [/\b(keepers?|goalkeepers?|\bgk\b)\b/, "gk"],
    [/\b(jerseys?|kits?|shirts?)\b/, "kits"],
  ];
  const hit = rows.find(([pattern]) => pattern.test(text));
  return hit ? hit[1] : "";
}

function isDepartmentOnlyQuery(query) {
  return /^(shoes?|boots?|trainers?|sneakers?|gym(?:\s*wear)?|balls?|futsal|retro|shorts|trousers|keepers?|goalkeepers?|gk|jerseys?|kits?|shirts?)$/i.test(String(query || "").trim());
}

function openDepartment(id, opts = {}) {
  state.filter = id || "all";
  state.league = opts.league ?? "";
  state.club = opts.club ?? "";
  state.season = opts.season ?? "all";
  state.shoeType = opts.shoeType ?? "all";
  state.filtersOpen = Boolean(opts.filtersOpen);
  if (opts.clearQuery) {
    state.query = "";
    if ($("#q")) $("#q").value = "";
    if ($("#clear-q")) $("#clear-q").hidden = true;
  }
  renderChips();
  setView("shop");
}

function runSearch() {
  const query = ($("#q")?.value || "").trim();
  closeSearch();
  state.filtersOpen = false;
  if (!query) {
    openDepartment("all", { clearQuery: true });
    return;
  }
  const dept = departmentFromQuery(query);
  if (isDepartmentOnlyQuery(query) && dept) {
    openDepartment(dept, { clearQuery: true });
    return;
  }
  const hits = kitSearchHits(query);
  if (hits.length === 1) {
    state.query = query;
    pickSearchHit(hits[0].product.id, hits[0].slot);
    return;
  }
  state.query = query;
  openDepartment(dept || "all");
}

function renderSearch() {
  const query = $("#q").value.trim().toLowerCase();
  state.query = $("#q").value;
  $("#clear-q").hidden = !state.query;
  if (!query) {
    closeSearch();
    return;
  }
  const hits = kitSearchHits($("#q").value).slice(0, 5);
  $("#search-pop").hidden = false;
  $("#search-pop").innerHTML = (hits.length ? hits.map(({ product, slot }) => {
    const slotName = { home: "Home", away: "Away", third: "Third" }[slot] || "";
    const title = slotName ? `${product.team} ${slotName}` : product.name;
    return `<button type="button" class="search-hit" data-pick="${product.id}" data-color="${slot || ""}">
      ${shotFor(product, cardSeason(product), slot || product.colors[0]?.id || "home")}
      <span><strong>${title}</strong><span>${money(product.price)}</span></span>
    </button>`;
  }).join("") : `<p class="empty">No kits named like that.</p>`)
    + `<button type="button" class="see-all" data-see-all>See all results</button>`;
}

function replyTo(text) {
  const q = text.toLowerCase();
  if (/size|fit|xs|xxl|kids|women/.test(q)) return "Kids 4–7, youth 8–17, adult 18+ in XS–XXL. Women’s kits are a tailored cut of the same club colours. Between sizes? Go up one.";
  if (/deliver|ship|nairobi|mombasa|meru|how long|glovo|rider/.test(q)) return `We ride out from ${SHOP.address}. Pin your drop-off at checkout and the fee is quoted from the shop, like Glovo. Pickup at the shop is free.`;
  if (/return|refund/.test(q)) return "Plain kits can come back within 7 days, unworn, tags on. Custom names and numbers are made for you, so we only remake those if we misprint.";
  if (/price|cost|kes|how much|letter|number/.test(q)) return `A jersey is ${money(BASE_PRICE)}. Name print is ${money(NAME_FEE)}. Number print is ${money(NUMBER_FEE)}. Both together is ${money(NAME_FEE + NUMBER_FEE)}. Delivery is quoted from Tashmara Mall.`;
  if (/custom|name|number|print/.test(q)) return `Name on the back is ${money(NAME_FEE)}. Number is ${money(NUMBER_FEE)}. Add them on the kit or in the bag — both is ${money(NAME_FEE + NUMBER_FEE)}.`;
  if (/gift|card|wrap/.test(q)) return `Gift cards are KES 2,000, 5,000 and 10,000. Gift wrap is ${money(GIFT_WRAP)} in the bag, with an optional note.`;
  if (/favourite|favorite|follow|alert|update/.test(q)) return "Follow a club from Leagues. We’ll show kit-drop updates on Favourites, and we can WhatsApp or email you when new kits land.";
  if (/hello|hi|hey/.test(q)) return "Hi — Nizu customer care here. Ask about sizing, delivery, or a custom print.";
  return "I can help with sizing, delivery, returns, and custom prints. You can also call or WhatsApp +254 711 392 840.";
}

function addChat(role, text) {
  const log = $("#chat-log");
  log.insertAdjacentHTML("beforeend", `<p class="bubble ${role}">${escapeXml(text)}</p>`);
  log.scrollTop = log.scrollHeight;
}

function openCart(open) {
  $("#cart").hidden = !open;
  $("#scrim").hidden = !open;
  document.body.classList.toggle("lock", open || !$("#sheet").hidden || !$("#menu").hidden || !$("#alerts")?.hidden);
}

function bind() {
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    if (!target) return;
    const fav = target.closest("[data-fav]");
    if (fav) {
      event.preventDefault();
      event.stopPropagation();
      toggleFav(fav.dataset.fav);
      return;
    }
    const alertsBtn = target.closest("[data-alerts]");
    if (alertsBtn) {
      openAlerts(alertsBtn.dataset.alerts);
      return;
    }
    const leagueFilter = target.closest("[data-league-filter]");
    if (leagueFilter) {
      state.league = leagueFilter.dataset.leagueFilter;
      state.club = "";
      renderChips();
      renderShop();
      return;
    }
    const leagueBtn = target.closest("[data-league]");
    if (leagueBtn) {
      openLeague(leagueBtn.dataset.league);
      return;
    }
    const clubBtn = target.closest("[data-club]");
    if (clubBtn) {
      openClub(clubBtn.dataset.club);
      return;
    }
    const resetBrowse = target.closest("[data-browse-reset]");
    if (resetBrowse) {
      openLeague("");
      return;
    }
    const retroPick = target.closest("[data-retro]");
    if (retroPick) {
      state.retroCut = retroPick.dataset.retro || "all";
      if (retroPick.dataset.region !== undefined) state.retroRegion = retroPick.dataset.region;
      if (retroPick.dataset.decade !== undefined) state.retroDecade = retroPick.dataset.decade;
      setView("retro");
      return;
    }
    const filtersBtn = target.closest("[data-filters]");
    if (filtersBtn) {
      state.filtersOpen = !state.filtersOpen;
      if (state.view !== "shop") setView("shop");
      else paintFilterDock();
      return;
    }
    const jump = target.closest("[data-filter-jump]");
    if (jump) {
      openDepartment(jump.dataset.filterJump, { clearQuery: true });
      return;
    }
    const orderTab = target.closest("[data-order-tab]");
    if (orderTab) {
      state.orderTab = orderTab.dataset.orderTab === "past" ? "past" : "live";
      renderOrders();
      return;
    }
    const trackBtn = target.closest("[data-track]");
    if (trackBtn) {
      event.preventDefault();
      openTrack(trackBtn.dataset.track);
      return;
    }
    const shipBtn = target.closest("[data-ship]");
    if (shipBtn) {
      state.checkout.ship = shipBtn.dataset.ship;
      renderCheckout();
      return;
    }
    const payPick = target.closest("[data-pay]");
    if (payPick) {
      state.checkout.pay = payPick.dataset.pay;
      paintPressed(document, "data-pay", state.checkout.pay);
      $$(".pay-tile").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.pay === state.checkout.pay)));
      renderCardDesk();
      return;
    }
    const savedPick = target.closest("[data-saved-card]");
    if (savedPick) {
      state.checkout.cardId = savedPick.dataset.savedCard;
      state.checkout.addingCard = false;
      renderCardDesk();
      return;
    }
    const dropPick = target.closest("[data-drop-pick]");
    if (dropPick) {
      const [lat, lng] = dropPick.dataset.dropPick.split(",").map(Number);
      setDrop({ lat, lng, label: dropPick.dataset.dropLabel || "Drop-off" });
      paintDropHits([]);
      if ($("#drop-q")) $("#drop-q").value = dropPick.dataset.dropLabel || "";
      return;
    }
    if (target.closest("[data-pay-go]")) {
      if (state.checkout.pay === "card") startCardPay();
      else startMpesaPrompt();
      return;
    }
    if (target.closest(".scan-card-btn") || target.closest("#scan-card-btn")) {
      openCardScan();
      return;
    }
    if (target.closest("#pay-cancel")) {
      closePay();
      return;
    }
    if (target.closest("[data-pay-confirm]")) {
      if (state.checkout.pay === "card") {
        if (state.payRef) {
          pollUntilPaid(state.payRef, { method: "card", hint: "Card" });
          toast("Checking IntaSend…");
        } else {
          toast("Card payment must complete on the IntaSend page.");
        }
        return;
      }
      if (state.payRef && (state.payLive.live || state.payLive.mpesa)) {
        pollUntilPaid(state.payRef, {
          method: state.checkout.pay,
          hint: prettyPhone(kenyaPhone($("#mpesa-phone")?.value || state.checkout.phone)),
        });
        toast("Checking the till…");
        return;
      }
      const phone = kenyaPhone($("#mpesa-phone")?.value || state.checkout.phone);
      finishPayment({
        method: state.checkout.pay,
        ref: `NL${Date.now().toString().slice(-8)}`,
        hint: prettyPhone(phone),
      });
      return;
    }
    const giftBuy = target.closest("[data-gift-buy]");
    if (giftBuy) {
      openGiftPay(giftBuy.dataset.giftBuy);
      return;
    }
    const giftPay = target.closest("[data-gift-pay]");
    if (giftPay) {
      state.checkout.pay = giftPay.dataset.giftPay;
      renderGiftPay();
      return;
    }
    const flip = target.closest("[data-flip-card]");
    if (flip) {
      event.preventDefault();
      const id = flip.dataset.flipCard;
      const on = !flip.classList.contains("is-back");
      flip.classList.toggle("is-back", on);
      state.flipped[id] = on;
      if (on) void loadGiftQr(id, flip);
      return;
    }
    const unhide = target.closest("[data-unhide-card]");
    if (unhide) {
      const id = unhide.dataset.unhideCard;
      state.revealed[id] = !state.revealed[id];
      renderWallet();
      return;
    }
    const transferBtn = target.closest("[data-transfer-card]");
    if (transferBtn) {
      const id = transferBtn.dataset.transferCard;
      state.transferFor = state.transferFor === id ? "" : id;
      renderWallet();
      return;
    }
    const cancelTransfer = target.closest("[data-cancel-transfer]");
    if (cancelTransfer) {
      void cancelGiftTransfer(cancelTransfer.dataset.cancelTransfer);
      return;
    }
    const go = target.closest("[data-go]");
    if (go) {
      event.preventDefault();
      if (go.classList.contains("see-all") || go.dataset.go === "shop") {
        state.filter = "all";
        state.league = "";
        state.club = "";
        state.filtersOpen = false;
      }
      if (go.dataset.go === "browse") {
        state.league = "";
        state.club = "";
      }
      setView(go.dataset.go, go.dataset.anchor);
      return;
    }
    const shoeType = target.closest("[data-shoe-type]");
    if (shoeType) {
      state.shoeType = shoeType.dataset.shoeType || "all";
      renderShoeChips();
      if (document.body.dataset.view === "home") {
        const host = $("#shoe-grid");
        if (host) {
          host.innerHTML = PRODUCTS.filter((p) => p.kind === "shoes" && (state.shoeType === "all" || p.shoeType === state.shoeType)).map((p) => productCard(p)).join("");
        }
      } else {
        renderShop();
      }
      return;
    }
    const filter = target.closest("[data-filter]");
    if (filter) {
      state.filter = filter.dataset.filter;
      const audience = audienceFromFilter();
      state.design.gender = audience.gender;
      state.design.age = audience.age;
      if (!sizesFor(state.design.age).includes(state.design.size)) state.design.size = sizesFor(state.design.age)[0];
      renderChips();
      renderShop();
      return;
    }
    const customize = target.closest("[data-customize]");
    if (customize) {
      const card = customize.closest(".card");
      useProduct(customize.dataset.customize, $("[data-card-color]", card)?.value, {
        size: $("[data-card-size]", card)?.value,
        printOn: true,
        qty: $("[data-card-qty]", card)?.value,
      });
      return;
    }
    const add = target.closest("[data-add]");
    if (add) {
      const card = add.closest(".card");
      const product = findProduct(add.dataset.add);
      if (!product) return;
      const color = colorway(product, $("[data-card-color]", card)?.value);
      const gift = product.kind === "gift";
      if (gift) {
        openGiftPay(product.id);
        return;
      }
      addToBag({
        productId: product.id,
        title: gift ? `Gift card · ${money(product.price)}` : product.name,
        team: product.team,
        size: gift || product.kind === "ball" ? "—" : ($("[data-card-size]", card)?.value || (product.kind === "shoes" ? "42" : "M")),
        colorId: color.id,
        season: product.season,
        colorLabel: gift ? "Gift card" : color.label,
        gender: state.design.gender,
        age: state.design.age,
        printName: "",
        number: "",
        preview: previewFrom(product, color),
        kitPrice: product.price,
        kind: product.kind,
        qty: isBrand(product) ? Math.max(1, Number($("[data-card-qty]", card)?.value || 1)) : 1,
      }, true);
      flyKitToBag(card.querySelector(".card-visual, img") || card, () => {
        if (document.body.dataset.view === "customize") setView("home");
      });
      return;
    }
    const bag = target.closest("[data-bag]");
    if (bag) {
      const card = bag.closest(".card");
      const product = findProduct(bag.dataset.bag);
      const color = colorway(product, $("[data-card-color]", card)?.value);
      addToBag({
        productId: product.id,
        title: product.name,
        team: product.team,
        size: $("[data-card-size]", card)?.value || "M",
        colorId: color.id,
        season: product.season,
        colorLabel: color.label,
        gender: state.design.gender,
        age: state.design.age,
        printName: "",
        number: "",
        preview: previewFrom(product, color),
        kitPrice: product.price,
      }, true);
      flyKitToBag(card.querySelector(".visual, .card-visual, img") || card, () => {
        if (document.body.dataset.view === "customize") setView("home");
      });
      return;
    }
    const season = target.closest("[data-season]");
    if (season) {
      state.season = season.dataset.season;
      renderChips();
      renderShop();
      return;
    }
    const pick = target.closest("[data-pick]");
    if (pick) {
      event.preventDefault();
      pickSearchHit(pick.dataset.pick, pick.dataset.color);
      return;
    }
    const seeAll = target.closest("[data-see-all]");
    if (seeAll) {
      event.preventDefault();
      state.filter = "all";
      state.query = $("#q")?.value || "";
      closeSearch();
      setView("shop");
      return;
    }
    const open = target.closest("[data-open]");
    if (open) {
      const card = open.closest(".card");
      const colorId = open.dataset.colorway || (card ? $("[data-card-color]", card)?.value : undefined);
      useProduct(open.dataset.open, colorId);
      closeSearch();
      return;
    }
    const suggest = target.closest("[data-suggest]");
    if (suggest) {
      addSuggested(suggest.dataset.suggest);
      return;
    }
    const seed = target.closest("#seed-row .card");
    if (seed) {
      useProduct(seed.dataset.id);
      return;
    }
    const printToggle = target.closest("[data-print]");
    if (printToggle) {
      const on = printToggle.dataset.print === "on";
      state.printOn = on;
      if (!on) {
        state.design.name = "";
        state.design.number = "";
        showSide(openingSide(findProduct(state.design.productId), state.design.colorId));
      }
      renderCustomizer();
      return;
    }
    const badgeBtn = target.closest("[data-badge]");
    if (badgeBtn) {
      const id = badgeBtn.dataset.badge;
      if (id === "none") {
        state.design.badgeIds = [];
        state.design.badgeId = "none";
      } else {
        const set = new Set(selectedBadges());
        if (set.has(id)) set.delete(id);
        else set.add(id);
        state.design.badgeIds = [...set];
        state.design.badgeId = state.design.badgeIds[0] || "none";
      }
      renderCustomizer();
      if ($("#print-pop")?.open) renderPrintPop(false);
      return;
    }
    const accountGo = target.closest("[data-account]");
    if (accountGo) {
      closeAccountMenu();
      setView("account", accountGo.dataset.account);
      return;
    }
    const clearPhoto = target.closest("[data-photo-clear]");
    if (clearPhoto) {
      const product = findProduct(clearPhoto.dataset.photoClear);
      if (product) {
        const photos = loadKitPhotos();
        delete photos[photoKey(clubKey(product), clearPhoto.dataset.photoSeason, clearPhoto.dataset.photoSlot, clearPhoto.dataset.photoSide)];
        saveKitPhotos(photos);
        renderPhotoAdmin();
      }
      return;
    }
    const side = target.closest("[data-side]");
    if (side) {
      event.preventDefault();
      showSide(side.dataset.side);
      paintPressed(document, "data-side", side.dataset.side);
      return;
    }
    const colorwayBtn = target.closest("[data-colorway]");
    if (colorwayBtn) {
      const product = findProduct(state.design.productId);
      if (product) {
        applyColorToDesign(product, colorway(product, colorwayBtn.dataset.colorway), { keepTemplate: true });
        showSide(openingSide(product, state.design.colorId));
        renderCustomizer();
      }
      return;
    }
    const faq = target.closest(".faq");
    if (faq) {
      faq.setAttribute("aria-expanded", faq.getAttribute("aria-expanded") === "true" ? "false" : "true");
      return;
    }
    const qty = target.closest("[data-qty]");
    if (qty) {
      changeQty(qty.closest(".cart-item").dataset.line, Number(qty.dataset.qty));
      return;
    }
    const remove = target.closest("[data-remove]");
    if (remove) {
      state.cart = state.cart.filter((item) => item.id !== remove.dataset.remove);
      saveBag();
      renderBag();
      return;
    }
    if (!target.closest(".nav-search")) closeSearch();
  });

  document.addEventListener("change", (event) => {
    const cardSeasonPick = event.target.closest("[data-card-season]");
    if (cardSeasonPick) {
      const card = cardSeasonPick.closest(".card");
      if (card) state.cardSeason[card.dataset.id] = cardSeasonPick.value;
      if (state.view === "home") renderHome();
      if (state.view === "shop") renderShop();
      if (state.view === "retro") renderRetro();
      return;
    }
    if (event.target.id === "gift-who") {
      state.giftWho = event.target.value || "me";
      renderGiftPay();
      return;
    }
    if (event.target.id === "catalog-season") {
      state.design.catalogSeason = event.target.value;
      const product = findProduct(state.design.productId);
      if (product) state.cardSeason[product.id] = event.target.value;
      renderCustomizer();
      return;
    }
    const photoFile = event.target.closest("[data-photo-file]");
    if (photoFile?.files?.[0]) {
      const file = photoFile.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const product = findProduct(photoFile.dataset.photoFile);
        if (!product) return;
        const photos = loadKitPhotos();
        photos[photoKey(clubKey(product), photoFile.dataset.photoSeason, photoFile.dataset.photoSlot, photoFile.dataset.photoSide)] = {
          src: reader.result,
          source: "admin",
          note: "Uploaded by the shop administrator. Not labelled official.",
        };
        saveKitPhotos(photos);
        renderPhotoAdmin();
      };
      reader.readAsDataURL(file);
      return;
    }
    const cardColor = event.target.closest("[data-card-color]");
    if (cardColor) {
      const card = cardColor.closest(".card");
      const product = findProduct(card?.dataset.id);
      if (product) {
        const color = colorway(product, cardColor.value);
        const visual = card.querySelector(".card-visual");
        const img = visual?.querySelector("img");
        const still = kitStillInfo(product, color);
        if (img && still.src) {
          img.src = assetUrl(still.src);
          const tint = still.dedicated ? { filter: "none" } : tintAttrs(still.fromHex || product.colors[0].base, color.base);
          img.style.filter = tint.filter === "none" ? "" : tint.filter;
        } else if (img) {
          const tint = tintAttrs(product.colors[0].base, color.base);
          img.style.filter = tint.filter === "none" ? "" : tint.filter;
        }
        visual?.querySelector(".kit-wash")?.remove();
      }
    }
    const cardQty = event.target.closest("[data-card-qty]");
    if (cardQty) {
      const card = cardQty.closest(".card");
      const product = findProduct(card?.dataset.id);
      const price = card?.querySelector(".price");
      if (product && price && isBrand(product)) {
        const n = Number(cardQty.value) || 1;
        const unit = brandUnitPrice(n);
        price.textContent = `${money(unit)} each · ${n} tee${n === 1 ? "" : "s"}`;
      }
    }
    const line = event.target.closest(".cart-item");
    if (line && event.target.matches("[data-cart-size]")) {
      const item = state.cart.find((row) => row.id === line.dataset.line);
      if (item) { item.size = event.target.value; saveBag(); renderBag(); }
      return;
    }
    if (line && event.target.matches("[data-cart-color]")) {
      const item = state.cart.find((row) => row.id === line.dataset.line);
      const product = findProduct(item?.productId);
      if (item && product) {
        const color = colorway(product, event.target.value);
        item.colorLabel = color.label;
        item.preview = { ...item.preview, ...previewFrom(product, color, { name: item.printName, number: item.number }) };
        saveBag();
        renderBag();
      }
    }
  });

  document.addEventListener("input", (event) => {
    const line = event.target.closest(".cart-item");
    if (line && event.target.matches("[data-cart-name], [data-cart-number]")) {
      const item = state.cart.find((row) => row.id === line.dataset.line);
      if (!item) return;
      if (event.target.matches("[data-cart-name]")) {
        item.printName = event.target.value.replace(/[^a-zA-Z ]/g, "").slice(0, 16).toUpperCase();
        event.target.value = item.printName;
      } else {
        item.number = event.target.value.replace(/\D/g, "").slice(0, 2);
        event.target.value = item.number;
      }
      repriceLine(item);
      saveBag();
      const price = line.querySelector("[data-line-price]");
      if (price) price.textContent = `${money(item.price)} · name ${hasName(item.printName) ? money(NAME_FEE) : money(0)} · number ${hasNumber(item.number) ? money(NUMBER_FEE) : money(0)}`;
      paintBagTotals();
    }
    if (["gift-holder", "gift-phone", "gift-email", "gift-their-name", "gift-msg"].includes(event.target.id)) {
      const product = giftBuyProduct();
      const preview = $("#gift-pay-preview");
      if (event.target.id === "gift-holder" && product && preview) {
        preview.innerHTML = nizuPlastic({ amount: product.price, holder: event.target.value || "Your name", pan: "8800000000001400", theme: product.giftTheme });
      }
      paintGiftPayReady();
    }
    if (event.target.id === "gift-to") {
      state.gift.to = event.target.value.slice(0, 40);
      saveGift();
      paintBagTotals();
    }
    if (event.target.id === "gift-note") {
      state.gift.note = event.target.value.slice(0, 140);
      saveGift();
      paintBagTotals();
    }
  });

  $("#q").addEventListener("input", renderSearch);
  $("#q").addEventListener("focus", () => { if ($("#q").value.trim()) renderSearch(); });
  $("#q").closest("form").addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch();
  });
  $("#search-pop").addEventListener("pointerdown", (event) => {
    const hit = event.target.closest("[data-pick]");
    if (hit) {
      event.preventDefault();
      event.stopPropagation();
      pickSearchHit(hit.dataset.pick, hit.dataset.color);
      return;
    }
    const all = event.target.closest("[data-see-all]");
    if (all) {
      event.preventDefault();
      event.stopPropagation();
      runSearch();
    }
  });
  $("#clear-q").addEventListener("click", () => {
    $("#q").value = "";
    state.query = "";
    closeSearch();
    $("#clear-q").hidden = true;
    if (state.view === "shop") renderShop();
  });

  $("#gender-select").addEventListener("change", () => { state.design.gender = $("#gender-select").value; renderCustomizer(); });
  $("#age-select").addEventListener("change", () => {
    state.design.age = $("#age-select").value;
    const sizes = sizesFor(state.design.age);
    if (!sizes.includes(state.design.size)) state.design.size = sizes[0];
    renderCustomizer();
  });
  $("#size-select").addEventListener("change", () => { state.design.size = $("#size-select").value; renderCustomizer(); });
  $("#color-select").addEventListener("change", () => {
    const product = findProduct(state.design.productId);
    if (!product) return;
    applyColorToDesign(product, colorway(product, $("#color-select").value), { keepTemplate: true });
    showSide(openingSide(product, state.design.colorId));
    renderCustomizer();
  });
  $("#open-print-pop")?.addEventListener("click", () => openPrintPop("#pop-name"));
  $("#close-print-pop")?.addEventListener("click", () => $("#print-pop")?.close());
  $("#print-pop")?.addEventListener("click", (event) => {
    if (event.target === $("#print-pop")) $("#print-pop").close();
  });
  $("#name")?.addEventListener("input", () => {
    state.design.name = $("#name").value.replace(/[^a-zA-Z ]/g, "").slice(0, 16);
    showSide("back");
    renderCustomizer();
    if ($("#print-pop")?.open) renderPrintPop(false);
    rememberPrint();
  });
  $("#number")?.addEventListener("input", () => {
    state.design.number = $("#number").value.replace(/\D/g, "").slice(0, 2);
    showSide("back");
    renderCustomizer();
    if ($("#print-pop")?.open) renderPrintPop(false);
    rememberPrint();
  });
  $("#pop-name")?.addEventListener("input", () => {
    state.design.name = $("#pop-name").value.replace(/[^a-zA-Z ]/g, "").slice(0, 16);
    $("#pop-name").value = state.design.name;
    if ($("#name")) $("#name").value = state.design.name;
    showSide("back");
    renderCustomizer();
    renderPrintPop(false);
    rememberPrint();
  });
  $("#pop-number")?.addEventListener("input", () => {
    state.design.number = $("#pop-number").value.replace(/\D/g, "").slice(0, 2);
    $("#pop-number").value = state.design.number;
    if ($("#number")) $("#number").value = state.design.number;
    showSide("back");
    renderCustomizer();
    renderPrintPop(false);
    rememberPrint();
  });
  $("#bulk-qty")?.addEventListener("change", () => {
    state.design.qty = Number($("#bulk-qty").value) || 1;
    renderCustomizer();
  });
  $("#done-custom")?.addEventListener("click", () => {
    $("#print-pop")?.close();
    state.sheet = sheetFromDesign();
    addConfiguredKit({ from: $("#jersey-stage"), goHome: true });
  });
  $("#print-pop-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    $("#print-pop")?.close();
  });
  $("#done-print-pop")?.addEventListener("click", (event) => {
    event.preventDefault();
    $("#print-pop")?.close();
  });

  $("#sheet-form").addEventListener("submit", (event) => {
    event.preventDefault();
    addConfiguredKit({
      from: $("#sheet-preview"),
      goHome: document.body.dataset.view === "customize",
    });
  });
  $("#want-name")?.addEventListener("change", () => { state.sheet.wantName = $("#want-name").checked; renderSheet(); });
  $("#want-number")?.addEventListener("change", () => { state.sheet.wantNumber = $("#want-number").checked; renderSheet(); });
  $("#sheet-name")?.addEventListener("input", () => { state.sheet.name = $("#sheet-name").value.replace(/[^a-zA-Z ]/g, "").slice(0, 16); renderSheet(); });
  $("#sheet-number")?.addEventListener("input", () => { state.sheet.number = $("#sheet-number").value.replace(/\D/g, "").slice(0, 2); renderSheet(); });
  $("#sheet-gender").addEventListener("change", () => { state.sheet.gender = $("#sheet-gender").value; renderSheet(); });
  $("#sheet-age").addEventListener("change", () => {
    state.sheet.age = $("#sheet-age").value;
    const sizes = sizesFor(state.sheet.age);
    if (!sizes.includes(state.sheet.size)) state.sheet.size = sizes[0];
    renderSheet();
  });
  $("#sheet-size").addEventListener("change", () => { state.sheet.size = $("#sheet-size").value; renderSheet(); });
  $("#sheet-color").addEventListener("change", () => {
    state.sheet.colorId = $("#sheet-color").value;
    const product = findProduct(state.sheet.productId);
    if (product && state.sheet.design) {
      const color = colorway(product, state.sheet.colorId);
      state.sheet.design = { ...state.sheet.design, ...previewFrom(product, color, { name: state.sheet.name, number: state.sheet.number }) };
    }
    renderSheet();
  });
  $("#sheet-customize")?.addEventListener("click", () => {
    const sheet = state.sheet;
    if (!sheet) return;
    const { productId, colorId, size, gender, age } = sheet;
    closeSheet();
    useProduct(productId, colorId, { size, gender, age, printOn: true });
  });
  $("#close-sheet").addEventListener("click", closeSheet);
  $("#sheet-scrim").addEventListener("click", closeSheet);

  $("#bag-btn").addEventListener("click", () => openCart(true));
  $("#close-cart").addEventListener("click", () => openCart(false));
  $("#scrim").addEventListener("click", () => openCart(false));
  $("#burger").addEventListener("click", toggleMenu);
  $("#checkout").addEventListener("click", (event) => {
    event.preventDefault();
    if (!state.cart.length) return;
    goCheckout();
  });
  $("#gift-pay-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const err = giftPayReady();
    if (err) return toast(err);
    state.payingGift = true;
    state.checkout.name = ($("#gift-holder")?.value || "").trim();
    state.checkout.phone = prettyPhone(kenyaPhone($("#gift-phone")?.value));
    if (state.checkout.pay === "card") {
      beginCardCheckout();
      return;
    }
    openPay();
  });
  $("#gift-redeem-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    void redeemGiftCode();
  });
  document.addEventListener("submit", (event) => {
    const walletCode = event.target.closest("[data-wallet-code-form]");
    if (walletCode) {
      event.preventDefault();
      void submitWalletCode(walletCode);
      return;
    }
    const confirmForm = event.target.closest("[data-confirm-form]");
    if (confirmForm) {
      event.preventDefault();
      void confirmGiftTransfer(confirmForm);
      return;
    }
    const form = event.target.closest("[data-transfer-form]");
    if (!form) return;
    event.preventDefault();
    void sendGiftTransfer(form);
  });
  $("#pay-now")?.addEventListener("click", () => {
    if (state.checkout.pay === "card") beginCardCheckout();
    else openPay();
  });
  $("#close-pay")?.addEventListener("click", closePay);
  $("#pay-scrim")?.addEventListener("click", closePay);
  $("#add-card-btn")?.addEventListener("click", () => {
    state.checkout.addingCard = true;
    state.checkout.cardId = "";
    if (state.checkout.pay !== "card") {
      state.checkout.pay = "card";
      paintPressed(document, "data-pay", "card");
      $$(".pay-tile").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.pay === "card")));
    }
    renderCardDesk();
    $("#card-name")?.focus();
  });
  $("#save-card-btn")?.addEventListener("click", addCardFromForm);
  $("#scan-card-btn")?.addEventListener("click", openCardScan);
  $("#scan-capture")?.addEventListener("click", captureCardScan);
  $("#scan-cancel")?.addEventListener("click", stopCardScan);
  $("#close-scan")?.addEventListener("click", stopCardScan);
  $("#scan-scrim")?.addEventListener("click", stopCardScan);
  $("#drop-geo")?.addEventListener("click", useMyLocation);
  ["drop-q", "drop-address", "drop-note", "check-name", "check-phone"].forEach((id) => {
    $(`#${id}`)?.addEventListener("focus", () => {
      window.setTimeout(() => $(`#${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 280);
    });
  });
  $("#drop-q")?.addEventListener("focus", () => { paintDropHits(DROPS.slice(0, 6)); });
  let dropSearchTimer = 0;
  $("#drop-q")?.addEventListener("input", () => {
    clearTimeout(dropSearchTimer);
    dropSearchTimer = setTimeout(async () => {
      paintDropHits(await searchPlaces($("#drop-q").value));
    }, 280);
  });
  $("#check-name")?.addEventListener("input", () => { state.checkout.name = $("#check-name").value.slice(0, 40); paintPayReady(); });
  $("#check-phone")?.addEventListener("input", () => { state.checkout.phone = $("#check-phone").value; paintPayReady(); });
  $("#drop-note")?.addEventListener("input", () => { state.checkout.note = $("#drop-note").value.slice(0, 80); });
  $("#drop-address")?.addEventListener("input", () => { state.checkout.address = $("#drop-address").value.slice(0, 80); paintPayReady(); });
  document.addEventListener("input", (event) => {
    if (event.target.id === "card-num") {
      const digits = event.target.value.replace(/\D/g, "").slice(0, 19);
      event.target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
      paintPlasticPreview();
    }
    if (event.target.id === "card-exp" || event.target.id === "card-name") {
      if (event.target.id === "card-exp") {
        const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
        event.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      }
      paintPlasticPreview();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".account") && !event.target.closest("#account-menu")) closeAccountMenu();
  });
  bindPeekPass();
  $("#sign-in-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    void signIn($("#sign-email").value.trim(), $("#sign-pass").value);
  });
  $("#register-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    void registerAccount({
      name: $("#reg-name").value.trim(),
      email: $("#reg-email").value.trim(),
      phone: $("#reg-phone").value.trim(),
      password: $("#reg-pass").value,
    });
  });
  $("#reg-pass")?.addEventListener("input", () => {
    paintPasswordMeter($("#reg-pass"), $("#reg-meter"), $("#reg-strength"), $("#reg-submit"));
  });
  $("#reset-pass")?.addEventListener("input", () => {
    paintPasswordMeter($("#reset-pass"), $("#reset-meter"), $("#reset-strength"), $("#reset-save"));
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-google-auth]")) {
      event.preventDefault();
      void startGoogleSignIn();
    }
    if (event.target.id === "google-popup-close" || event.target.id === "google-popup") {
      closeGooglePopup();
    }
  });
  $("#forgot-open")?.addEventListener("click", () => {
    openResetForm({ email: $("#sign-email")?.value.trim() || "" });
  });
  $("#reset-cancel")?.addEventListener("click", closeResetForm);
  $("#reset-form")?.addEventListener("submit", (event) => { void sendPasswordReset(event); });
  $("#reset-save")?.addEventListener("click", () => { void saveResetPassword(); });
  $("#profile-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    void saveProfile();
  });
  $("#profile-phone")?.addEventListener("input", () => {
    const input = $("#profile-phone");
    if (!input) return;
    input.value = input.value.replace(/\D/g, "").slice(0, 10);
  });
  $("#sign-out")?.addEventListener("click", () => { void signOut(); });
  paintAccount();
  $("#gift-wrap")?.addEventListener("change", () => {
    state.gift.wrap = $("#gift-wrap").checked;
    saveGift();
    paintBagTotals();
  });
  $("#close-alerts")?.addEventListener("click", closeAlerts);
  $("#alerts-scrim")?.addEventListener("click", closeAlerts);
  $("#alerts-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const clubId = state.alertClub;
    const email = ($("#alert-email")?.value || "").trim();
    const phone = ($("#alert-phone")?.value || "").trim();
    if (!clubId) return closeAlerts();
    if (!email && !phone) return toast("Add an email or WhatsApp number.");
    state.alerts[clubId] = { email, phone, at: Date.now() };
    saveAlerts();
    if (!isFav(clubId)) {
      state.favs = [...state.favs, clubId];
      saveFavs(true);
    } else {
      saveFavs(true);
    }
    closeAlerts();
    renderFavourites();
    toast("You’ll get kit-drop updates for this club.");
  });

  $("#track-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = $("#order-id").value.trim().toUpperCase();
    const order = findOrder(id);
    if (order) {
      openTrack(order.id);
      return;
    }
    $("#track-result").textContent = TRACK[id] || "We couldn't find that number. Check My orders, or WhatsApp +254 711 392 840.";
  });

  $("#chat-toggle")?.addEventListener("click", () => {
    const panel = $("#chat-panel");
    if (!panel) return;
    const open = panel.hidden;
    panel.hidden = !open;
    $("#chat-toggle")?.setAttribute("aria-expanded", String(open));
    if (open && !$("#chat-log").children.length) addChat("bot", `Hi from Nizu care. Jerseys are ${money(BASE_PRICE)}. Name print ${money(NAME_FEE)}, number ${money(NUMBER_FEE)}. We ride from Tashmara Mall B25.`);
  });
  $("#close-chat")?.addEventListener("click", () => {
    if ($("#chat-panel")) $("#chat-panel").hidden = true;
    $("#chat-toggle")?.setAttribute("aria-expanded", "false");
  });
  $("#chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = $("#chat-text").value.trim();
    if (!text) return;
    addChat("me", text);
    $("#chat-text").value = "";
    setTimeout(() => addChat("bot", replyTo(text)), 280);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      openCart(false);
      closeSheet();
      closeAlerts();
      closeMenu();
      closeSearch();
      closePay();
      $("#chat-panel").hidden = true;
    }
  });
}

function startBanners() {
  const slides = $$(".banner-slide");
  const dots = $("#banner-dots");
  if (!slides.length || !dots) return;
  dots.innerHTML = slides.map((_, index) =>
    `<button type="button" class="banner-dot${index === 0 ? " is-on" : ""}" data-banner="${index}" aria-label="Banner ${index + 1}"></button>`
  ).join("");
  let index = 0;
  const show = (next) => {
    slides[index].classList.remove("is-on");
    index = (next + slides.length) % slides.length;
    slides[index].classList.add("is-on");
    $$(".banner-dot").forEach((dot, n) => dot.classList.toggle("is-on", n === index));
  };
  dots.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-banner]");
    if (!dot) return;
    show(Number(dot.dataset.banner));
  });
  setInterval(() => show(index + 1), 4500);
}

function loadChelseaFont() {
  if (state.chelseaFontOk === true || state.chelseaFontLoading) return;
  state.chelseaFontLoading = true;
  let face;
  try {
    face = new FontFace(
      "Chelsea Print",
      'url("/fonts/premier-league-2025-26.ttf") format("truetype")'
    );
  } catch {
    state.chelseaFontOk = false;
    state.chelseaFontLoading = false;
    return;
  }
  face.load().then((loaded) => {
    document.fonts.add(loaded);
    state.chelseaFontOk = document.fonts.check('40px "Chelsea Print"');
    if (!state.chelseaFontOk) state.chelseaFontOk = false;
    if (document.body.dataset.view === "customize" || $("#print-pop")?.open) {
      renderCustomizer();
      if ($("#print-pop")?.open) renderPrintPop(false);
    }
    if (typeof renderTillCustom === "function" && typeof desk !== "undefined" && desk.customLine) renderTillCustom();
  }).catch(() => {
    state.chelseaFontOk = false;
    state.chelseaFontLoading = false;
    if (document.body.dataset.view === "customize" || $("#print-pop")?.open) {
      renderCustomizer();
      if ($("#print-pop")?.open) renderPrintPop(false);
    }
    if (typeof renderTillCustom === "function" && typeof desk !== "undefined" && desk.customLine) renderTillCustom();
  });
}

applyVerifiedPolicy();
attachLivePhotos();
applyDiscounts();
seedClubLogos();
if (document.body.dataset.app === "shop") {
  state.cart.forEach((item) => {
    const product = findProduct(item.productId);
    if (product) item.kitPrice = product.price;
    repriceLine(item);
  });
  saveBag();
  paintBagCount();
  bind();
  watchShopOrders();
  setView("home");
  consumeResetLink();
  startKitHero();
  const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
  later(() => {
    renderChips();
    renderBag();
    renderFavourites();
    renderSeeds();
    startBanners();
  });
  fetchPayConfig().then(() => {
    restoreSession();
    loadDiscounts();
    resumeCardReturn();
  });
}

function watchShopOrders() {
  const apply = () => {
    state.orders = loadJson("nizu-orders", state.orders);
    if (state.view === "track") renderTrack();
    if (state.view === "orders") renderOrders();
  };
  try { orderBus?.addEventListener("message", apply); } catch (err) { /* ignore */ }
  window.addEventListener("storage", (event) => {
    if (event.key === "nizu-orders" || event.key === "nizu-order-ping") apply();
  });
}
