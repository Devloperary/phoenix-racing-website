# Phoenix Racing Electric website

The website of Phoenix Racing Electric, the Formula Student electric team of SVNIT Surat, and its car Ashwath.
Built with Next.js 16, React 19 and GSAP.

## Run it

```bash
npm install          # once, and after package.json changes
npm run dev          # work on it at http://localhost:3000
npm run build        # check that it builds
npm run start        # serve the built site
npm run lint         # check the code for mistakes
npm test             # look at every page in a browser (see tests/pages.mjs for the two steps before it)
```

## Where things are

| To change | Edit |
| --- | --- |
| Crew members, photos, links | `lib/crew.ts` (photos go in `public/images/crew/`, 600 × 750) |
| Departments | `lib/site.ts` → `departments` |
| Team email, Instagram, LinkedIn | `lib/site.ts` → `contact` |
| Honours, faculty advisors, partners, page text | `lib/pages.ts` |
| Ashwath page (systems, specs) | `lib/ashwath.ts` |
| 3D car and battery pack (Ashwath page), turning car (Garage) | words: `lib/story3d.ts`; scenes: `components/story3d/`; models: `public/models/` |
| Garage: earlier cars, Tadit | `lib/garage.ts` |
| Loading screens | front page: `components/Preloader.tsx`; other pages: `components/PageLoader.tsx`, `lib/loading.ts` |
| CAD drawings on the Ashwath page | `lib/drivetrain.ts`, `lib/tsac.ts`, `public/blueprint/` |
| Pages | `app/<page>/page.tsx` |
| Building blocks of the pages | `components/` |
| Styles | `app/styles/` — one file per part of the site, loaded in order by `app/globals.css` |

## Rules of the house

- Call the current car **Ashwath**.
- Images live in `public/`. Use `.webp` and keep them small; Next.js resizes them for each screen.
- Keep the order of the style files in `app/globals.css`: later files can override earlier ones.
- Run `npm run lint` and `npm run build` before pushing.
- GitHub checks every push by itself (`.github/workflows/check.yml`): look for the green tick or red cross next to it.
  The site still goes live when a check fails, so fix a red cross soon.

## Good to know

- The front page's opening plays once per visitor. To see it again, open `/?intro`.
- Visitors' browsers keep photos and 3D files for a day, so someone who was here today may see a replaced photo a day later.
- The browser may only load things from this site (`next.config.mjs`). To embed something from elsewhere, such as a
  YouTube video or a map, add its address to the policy there first.

## Not in this repository

CAD files (STEP, SolidWorks), original photos and other source material stay in `assets/` on the team PC,
and are listed in `.gitignore`.

## Going live

The sitemap and link previews use the site's address on Vercel by themselves. When you host it elsewhere, set `SITE_URL`
(for example `https://phoenixracing.in`) in the hosting settings. See `lib/url.ts`.
