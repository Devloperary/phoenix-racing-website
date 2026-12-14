"use client";

// The current team. A full-width band puts Ashwath in the middle and the departments on an
// orbit round it; picking one narrows the member grid below and says what that department does.
// The "All members" button under the car brings everyone back. On phones the orbit becomes a
// circle with short labels under each icon, and the description sits below it.
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { Users } from "lucide-react";
import MemberCard from "@/components/MemberCard";
import type { Member } from "@/lib/crew";
import { deptIcon, deptSlug } from "@/lib/deptIcons";

const ALL = "All";
const noSubscribe = () => () => {}; // the address doesn't change while the page is open
const PHONE = 760; // below this width the orbit is a circle with labels under the icons
const rank = (m: Member) => (m.position ? 0 : 1); // people holding a position first

export default function CrewGrid({
  members,
  departments,
  head,
}: {
  members: Member[];
  departments: { name: string; what: string }[];
  head: ReactNode;
}) {
  // a link like /crew?dept=brakes (from the home page) opens with that department picked, until one is chosen here
  const search = useSyncExternalStore(noSubscribe, () => location.search, () => "");
  const fromLink = useMemo(() => {
    const want = new URLSearchParams(search).get("dept");
    return departments.find((x) => deptSlug(x.name) === want)?.name ?? null;
  }, [search, departments]);
  const [chosen, setDept] = useState<string | null>(null);
  const dept = chosen ?? fromLink ?? ALL;
  const [hot, setHot] = useState<string | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const orbit = useRef<HTMLDivElement>(null);

  const phone = size ? size.w < PHONE : false;
  // orbit radii, % of the orbit's width and height; narrower screens pull them in so labels fit
  const RX = phone ? 37 : size && size.w < 1200 ? 31 : 36;
  const RY = phone ? 37 : 39;
  const INNER = phone ? 0.68 : 0.6; // spokes start here, clear of the car and the text

  // only departments that have someone in them; the first sits at the top
  const depts = departments.filter((d) =>
    members.some((m) => m.department === d.name),
  );
  const nodes = depts.map((d, i) => {
    const a = -Math.PI / 2 + (i / depts.length) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const side = phone
      ? "b"
      : c > 0.2
        ? "r"
        : c < -0.2
          ? "l"
          : s < 0
            ? "t"
            : "b";
    return {
      ...d,
      c,
      s,
      x: 50 + RX * c,
      y: 50 + RY * s,
      side,
      count: members.filter((m) => m.department === d.name).length,
    };
  });


  useEffect(() => {
    const el = orbit.current;
    if (!el) return;
    // the orbit draws itself once, when it scrolls into view
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    // lines are drawn in real pixels so strokes stay even and the spokes can draw out
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);
  const px = (x: number) => ((size?.w ?? 0) * x) / 100;
  const py = (y: number) => ((size?.h ?? 0) * y) / 100;

  const shown = members
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => dept === ALL || m.department === dept)
    .sort((a, b) => rank(a.m) - rank(b.m) || a.i - b.i)
    .map(({ m }) => m);
  const picked = nodes.find((n) => n.name === dept);

  const panel = (
    <div className="dw-panel" aria-live="polite">
      {picked ? (
        <>
          <h3>{picked.name}</h3>
          <p>{picked.what}</p>
          <p className="dw-meta">
            {picked.count} {picked.count === 1 ? "member" : "members"}
          </p>
        </>
      ) : (
        <>
          <h3>One car, {nodes.length} departments</h3>
          <p>
            {members.length} students, each owning a real part of Ashwath. Pick
            a department to see what it builds and who is in it.
          </p>
        </>
      )}
    </div>
  );

  return (
    <>
      <div className="dw">
        <div className="wrap dw-head">{head}</div>

        <div
          className={`dw-orbit${phone ? " is-phone" : ""}`}
          ref={orbit}
          role="group"
          aria-label="Show a department"
        >
          {size && (
            <svg
              className="dw-lines"
              viewBox={`0 0 ${size.w} ${size.h}`}
              aria-hidden="true"
            >
              <ellipse
                className="dw-ring dw-ring-out"
                cx={px(50)}
                cy={py(50)}
                rx={px(RX * 1.16)}
                ry={py(RY * 1.16)}
              />
              <ellipse
                className="dw-ring dw-ring-mid"
                cx={px(50)}
                cy={py(50)}
                rx={px(RX)}
                ry={py(RY)}
                pathLength={1}
              />
              <ellipse
                className="dw-ring dw-ring-in"
                cx={px(50)}
                cy={py(50)}
                rx={px(RX * INNER)}
                ry={py(RY * INNER)}
              />
              {nodes.map((n, i) => (
                <line
                  key={n.name}
                  x1={px(50 + RX * INNER * n.c)}
                  y1={py(50 + RY * INNER * n.s)}
                  x2={px(n.x)}
                  y2={py(n.y)}
                  pathLength={1}
                  style={{ "--i": i } as CSSProperties}
                  className={
                    n.name === dept
                      ? "is-on"
                      : n.name === hot
                        ? "is-hot"
                        : undefined
                  }
                />
              ))}
            </svg>
          )}

          <div className="dw-core">
            <Image
              className="dw-car"
              src="/images/ashwath-side.webp"
              alt="Ashwath, the car the whole team builds"
              width={1182}
              height={533}
              sizes="(max-width: 760px) 40vw, 30vw"
            />
            <button
              type="button"
              className="dw-all"
              aria-pressed={dept === ALL}
              onClick={() => setDept(ALL)}
            >
              <Users size={16} strokeWidth={1.8} aria-hidden="true" />
              All members <em>{members.length}</em>
            </button>
            {!phone && panel}
          </div>

          {nodes.map((n, i) => {
            const Icon = deptIcon(n.name);
            return (
              <button
                key={n.name}
                type="button"
                className={`dw-node dw-${n.side}`}
                style={
                  { left: `${n.x}%`, top: `${n.y}%`, "--i": i } as CSSProperties
                }
                aria-pressed={dept === n.name}
                aria-label={`${n.name}, ${n.count} ${n.count === 1 ? "member" : "members"}`}
                onClick={() => setDept(n.name)}
                onPointerEnter={() => setHot(n.name)}
                onPointerLeave={() => setHot(null)}
                onFocus={() => setHot(n.name)}
                onBlur={() => setHot(null)}
              >
                <span className="dw-icon">
                  <Icon
                    size={phone ? 18 : 24}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </span>
                <span className="dw-label" aria-hidden="true">
                  {n.name} <em>{n.count}</em>
                </span>
              </button>
            );
          })}
        </div>

        {phone && <div className="wrap">{panel}</div>}
      </div>

      <div className="wrap">
        <div className="mgrid" key={dept}>
          {shown.map((m) => (
            <MemberCard key={m.name} m={m} />
          ))}
        </div>
      </div>
    </>
  );
}
