const CLUB_SPONSORS = {};

const KIT_API = "https://www.thesportsdb.com/api/v1/json/123";
const COMMONS = "https://commons.wikimedia.org/wiki/Special:FilePath";
const CREST_GH = "https://raw.githubusercontent.com/luukhopman/football-logos/master";

function ghCrest(path) {
  return `${CREST_GH}/${String(path).split("/").map(encodeURIComponent).join("/")}`;
}
function localCrest(clubId) {
  return `images/crests/${clubId}.svg`;
}

const PL = "logos/England - Premier League";
const PL25 = "history/2025-26/England - Premier League";
const ES = "logos/Spain - LaLiga";
const ES25 = "history/2025-26/Spain - LaLiga";
const IT = "logos/Italy - Serie A";
const FR = "logos/France - Ligue 1";
const DE = "logos/Germany - Bundesliga";
const DE25 = "history/2025-26/Germany - Bundesliga";

const CLUB_API = {
  "man-utd": { id: "133612", q: "Manchester United", slug: "manutd", badge: ghCrest(`${PL}/Manchester United.png`) },
  "chelsea": { id: "133610", q: "Chelsea", slug: "chelsea", badge: ghCrest(`${PL}/Chelsea FC.png`) },
  "liverpool": { id: "133602", q: "Liverpool", slug: "liverpool", badge: ghCrest(`${PL}/Liverpool FC.png`) },
  "arsenal": { id: "133604", q: "Arsenal", slug: "arsenal", badge: ghCrest(`${PL}/Arsenal FC.png`) },
  "man-city": { id: "133613", q: "Manchester City", slug: "mancity", badge: ghCrest(`${PL}/Manchester City.png`) },
  "barcelona": { id: "133739", q: "Barcelona", slug: "barcelona", badge: ghCrest(`${ES}/FC Barcelona.png`) },
  "real-madrid": { id: "133738", q: "Real Madrid", slug: "realmadrid", badge: ghCrest(`${ES}/Real Madrid.png`) },
  "juventus": { id: "133676", q: "Juventus", slug: "juventus", badge: ghCrest(`${IT}/Juventus FC.png`) },
  "psg": { id: "133714", q: "Paris SG", slug: "psg", badge: ghCrest(`${FR}/Paris Saint-Germain.png`) },
  "ac-milan": { id: "133667", q: "AC Milan", slug: "milan", badge: ghCrest(`${IT}/AC Milan.png`) },
  "brazil": { id: "111384", q: "Brazil", slug: "brazil", badge: "https://flagcdn.com/w160/br.png" },
  "argentina": { id: "111514", q: "Argentina", slug: "argentina", badge: "https://flagcdn.com/w160/ar.png" },
  "france": { id: "133957", q: "France", slug: "france", badge: "https://flagcdn.com/w160/fr.png" },
  "kenya": { id: "148340", q: "Kenya", slug: "kenya", badge: "https://flagcdn.com/w160/ke.png" },
  "kenya-rugby": { q: "Kenya Rugby", slug: "", badge: "https://flagcdn.com/w160/ke.png" },
  springboks: { q: "South Africa Rugby", slug: "", badge: "https://flagcdn.com/w160/za.png" },
  "all-blacks": { q: "New Zealand Rugby", slug: "", badge: "https://flagcdn.com/w160/nz.png" },
  "england-rugby": { q: "England Rugby", slug: "", badge: "https://flagcdn.com/w160/gb-eng.png" },
  "ireland-rugby": { q: "Ireland Rugby", slug: "", badge: "https://flagcdn.com/w160/ie.png" },
  "wales-rugby": { q: "Wales Rugby", slug: "", badge: "https://flagcdn.com/w160/gb-wls.png" },
  wallabies: { q: "Australia Rugby", slug: "", badge: "https://flagcdn.com/w160/au.png" },
  "france-rugby": { q: "France Rugby", slug: "", badge: "https://flagcdn.com/w160/fr.png" },
  "scotland-rugby": { q: "Scotland Rugby", slug: "", badge: "https://flagcdn.com/w160/gb-sct.png" },
  pumas: { q: "Argentina Rugby", slug: "", badge: "https://flagcdn.com/w160/ar.png" },
  "fiji-rugby": { q: "Fiji Rugby", slug: "", badge: "https://flagcdn.com/w160/fj.png" },
  leinster: { q: "Leinster", slug: "", badge: "https://flagcdn.com/w160/ie.png" },
  munster: { q: "Munster", slug: "", badge: "https://flagcdn.com/w160/ie.png" },
  stormers: { q: "Stormers", slug: "", badge: "https://flagcdn.com/w160/za.png" },
  crusaders: { q: "Crusaders", slug: "", badge: "https://flagcdn.com/w160/nz.png" },
  harlequins: { q: "Harlequins", slug: "", badge: "https://flagcdn.com/w160/gb-eng.png" },
  sharks: { q: "Sharks", slug: "", badge: "https://flagcdn.com/w160/za.png" },
  saracens: { q: "Saracens", slug: "", badge: "https://flagcdn.com/w160/gb-eng.png" },
  "leicester-tigers": { q: "Leicester Tigers", slug: "", badge: "https://flagcdn.com/w160/gb-eng.png" },
  bulls: { q: "Bulls", slug: "", badge: "https://flagcdn.com/w160/za.png" },
  "lakers": { id: "134860", q: "Los Angeles Lakers", slug: "", badge: "https://a.espncdn.com/i/teamlogos/nba/500/lal.png" },
  "bulls": { id: "134865", q: "Chicago Bulls", slug: "", badge: "https://a.espncdn.com/i/teamlogos/nba/500/chi.png" },
  "warriors": { id: "134870", q: "Golden State Warriors", slug: "", badge: "https://a.espncdn.com/i/teamlogos/nba/500/gs.png" },
  "tottenham": { id: "133616", q: "Tottenham Hotspur", slug: "tottenham", badge: ghCrest(`${PL}/Tottenham Hotspur.png`) },
  "newcastle": { id: "134777", q: "Newcastle United", slug: "newcastle", badge: ghCrest(`${PL}/Newcastle United.png`) },
  "aston-villa": { id: "133601", q: "Aston Villa", slug: "astonvilla", badge: ghCrest(`${PL}/Aston Villa.png`) },
  "west-ham": { q: "West Ham United", slug: "westham", badge: ghCrest(`${PL25}/West Ham United.png`) },
  "atletico": { id: "133729", q: "Atletico Madrid", slug: "atletico", badge: ghCrest(`${ES}/Atlético de Madrid.png`) },
  "sevilla": { id: "133735", q: "Sevilla", slug: "sevilla", badge: ghCrest(`${ES}/Sevilla FC.png`) },
  "inter": { id: "133681", q: "Inter Milan", slug: "inter", badge: ghCrest(`${IT}/Inter Milan.png`) },
  "al-nassr": { id: "136022", q: "Al-Nassr", slug: "alnassr", badge: "https://r2.thesportsdb.com/images/media/team/badge/9onx6w1622560676.png" },
  "napoli": { id: "133670", q: "Napoli", slug: "napoli", badge: ghCrest(`${IT}/SSC Napoli.png`) },
  "roma": { id: "133682", q: "Roma", slug: "roma", badge: ghCrest(`${IT}/AS Roma.png`) },
  "marseille": { id: "133707", q: "Marseille", slug: "marseille", badge: ghCrest(`${FR}/Olympique Marseille.png`) },
  "monaco": { q: "AS Monaco", slug: "monaco", badge: ghCrest(`${FR}/AS Monaco.png`) },
  "lyon": { id: "133713", q: "Olympique Lyon", slug: "lyon", badge: ghCrest(`${FR}/Olympique Lyon.png`) },
  "bayern": { id: "133664", q: "Bayern Munich", slug: "bayern", badge: ghCrest(`${DE}/Bayern Munich.png`) },
  "dortmund": { id: "133650", q: "Borussia Dortmund", slug: "dortmund", badge: ghCrest(`${DE}/Borussia Dortmund.png`) },
  "morocco": { q: "Morocco", slug: "morocco", badge: "https://flagcdn.com/w160/ma.png" },
  "nigeria": { q: "Nigeria", slug: "nigeria", badge: "https://flagcdn.com/w160/ng.png" },
  "senegal": { q: "Senegal", slug: "senegal", badge: "https://flagcdn.com/w160/sn.png" },
  "egypt": { q: "Egypt", slug: "egypt", badge: "https://flagcdn.com/w160/eg.png" },
  "south-africa": { q: "South Africa", slug: "southafrica", badge: "https://flagcdn.com/w160/za.png" },
  "inter-miami": { id: "136234", q: "Inter Miami", slug: "intermiami", badge: "https://a.espncdn.com/i/teamlogos/soccer/500/20232.png" },
  "al-hilal": { id: "136013", q: "Al-Hilal Saudi FC", slug: "alhilal", badge: "https://r2.thesportsdb.com/images/media/team/badge/w0b80d1661656916.png" },
  "al-ittihad": { id: "136018", q: "Al-Ittihad", slug: "alittihad", badge: "https://r2.thesportsdb.com/images/media/team/badge/8n1t1j1755192418.png" },
  "bournemouth": { id: "134301", q: "AFC Bournemouth", slug: "bournemouth", badge: ghCrest(`${PL}/AFC Bournemouth.png`) },
  "brentford": { id: "134355", q: "Brentford", slug: "brentford", badge: ghCrest(`${PL}/Brentford FC.png`) },
  "brighton": { id: "133619", q: "Brighton", slug: "brighton", badge: ghCrest(`${PL}/Brighton & Hove Albion.png`) },
  "burnley": { q: "Burnley", slug: "burnley", badge: ghCrest(`${PL25}/Burnley FC.png`) },
  "crystal-palace": { id: "133632", q: "Crystal Palace", slug: "crystalpalace", badge: ghCrest(`${PL}/Crystal Palace.png`) },
  "everton": { id: "133615", q: "Everton", slug: "everton", badge: ghCrest(`${PL}/Everton FC.png`) },
  "fulham": { id: "133600", q: "Fulham", slug: "fulham", badge: ghCrest(`${PL}/Fulham FC.png`) },
  "leeds": { q: "Leeds United", slug: "leeds", badge: ghCrest(`${PL}/Leeds United.png`) },
  "forest": { q: "Nottingham Forest", slug: "nottinghamforest", badge: ghCrest(`${PL}/Nottingham Forest.png`) },
  "sunderland": { q: "Sunderland", slug: "sunderland", badge: ghCrest(`${PL}/Sunderland AFC.png`) },
  "wolves": { q: "Wolves", slug: "wolves", badge: ghCrest(`${PL25}/Wolverhampton Wanderers.png`) },
  "real-sociedad": { q: "Real Sociedad", slug: "realsociedad", badge: ghCrest(`${ES}/Real Sociedad.png`) },
  "athletic": { id: "133727", q: "Athletic Club", slug: "athletic", badge: ghCrest(`${ES}/Athletic Bilbao.png`) },
  "villarreal": { q: "Villarreal", slug: "villarreal", badge: ghCrest(`${ES}/Villarreal CF.png`) },
  "valencia": { q: "Valencia", slug: "valencia", badge: ghCrest(`${ES}/Valencia CF.png`) },
  "betis": { q: "Real Betis", slug: "betis", badge: ghCrest(`${ES}/Real Betis Balompié.png`) },
  "girona": { q: "Girona", slug: "girona", badge: ghCrest(`${ES25}/Girona FC.png`) },
  "lazio": { q: "Lazio", slug: "lazio", badge: ghCrest(`${IT}/SS Lazio.png`) },
  "atalanta": { id: "134782", q: "Atalanta", slug: "atalanta", badge: ghCrest(`${IT}/Atalanta BC.png`) },
  "fiorentina": { id: "133674", q: "Fiorentina", slug: "fiorentina", badge: ghCrest(`${IT}/ACF Fiorentina.png`) },
  "torino": { q: "Torino", slug: "torino", badge: ghCrest(`${IT}/Torino FC.png`) },
  "bologna": { id: "134781", q: "Bologna", slug: "bologna", badge: ghCrest(`${IT}/Bologna FC 1909.png`) },
  "lille": { id: "133711", q: "Lille", slug: "lille", badge: ghCrest(`${FR}/LOSC Lille.png`) },
  "nice": { q: "Nice", slug: "nice", badge: ghCrest(`${FR}/OGC Nice.png`) },
  "rennes": { q: "Rennes", slug: "rennes", badge: ghCrest(`${FR}/Stade Rennais FC.png`) },
  "lens": { id: "133822", q: "Lens", slug: "lens", badge: ghCrest(`${FR}/RC Lens.png`) },
  "leverkusen": { id: "133666", q: "Bayer Leverkusen", slug: "leverkusen", badge: ghCrest(`${DE}/Bayer 04 Leverkusen.png`) },
  "leipzig": { q: "RB Leipzig", slug: "leipzig", badge: ghCrest(`${DE}/RB Leipzig.png`) },
  "frankfurt": { id: "133814", q: "Eintracht Frankfurt", slug: "frankfurt", badge: ghCrest(`${DE}/Eintracht Frankfurt.png`) },
  "stuttgart": { q: "VfB Stuttgart", slug: "stuttgart", badge: ghCrest(`${DE}/VfB Stuttgart.png`) },
  "wolfsburg": { q: "Wolfsburg", slug: "wolfsburg", badge: ghCrest(`${DE25}/VfL Wolfsburg.png`) },
  "portugal": { q: "Portugal", slug: "portugal", badge: "https://flagcdn.com/w160/pt.png" },
  "spain": { q: "Spain", slug: "spain", badge: "https://flagcdn.com/w160/es.png" },
  "germany": { q: "Germany", slug: "germany", badge: "https://flagcdn.com/w160/de.png" },
  "england": { q: "England", slug: "england", badge: "https://flagcdn.com/w160/gb-eng.png" },
};

function clubBadgeUrl(clubId) {
  const meta = CLUB_API[clubId];
  return meta?.badge || localCrest(clubId);
}

const CLUB_ALIAS = {
  "man-utd-retro": "man-utd",
  "chelsea-retro": "chelsea",
  "arsenal-retro": "arsenal",
  "liverpool-retro": "liverpool",
  "man-city-retro": "man-city",
  "barcelona-retro": "barcelona",
  "real-madrid-retro": "real-madrid",
  "tottenham-retro": "tottenham",
  "newcastle-retro": "newcastle",
  "inter-retro": "inter",
  "al-nassr-retro": "al-nassr",
  "chelsea-2526": "chelsea",
  "chelsea-2526-away": "chelsea",
  "chelsea-2526-third": "chelsea",
  "utd-2627-away": "man-utd",
  "utd-2627-third": "man-utd",
  "liverpool-2425": "liverpool",
  "arsenal-2324": "arsenal",
  "city-2324": "man-city",
  "barca-2324": "barcelona",
  "madrid-2425": "real-madrid",
  "spurs-2425": "tottenham",
  "newcastle-2425": "newcastle",
  "inter-2425": "inter",
  "nassr-2425": "al-nassr",
  "utd-gk": "man-utd",
  "chelsea-gk": "chelsea",
  "liverpool-gk": "liverpool",
  "arsenal-gk": "arsenal",
  "city-gk": "man-city",
  "kenya-gk": "kenya",
  "miami-shorts": "inter-miami",
  "ars-shorts": "arsenal",
  "city-shorts": "man-city",
  "barca-shorts": "barcelona",
  "bayern-shorts": "bayern",
};

const SLUG_FIX = {
  "liverpool|25/26|h": "liverpoolfc2526h",
  "arsenal|24/25|t": "arsenal2425T",
  "real-madrid|26/27|t": "realmadrid2627tA",
};

const tone = (base, accent, pattern, neck, name) => ({ base, accent, pattern, neck, name });

const SEASON_LOOKS = {
  "man-utd": {
    "24/25": {
      home: tone("#da291c", "#ffffff", "solid", "v", "Red"),
      away: tone("#1e4d3a", "#c5a572", "solid", "v", "Green"),
      third: tone("#111111", "#c5a572", "panels", "v", "Black"),
    },
    "25/26": {
      home: tone("#da291c", "#fbe122", "solid", "v", "Red"),
      away: tone("#f4f4f4", "#da291c", "solid", "v", "White"),
      third: tone("#141414", "#da291c", "panels", "v", "Black"),
    },
    "26/27": {
      home: tone("#da291c", "#ffffff", "solid", "v", "Red"),
      away: tone("#1d4ed8", "#da291c", "stripes", "v", "Blue"),
      third: tone("#f3ead8", "#bb0000", "solid", "crew", "Cream"),
    },
  },
  "chelsea": {
    "24/25": {
      home: tone("#034694", "#f4f4f4", "solid", "crew", "Blue"),
      away: tone("#f4efe4", "#034694", "solid", "crew", "Cream"),
      third: tone("#0b1d4a", "#dba111", "panels", "v", "Navy"),
    },
    "25/26": {
      home: tone("#034694", "#f4f4f4", "solid", "crew", "Blue"),
      away: tone("#f4f4f4", "#034694", "solid", "crew", "White"),
      third: tone("#0b1d4a", "#dba111", "panels", "v", "Navy"),
    },
    "26/27": {
      home: tone("#034694", "#f4f4f4", "solid", "crew", "Blue"),
      away: tone("#111111", "#034694", "solid", "crew", "Black"),
      third: tone("#5b6b7a", "#f4f4f4", "panels", "v", "Steel"),
    },
  },
  "liverpool": {
    "24/25": {
      home: tone("#c8102e", "#f4f4f4", "solid", "v", "Red"),
      away: tone("#f4f4f4", "#c8102e", "solid", "v", "White"),
      third: tone("#0b1d4a", "#c8102e", "panels", "v", "Navy"),
    },
    "25/26": {
      home: tone("#c8102e", "#f4f4f4", "solid", "v", "Red"),
      away: tone("#00b2a9", "#0b1d4a", "solid", "v", "Teal"),
      third: tone("#111111", "#c8102e", "panels", "v", "Black"),
    },
    "26/27": {
      home: tone("#c8102e", "#f4f4f4", "hoops", "v", "Red"),
      away: tone("#f4f4f4", "#c8102e", "solid", "v", "White"),
      third: tone("#0b1d4a", "#00b2a9", "panels", "v", "Navy"),
    },
  },
  "arsenal": {
    "24/25": {
      home: tone("#ef0107", "#f4f4f4", "panels", "crew", "Red"),
      away: tone("#f4f4f4", "#023474", "solid", "crew", "White"),
      third: tone("#0e4d4a", "#f4f4f4", "solid", "crew", "Petrol"),
    },
    "25/26": {
      home: tone("#ef0107", "#f4f4f4", "solid", "crew", "Red"),
      away: tone("#f5d76e", "#023474", "solid", "crew", "Yellow"),
      third: tone("#1c6b6a", "#f4f4f4", "panels", "crew", "Teal"),
    },
    "26/27": {
      home: tone("#ef0107", "#f4f4f4", "solid", "crew", "Red"),
      away: tone("#f5d000", "#111111", "stripes", "crew", "Banana"),
      third: tone("#c5d5c0", "#023474", "solid", "crew", "Sage"),
    },
  },
  "man-city": {
    "24/25": {
      home: tone("#6cabdd", "#1c2c5b", "solid", "v", "Sky"),
      away: tone("#1c2c5b", "#6cabdd", "stripes", "v", "Ink"),
      third: tone("#f4f4f4", "#6cabdd", "solid", "v", "White"),
    },
    "25/26": {
      home: tone("#6cabdd", "#1c2c5b", "solid", "v", "Sky"),
      away: tone("#111111", "#6cabdd", "solid", "v", "Black"),
      third: tone("#f4f4f4", "#1c2c5b", "panels", "v", "White"),
    },
    "26/27": {
      home: tone("#8ec9ee", "#ffffff", "solid", "v", "Sky"),
      away: tone("#111111", "#f5c518", "solid", "v", "Bee"),
      third: tone("#f4f4f4", "#6cabdd", "panels", "v", "White"),
    },
  },
  "barcelona": {
    "24/25": {
      home: tone("#a50044", "#004d98", "stripes", "v", "Blaugrana"),
      away: tone("#f5c518", "#004d98", "solid", "v", "Gold"),
      third: tone("#004d98", "#a50044", "solid", "v", "Blue"),
    },
    "25/26": {
      home: tone("#a50044", "#004d98", "stripes", "v", "Blaugrana"),
      away: tone("#f4f4f4", "#a50044", "solid", "v", "White"),
      third: tone("#111111", "#a50044", "panels", "v", "Black"),
    },
    "26/27": {
      home: tone("#a50044", "#004d98", "stripes", "v", "Blaugrana"),
      away: tone("#f4f4f4", "#004d98", "solid", "v", "White"),
      third: tone("#0b1d4a", "#a50044", "panels", "v", "Navy"),
    },
  },
  "real-madrid": {
    "24/25": {
      home: tone("#f4f4f4", "#febe10", "solid", "crew", "White"),
      away: tone("#0b1d4a", "#febe10", "panels", "v", "Navy"),
      third: tone("#111111", "#febe10", "solid", "v", "Black"),
    },
    "25/26": {
      home: tone("#f4f4f4", "#febe10", "solid", "crew", "White"),
      away: tone("#0b1d4a", "#febe10", "panels", "v", "Navy"),
      third: tone("#c8102e", "#f4f4f4", "solid", "v", "Red"),
    },
    "26/27": {
      home: tone("#f4f4f4", "#febe10", "solid", "crew", "White"),
      away: tone("#0b1d4a", "#febe10", "panels", "v", "Navy"),
      third: tone("#5b6b7a", "#febe10", "solid", "v", "Steel"),
    },
  },
  "juventus": {
    "24/25": {
      home: tone("#141414", "#f4f4f4", "stripes", "crew", "Zebra"),
      away: tone("#ffb6c1", "#141414", "solid", "crew", "Pink"),
      third: tone("#f4f4f4", "#141414", "solid", "crew", "White"),
    },
    "25/26": {
      home: tone("#141414", "#f4f4f4", "stripes", "crew", "Zebra"),
      away: tone("#ffb6c1", "#141414", "solid", "crew", "Pink"),
      third: tone("#0b1d4a", "#f4f4f4", "panels", "crew", "Navy"),
    },
    "26/27": {
      home: tone("#141414", "#f4f4f4", "stripes", "crew", "Zebra"),
      away: tone("#ffa8c6", "#141414", "solid", "crew", "Pink"),
      third: tone("#f4f4f4", "#141414", "solid", "crew", "White"),
    },
  },
  "psg": {
    "24/25": {
      home: tone("#004170", "#da291c", "panels", "v", "Navy"),
      away: tone("#f4f4f4", "#004170", "solid", "v", "White"),
      third: tone("#da291c", "#004170", "solid", "v", "Red"),
    },
    "25/26": {
      home: tone("#004170", "#da291c", "panels", "v", "Navy"),
      away: tone("#f4f4f4", "#004170", "solid", "v", "White"),
      third: tone("#111111", "#da291c", "solid", "v", "Black"),
    },
    "26/27": {
      home: tone("#004170", "#da291c", "panels", "v", "Navy"),
      away: tone("#f4f4f4", "#004170", "solid", "v", "White"),
      third: tone("#7c3aed", "#f4f4f4", "solid", "v", "Violet"),
    },
  },
  "ac-milan": {
    "24/25": {
      home: tone("#fb090b", "#141414", "stripes", "v", "Rossoneri"),
      away: tone("#f4f4f4", "#fb090b", "solid", "v", "White"),
      third: tone("#141414", "#fb090b", "solid", "v", "Black"),
    },
    "25/26": {
      home: tone("#fb090b", "#141414", "stripes", "v", "Rossoneri"),
      away: tone("#f4f4f4", "#fb090b", "solid", "v", "White"),
      third: tone("#0b1d4a", "#fb090b", "panels", "v", "Navy"),
    },
    "26/27": {
      home: tone("#fb090b", "#141414", "stripes", "v", "Rossoneri"),
      away: tone("#f4f4f4", "#fb090b", "solid", "v", "White"),
      third: tone("#111111", "#fb090b", "panels", "v", "Black"),
    },
  },
};

function stillOf(file, base, accent, pattern = "solid", neck = "v") {
  const nested = String(file).includes("/");
  const name = nested ? file : String(file).replace(/\.jpe?g$/i, ".png");
  return { src: nested ? name : `images/jerseys/${name}`, base, accent, pattern, neck };
}

const KIT_STILLS = {
  "man-utd|away": stillOf("man-utd-away.jpg", "#f4f4f4", "#da291c"),
  "man-utd|third": stillOf("man-utd-third.jpg", "#141414", "#9aa0a6", "panels", "v"),
  "chelsea|away": stillOf("chelsea-away.jpg", "#f4f4f4", "#034694", "solid", "crew"),
  "chelsea|third": stillOf("chelsea-third.jpg", "#0b1d4a", "#dba111", "panels", "v"),
  "liverpool|away": stillOf("liverpool-away.jpg", "#00b2a9", "#0b1d4a"),
  "liverpool|third": stillOf("liverpool-third.jpg", "#111111", "#c8102e", "panels", "v"),
  "arsenal|away": stillOf("arsenal-away.jpg", "#f5d76e", "#023474", "solid", "crew"),
  "arsenal|third": stillOf("arsenal-third.jpg", "#1c6b6a", "#f4f4f4", "panels", "crew"),
  "man-city|away": stillOf("man-city-away.jpg", "#111111", "#6cabdd"),
  "man-city|third": stillOf("man-city-third.jpg", "#f4f4f4", "#1c2c5b", "panels", "v"),
  "barcelona|away": stillOf("barcelona-away.jpg", "#f5c518", "#004d98"),
  "barcelona|third": stillOf("barcelona-third.jpg", "#111111", "#a50044", "panels", "v"),
  "real-madrid|away": stillOf("real-madrid-away.jpg", "#0b1d4a", "#febe10", "panels", "v"),
  "real-madrid|third": stillOf("real-madrid-third.jpg", "#c8102e", "#f4f4f4", "solid", "v"),
  "juventus|away": stillOf("juventus-away.jpg", "#ffb6c1", "#141414", "solid", "crew"),
  "juventus|third": stillOf("juventus-third.jpg", "#0b1d4a", "#f4f4f4", "panels", "crew"),
  "psg|away": stillOf("psg-away.jpg", "#f4f4f4", "#004170"),
  "psg|third": stillOf("psg-third.jpg", "#111111", "#da291c"),
  "ac-milan|away": stillOf("ac-milan-away.jpg", "#f4f4f4", "#fb090b"),
  "ac-milan|third": stillOf("ac-milan-third.jpg", "#111111", "#fb090b", "panels", "v"),
  "brazil|away": stillOf("brazil-away.jpg", "#002776", "#ffdf00", "solid", "crew"),
  "brazil|third": stillOf("brazil-third.jpg", "#009c3b", "#ffdf00", "panels", "crew"),
  "argentina|away": stillOf("argentina-away.jpg", "#141414", "#74acdf"),
  "argentina|third": stillOf("argentina-third.jpg", "#f4f4f4", "#74acdf", "panels", "v"),
  "france|away": stillOf("france-away.jpg", "#f4f4f4", "#2133e0", "panels", "crew"),
  "france|third": stillOf("france-third.jpg", "#bb1e2d", "#f4f4f4", "solid", "crew"),
  "kenya|away": stillOf("images/jerseys/international/kenya/away.png", "#f4f4f4", "#006B3F"),
  "kenya|third": stillOf("images/jerseys/international/kenya/third.png", "#e85d04", "#111111"),
  "kenya-rugby|away": stillOf("images/jerseys/kenya-rugby/away.png", "#e85d04", "#111111"),
  "kenya-rugby|third": stillOf("images/jerseys/kenya-rugby/third.png", "#f4f4f4", "#141414"),
};

const kitApiCache = new Map();

function parentClubId(product) {
  return CLUB_ALIAS[product.id] || product.id;
}

function seasonYear(season) {
  if (season === "24/25") return "2024-2025";
  if (season === "25/26") return "2025-2026";
  if (season === "26/27") return "2026-2027";
  return season;
}

function commonsUrl(file) {
  return `${COMMONS}/${encodeURIComponent(file)}`;
}

function kitSlug(clubId, season, slot) {
  const key = `${clubId}|${season}|${slot}`;
  if (SLUG_FIX[key]) return SLUG_FIX[key];
  const meta = CLUB_API[clubId];
  if (!meta?.slug) return "";
  const code = String(season || "").replace("/", "");
  return `${meta.slug}${code}${slot}`;
}

function kitLabel(slot, look, keeper) {
  const kind = keeper
    ? (slot === "home" ? "GK Home" : slot === "away" ? "GK Away" : "GK Third")
    : (slot === "home" ? "Home" : slot === "away" ? "Away" : "Third");
  return look?.name ? `${kind} ${look.name}` : kind;
}

function catalogKits(product, season) {
  const clubId = parentClubId(product);
  const keeper = product.kind === "gk";
  const looks = SEASON_LOOKS[clubId]?.[season] || {};
  const fallback = product.colors || [];
  const slots = ["home", "away", "third"];
  const slotCode = { home: "h", away: "a", third: "t" };
  return slots.map((slot, index) => {
    const stock = fallback[index] || {};
    const look = looks[slot];
    const still = !keeper ? KIT_STILLS[`${clubId}|${slot}`] : null;
    const base = look?.base || still?.base || stock.base || fallback[0]?.base || "#141414";
    const accent = look?.accent || still?.accent || stock.accent || fallback[0]?.accent || "#f4f4f4";
    const pattern = look?.pattern || still?.pattern || stock.pattern || "solid";
    const neck = look?.neck || still?.neck || stock.neck || "v";
    const slug = !keeper && product.sport === "football" ? kitSlug(clubId, season, slotCode[slot]) : "";
    return {
      id: slot,
      label: kitLabel(slot, look, keeper),
      base,
      accent,
      pattern,
      neck,
      number: stock.number || fallback[0]?.number || "",
      season,
      image: stock.image || still?.src || "",
      stillBase: still?.base || "",
      body: slug ? commonsUrl(`Kit_body_${slug}.png`) : "",
      sleeveL: slug ? commonsUrl(`Kit_left_arm_${slug}.png`) : "",
      sleeveR: slug ? commonsUrl(`Kit_right_arm_${slug}.png`) : "",
      photo: "",
    };
  });
}

function typeToSlot(type, keeper) {
  const t = String(type || "").toLowerCase();
  if (keeper) {
    if (t.includes("2") || t.includes("away")) return "away";
    if (t.includes("3") || t.includes("third")) return "third";
    if (t.includes("gk") || t.includes("goal")) return "home";
    return "";
  }
  if (t === "1st" || t === "1" || t.includes("home")) return "home";
  if (t === "2nd" || t === "2" || t.includes("away")) return "away";
  if (t === "3rd" || t === "3" || t.includes("third")) return "third";
  return "";
}

function sameSeason(apiSeason, season) {
  const want = seasonYear(season);
  const got = String(apiSeason || "");
  return got === want || got === season || got.replace("/", "-") === want;
}

async function fetchClubKits(product, season) {
  const clubId = parentClubId(product);
  const meta = CLUB_API[clubId];
  const kits = catalogKits(product, season);
  if (!meta || product.sport !== "football") {
    return { kits, source: "catalog", team: null };
  }
  try {
    const payload = await loadSportsDb(meta);
    const team = payload.team;
    const keeper = product.kind === "gk";
    const year = seasonYear(season);
    const matched = (payload.equipment || []).filter((row) => sameSeason(row.strSeason, season));
    matched.forEach((row) => {
      const slot = typeToSlot(row.strType, keeper);
      const kit = kits.find((item) => item.id === slot);
      if (kit && row.strEquipment) kit.photo = row.strEquipment;
    });
    const current = year === "2026-2027";
    if (current && team?.strEquipment && !keeper) {
      const home = kits.find((item) => item.id === "home");
      if (home && !home.photo) home.photo = team.strEquipment;
      if (home && team.strColour1) home.base = team.strColour1;
      if (home && team.strColour2) home.accent = team.strColour2;
    }
    const fromApi = matched.length || (current && team?.strEquipment);
    return { kits, source: fromApi ? "api" : "catalog", team };
  } catch (err) {
    return { kits, source: "catalog", team: null };
  }
}

async function loadSportsDb(meta) {
  if (kitApiCache.has(meta.id || meta.q)) return kitApiCache.get(meta.id || meta.q);
  const job = (async () => {
    let id = meta.id;
    let team = null;
    if (id) {
      const res = await fetch(`${KIT_API}/lookupteam.php?id=${encodeURIComponent(id)}`);
      const json = await res.json();
      team = json.teams?.[0] || null;
    }
    if (!team) {
      const res = await fetch(`${KIT_API}/searchteams.php?t=${encodeURIComponent(meta.q)}`);
      const json = await res.json();
      team = json.teams?.[0] || null;
      id = team?.idTeam || id;
    }
    let equipment = [];
    if (id) {
      const res = await fetch(`${KIT_API}/lookupequipment.php?id=${encodeURIComponent(id)}`);
      const json = await res.json();
      equipment = json.equipment || [];
    }
    return { team, equipment };
  })();
  kitApiCache.set(meta.id || meta.q, job);
  return job;
}
