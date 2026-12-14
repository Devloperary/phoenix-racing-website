import Image from "next/image";
import type { Member } from "@/lib/crew";

const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");

export default function MemberCard({ m }: { m: Member }) {
  return (
    <article className="mcard">
      <div className="mcard-photo">
        {m.photo ? (
          <Image src={`/images/crew/${m.photo}`} alt={m.name} width={600} height={750} sizes="(max-width: 560px) 50vw, 240px" />
        ) : (
          <span aria-hidden="true">{initials(m.name)}</span>
        )}
      </div>
      <h3>{m.name}</h3>
      {m.position && <p className="mcard-pos">{m.position}</p>}
      <p className="mcard-area">{m.area ?? m.department}</p>
      <MemberLinks m={m} />
    </article>
  );
}

export function MemberLinks({ m }: { m: Member }) {
  if (!m.instagram && !m.linkedin) return null;
  return (
        <p className="mcard-links">
          {m.instagram && (
            <a href={m.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on Instagram`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.3" cy="6.7" r="1" className="fill" />
              </svg>
            </a>
          )}
          {m.linkedin && (
            <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M8 10.5V17M8 7.5v.01M11.5 17v-6.5M11.5 13.2c0-1.6 1-2.7 2.4-2.7s2.1 1 2.1 2.7V17" />
              </svg>
            </a>
          )}
        </p>
  );
}
