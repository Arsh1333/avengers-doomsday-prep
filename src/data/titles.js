export const TITLES = [
    // --- ESSENTIAL TIER (Must-watch or must-read before Doomsday) ---
    {
        id: 1,
        title: "Avengers: Infinity War",
        year: 2018,
        type: "movie",
        runtimeMins: 149,
        tier: "essential",
        faction: "Avengers",
        recap: [
            "Thanos collects all six Infinity Stones and erases half of all life across the universe.",
            "Establishes the core Earth-616 Avengers dynamic right before the team fractures.",
            "Sets the emotional baseline for Tony Stark's legacy—critical context for Robert Downey Jr.'s return as Doctor Doom."
        ]
    },
    {
        id: 2,
        title: "Avengers: Endgame",
        year: 2019,
        type: "movie",
        runtimeMins: 181,
        tier: "essential",
        faction: "Avengers",
        recap: [
            "The Avengers use Quantum Realm time travel to undo the Snap, accidentally creating branching timelines.",
            "Tony Stark sacrifices himself; Steve Rogers retires and passes the Captain America shield to Sam Wilson.",
            "A 2012 variant of Loki escapes with the Tesseract, directly kicking off the Multiverse Saga."
        ]
    },
    {
        id: 3,
        title: "Loki (Season 1)",
        year: 2021,
        type: "series",
        runtimeMins: 280,
        tier: "essential",
        faction: "Multiverse",
        recap: [
            "Introduces the Time Variance Authority (TVA), which prunes branching timelines to protect the Sacred Timeline.",
            "Sylvie kills He Who Remains at the Citadel at the End of Time, shattering the Sacred Timeline.",
            "Unleashes infinite branching universes and sets the stage for multiversal collapse."
        ]
    },
    {
        id: 4,
        title: "Loki (Season 2)",
        year: 2023,
        type: "series",
        runtimeMins: 295,
        tier: "essential",
        faction: "Multiverse",
        recap: [
            "The Temporal Loom overloads as infinite timelines branch uncontrollably.",
            "Loki sacrifices his freedom to destroy the Loom and physically hold the multiverse together as a living tree (Yggdrasil).",
            "The TVA pivots from pruning timelines to monitoring multiversal threats."
        ]
    },
    {
        id: 5,
        title: "Doctor Strange in the Multiverse of Madness",
        year: 2022,
        type: "movie",
        runtimeMins: 126,
        tier: "essential",
        faction: "Multiverse",
        recap: [
            "Introduces 'Incursions'—catastrophic collisions between two universes that destroy one or both realities.",
            "Introduces Earth-838, the Illuminati, and America Chavez's ability to punch portals between universes.",
            "Ends with Clea recruiting Doctor Strange to fix an Incursion he accidentally triggered."
        ]
    },
    {
        id: 6,
        title: "Deadpool & Wolverine",
        year: 2024,
        type: "movie",
        runtimeMins: 128,
        tier: "essential",
        faction: "X-Men",
        recap: [
            "Introduces 'Anchor Beings'—key individuals whose death causes their entire universe to slowly decay.",
            "Officially integrates the Fox X-Men timeline (Earth-10005) with the TVA and the Void.",
            "Establishes Logan and Wade Wilson as surviving multiversal wildcards."
        ]
    },
    {
        id: 7,
        title: "Thunderbolts*",
        year: 2025,
        type: "movie",
        runtimeMins: 126,
        tier: "essential",
        faction: "Avengers",
        recap: [
            "Brings together Yelena Belova, Bucky Barnes, Red Guardian, Ghost, U.S. Agent, and Bob (Sentry).",
            "Reveals the meaning of the asterisk: Valentina Allegra de Fontaine's ragtag squad steps into the power vacuum as the New Avengers.",
            "Sets up the ideological clash between Sam Wilson's Avengers and this government-backed roster."
        ]
    },
    {
        id: 8,
        title: "The Fantastic Four: First Steps",
        year: 2025,
        type: "movie",
        runtimeMins: 115,
        tier: "essential",
        faction: "Fantastic Four",
        recap: [
            "Introduces Reed Richards, Sue Storm, Johnny Storm, and Ben Grimm in a retro-futuristic alternate universe (Earth-828).",
            "Establishes the team's cosmic-level threat experience against Galactus and the Silver Surfer.",
            "Directly bridges Marvel's First Family into the Earth-616 collision course for Doomsday."
        ]
    },

    // --- HIGH PRIORITY TIER (Key character setups & post-credit bridges) ---
    {
        id: 9,
        title: "Captain America: Brave New World",
        year: 2025,
        type: "movie",
        runtimeMins: 118,
        tier: "high",
        faction: "Avengers",
        recap: [
            "Solidifies Sam Wilson as Captain America navigating geopolitical tension over the Celestial Island (Tiamut).",
            "Introduces Adamantium to Earth-616 and resolves Thaddeus Ross's Red Hulk crisis.",
            "Ends with Sam actively rebuilding a new official Avengers roster."
        ]
    },
    {
        id: 10,
        title: "Spider-Man: No Way Home",
        year: 2021,
        type: "movie",
        runtimeMins: 148,
        tier: "high",
        faction: "Multiverse",
        recap: [
            "A botched spell cracks open the multiverse, pulling in villains and Spider-Men from other realities.",
            "Doctor Strange erases everyone's memory of Peter Parker to seal the rift.",
            "Demonstrates how fragile Earth-616's dimensional borders have become."
        ]
    },
    {
        id: 11,
        title: "The Marvels",
        year: 2023,
        type: "movie",
        runtimeMins: 105,
        tier: "high",
        faction: "X-Men",
        recap: [
            "Monica Rambeau seals a tear in space-time from the other side, trapping herself in an alternate universe.",
            "Post-credits scene reveals Monica waking up in a reality inhabited by Binary and Beast (Kelsey Grammer) from the X-Men universe.",
            "Directly plants the seed for the Earth-616 vs. X-Men universe crossover."
        ]
    },
    {
        id: 12,
        title: "Shang-Chi and the Legend of the Ten Rings",
        year: 2021,
        type: "movie",
        runtimeMins: 132,
        tier: "high",
        faction: "Avengers",
        recap: [
            "Introduces Shang-Chi and the ancient Ten Rings artifacts.",
            "Post-credits scene reveals the Rings are transmitting a mysterious beacon into deep space/the multiverse.",
            "Recruits Shang-Chi directly into Bruce Banner, Carol Danvers, and Wong's Avengers circle."
        ]
    },
    {
        id: 13,
        title: "Black Panther: Wakanda Forever",
        year: 2022,
        type: "movie",
        runtimeMins: 161,
        tier: "high",
        faction: "Avengers",
        recap: [
            "Shuri takes up the mantle of Black Panther following T'Challa's passing.",
            "Introduces Namor and the hidden underwater kingdom of Talokan—a major mutant powerhouse on Earth-616.",
            "Establishes a fragile truce between Wakanda and Talokan."
        ]
    },
    {
        id: 14,
        title: "X-Men: Days of Future Past",
        year: 2014,
        type: "movie",
        runtimeMins: 132,
        tier: "high",
        faction: "X-Men",
        recap: [
            "Unites the original and younger Fox X-Men casts to prevent a Sentinel apocalypse.",
            "Best single-movie crash course on Charles Xavier, Magneto, Cyclops, Mystique, and the classic X-Men roster.",
            "Resets the Fox X-Men timeline that later connects to Earth-10005."
        ]
    },

    // --- OPTIONAL TIER (Bonus context if you have extra hours) ---
    {
        id: 15,
        title: "WandaVision",
        year: 2021,
        type: "series",
        runtimeMins: 350,
        tier: "optional",
        faction: "Multiverse",
        recap: [
            "Wanda Maximoff becomes the Scarlet Witch and obtains the Darkhold.",
            "Introduces Monica Rambeau's light-energy powers and Billy/Tommy.",
            "Directly precedes Doctor Strange in the Multiverse of Madness."
        ]
    },
    {
        id: 16,
        title: "Ant-Man and the Wasp: Quantumania",
        year: 2023,
        type: "movie",
        runtimeMins: 124,
        tier: "optional",
        faction: "Multiverse",
        recap: [
            "Explores the Quantum Realm as a hidden subatomic nexus outside normal time and space.",
            "Introduces the Council of Kangs before the saga pivoted toward Doctor Doom.",
            "Leaves Scott Lang uneasy about the bigger multiversal threat he may have unleashed."
        ]
    },
    {
        id: 17,
        title: "X2: X-Men United",
        year: 2003,
        type: "movie",
        runtimeMins: 133,
        tier: "optional",
        faction: "X-Men",
        recap: [
            "Peak showcase of the original X-Men ensemble (Cyclops, Nightcrawler, Storm, Jean Grey, Wolverine).",
            "Establishes the tense alliance between Xavier's X-Men and Magneto when facing an existential threat.",
            "Great refresher if you want emotional attachment to the returning legacy X-Men cast."
        ]
    },
    {
        id: 18,
        title: "The Falcon and the Winter Soldier",
        year: 2021,
        type: "series",
        runtimeMins: 300,
        tier: "optional",
        faction: "Avengers",
        recap: [
            "Sam Wilson officially accepts the shield and mantle of Captain America.",
            "Introduces John Walker (U.S. Agent) and Valentina Allegra de Fontaine.",
            "Bridges Endgame directly into Brave New World and Thunderbolts*."
        ]
    },
    {
        id: 19,
        title: "X-Men",
        year: 2000,
        type: "movie",
        runtimeMins: 104,
        tier: "optional",
        faction: "X-Men",
        recap: [
            "Introduces Logan (Wolverine), Rogue, Professor Charles Xavier, Magneto, Cyclops, Storm, and Jean Grey.",
            "Establishes Xavier's School for Gifted Youngsters and Magneto's Brotherhood of Mutants.",
            "Origin point for the legacy Earth-10005 X-Men cast returning in Doomsday."
        ]
    },
    {
        id: 20,
        title: "Captain America: The First Avenger",
        year: 2011,
        type: "movie",
        runtimeMins: 124,
        tier: "high",
        faction: "Avengers",
        recap: [
            "Establishes Steve Rogers' World War II origin, Peggy Carter, Bucky Barnes, and the Super Soldier Serum.",
            "Introduces the Tesseract (Space Stone) and HYDRA's cosmic weapon ambitions.",
            "Key emotional context for Steve Rogers' legacy and Peggy's timeline."
        ]
    },
    {
        id: 21,
        title: "Marvel's The Avengers",
        year: 2012,
        type: "movie",
        runtimeMins: 143,
        tier: "high",
        faction: "Avengers",
        recap: [
            "Unites Iron Man, Captain America, Thor, Hulk, Black Widow, and Hawkeye against Loki's Chitauri invasion in New York.",
            "Showcases the core team dynamic—and introduces the Battle of New York that later splits Loki's timeline in Endgame.",
            "Sets the benchmark for what an Avengers-level threat requires."
        ]
    },
    {
        id: 22,
        title: "VisionQuest",
        year: 2026,
        type: "series",
        runtimeMins: 428,
        tier: "high",
        faction: "Avengers",
        recap: [
            "Follows White Vision in hiding as he pieces together his identity from embedded AI fragments—including J.A.R.V.I.S., F.R.I.D.A.Y., and a returning Ultron.",
            "Reunites White Vision with Tommy Maximoff (Speed) and Billy Maximoff (Wiccan) while resolving the Ultron threat.",
            "Post-credits scene directly bridges to Avengers: Doomsday as a mysterious figure awakens Wanda Maximoff at Mount Wundagore."
        ]
    }
];

export const PRESETS = [
    {
        id: "endgame",
        label: "Stopped after Endgame",
        description: "Saw the Infinity Saga, missed Phase 4–5",
        watchedIds: [1, 2, 14, 17, 19, 20, 21]
    },
    {
        id: "movies-only",
        label: "Movies only (Skipped Disney+)",
        description: "Caught the big theatrical releases, skipped the shows",
        watchedIds: [1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 20, 21]
    },
    {
        id: "fresh",
        label: "Complete Beginner",
        description: "Starting from scratch—give me the fastest path",
        watchedIds: []
    }
];