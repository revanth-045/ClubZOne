import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="relative grid min-h-[70vh] place-items-center px-5">
    <div className="aurora" aria-hidden="true" />
    <div className="relative text-center">
      <p className="font-display text-7xl font-black text-gradient">404</p>
      <h1 className="mt-4 font-display text-2xl font-extrabold">This page went off-campus</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
        The link you followed doesn't exist any more. Try the clubs directory instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary">Back home</Link>
        <Link to="/clubs" className="btn btn-ghost">Browse clubs</Link>
      </div>
    </div>
  </div>
);

export default NotFound;
