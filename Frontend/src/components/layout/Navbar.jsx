import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bars3Icon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
  ArrowRightOnRectangleIcon
} from "@heroicons/react/24/outline";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import Avatar from "../ui/Avatar";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/clubs", label: "Clubs" },
  { to: "/posts", label: "Posts" },
  { to: "/events", label: "Events" }
];

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A route change should always close the mobile drawer.
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive ? "text-brand" : "text-muted hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5 transition-all duration-300 ${
          scrolled ? "glass shadow-card" : "border border-transparent"
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-base font-black text-white shadow-card">
            C
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Club<span className="text-gradient">Zone</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="btn btn-ghost !px-2.5 !py-2"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <SunIcon className="h-4.5 w-4.5" />
            ) : (
              <MoonIcon className="h-4.5 w-4.5" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/my-registrations"
                className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 py-1 pl-1 pr-3 transition-colors hover:border-brand"
              >
                <Avatar name={user?.fullName} src={user?.profilePic} size="sm" />
                <span className="max-w-[7rem] truncate text-sm font-semibold">
                  {user?.fullName?.split(" ")[0]}
                </span>
                {isAdmin && (
                  <span className="chip chip-brand !px-1.5 !py-0 text-[10px]">ADMIN</span>
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-outline !px-2.5 !py-2"
                aria-label="Log out"
                title="Log out"
              >
                <ArrowRightOnRectangleIcon className="h-4.5 w-4.5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn btn-outline">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign up
              </Link>
            </div>
          )}

          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="btn btn-ghost !px-2.5 !py-2 md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <XMarkIcon className="h-5 w-5" /> : <Bars3Icon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="glass animate-rise mx-auto mt-2 max-w-6xl rounded-2xl p-3 shadow-float md:hidden">
          <nav className="flex flex-col">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    isActive ? "bg-brand-soft text-brand" : "text-muted"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 flex gap-2 border-t border-line pt-3">
            {isAuthenticated ? (
              <>
                <Link to="/my-registrations" className="btn btn-ghost flex-1">
                  My registrations
                </Link>
                <button onClick={handleLogout} className="btn btn-outline">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline flex-1">
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary flex-1">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
