"use strict";

/**
 * Seeds a handful of books so a fresh database is not empty.
 * Usage: npm run seed
 */
const { connectDatabase, closeDatabase, books } = require("./db/mongo");

const cover = (name) => `/covers/${name}.svg`;

const SEED_BOOKS = [
  {
    title: "The Quiet Archive",
    author: "Marion Ellery Vance",
    category: "Fiction",
    image: cover("quiet-archive"),
    description:
      "A night archivist in a flooded coastal city begins cataloguing books that have not been written yet. Gentle, strange and quietly hopeful, this is a story about the things we keep for other people.",
    totalCopies: 3,
  },
  {
    title: "Orbital Mechanics for Dreamers",
    author: "Dr. Idris Okafor",
    category: "Science",
    image: cover("orbital-mechanics"),
    description:
      "A friendly tour of the physics that keeps satellites up and rockets on course. Written for curious readers rather than engineers, with diagrams you can sketch on the back of an envelope.",
    totalCopies: 2,
  },
  {
    title: "Salt & Empire",
    author: "Priya Raghunathan",
    category: "History",
    image: cover("salt-and-empire"),
    description:
      "How a humble preservative built ports, bankrolled navies and redrew borders. A vivid social history of trade routes told through the kitchens and warehouses that powered them.",
    totalCopies: 4,
  },
  {
    title: "The Moonlight Fox",
    author: "Tomasz Wiśniewski",
    category: "Kids",
    image: cover("moonlight-fox"),
    description:
      "Every full moon a small fox borrows a book from the village library and reads it to the forest. A warm bedtime story about sharing stories, with illustrations full of fireflies.",
    totalCopies: 5,
  },
  {
    title: "Half-Light Atlas",
    author: "Noor Haddad",
    category: "Others",
    image: cover("half-light-atlas"),
    description:
      "Essays and maps of places that exist only at dusk: bus stations, rooftop gardens, the last hour of a market. A quiet collection about attention, memory and belonging.",
    totalCopies: 2,
  },
  {
    title: "The Cartographer's Daughter",
    author: "Elena Marchetti",
    category: "Fiction",
    image: cover("cartographers-daughter"),
    description:
      "When her father's final map turns out to describe a coastline that no ship has ever found, Sofia sets out to draw the truth for herself. An adventure about inheritance and invention.",
    totalCopies: 3,
  },
  {
    title: "A Golden Age",
    author: "Tahmima Anam",
    category: "Fiction",
    image: cover("a-golden-age"),
    description:
      "Dhaka, 1971: a widow keeps her two children safe while the war closes in around them. The first novel of a celebrated trilogy about one family and the country it decides to belong to.",
    totalCopies: 3,
  },
  {
    title: "In the Light of What We Know",
    author: "Zia Haider Rahman",
    category: "Fiction",
    image: cover("in-the-light-of-what-we-know"),
    description:
      "A mathematician from Bangladesh reappears on a London doorstep after years of silence and begins to explain where he has been. A novel about friendship, class and what certainty really costs.",
    totalCopies: 2,
  },
  {
    title: "The Ballad of Ayesha",
    author: "Anisul Hoque",
    category: "Fiction",
    image: cover("the-ballad-of-ayesha"),
    description:
      "A young woman waits for a husband who never comes home, and a whole town decides what her life is worth. Told in spare, ballad-like prose by one of Bangladesh's best-loved writers.",
    totalCopies: 3,
  },
  {
    title: "Days of '71",
    author: "Jahanara Imam",
    category: "History",
    image: cover("days-of-71"),
    description:
      "The diary a mother kept through the liberation war of Bangladesh — ordinary days of cooking, waiting and burying, written down while they were still happening.",
    totalCopies: 2,
  },
  {
    title: "Gitanjali",
    author: "Rabindranath Tagore",
    category: "Poetry",
    image: cover("gitanjali"),
    description:
      "The song offerings that brought Asia its first Nobel Prize. Short, plain-spoken poems of devotion and daylight, best read one at a time.",
    totalCopies: 4,
  },
  {
    title: "My Friend Rashed",
    author: "Muhammad Zafar Iqbal",
    category: "Kids",
    image: cover("my-friend-rashed"),
    description:
      "Two schoolboys, one cricket match and a friendship that generations of Bangladeshi children have read about. A gentle adventure about courage and loyalty.",
    totalCopies: 5,
  },
  {
    title: "Banker to the Poor",
    author: "Muhammad Yunus",
    category: "Business",
    image: cover("banker-to-the-poor"),
    description:
      "How tiny loans to village women became a global idea. The founder of Grameen Bank explains microcredit in plain language, including the arguments against it.",
    totalCopies: 2,
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    image: cover("clean-code"),
    description:
      "Naming, functions, comments and error handling treated as craft rather than rules. A practical handbook for anyone who has to read their own code next year.",
    totalCopies: 3,
  },
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    category: "Programming",
    image: cover("designing-data-intensive-applications"),
    description:
      "Replication, partitioning, consistency and the trade-offs hiding behind every real storage system. The book engineers reach for before choosing a database.",
    totalCopies: 2,
  },
  {
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    category: "Programming",
    image: cover("eloquent-javascript"),
    description:
      "A patient introduction to programming in the browser and in Node — from first variables to asynchronous code and small projects you can actually finish.",
    totalCopies: 4,
  },
  {
    title: "Linear Algebra Done Right",
    author: "Sheldon Axler",
    category: "Mathematics",
    image: cover("linear-algebra-done-right"),
    description:
      "Vector spaces, linear maps and eigenvectors built without heavy determinants, for readers who want to understand why the theorems are true.",
    totalCopies: 2,
  },
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    category: "Psychology",
    image: cover("thinking-fast-and-slow"),
    description:
      "Two systems of thought — one quick and intuitive, one slow and deliberate — and the predictable ways they mislead us. A tour of the research that reshaped economics.",
    totalCopies: 3,
  },
  {
    title: "The Bones of Grace",
    author: "Tahmima Anam",
    category: "Fiction",
    image: cover("the-bones-of-grace"),
    description:
      "A marine biologist studying whale sharks in the Bay of Bengal, a letter from the past, and a life split between Dhaka, Cambridge and Baltimore. The closing novel of Anam's trilogy about belonging.",
    totalCopies: 3,
  },
  {
    title: "Bright Lines",
    author: "Tanwi Nandini Islam",
    category: "Fiction",
    image: cover("bright-lines"),
    description:
      "Three generations of a Bangladeshi family run a herb shop in Brooklyn, until one long summer forces old secrets into the light. Warm, funny and quietly devastating.",
    totalCopies: 2,
  },
  {
    title: "The Storm",
    author: "Adib Khan",
    category: "Fiction",
    image: cover("the-storm"),
    description:
      "A Bangladeshi-Australian professor returns to Dhaka for a funeral and finds the city, and his own past, rearranged. A quiet novel about exile, memory and coming home.",
    totalCopies: 2,
  },
  {
    title: "Selected Poems",
    author: "Kazi Nazrul Islam",
    category: "Poetry",
    image: cover("selected-poems"),
    description:
      "Rebellion, devotion and the Bengali countryside in the poems of the national poet of Bangladesh, in English translation with the originals alongside.",
    totalCopies: 3,
  },
  {
    title: "Pather Panchali",
    author: "Bibhutibhushan Bandyopadhyay",
    category: "Fiction",
    image: cover("pather-panchali"),
    description:
      "The village childhood of Apu — a poor family, a stubborn sister, a train on the horizon — the Bengali novel behind one of cinema's great trilogies.",
    totalCopies: 2,
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt & David Thomas",
    category: "Programming",
    image: cover("the-pragmatic-programmer"),
    description:
      "Habits rather than silver bullets: naming, automation, feedback loops and the small disciplines that keep a codebase alive for years.",
    totalCopies: 3,
  },
  {
    title: "Refactoring",
    author: "Martin Fowler",
    category: "Programming",
    image: cover("refactoring"),
    description:
      "Small, safe, catalogue-driven changes that improve structure without changing behaviour — the reference for code you have to live with.",
    totalCopies: 2,
  },
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    category: "Science",
    image: cover("a-brief-history-of-time"),
    description:
      "Black holes, the arrow of time and the shape of the universe, explained without a single equation a reader cannot simply skip.",
    totalCopies: 4,
  },
  {
    title: "Principles of Economics",
    author: "N. Gregory Mankiw",
    category: "Business",
    image: cover("principles-of-economics"),
    description:
      "Supply, demand, markets and market failure: the standard first-year economics course in one readable volume, with the graphs drawn slowly.",
    totalCopies: 2,
  },
  {
    title: "The Art of Electronics",
    author: "Paul Horowitz & Winfield Hill",
    category: "Science",
    image: cover("the-art-of-electronics"),
    description:
      "The bench book for people who build circuits: transistors, op-amps, filters and power supplies, with circuits that actually work.",
    totalCopies: 2,
  },
  {
    title: "The Good Muslim",
    author: "Tahmima Anam",
    category: "Fiction",
    image: cover("the-good-muslim"),
    description:
      "Years after the war, a brother and sister in Dhaka disagree about what faith, family and the new country should ask of them. The middle novel of Anam's trilogy.",
    totalCopies: 3,
  },
  {
    title: "The Black Coat",
    author: "Neamat Imam",
    category: "Fiction",
    image: cover("the-black-coat"),
    description:
      "A hungry journalist in 1974 Dhaka is hired to write speeches for a rising politician and learns how easily a country can be persuaded. Spare, dark and unsettling.",
    totalCopies: 2,
  },
  {
    title: "Birangona: Women of War",
    author: "Nilima Ibrahim",
    category: "History",
    image: cover("birangona-women-of-war"),
    description:
      "Testimonies of women who survived the 1971 war, recorded by a writer who listened carefully and refused to look away.",
    totalCopies: 2,
  },
  {
    title: "Chander Pahar",
    author: "Bibhutibhushan Bandyopadhyay",
    category: "Kids",
    image: cover("chander-pahar"),
    description:
      "Shankar leaves his Bengal village for a railway job in Africa and goes looking for the fabled Mountain of the Moon. The great Bengali adventure novel, still read aloud.",
    totalCopies: 4,
  },
  {
    title: "Structure and Interpretation of Computer Programs",
    author: "Harold Abelson & Gerald Jay Sussman",
    category: "Programming",
    image: cover("sicp"),
    description:
      "Recursion, abstraction and interpreters built from scratch in Scheme. The book that teaches programming as a way of thinking rather than a list of syntax.",
    totalCopies: 2,
  },
  {
    title: "You Don't Know JS Yet",
    author: "Kyle Simpson",
    category: "Programming",
    image: cover("you-dont-know-js-yet"),
    description:
      "Scope, closures, types and all the parts of JavaScript people quietly guess at. Short, opinionated and worth arguing with.",
    totalCopies: 3,
  },
  {
    title: "Head First Design Patterns",
    author: "Eric Freeman & Elisabeth Robson",
    category: "Programming",
    image: cover("head-first-design-patterns"),
    description:
      "Twenty-three patterns explained with pictures, jokes and small runnable examples, for readers who learn by seeing rather than by memorising.",
    totalCopies: 2,
  },
  {
    title: "The Selfish Gene",
    author: "Richard Dawkins",
    category: "Science",
    image: cover("the-selfish-gene"),
    description:
      "Evolution told from the gene's point of view, with the arguments and the objections left in the open where readers can weigh them.",
    totalCopies: 3,
  },
  {
    title: "Gödel, Escher, Bach",
    author: "Douglas Hofstadter",
    category: "Mathematics",
    image: cover("godel-escher-bach"),
    description:
      "Bach's canons, Escher's staircases and Gödel's proof, braided into one long meditation on self-reference, pattern and minds.",
    totalCopies: 2,
  },
  {
    title: "Man's Search for Meaning",
    author: "Viktor E. Frankl",
    category: "Psychology",
    image: cover("mans-search-for-meaning"),
    description:
      "A psychiatrist's account of the camps, and the idea that meaning rather than comfort is what keeps people alive.",
    totalCopies: 3,
  },
  {
    title: "The God of Small Things",
    author: "Arundhati Roy",
    category: "Fiction",
    image: cover("the-god-of-small-things"),
    description:
      "Twins Estha and Rahel grow up in a Kerala house where love, caste and the river all follow their own rules. A Booker-winning first novel about the small things that decide a family.",
    totalCopies: 3,
  },
  {
    title: "Midnight's Children",
    author: "Salman Rushdie",
    category: "Fiction",
    image: cover("midnights-children"),
    description:
      "Born at the stroke of independence, Saleem Sinai grows up convinced his life and his country's are the same story. A boisterous, funny, heartbreaking epic of modern India.",
    totalCopies: 2,
  },
  {
    title: "The Namesake",
    author: "Jhumpa Lahiri",
    category: "Fiction",
    image: cover("the-namesake"),
    description:
      "Gogol Ganguli is named after a Russian writer by accident, and spends years working out what it means to be neither fully here nor there. A quiet, exact novel about immigrant families.",
    totalCopies: 3,
  },
  {
    title: "Lalsalu (Tree Without Roots)",
    author: "Syed Waliullah",
    category: "Fiction",
    image: cover("lalsalu"),
    description:
      "Majid the caretaker invents a saint's shrine in a village that never had one, and the whole countryside believes him. A short, sharp classic about faith, power and invention.",
    totalCopies: 3,
  },
  {
    title: "Hajar Churashir Maa (Mother of 1084)",
    author: "Mahasweta Devi",
    category: "Fiction",
    image: cover("hajar-churashir-maa"),
    description:
      "A mother in Calcutta learns that her son, killed for his politics, has a number instead of a name. A fierce short novel about grief and a state that would rather forget.",
    totalCopies: 2,
  },
  {
    title: "The Hungry Tide",
    author: "Amitav Ghosh",
    category: "Fiction",
    image: cover("the-hungry-tide"),
    description:
      "A marine biologist and a translator meet in the Sundarbans, where the tide rewrites the land twice a day and the government decides who belongs. Dolphins, settlers and a drowned island.",
    totalCopies: 3,
  },
  {
    title: "Devdas",
    author: "Sarat Chandra Chattopadhyay",
    category: "Fiction",
    image: cover("devdas"),
    description:
      "Devdas comes home to find the girl he grew up with married to someone else, and takes the long way back. The Bengali novel that taught a century how to grieve.",
    totalCopies: 4,
  },
  {
    title: "Night Train to Sylhet",
    author: "Farhana Haque",
    category: "Fiction",
    image: cover("night-train-to-sylhet"),
    description:
      "A night train, a stranger's letter and a tea stall that never closes. A small, suspenseful Bengal novel about the conversations that happen between stations.",
    totalCopies: 3,
  },
  {
    title: "Byomkesh Bakshi",
    author: "Sharadindu Bandyopadhyay",
    category: "Fiction",
    image: cover("byomkesh-bakshi"),
    description:
      "Calcutta's most patient detective solves the cases the police have already closed, usually over a cup of tea. Stories that made the city's rain-soaked lanes a character of their own.",
    totalCopies: 3,
  },
  {
    title: "Banalata Sen",
    author: "Jibanananda Das",
    category: "Poetry",
    image: cover("banalata-sen"),
    description:
      "The most quoted poem of modern Bengali literature, and the work around it: rivers, owls, railway towns and one remembered face. Best read aloud, preferably at dusk.",
    totalCopies: 4,
  },
  {
    title: "Sonar Tori (The Golden Boat)",
    author: "Rabindranath Tagore",
    category: "Poetry",
    image: cover("sonar-tori"),
    description:
      "Tagore at his most quietly radical: a golden boat on an evening river, poems of leaving, and the people who stay behind to keep the house.",
    totalCopies: 3,
  },
  {
    title: "Ami Birangona Bolchhi (I Am a Birangona)",
    author: "Nilima Ibrahim",
    category: "History",
    image: cover("ami-birangona-bolchhi"),
    description:
      "A doctor records the testimonies of women who survived 1971, in their own words. Not an easy book, and not one the library would want to leave out.",
    totalCopies: 2,
  },
];

async function seed() {
  await connectDatabase();
  const collection = books();

  const existingTitles = new Set(
    (await collection.find({}, { projection: { title: 1 } }).toArray()).map((doc) => doc.title)
  );
  const missing = SEED_BOOKS.filter((book) => !existingTitles.has(book.title));

  if (missing.length === 0) {
    console.log(
      `[bookclub] seed skipped — all ${SEED_BOOKS.length} starter books are already on the shelf.`
    );
    await closeDatabase();
    return;
  }

  const now = Date.now();
  const documents = missing.map((book, index) => ({
    ...book,
    availableCopies: book.totalCopies,
    addedBy: {
      userId: "bookclub-curator",
      name: "Bookclub Curator",
      email: "curator@bookclub.app",
    },
    createdAt: new Date(now - index * 60 * 60 * 1000),
    updatedAt: new Date(now - index * 60 * 60 * 1000),
  }));

  await collection.insertMany(documents);
  console.log(
    `[bookclub] added ${documents.length} book(s) — ${existingTitles.size + documents.length} on the shelf`
  );
  await closeDatabase();
}

seed().catch(async (error) => {
  console.error("[bookclub] seed failed:", error.message);
  await closeDatabase();
  process.exit(1);
});
