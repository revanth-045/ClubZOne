import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Assistant from "../ai/Assistant";
import { isOffline, onConnectivityChange } from "../../services/clubzone";

/** Banner shown when the API is unreachable and the demo dataset is in use. */
const DemoBanner = () => (
  <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-600 dark:text-amber-400">
    Backend unreachable — showing bundled demo data. Start the API with{" "}
    <code className="rounded bg-amber-500/15 px-1 py-0.5 font-mono">npm run dev</code> in{" "}
    <code className="rounded bg-amber-500/15 px-1 py-0.5 font-mono">backend/</code> for live content.
  </div>
);

const Layout = ({ children }) => {
  const { pathname } = useLocation();
  const [offline, setOffline] = useState(isOffline());

  useEffect(() => onConnectivityChange(setOffline), []);

  // React Router keeps scroll position across routes; a new page should start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      {offline && <DemoBanner />}
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <Assistant />
    </div>
  );
};

export default Layout;
