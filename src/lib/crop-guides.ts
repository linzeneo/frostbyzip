export interface CropFaq {
  question: string;
  answer: string;
}

export interface CropGuideContent {
  slug: string;
  cropId: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  timingSummary: string;
  indoorNotes: string;
  outdoorNotes: string;
  soilAndSun: string;
  wateringAndCare: string;
  commonMistakes: string[];
  companionPlants: string[];
  relatedSlugs: string[];
  faqs: CropFaq[];
}

export const CROP_GUIDES: Record<string, CropGuideContent> = {
  tomatoes: {
    slug: "tomatoes",
    cropId: "tomatoes",
    seoTitle: "When to Plant Tomatoes by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 tomatoes seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Tomatoes by ZIP Code (2027 Schedule)",
    lead:
      "Tomatoes are frost-tender warm-season crops that reward patience. Starting seeds 6 to 8 weeks before your last spring frost and transplanting once nighttime lows hold above 50°F produces sturdy, early-fruiting plants.",
    timingSummary:
      "Start tomato seeds indoors 6–8 weeks before your average last spring frost date. Begin hardening off seedlings 7 days prior to planting out, and transplant outdoors 1–3 weeks after last frost once soil reaches at least 60°F.",
    indoorNotes:
      "Sow seeds 1/4 inch deep in moist seed-starting mix at 70–85°F. Provide 14–16 hours of strong grow lights kept 2–3 inches above foliage to prevent leggy stems. Pot up into 3- to 4-inch containers once two sets of true leaves emerge.",
    outdoorNotes:
      "Transplant on an overcast afternoon or early evening. Bury 2/3 of the main stem (removing the lowest leaves) so adventitious roots form along the buried stem, anchoring plants against summer winds and drought.",
    soilAndSun:
      "Full sun (minimum 6–8 hours direct light daily) in fertile, well-draining loam with pH 6.2–6.8. Blend 2–3 inches of finished compost before planting and mulch with straw once soil fully warms.",
    wateringAndCare:
      "Water deeply 1–2 inches per week at the base of the plant rather than overhead to minimize early blight and blossom-end rot. Install stakes, cages, or trellises on planting day so you do not disturb roots later.",
    commonMistakes: [
      "Starting seeds 12+ weeks early, resulting in rootbound, yellowing plants before frost risk ends.",
      "Transplanting immediately on the average last frost date while night temperatures still dip into the 40s.",
      "Skipping the 7-day hardening-off period, causing severe sunscald on indoor-grown leaves.",
      "Overhead watering in the evening, which encourages fungal leaf spot and blight.",
    ],
    companionPlants: ["Basil", "Marigolds", "Carrots", "Onions", "Borage"],
    relatedSlugs: ["peppers", "basil", "cucumbers", "zucchini"],
    faqs: [
      {
        question: "How many weeks before last frost should I start tomato seeds indoors?",
        answer:
          "Start tomato seeds indoors 6 to 8 weeks before your average last spring frost date. Starting earlier often creates leggy, rootbound transplants unless you have large containers and strong indoor lighting.",
      },
      {
        question: "Can tomatoes survive a light 32°F frost?",
        answer:
          "No. Tomatoes are very frost-tender; foliage blackens at 32°F and growth stalls whenever night lows drop below 50°F. Cover newly transplanted tomatoes with frost cloth or cloches if a late cold snap is forecast.",
      },
      {
        question: "What soil temperature do tomatoes need outdoors?",
        answer:
          "Wait until soil temperatures at a 4-inch depth stay consistently above 60°F (ideally 65–70°F) before transplanting tomatoes into garden beds or raised beds.",
      },
      {
        question: "Should I prune bottom tomato leaves when transplanting?",
        answer:
          "Yes. Pinch off the lowest leaves and bury the stem deeply so only the top cluster of leaves remains above soil. The buried stem grows extra roots that improve drought resilience.",
      },
    ],
  },
  peppers: {
    slug: "peppers",
    cropId: "peppers",
    seoTitle: "When to Plant Peppers by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 peppers seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Peppers by ZIP Code (2027 Schedule)",
    lead:
      "Bell, jalapeño, and superhot peppers grow slower than tomatoes and crave steady warmth from germination through fruiting. Starting seeds 8 to 10 weeks before last frost gives peppers the head start they need.",
    timingSummary:
      "Start pepper seeds indoors 8–10 weeks before your average last spring frost (up to 12 weeks for superhots like habanero). Harden off slowly for 10 days, then transplant 2–4 weeks after last frost once soil reaches 65°F+.",
    indoorNotes:
      "Pepper seeds germinate slowly in cool rooms. Use a bottom heat mat set to 80–85°F and keep the starting mix evenly damp (never soggy). Expect sprouting in 7–14 days for sweet bells and 14–21 days for hot varieties.",
    outdoorNotes:
      "Wait until nighttime temperatures reliably remain above 55°F. Unlike tomatoes, plant peppers at the exact same soil depth they grew in their nursery pot—do not bury the stem deeply.",
    soilAndSun:
      "Full sun (8+ hours daily) and loose, warm, fertile soil (pH 6.0–6.8). Raised beds warm 1–2 weeks faster in spring than in-ground clay, giving peppers a measurable early-season boost.",
    wateringAndCare:
      "Maintain consistent soil moisture with drip irrigation or morning base watering. Excess nitrogen produces lush leaves with few peppers—favor balanced organic fertilizer or phosphorus- and potassium-rich amendments at flowering.",
    commonMistakes: [
      "Trying to germinate pepper seeds at 65°F room temperature without a heat mat, leading to poor sprouting.",
      "Setting peppers outdoors right after last frost when nights are still 45–50°F, permanently stunting plants.",
      "Overfeeding with high-nitrogen fertilizer, causing heavy foliage and blossom drop.",
    ],
    companionPlants: ["Basil", "Tomatoes", "Onions", "Marigolds", "Carrots"],
    relatedSlugs: ["tomatoes", "basil", "cucumbers", "beans"],
    faqs: [
      {
        question: "Why should I start pepper seeds earlier than tomatoes?",
        answer:
          "Peppers germinate more slowly and build root and stem mass at a slower pace than tomatoes. Starting peppers 8–10 weeks before last frost ensures sturdy, branching transplants ready for warm late-spring beds.",
      },
      {
        question: "What temperature kills or stunts pepper plants?",
        answer:
          "Any freeze at or below 32°F kills peppers, and repeated nights below 50°F stall growth and trigger flower drop. Wait until nights stay above 55°F before transplanting outdoors.",
      },
      {
        question: "Do I need a heat mat for starting pepper seeds indoors?",
        answer:
          "While not strictly mandatory in very warm rooms, a seedling heat mat holding 80–85°F dramatically improves germination rates and cuts sprouting time in half.",
      },
    ],
  },
  lettuce: {
    slug: "lettuce",
    cropId: "lettuce",
    seoTitle: "When to Plant Lettuce by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 lettuce seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Lettuce by ZIP Code (2027 Schedule)",
    lead:
      "Lettuce is one of the earliest, easiest crops you can harvest in spring. Because seeds germinate in 40°F soil and young plants shrug off light frosts, you can start harvesting salads weeks before tomato season begins.",
    timingSummary:
      "Direct sow lettuce outdoors 4 weeks before your last spring frost through 2 weeks after, or start seeds indoors 4–6 weeks before frost for earliest heads. Sow new rows every 14 days for continuous harvests.",
    indoorNotes:
      "Press seeds lightly onto the soil surface and cover with only 1/8 inch of fine mix—lettuce seeds require light to germinate well. Keep trays cool (60–68°F) under bright light.",
    outdoorNotes:
      "Thin loose-leaf varieties to 6–8 inches and crisphead/romaine heads to 10–12 inches. In warm zones (8–10), use afternoon shade cloth once daytime highs pass 75°F to delay bitter bolting.",
    soilAndSun:
      "Prefers 4–6 hours of sun in spring and partial afternoon shade as summer approaches. Enrich the top 6 inches of soil with compost; lettuce has shallow roots that thrive in friable raised beds.",
    wateringAndCare:
      "Keep the top 2 inches of soil consistently cool and moist. Shallow, frequent watering prevents bitter leaves and tipburn. Harvest outer leaves first (cut-and-come-again) for weeks of salads from one sowing.",
    commonMistakes: [
      "Burying tiny lettuce seeds 1/2 inch deep, which blocks the light needed for germination.",
      "Planting an entire packet on one day instead of succession sowing every 2 weeks.",
      "Waiting until late May to plant in Zones 6–9, when rising heat causes immediate bolting.",
    ],
    companionPlants: ["Carrots", "Radishes", "Peas", "Onions", "Strawberries"],
    relatedSlugs: ["carrots", "peas", "broccoli", "basil"],
    faqs: [
      {
        question: "How cold can lettuce tolerate in spring?",
        answer:
          "Acclimated lettuce tolerates light frosts down to about 28°F without damage. Hard freezes below 25°F may burn outer leaf tips, so toss a lightweight row cover over beds during unexpected cold snaps.",
      },
      {
        question: "Is it better to direct sow lettuce or start indoors?",
        answer:
          "Both work well. Direct sowing is fastest for loose-leaf and baby greens, while starting indoors 4–6 weeks before frost gives heading varieties like butterhead and romaine an earlier harvest before summer heat.",
      },
      {
        question: "Why does lettuce fail to sprout in hot soil?",
        answer:
          "Lettuce enters thermal dormancy when soil temperatures rise above 75–80°F. Plant early in spring, shade freshly sown beds, or chill seed packets in the refrigerator for 24 hours before late-summer fall sowing.",
      },
    ],
  },
  cucumbers: {
    slug: "cucumbers",
    cropId: "cucumbers",
    seoTitle: "When to Plant Cucumbers by ZIP Code 2027 | FrostByZip",
    seoDescription:
      "Plan 2027 cucumbers seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Cucumbers by ZIP Code (2027 Schedule)",
    lead:
      "Cucumbers race from seed to crisp harvest in under two months once garden soil warms up. Wait until frost danger has passed and soil hits 65°F for fast germination and vigorous vines.",
    timingSummary:
      "Direct sow cucumber seeds 1–4 weeks after your average last spring frost when soil reaches 65°F+. If you want an earlier harvest, start indoors in biodegradable pots only 3–4 weeks before planting out.",
    indoorNotes:
      "Cucumbers dislike root disturbance. Sow 2 seeds per 3-inch peat or cowpot 1/2 inch deep at 70–85°F, then snip the weaker seedling. Never hold cucumber seedlings indoors longer than 4 weeks.",
    outdoorNotes:
      "Plant 12 inches apart along a sturdy trellis (or 24 inches apart in hills for bush varieties). Vertical trellising improves airflow, keeps fruit straight and clean, and cuts downy mildew pressure.",
    soilAndSun:
      "Full sun (6–8+ hours) in warm, compost-rich, well-drained soil with pH 6.0–7.0. Side-dress with compost or balanced organic fertilizer once vines begin running and flowering.",
    wateringAndCare:
      "Provide 1–2 inches of steady water weekly, especially during flowering and fruiting. Moisture stress causes bitter, misshapen cucumbers. Pick fruit frequently at tender size to keep vines producing.",
    commonMistakes: [
      "Starting cucumbers indoors 8 weeks early—large cucurbit transplants suffer severe root shock and lag behind direct-sown seeds.",
      "Sowing seeds in cold 55°F soil, where seeds rot before sprouting.",
      "Letting oversized yellow cucumbers stay on the vine, which signals the plant to stop flowering.",
    ],
    companionPlants: ["Bush Beans", "Peas", "Radishes", "Marigolds", "Sunflowers"],
    relatedSlugs: ["zucchini", "tomatoes", "beans", "basil"],
    faqs: [
      {
        question: "Should I direct sow cucumbers or start them indoors?",
        answer:
          "Direct sowing 1–2 weeks after last frost is easiest and avoids transplant shock. In short-season Zones 3–5, starting indoors 3–4 weeks early in biodegradable pots helps secure an earlier summer harvest.",
      },
      {
        question: "What soil temperature do cucumber seeds need to germinate?",
        answer:
          "Cucumber seeds require a minimum soil temperature of 65°F and germinate fastest (in 4–6 days) between 70°F and 85°F.",
      },
      {
        question: "Why are my first cucumber flowers falling off without fruit?",
        answer:
          "Cucumbers produce male flowers first for 1–2 weeks to attract pollinators before female flowers (which have a tiny baby cucumber behind the petals) open. Fruit set follows once both flower types appear.",
      },
    ],
  },
  basil: {
    slug: "basil",
    cropId: "basil",
    seoTitle: "When to Plant Basil by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 basil seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Basil by ZIP Code (2027 Schedule)",
    lead:
      "Sweet basil is strictly a heat-loving summer herb—even chilly 45°F spring nights can blacken leaves and stall growth. Timing your planting 2 weeks after last frost keeps plants lush and aromatic.",
    timingSummary:
      "Start basil seeds indoors 4–6 weeks before your average last spring frost date. Harden off carefully and transplant (or direct sow) 2–4 weeks after last frost once nighttime lows stay reliably above 50°F.",
    indoorNotes:
      "Sow seeds 1/4 inch deep in warm (70–80°F) seed mix. Germination takes 5–10 days. Keep bright lights close to seedlings and thin to 1–2 strong stems per cell so airflow prevents damping off.",
    outdoorNotes:
      "Space plants 10–12 inches apart in full sun alongside tomatoes or peppers. Once plants reach 6 inches tall, pinch the main stem right above a pair of true leaves to force bushy branching.",
    soilAndSun:
      "Full sun (6–8 hours) and moist, well-draining, fertile soil with pH 6.0–7.0. Containers and raised beds warm rapidly in spring, making them ideal for early basil.",
    wateringAndCare:
      "Water at the soil line in the morning whenever the top inch feels dry. Pinch off flower buds as soon as they appear—once basil blooms, leaf flavor turns sharper and production slows.",
    commonMistakes: [
      "Planting basil outdoors too early on the last frost date while nights still dip to 40–45°F.",
      "Harvesting individual bottom leaves instead of pinching stems above leaf nodes, leaving tall spindly stalks.",
      "Overcrowding supermarket basil pots without dividing stems into wider spacing.",
    ],
    companionPlants: ["Tomatoes", "Peppers", "Marigolds", "Oregano", "Lettuce"],
    relatedSlugs: ["tomatoes", "peppers", "cucumbers", "lettuce"],
    faqs: [
      {
        question: "How cold is too cold for basil outdoors?",
        answer:
          "Basil suffers chilling injury below 45°F and dies instantly at 32°F. Wait until overnight temperatures stay above 50°F—typically 2 weeks after your average last frost date—before setting basil outdoors.",
      },
      {
        question: "Can I direct sow basil seeds in the garden?",
        answer:
          "Yes. Direct sow basil seeds 2–4 weeks after your last spring frost once soil temperatures hold at 65–70°F. You can also sow a second round in midsummer for fresh late-season pesto.",
      },
      {
        question: "How do I keep basil from flowering and getting bitter?",
        answer:
          "Pinch off the growing tips above a leaf junction every 1–2 weeks and immediately remove any developing flower spikes. Consistent watering during heatwaves also slows bolting.",
      },
    ],
  },
  broccoli: {
    slug: "broccoli",
    cropId: "broccoli",
    seoTitle: "When to Plant Broccoli by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 broccoli seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Broccoli by ZIP Code (2027 Schedule)",
    lead:
      "Broccoli is a frost-hardy brassica that forms tight, sweet heads in cool spring and fall weather. Getting seedlings outdoors 2 to 4 weeks before your last spring frost ensures heads mature before hot summer weather triggers bolting.",
    timingSummary:
      "Start broccoli seeds indoors 6–8 weeks before your last spring frost date. Harden off seedlings and transplant outdoors 2–4 weeks before last frost once soil reaches 45°F and daytime temperatures remain mild.",
    indoorNotes:
      "Sow 1/4 to 1/2 inch deep at 65–75°F. Once sprouted (4–7 days), move seedlings to a slightly cooler spot (60–65°F) under intense lights so stems stay stocky rather than spindly.",
    outdoorNotes:
      "Space transplants 18–24 inches apart in firm, fertile soil. Cover young plants immediately with lightweight insect netting to block cabbage white butterflies and flea beetles.",
    soilAndSun:
      "Full sun (6+ hours) and nitrogen-rich, moisture-retentive soil with pH 6.2–7.0. Broccoli is a heavy feeder—mix finished compost and organic balanced fertilizer into planting holes.",
    wateringAndCare:
      "Provide steady moisture (1–1.5 inches weekly) and mulch to keep roots cool. Harvest the central head when buds are tight and deep green; leave the plant in place to produce tender side shoots for weeks.",
    commonMistakes: [
      "Transplanting spring broccoli after the last frost date in warm climates, causing tiny button heads that bolt in June heat.",
      "Letting seedlings become rootbound in tiny plug trays, which triggers premature heading.",
      "Skipping insect netting, allowing cabbage loopers to shred leaves and hide inside heads.",
    ],
    companionPlants: ["Onions", "Beets", "Lettuce", "Marigolds", "Dill"],
    relatedSlugs: ["lettuce", "peas", "carrots", "beans"],
    faqs: [
      {
        question: "How much frost can broccoli transplants handle?",
        answer:
          "Properly hardened-off broccoli transplants survive frosts down to about 26–28°F. Mature fall broccoli is even hardier and turns sweeter after light freezes.",
      },
      {
        question: "Why did my broccoli form tiny heads and flower early?",
        answer:
          "Premature heading ('buttoning') happens when transplants get rootbound indoors, experience drought stress, or face daytime temperatures above 80°F before the plant builds a full leaf canopy.",
      },
      {
        question: "Can I grow a second crop of broccoli in fall?",
        answer:
          "Yes! Many gardeners get their best broccoli in autumn. Start fall seeds indoors 10–12 weeks before your first fall frost date and transplant as late-summer heat cools.",
      },
    ],
  },
  carrots: {
    slug: "carrots",
    cropId: "carrots",
    seoTitle: "When to Plant Carrots by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 carrots seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Carrots by ZIP Code (2027 Schedule)",
    lead:
      "Carrots thrive in cool spring soil and always perform best when direct sown where they will grow. Because carrot seeds germinate slowly over 10 to 21 days, planting early while spring soil stays damp makes sprouting much easier.",
    timingSummary:
      "Direct sow carrot seeds outdoors starting 3–4 weeks before your average last spring frost date through 2 weeks after, and sow successive batches every 3 weeks. Do not start carrots indoors—transplanting forks the taproot.",
    indoorNotes:
      "Skip indoor trays completely. Carrot taproots bend, split, or stunt when transplanted. Always sow directly into prepared garden beds or deep (12-inch+) containers.",
    outdoorNotes:
      "Loosen soil 10–12 inches deep and remove stones or clods. Sow seeds 1/4 inch deep, pat gently, and cover rows with burlap or a wooden board until the first green sprouts appear—then remove immediately.",
    soilAndSun:
      "Full sun (6+ hours) in sandy, loose, rock-free loam (pH 6.0–6.8). Avoid fresh manure or high-nitrogen fertilizers right before sowing, which cause hairy, forked roots.",
    wateringAndCare:
      "Mist seedbeds daily so the top 1/2 inch never crusts dry during the 2-week germination window. Thin seedlings to 2–3 inches apart when 2 inches tall using scissors so you do not disturb neighboring roots.",
    commonMistakes: [
      "Letting the soil surface dry out for a single hot afternoon during germination, causing patchy or zero sprouting.",
      "Skipping thinning—crowded carrots stay pencil-thin instead of sizing up.",
      "Sowing in heavy, compacted clay or freshly manured soil, creating short, twisted roots.",
    ],
    companionPlants: ["Lettuce", "Onions", "Radishes", "Tomatoes", "Peas"],
    relatedSlugs: ["lettuce", "peas", "broccoli", "beans"],
    faqs: [
      {
        question: "Why should I never transplant carrots?",
        answer:
          "Carrots form a single primary taproot right after germination. Any bending or disturbance during transplanting causes stunted, forked, or twisted roots.",
      },
      {
        question: "How cold can carrot seedlings tolerate?",
        answer:
          "Carrots are frost-hardy down to about 25°F once established. Cool spring soil (45–75°F) is ideal for germination, and light autumn frosts actually convert root starches into sugars for sweeter flavor.",
      },
      {
        question: "How do I get stubborn carrot seeds to sprout evenly?",
        answer:
          "Keep the top 1/4 inch of soil continuously moist for 14–18 days. Laying damp burlap or a thin board over the seeded row traps moisture—check underneath daily and remove it the moment sprouts emerge.",
      },
    ],
  },
  zucchini: {
    slug: "zucchini",
    cropId: "zucchini",
    seoTitle: "When to Plant Zucchini by ZIP Code (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 zucchini seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Zucchini by ZIP Code (2027 Schedule)",
    lead:
      "Zucchini is one of the highest-yielding crops in a backyard garden, often producing tender squash in just 50 days from seed. Plant once frost risk is completely gone and soil temperatures climb past 65°F.",
    timingSummary:
      "Direct sow zucchini seeds 1–4 weeks after your average last spring frost date once soil hits 65°F+. Optional indoor starts should be sown in biodegradable pots only 3–4 weeks before planting out.",
    indoorNotes:
      "If starting indoors in short-season zones (Zones 3–5), plant 1–2 seeds 1 inch deep in 3- to 4-inch biodegradable pots at 70–85°F. Transplant gently before roots fill the pot.",
    outdoorNotes:
      "Give each bush zucchini plant a full 24–36 inches of elbow room for airflow. Sow 2–3 seeds per planting spot and thin to the strongest single seedling once true leaves appear.",
    soilAndSun:
      "Full sun (6–8+ hours) and deeply enriched soil loaded with compost (pH 6.0–7.0). Mulch heavily around the base to preserve moisture and suppress weeds.",
    wateringAndCare:
      "Water deeply at soil level (1–2 inches weekly) and avoid wetting leaves to curb powdery mildew. Harvest zucchini daily at 6–8 inches long for peak tenderness and continuous flowering.",
    commonMistakes: [
      "Planting too many zucchini plants—two healthy plants easily feed a family of four all summer.",
      "Sowing in chilly soil below 60°F, resulting in rotted seeds or stalled, pest-prone seedlings.",
      "Ignoring squash vine borer timing in Zones 5–8 (consider a second succession planting in early summer).",
    ],
    companionPlants: ["Bush Beans", "Sweet Corn", "Marigolds", "Nasturtiums", "Radishes"],
    relatedSlugs: ["cucumbers", "beans", "tomatoes", "peppers"],
    faqs: [
      {
        question: "Is it better to direct sow zucchini or buy transplants?",
        answer:
          "Direct sowing zucchini 1–2 weeks after last frost is strongly recommended—seeds sprout in 5–7 days in warm soil and quickly overtake store-bought transplants without transplant shock.",
      },
      {
        question: "Can zucchini survive a late spring frost?",
        answer:
          "No. Zucchini foliage collapses at 32°F. If an unexpected late freeze threatens after planting, invert buckets or drape frost cloth over plants overnight.",
      },
      {
        question: "Why do small zucchini shrivel and rot at the blossom end?",
        answer:
          "Incomplete pollination is the most common cause early in the season. Encourage bees with nearby flowers like marigolds and zinnias, or hand-pollinate female blossoms in the morning using a male flower.",
      },
    ],
  },
  beans: {
    slug: "beans",
    cropId: "beans",
    seoTitle: "When to Plant Bush Beans by ZIP (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 beans seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Bush Beans by ZIP Code (2027 Schedule)",
    lead:
      "Green bush beans are fast, dependable warm-season producers that thrive when direct sown straight into warm soil. Wait until frost has passed and soil hits 60°F—cold wet ground is the #1 cause of failed bean germination.",
    timingSummary:
      "Direct sow bush bean seeds outdoors 1–4 weeks after your average last spring frost date once soil temperatures reach at least 60°F (70–80°F optimal). Sow new rows every 2–3 weeks until 8 weeks before first fall frost.",
    indoorNotes:
      "Do not start beans indoors. Beans develop fragile roots quickly and rarely justify the indoor space—direct-sown seeds sprout in 6–10 days in warm garden soil.",
    outdoorNotes:
      "Plant seeds 1 inch deep and 3–4 inches apart in rows spaced 18 inches apart (or grid-plant 4 inches apart in raised beds). Avoid soaking seeds overnight in cool soil, which can crack seed coats and encourage rot.",
    soilAndSun:
      "Full sun (6–8 hours) and average, well-drained soil (pH 6.0–6.8). Beans fix their own atmospheric nitrogen, so avoid heavy nitrogen fertilizer—excess nitrogen yields leafy bushes with few pods.",
    wateringAndCare:
      "Water evenly at soil level, especially when flowers and pods develop. Avoid working among wet bean plants to prevent spreading bacterial blight or rust. Pick pods crisp before seeds bulge.",
    commonMistakes: [
      "Planting beans before soil reaches 60°F, leading to seed rot before germination.",
      "Over-fertilizing with nitrogen, producing lush green foliage and sparse pods.",
      "Harvesting too late—letting pods get tough and seedy stops plants from producing new flushes.",
    ],
    companionPlants: ["Sweet Corn", "Zucchini", "Cucumbers", "Carrots", "Marigolds"],
    relatedSlugs: ["peas", "zucchini", "cucumbers", "tomatoes"],
    faqs: [
      {
        question: "How soon after last frost can I plant green beans?",
        answer:
          "Plant bush or pole beans 1 to 2 weeks after your average last spring frost date, once soil at a 2-inch depth stays consistently at or above 60°F.",
      },
      {
        question: "How many times can I plant bush beans in one season?",
        answer:
          "Because bush beans mature in 50–55 days and yield heavily over 2–3 weeks, sowing a fresh batch every 2–3 weeks from spring through midsummer delivers nonstop crisp green beans until fall frost.",
      },
      {
        question: "What is the difference between bush beans and pole beans?",
        answer:
          "Bush beans grow into compact 18–24 inch plants that need no trellis and ripen quickly. Pole beans climb 6–8 foot supports, take about 10 days longer to start bearing, and produce continuously over a longer season.",
      },
    ],
  },
  peas: {
    slug: "peas",
    cropId: "peas",
    seoTitle: "When to Plant Sugar Snap Peas by ZIP (2027) | FrostByZip",
    seoDescription:
      "Plan 2027 peas seed starting and outdoor planting by ZIP using rough zone estimates or a custom date. Includes soil temperatures and growing guidance.",
    h1: "When to Plant Sugar Snap Peas by ZIP Code (2027 Schedule)",
    lead:
      "Sugar snap peas love cool spring mornings and germinate reliably in chilly 40°F soil. Planting 4 to 6 weeks before your last spring frost lets vines flower and fill crisp pods before early summer heat shuts them down.",
    timingSummary:
      "Direct sow sugar snap pea seeds outdoors 4–6 weeks before your average last spring frost date, as soon as soil can be worked and temperatures reach 40°F+. Install trellises on planting day.",
    indoorNotes:
      "Direct sowing is strongly preferred. Peas handle cold spring soil effortlessly, and their tender roots dislike transplanting.",
    outdoorNotes:
      "Sow seeds 1 inch deep and 2–3 inches apart along both sides of a 4- to 6-foot trellis or fence. Inoculating seeds with legume rhizobium powder in new beds helps vines fix nitrogen and boost pod yield.",
    soilAndSun:
      "Full sun (6+ hours) in well-draining loam with pH 6.0–7.0. Avoid waterlogged low spots in early spring where cold standing water can rot germinating seeds.",
    wateringAndCare:
      "Keep soil evenly damp while pods swell, providing about 1 inch of water per week. Harvest snap peas every 1–2 days using two hands so you do not yank delicate vines off the trellis.",
    commonMistakes: [
      "Waiting until after the last spring frost to sow peas—by the time vines bloom, temperatures over 80°F stop pod production.",
      "Forgetting to put up a trellis before tendrils appear, creating a tangled ground mat prone to mildew.",
      "Sowing in soggy, unworked mud during spring thaw, causing poor germination.",
    ],
    companionPlants: ["Carrots", "Radishes", "Lettuce", "Spinach", "Cucumbers"],
    relatedSlugs: ["lettuce", "carrots", "broccoli", "beans"],
    faqs: [
      {
        question: "How early before last frost can I plant sugar snap peas?",
        answer:
          "Direct sow sugar snap peas 4 to 6 weeks before your average last spring frost date, as soon as soil is thawed, workable, and at least 40°F.",
      },
      {
        question: "Will a spring snow or frost kill pea seedlings?",
        answer:
          "No. Young pea seedlings tolerate frosts down to 20–25°F and bounce back even after brief spring snows. Only open blossoms and young pods are sensitive to hard freezes below 28°F.",
      },
      {
        question: "Should I soak pea seeds before planting?",
        answer:
          "A brief 4–6 hour soak in lukewarm water can speed germination in dry spring soil, but avoid soaking longer than 12 hours or sowing pre-soaked seeds into cold, wet clay where they may split and rot.",
      },
    ],
  },
};

export const CROP_GUIDE_LIST: CropGuideContent[] = Object.values(CROP_GUIDES);
