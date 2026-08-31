import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="mt-24 border-t border-line bg-bg-tint">
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-base font-black text-white">
            C
          </span>
          <span className="font-display text-xl font-extrabold">
            Club<span className="text-gradient">Zone</span>
          </span>
        </div>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
          One place for every club, event and story on campus. Discover a community,
          register in seconds, and never miss what's happening at Sreenidhi.
        </p>
      </div>

      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink">
          Explore
        </h3>
        <ul className="mt-4 space-y-2.5 text-sm text-muted">
          <li><Link to="/clubs" className="transition-colors hover:text-brand">All clubs</Link></li>
          <li><Link to="/events" className="transition-colors hover:text-brand">Events</Link></li>
          <li><Link to="/posts" className="transition-colors hover:text-brand">Posts</Link></li>
          <li><Link to="/my-registrations" className="transition-colors hover:text-brand">My registrations</Link></li>
        </ul>
      </div>

      <div>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink">
          Campus
        </h3>
        <address className="mt-4 space-y-2.5 text-sm not-italic text-muted">
          <p>Sreenidhi Institute of Science and Technology</p>
          <p>Hyderabad, Telangana, India</p>
          <a
            href="mailto:22311A1209@it.sreenidhi.edu.in"
            className="block transition-colors hover:text-brand"
          >
            22311A1209@it.sreenidhi.edu.in
          </a>
        </address>
      </div>
    </div>

    <div className="border-t border-line px-5 py-5 text-center text-xs text-muted">
      © {new Date().getFullYear()} ClubZone · Built for campus innovation
    </div>
  </footer>
);

export default Footer;
