/* ============================================================================
   PROJECT REELS
   ----------------------------------------------------------------------------
   Our own videos, shown in the Projects section on Home and About Us.
   To change one: put the MP4 and a 9:16 WebP cover in public/media/reels under
   NEW file names (the old ones stay cached) and edit the entry here. The Arabic
   text is in ar.ts under the same id.
   ========================================================================== */

export type Project = {
  id: string;
  title: string;
  scope: string;
  video: string;
  cover: string;
  alt: string;
};

export const projects: Project[] = [
  {
    id: "sharjah-office",
    title: "New office in Sharjah",
    scope: "Smart Film on every glass wall",
    video: "/media/reels/sharjah-office.mp4",
    cover: "/media/reels/sharjah-office.webp",
    alt: "Sharjah office with Smart Film partitions in the clear state and an Al Ghazi team member at reception",
  },
  {
    id: "team",
    title: "A day with our team",
    scope: "Measuring, cutting and fitting",
    video: "/media/reels/team.mp4",
    cover: "/media/reels/team.webp",
    alt: "Two Al Ghazi installers applying film to a window",
  },
  {
    id: "car-tint",
    title: "Car window tinting",
    scope: "Computer cut, fitted by hand",
    video: "/media/reels/car-tint-en.mp4",
    cover: "/media/reels/car-tint.webp",
    alt: "Al Ghazi installer placing tint film on a car window",
  },
];
