/**
 * Offline demo dataset.
 *
 * The API layer falls back to this whenever the backend is unreachable, so the
 * app is always explorable (a "Demo data" badge is shown when it is in use).
 * It mirrors the shapes returned by the real API exactly.
 */

const img = (id, w = 1200, h = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=70`;

const days = (n) => new Date(Date.now() + n * 86400000).toISOString();

export const DEMO_CLUBS = [
  {
    _id: "c1",
    clubname: "Coding Club",
    image: img("1555066931-4365d14bab8c"),
    description:
      "Build real software with people who love shipping. Hackathons, DSA sprints, open-source Fridays and placement prep.",
    aboutUs:
      "The Coding Club is Sreenidhi's largest technical community. We run weekly problem-solving sessions, a 24-hour hackathon each semester, and mentor juniors through their first pull request.",
    memberCount: 312
  },
  {
    _id: "c2",
    clubname: "Photography Club",
    image: img("1516035069371-29a1b244cc32"),
    description:
      "Chase light across campus. Photo walks, portrait workshops, darkroom nights and an annual print exhibition.",
    aboutUs:
      "We believe everyone already owns a camera. The Photography Club teaches composition, editing and storytelling, and curates the biggest student exhibition on campus every spring.",
    memberCount: 184
  },
  {
    _id: "c3",
    clubname: "Robotics Society",
    image: img("1518770660439-4636190af475"),
    description:
      "Motors, microcontrollers and controlled chaos. Line followers, drones, combat bots and national competitions.",
    aboutUs:
      "The Robotics Society builds machines that move. Our lab runs on Arduino, ESP32 and ROS, and every fresher gets to build their first bot in eight weeks.",
    memberCount: 146
  },
  {
    _id: "c4",
    clubname: "Music Band",
    image: img("1511379938547-c1f69419868d"),
    description:
      "The loudest room in the building. Jam sessions, open mics, fest headline sets and a studio you can actually book.",
    aboutUs:
      "Vocalists, guitarists, drummers, producers — if it makes sound, we want it. The Music Band rehearses three evenings a week and plays every major campus event.",
    memberCount: 97
  },
  {
    _id: "c5",
    clubname: "Drama Club",
    image: img("1503095396549-807759245b35"),
    description: "Stage plays, street theatre, improv nights and the annual cultural production.",
    aboutUs:
      "Drama Club stages two full productions a year plus street theatre on social themes. Backstage, lights, script and set design all count as being in the club.",
    memberCount: 88
  },
  {
    _id: "c6",
    clubname: "Debate Society",
    image: img("1475721027785-f74eccf877e2"),
    description:
      "Think fast, speak clearly, disagree well. Parliamentary debate, MUN and public speaking labs.",
    aboutUs:
      "The Debate Society trains you to hold a room, sends delegations to national MUNs, and coaches anyone terrified of a microphone until they aren't.",
    memberCount: 121
  },
  {
    _id: "c7",
    clubname: "Design Guild",
    image: img("1561070791-2526d30994b5"),
    description:
      "UI, branding, motion and print. Figma jams, portfolio reviews and the design language behind every campus fest.",
    aboutUs:
      "The Design Guild handles visual identity for campus events and teaches the craft behind it — typography, colour, layout and portfolio building.",
    memberCount: 134
  },
  {
    _id: "c8",
    clubname: "Sports Council",
    image: img("1461896836934-ffe607ba8211"),
    description:
      "Cricket, football, basketball, athletics and the inter-department league that decides bragging rights.",
    aboutUs:
      "The Sports Council runs the inter-department league, morning training squads and the annual sports meet. Every sport, every skill level.",
    memberCount: 268
  }
];

const clubRef = (id) => {
  const club = DEMO_CLUBS.find((c) => c._id === id);
  return { _id: club._id, clubname: club.clubname, image: club.image };
};

export const DEMO_EVENTS = [
  {
    _id: "e1", club: clubRef("c1"), title: "HackSNIST 2026",
    description: "A 24-hour hackathon with tracks in AI, fintech and campus tooling. Teams of up to four, mentors on the floor all night, and ₹50,000 in prizes.",
    date: days(18), venue: "Main Auditorium", capacity: 200, registrationCount: 148,
    tags: ["hackathon", "ai"], images: [{ url: img("1504384308090-c894fdcc538d") }]
  },
  {
    _id: "e2", club: clubRef("c1"), title: "DSA Bootcamp: Graphs in a Weekend",
    description: "Two intensive days on graph algorithms — BFS/DFS, shortest paths, union-find and the interview patterns built on them.",
    date: days(6), venue: "IT Seminar Hall", capacity: 80, registrationCount: 71,
    tags: ["dsa", "placements"], images: [{ url: img("1516116216624-53e697fedbea") }]
  },
  {
    _id: "e3", club: clubRef("c2"), title: "Golden Hour Photo Walk",
    description: "Meet at the main gate an hour before sunset. We shoot architecture, portraits and whatever the light gives us.",
    date: days(9), venue: "Main Gate", capacity: 35, registrationCount: 22,
    tags: ["photowalk"], images: [{ url: img("1452587925148-ce544e77e70d") }]
  },
  {
    _id: "e4", club: clubRef("c2"), title: "Frames 2026 — Annual Exhibition",
    description: "Sixty printed photographs from forty student photographers. Submissions close two weeks before the show.",
    date: days(30), venue: "Arts Block Gallery", capacity: 0, registrationCount: 63,
    tags: ["exhibition"], images: [{ url: img("1493863641943-9b68992a8d07") }]
  },
  {
    _id: "e5", club: clubRef("c3"), title: "Drone Assembly Workshop",
    description: "Assemble and fly a quadcopter from a kit — frame, ESCs, flight controller and a first flight on the ground floor.",
    date: days(4), venue: "Robotics Lab", capacity: 30, registrationCount: 30,
    tags: ["drone", "workshop"], images: [{ url: img("1473968512647-3e447244af8f") }]
  },
  {
    _id: "e6", club: clubRef("c3"), title: "RoboWars Qualifier",
    description: "Build a 3kg combat bot and put it in the arena. Safety briefing and weigh-in the evening before.",
    date: days(24), venue: "Mechanical Workshop", capacity: 24, registrationCount: 11,
    tags: ["robowars"], images: [{ url: img("1535378917042-10a22c95931a") }]
  },
  {
    _id: "e7", club: clubRef("c4"), title: "Open Mic Night",
    description: "Ten minutes on stage, any genre, no judging panel. Sign-ups open an hour before at the door.",
    date: days(3), venue: "Open Air Theatre", capacity: 0, registrationCount: 84,
    tags: ["open-mic"], images: [{ url: img("1470229722913-7ea0a4bcbcfe") }]
  },
  {
    _id: "e8", club: clubRef("c4"), title: "Battle of the Bands",
    description: "Six bands, thirty minutes each, one trophy. Full backline provided; bring your own pedals.",
    date: days(21), venue: "Main Auditorium", capacity: 60, registrationCount: 38,
    tags: ["competition"], images: [{ url: img("1493225457124-a3eb161ffa5f") }]
  },
  {
    _id: "e9", club: clubRef("c5"), title: "Nukkad Natak: Street Theatre Showcase",
    description: "Four short street plays on mental health, sustainability and campus life, performed across three locations.",
    date: days(11), venue: "Central Quad", capacity: 0, registrationCount: 46,
    tags: ["street-theatre"], images: [{ url: img("1507924538820-ede94a04019d") }]
  },
  {
    _id: "e10", club: clubRef("c6"), title: "Sreenidhi Model United Nations",
    description: "Three committees, two days, and a crisis you won't see coming. Beginners get a training session on day zero.",
    date: days(27), venue: "Seminar Complex", capacity: 120, registrationCount: 92,
    tags: ["mun"], images: [{ url: img("1523240795612-9a054b0db644") }]
  },
  {
    _id: "e11", club: clubRef("c7"), title: "Figma Jam: Redesign the Campus App",
    description: "Four hours, one brief, teams of three. We critique every submission live at the end.",
    date: days(8), venue: "Design Studio", capacity: 45, registrationCount: 29,
    tags: ["figma", "ui"], images: [{ url: img("1561070791-2526d30994b5") }]
  },
  {
    _id: "e12", club: clubRef("c7"), title: "Portfolio Review Night",
    description: "Bring your work in progress. Alumni working at product companies give line-by-line feedback.",
    date: days(15), venue: "Design Studio", capacity: 25, registrationCount: 18,
    tags: ["careers"], images: [{ url: img("1503387762-592deb58ef4e") }]
  },
  {
    _id: "e13", club: clubRef("c8"), title: "Inter-Department Cricket League",
    description: "Eight departments, T20 format, three weeks of group stage before the knockouts.",
    date: days(13), venue: "Main Ground", capacity: 176, registrationCount: 160,
    tags: ["cricket"], images: [{ url: img("1531415074968-036ba1b575da") }]
  },
  {
    _id: "e14", club: clubRef("c8"), title: "Annual Sports Meet",
    description: "Track, field, relays and the department march-past. Registration closes a week before.",
    date: days(38), venue: "Athletics Track", capacity: 0, registrationCount: 210,
    tags: ["athletics"], images: [{ url: img("1461896836934-ffe607ba8211") }]
  },
  {
    _id: "e15", club: clubRef("c1"), title: "Open Source Friday",
    description: "Bring a laptop, leave with a merged pull request. We help you find good-first-issues and write the patch.",
    date: days(-12), venue: "Lab 204", capacity: 40, registrationCount: 34,
    tags: ["open-source"], images: [{ url: img("1498050108023-c5249f4df085") }]
  },
  {
    _id: "e16", club: clubRef("c6"), title: "Parliamentary Debate League — Round 3",
    description: "British Parliamentary format, motions released fifteen minutes before each round.",
    date: days(-5), venue: "IT Seminar Hall", capacity: 64, registrationCount: 58,
    tags: ["debate"], images: [{ url: img("1544928147-79a2dbc1f389") }]
  }
].map((e) => {
  const past = new Date(e.date).getTime() < Date.now() - 86400000;
  return {
    ...e,
    eventType: "main",
    status: past ? "completed" : "upcoming",
    registrationOpen: !past,
    seatsLeft: e.capacity > 0 ? Math.max(0, e.capacity - e.registrationCount) : null
  };
});

export const DEMO_POSTS = [
  { _id: "p1", club: clubRef("c2"), title: "Monsoon on campus, in eight frames", description: "Our members spent three weeks chasing rain. Reflections in the quad, the library through wet glass, and one very patient stray dog.", likeCount: 421, tags: ["monsoon", "gallery"], images: [{ url: img("1493863641943-9b68992a8d07") }] },
  { _id: "p2", club: clubRef("c8"), title: "IT department takes the cricket league", description: "A seven-wicket win in the final chasing 164. The trophy stays in the IT block for a year — bragging rights included.", likeCount: 397, tags: ["cricket"], images: [{ url: img("1531415074968-036ba1b575da") }] },
  { _id: "p3", club: clubRef("c4"), title: "Open Mic #14 ran two hours over", description: "Nobody wanted to leave. Seventeen performers, one impromptu four-person jam, and a crowd that stayed until security asked twice.", likeCount: 356, tags: ["open-mic"], images: [{ url: img("1470229722913-7ea0a4bcbcfe") }] },
  { _id: "p4", club: clubRef("c7"), title: "We redesigned the campus fest identity", description: "New wordmark, a colour system that survives print and screen, and a poster grid that eleven volunteers could use without breaking it.", likeCount: 312, tags: ["branding"], images: [{ url: img("1561070791-2526d30994b5") }] },
  { _id: "p5", club: clubRef("c1"), title: "Placement season results are in", description: "Nineteen members of the DSA bootcamp cleared their first-round technical interviews this cycle. The graph module did most of the heavy lifting.", likeCount: 302, tags: ["placements"], images: [{ url: img("1454165804606-c3d57bc86b40") }] },
  { _id: "p6", club: clubRef("c7"), title: "Six portfolios, six internship offers", description: "Everyone who brought work to the last review night and iterated on the feedback landed a design internship this cycle.", likeCount: 288, tags: ["careers"], images: [{ url: img("1503387762-592deb58ef4e") }] },
  { _id: "p7", club: clubRef("c2"), title: "Frames 2025 sold out its opening night", description: "Over 600 visitors across two days. Eleven prints found new homes and every rupee went to the campus scholarship fund.", likeCount: 267, tags: ["exhibition"], images: [{ url: img("1452587925148-ce544e77e70d") }] },
  { _id: "p8", club: clubRef("c4"), title: "Recording our first EP", description: "Four original tracks written by members, tracked in the studio over two weekends. Release date to be announced.", likeCount: 244, tags: ["studio"], images: [{ url: img("1493225457124-a3eb161ffa5f") }] },
  { _id: "p9", club: clubRef("c1"), title: "48 hours, 31 teams, one very tired jury", description: "HackSNIST 2025 wrapped at 6am on Sunday. The winning team built an offline-first attendance tracker that syncs over Bluetooth.", likeCount: 214, tags: ["hackathon"], images: [{ url: img("1504384308090-c894fdcc538d") }] },
  { _id: "p10", club: clubRef("c6"), title: "Two national MUN awards this semester", description: "Best Delegate in UNSC and High Commendation in the crisis committee. Both first-time delegates, which is the part we're proudest of.", likeCount: 205, tags: ["mun"], images: [{ url: img("1523240795612-9a054b0db644") }] },
  { _id: "p11", club: clubRef("c3"), title: "Our line follower finished the track in 9.4 seconds", description: "Third place at the regional qualifier and a new club record. The PID tuning notebook is on our GitHub if you want to beat it.", likeCount: 189, tags: ["competition"], images: [{ url: img("1535378917042-10a22c95931a") }] },
  { _id: "p12", club: clubRef("c5"), title: "Street theatre reached 900 people in one afternoon", description: "Three locations, four plays, zero microphones. The mental health piece drew the biggest crowd and the longest conversations afterwards.", likeCount: 178, tags: ["street-theatre"], images: [{ url: img("1507924538820-ede94a04019d") }] },
  { _id: "p13", club: clubRef("c8"), title: "Morning training squad is open to everyone", description: "6:30am at the track, six days a week, no experience needed. Twenty-eight regulars and counting.", likeCount: 143, tags: ["fitness"], images: [{ url: img("1461896836934-ffe607ba8211") }] },
  { _id: "p14", club: clubRef("c1"), title: "Twelve first pull requests merged this Friday", description: "Open Source Friday hit a milestone — twelve juniors got their first PR merged into real projects, including two into a Kubernetes tooling repo.", likeCount: 138, tags: ["open-source"], images: [{ url: img("1461749280684-dccba630e2f6") }] },
  { _id: "p15", club: clubRef("c3"), title: "The lab has a 3D printer again", description: "Repaired, recalibrated and open to all members from Monday. Slots are first-come on the whiteboard outside Lab 3.", likeCount: 96, tags: ["lab"], images: [{ url: img("1518770660439-4636190af475") }] }
].map((p, i) => ({ ...p, eventType: "post", date: days(-(i * 3 + 1)), likedByMe: false }));

export const DEMO_MEMBERS = {
  heads: [
    { _id: "u1", fullName: "Ananya Rao", profilePic: img("1494790108377-be9c29b29330", 200, 200) },
    { _id: "u2", fullName: "Karthik Menon", profilePic: img("1507003211169-0a1dd7228f2d", 200, 200) }
  ],
  viceHeads: [
    { _id: "u3", fullName: "Sneha Iyer", profilePic: img("1438761681033-6461ffad8d80", 200, 200) },
    { _id: "u4", fullName: "Arjun Verma", profilePic: img("1500648767791-00dcc994a43e", 200, 200) }
  ],
  members: [{ _id: "u5", fullName: "Priya Sharma" }, { _id: "u6", fullName: "Rohit Nair" }]
};
