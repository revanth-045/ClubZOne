import { Link } from "react-router-dom";

const ClubCard = ({ club }) => (
  <Link
    to={`/clubs/${club._id}`}
    className="group relative block overflow-hidden rounded-2xl border border-line shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-float"
  >
    <img
      src={club.image}
      alt={club.clubname}
      loading="lazy"
      className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-110"
    />

    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

    <div className="absolute inset-x-0 bottom-0 p-5">
      <h3 className="font-display text-lg font-bold text-white drop-shadow">
        {club.clubname}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/70 opacity-0 transition-all duration-300 group-hover:opacity-100">
        {club.description}
      </p>
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white/90 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        Explore club →
      </span>
    </div>
  </Link>
);

export default ClubCard;
