// Where a scroll box fades its edges (fading-scroll.tsx): each edge while more
// of its content is past it.

/** The edges that a scroll box fades. */
export interface EdgeFades {
  readonly top: boolean;
  readonly bottom: boolean;
}

/**
 * What decides the fades, in pixels: how far the box is scrolled, how tall its
 * content is, and how tall the box shows it.
 */
export interface ScrollPlace {
  readonly scrollTop: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
}

// How near an edge a scroll still counts as at it, in pixels, since the
// browser scrolls by fractions of a pixel.
const EDGE_SLACK = 1;

/** No fade at either edge. */
export const NO_FADES: EdgeFades = { top: false, bottom: false };

/**
 * The fades of a scroll box at a place: at its top while some content is above
 * what it shows, at its bottom while some is below.
 *
 * @param place Where the box is scrolled, and its sizes.
 * @returns The fades.
 */
export function edgeFadesOf(place: ScrollPlace): EdgeFades {
  return {
    top: place.scrollTop > EDGE_SLACK,
    bottom: place.scrollTop + place.clientHeight < place.scrollHeight - EDGE_SLACK,
  };
}

/**
 * Whether two fades are the same.
 *
 * @param fades The fades.
 * @param other The fades to compare them with.
 * @returns Whether they fade the same edges.
 */
export function isSameFades(fades: EdgeFades, other: EdgeFades): boolean {
  return fades.top === other.top && fades.bottom === other.bottom;
}
