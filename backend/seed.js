/**
 * Seeds ClubZone with a realistic set of clubs, events and posts.
 *
 *   npm run seed          # adds anything missing, keeps existing data
 *   npm run seed -- --fresh   # wipes clubs/events/registrations first
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "./lib/db.js";
import Club from "./models/club.model.js";
import Event from "./models/event.model.js";
import User from "./models/user.model.js";
import Registration from "./models/registration.model.js";

dotenv.config();

const img = (id, w = 1200, h = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=70`;

const days = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

const CLUBS = [
  {
    clubname: "Coding Club",
    email: "coding@clubzone.dev",
    image: img("1555066931-4365d14bab8c"),
    description:
      "Build real software with people who love shipping. Hackathons, DSA sprints, open-source Fridays and placement prep.",
    aboutUs:
      "The Coding Club is Sreenidhi's largest technical community. We run weekly problem-solving sessions, a 24-hour hackathon each semester, and mentor juniors through their first pull request. Languages we live in: JavaScript, Python, C++ and Go."
  },
  {
    clubname: "Photography Club",
    email: "photo@clubzone.dev",
    image: img("1516035069371-29a1b244cc32"),
    description:
      "Chase light across campus. Photo walks, portrait workshops, darkroom nights and an annual print exhibition.",
    aboutUs:
      "We believe everyone already owns a camera. The Photography Club teaches composition, editing and storytelling — from phone shooters to full-frame nerds — and curates the biggest student exhibition on campus every spring."
  },
  {
    clubname: "Robotics Society",
    email: "robotics@clubzone.dev",
    image: img("1518770660439-4636190af475"),
    description:
      "Motors, microcontrollers and controlled chaos. Line followers, drones, combat bots and national competitions.",
    aboutUs:
      "The Robotics Society builds machines that move. Our lab runs on Arduino, ESP32, ROS and a worrying amount of solder. We compete at Robowars and e-Yantra, and every fresher gets to build their first bot in eight weeks."
  },
  {
    clubname: "Music Band",
    email: "music@clubzone.dev",
    image: img("1511379938547-c1f69419868d"),
    description:
      "The loudest room in the building. Jam sessions, open mics, fest headline sets and a studio you can actually book.",
    aboutUs:
      "Vocalists, guitarists, drummers, producers — if it makes sound, we want it. The Music Band rehearses three evenings a week and plays every major campus event."
  },
  {
    clubname: "Drama Club",
    email: "drama@clubzone.dev",
    image: img("1503095396549-807759245b35"),
    description:
      "Stage plays, street theatre, improv nights and the annual cultural production.",
    aboutUs:
      "Drama Club stages two full productions a year plus street theatre on social themes. No audition needed to start — backstage, lights, script and set design all count as being in the club."
  },
  {
    clubname: "Debate Society",
    email: "debate@clubzone.dev",
    image: img("1475721027785-f74eccf877e2"),
    description:
      "Think fast, speak clearly, disagree well. Parliamentary debate, MUN and public speaking labs.",
    aboutUs:
      "The Debate Society trains you to hold a room. We run weekly parliamentary debates, send delegations to national MUNs, and coach anyone terrified of a microphone until they aren't."
  },
  {
    clubname: "Design Guild",
    email: "design@clubzone.dev",
    image: img("1561070791-2526d30994b5"),
    description:
      "UI, branding, motion and print. Figma jams, portfolio reviews and the design language behind every campus fest.",
    aboutUs:
      "The Design Guild handles visual identity for campus events and teaches the craft behind it — typography, colour, layout, product thinking and portfolio building for design internships."
  },
  {
    clubname: "Sports Council",
    email: "sports@clubzone.dev",
    image: img("1461896836934-ffe607ba8211"),
    description:
      "Cricket, football, basketball, athletics and the inter-department league that decides bragging rights.",
    aboutUs:
      "The Sports Council runs the inter-department league, morning training squads and the annual sports meet. Every sport, every skill level, all four years."
  }
];

const EVENTS = {
  "Coding Club": [
    {
      title: "HackSNIST 2026",
      description:
        "A 24-hour hackathon with tracks in AI, fintech and campus tooling. Teams of up to four, mentors on the floor all night, and ₹50,000 in prizes.",
      date: days(18),
      venue: "Main Auditorium",
      capacity: 200,
      tags: ["hackathon", "ai", "24-hour"],
      image: img("1504384308090-c894fdcc538d")
    },
    {
      title: "DSA Bootcamp: Graphs in a Weekend",
      description:
        "Two intensive days on graph algorithms — BFS/DFS, shortest paths, union-find and the interview patterns built on them.",
      date: days(6),
      venue: "IT Seminar Hall",
      capacity: 80,
      tags: ["dsa", "placements"],
      image: img("1516116216624-53e697fedbea")
    },
    {
      title: "Open Source Friday",
      description:
        "Bring a laptop, leave with a merged pull request. We help you find good-first-issues and write the patch.",
      date: days(-12),
      venue: "Lab 204",
      capacity: 40,
      tags: ["open-source"],
      image: img("1498050108023-c5249f4df085")
    }
  ],
  "Photography Club": [
    {
      title: "Golden Hour Photo Walk",
      description:
        "Meet at the main gate an hour before sunset. We shoot architecture, portraits and whatever the light gives us.",
      date: days(9),
      venue: "Main Gate",
      capacity: 35,
      tags: ["photowalk", "portrait"],
      image: img("1452587925148-ce544e77e70d")
    },
    {
      title: "Frames 2026 — Annual Exhibition",
      description:
        "Sixty printed photographs from forty student photographers. Submissions close two weeks before the show.",
      date: days(30),
      venue: "Arts Block Gallery",
      capacity: 0,
      tags: ["exhibition", "print"],
      image: img("1493863641943-9b68992a8d07")
    }
  ],
  "Robotics Society": [
    {
      title: "RoboWars Qualifier",
      description:
        "Build a 3kg combat bot and put it in the arena. Safety briefing and weigh-in the evening before.",
      date: days(24),
      venue: "Mechanical Workshop",
      capacity: 24,
      tags: ["robowars", "hardware"],
      image: img("1535378917042-10a22c95931a")
    },
    {
      title: "Drone Assembly Workshop",
      description:
        "Assemble and fly a quadcopter from a kit — frame, ESCs, flight controller and a first flight on the ground floor.",
      date: days(4),
      venue: "Robotics Lab",
      capacity: 30,
      tags: ["drone", "workshop"],
      image: img("1473968512647-3e447244af8f")
    }
  ],
  "Music Band": [
    {
      title: "Open Mic Night",
      description:
        "Ten minutes on stage, any genre, no judging panel. Sign-ups open an hour before at the door.",
      date: days(3),
      venue: "Open Air Theatre",
      capacity: 0,
      tags: ["open-mic", "live"],
      image: img("1470229722913-7ea0a4bcbcfe")
    },
    {
      title: "Battle of the Bands",
      description:
        "Six bands, thirty minutes each, one trophy. Full backline provided; bring your own pedals.",
      date: days(21),
      venue: "Main Auditorium",
      capacity: 60,
      tags: ["competition", "rock"],
      image: img("1493225457124-a3eb161ffa5f")
    }
  ],
  "Drama Club": [
    {
      title: "Nukkad Natak: Street Theatre Showcase",
      description:
        "Four short street plays on mental health, sustainability and campus life, performed across three locations.",
      date: days(11),
      venue: "Central Quad",
      capacity: 0,
      tags: ["street-theatre", "social"],
      image: img("1507924538820-ede94a04019d")
    }
  ],
  "Debate Society": [
    {
      title: "Sreenidhi Model United Nations",
      description:
        "Three committees, two days, and a crisis you won't see coming. Beginners get a training session on day zero.",
      date: days(27),
      venue: "Seminar Complex",
      capacity: 120,
      tags: ["mun", "diplomacy"],
      image: img("1523240795612-9a054b0db644")
    },
    {
      title: "Parliamentary Debate League — Round 3",
      description:
        "British Parliamentary format, motions released fifteen minutes before each round.",
      date: days(-5),
      venue: "IT Seminar Hall",
      capacity: 64,
      tags: ["debate"],
      image: img("1544928147-79a2dbc1f389")
    }
  ],
  "Design Guild": [
    {
      title: "Figma Jam: Redesign the Campus App",
      description:
        "Four hours, one brief, teams of three. We critique every submission live at the end.",
      date: days(8),
      venue: "Design Studio",
      capacity: 45,
      tags: ["figma", "ui"],
      image: img("1561070791-2526d30994b5")
    },
    {
      title: "Portfolio Review Night",
      description:
        "Bring your work in progress. Alumni working at product companies give line-by-line feedback.",
      date: days(15),
      venue: "Design Studio",
      capacity: 25,
      tags: ["portfolio", "careers"],
      image: img("1503387762-592deb58ef4e")
    }
  ],
  "Sports Council": [
    {
      title: "Inter-Department Cricket League",
      description:
        "Eight departments, T20 format, three weeks of group stage before the knockouts.",
      date: days(13),
      venue: "Main Ground",
      capacity: 176,
      tags: ["cricket", "league"],
      image: img("1531415074968-036ba1b575da")
    },
    {
      title: "Annual Sports Meet",
      description:
        "Track, field, relays and the department march-past. Registration closes a week before.",
      date: days(38),
      venue: "Athletics Track",
      capacity: 0,
      tags: ["athletics", "meet"],
      image: img("1461896836934-ffe607ba8211")
    }
  ]
};

const POSTS = {
  "Coding Club": [
    {
      title: "48 hours, 31 teams, one very tired jury",
      description:
        "HackSNIST 2025 wrapped at 6am on Sunday. The winning team built an offline-first attendance tracker that syncs over Bluetooth — judges called it the most deployable project of the night.",
      likeCount: 214,
      tags: ["hackathon", "recap"],
      image: img("1504384308090-c894fdcc538d")
    },
    {
      title: "Twelve first pull requests merged this Friday",
      description:
        "Open Source Friday hit a milestone — twelve juniors got their first PR merged into real projects, including two into a Kubernetes tooling repo.",
      likeCount: 138,
      tags: ["open-source"],
      image: img("1461749280684-dccba630e2f6")
    },
    {
      title: "Placement season results are in",
      description:
        "Nineteen members of the DSA bootcamp cleared their first-round technical interviews this cycle. The graph module did most of the heavy lifting.",
      likeCount: 302,
      tags: ["placements"],
      image: img("1454165804606-c3d57bc86b40")
    }
  ],
  "Photography Club": [
    {
      title: "Monsoon on campus, in eight frames",
      description:
        "Our members spent three weeks chasing rain. Reflections in the quad, the library through wet glass, and one very patient stray dog.",
      likeCount: 421,
      tags: ["monsoon", "gallery"],
      image: img("1493863641943-9b68992a8d07")
    },
    {
      title: "Frames 2025 sold out its opening night",
      description:
        "Over 600 visitors across two days. Eleven prints found new homes and every rupee went to the campus scholarship fund.",
      likeCount: 267,
      tags: ["exhibition"],
      image: img("1452587925148-ce544e77e70d")
    }
  ],
  "Robotics Society": [
    {
      title: "Our line follower finished the track in 9.4 seconds",
      description:
        "Third place at the regional qualifier and a new club record. The PID tuning notebook is on our GitHub if you want to beat it.",
      likeCount: 189,
      tags: ["competition"],
      image: img("1535378917042-10a22c95931a")
    },
    {
      title: "The lab has a 3D printer again",
      description:
        "Repaired, recalibrated and open to all members from Monday. Slots are first-come on the whiteboard outside Lab 3.",
      likeCount: 96,
      tags: ["lab"],
      image: img("1518770660439-4636190af475")
    }
  ],
  "Music Band": [
    {
      title: "Open Mic #14 ran two hours over",
      description:
        "Nobody wanted to leave. Seventeen performers, one impromptu four-person jam, and a crowd that stayed until security asked twice.",
      likeCount: 356,
      tags: ["open-mic"],
      image: img("1470229722913-7ea0a4bcbcfe")
    },
    {
      title: "Recording our first EP",
      description:
        "Four original tracks written by members, tracked in the studio over two weekends. Release date to be announced.",
      likeCount: 244,
      tags: ["studio", "original"],
      image: img("1493225457124-a3eb161ffa5f")
    }
  ],
  "Drama Club": [
    {
      title: "Street theatre reached 900 people in one afternoon",
      description:
        "Three locations, four plays, zero microphones. The mental health piece drew the biggest crowd and the longest conversations afterwards.",
      likeCount: 178,
      tags: ["street-theatre"],
      image: img("1507924538820-ede94a04019d")
    }
  ],
  "Debate Society": [
    {
      title: "Two national MUN awards this semester",
      description:
        "Best Delegate in UNSC and High Commendation in the crisis committee. Both first-time delegates, which is the part we're proudest of.",
      likeCount: 205,
      tags: ["mun", "awards"],
      image: img("1523240795612-9a054b0db644")
    }
  ],
  "Design Guild": [
    {
      title: "We redesigned the campus fest identity",
      description:
        "New wordmark, a colour system that survives print and screen, and a poster grid that eleven volunteers could use without breaking it.",
      likeCount: 312,
      tags: ["branding"],
      image: img("1561070791-2526d30994b5")
    },
    {
      title: "Six portfolios, six internship offers",
      description:
        "Everyone who brought work to the last review night and iterated on the feedback landed a design internship this cycle.",
      likeCount: 288,
      tags: ["careers"],
      image: img("1503387762-592deb58ef4e")
    }
  ],
  "Sports Council": [
    {
      title: "IT department takes the cricket league",
      description:
        "A seven-wicket win in the final chasing 164. The trophy stays in the IT block for a year — bragging rights included.",
      likeCount: 397,
      tags: ["cricket"],
      image: img("1531415074968-036ba1b575da")
    },
    {
      title: "Morning training squad is open to everyone",
      description:
        "6:30am at the track, six days a week, no experience needed. Twenty-eight regulars and counting.",
      likeCount: 143,
      tags: ["fitness"],
      image: img("1461896836934-ffe607ba8211")
    }
  ]
};

const DEMO_USERS = [
  {
    fullName: "Revanth Reddy",
    email: "student@clubzone.dev",
    password: "student123",
    role: "user"
  },
  {
    fullName: "Club Admin",
    email: "admin@clubzone.dev",
    password: "admin123",
    role: "admin"
  }
];

const run = async () => {
  const fresh = process.argv.includes("--fresh");

  await connectDB();

  if (fresh) {
    await Promise.all([
      Club.deleteMany({}),
      Event.deleteMany({}),
      Registration.deleteMany({})
    ]);
    console.log("Cleared clubs, events and registrations.");
  }

  const clubIds = {};

  for (const club of CLUBS) {
    const existing = await Club.findOne({ clubname: club.clubname });
    if (existing) {
      existing.image = club.image;
      existing.description = club.description;
      existing.aboutUs = club.aboutUs;
      await existing.save();
      clubIds[club.clubname] = existing._id;
      continue;
    }

    const created = await Club.create({
      ...club,
      password: await bcrypt.hash("club123456", 10)
    });
    clubIds[club.clubname] = created._id;
  }
  console.log(`Clubs ready: ${Object.keys(clubIds).length}`);

  const users = [];
  for (const demo of DEMO_USERS) {
    let user = await User.findOne({ email: demo.email });
    if (!user) {
      user = await User.create({
        fullName: demo.fullName,
        email: demo.email,
        password: await bcrypt.hash(demo.password, 10),
        role: demo.role
      });
    }
    users.push(user);
  }

  // Give the demo admin edit rights on every club so the admin UI is explorable.
  const admin = users.find((u) => u.role === "admin");
  if (admin) {
    admin.clubs = Object.values(clubIds).map((club) => ({
      club,
      role: "Head",
      canEdit: true
    }));
    await admin.save();
  }
  console.log(`Demo users ready: ${users.map((u) => u.email).join(", ")}`);

  // Heads / vice heads make the members section look alive.
  for (const [name, id] of Object.entries(clubIds)) {
    await Club.findByIdAndUpdate(id, {
      heads: admin ? [admin._id] : [],
      viceHeads: []
    });
    void name;
  }

  let eventCount = 0;
  for (const [clubName, list] of Object.entries(EVENTS)) {
    for (const event of list) {
      const exists = await Event.findOne({ title: event.title, club: clubIds[clubName] });
      if (exists) continue;

      const past = event.date.getTime() < Date.now();
      await Event.create({
        club: clubIds[clubName],
        title: event.title,
        description: event.description,
        date: event.date,
        venue: event.venue,
        capacity: event.capacity,
        tags: event.tags,
        eventType: "main",
        status: past ? "completed" : "upcoming",
        registrationOpen: !past,
        registrationCount: past ? 0 : Math.floor(Math.random() * 25),
        images: [{ url: event.image, public_id: `seed_${eventCount}` }]
      });
      eventCount += 1;
    }
  }
  console.log(`Events created: ${eventCount}`);

  let postCount = 0;
  for (const [clubName, list] of Object.entries(POSTS)) {
    for (const post of list) {
      const exists = await Event.findOne({ title: post.title, club: clubIds[clubName] });
      if (exists) continue;

      await Event.create({
        club: clubIds[clubName],
        title: post.title,
        description: post.description,
        date: days(-(postCount * 3 + 1)),
        eventType: "post",
        status: "completed",
        likeCount: post.likeCount,
        tags: post.tags,
        images: [{ url: post.image, public_id: `seed_post_${postCount}` }]
      });
      postCount += 1;
    }
  }
  console.log(`Posts created: ${postCount}`);

  await mongoose.connection.close();
  console.log("\nDone. Sign in with student@clubzone.dev / student123 (or admin@clubzone.dev / admin123).");
};

run().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
