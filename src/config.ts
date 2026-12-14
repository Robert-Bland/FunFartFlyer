// Every tuning number for the game lives here, so feel can be tweaked without
// hunting through code. Distances are in "world units": the game world is always
// WORLD_WIDTH x WORLD_HEIGHT units and gets scaled to fit each screen, so a
// unit is roughly one CSS pixel on a typical phone. Times are in seconds.

// ---- World ----

/** Width of the playable world. Every phone sees exactly this much level. */
export const WORLD_WIDTH = 360;
/** Height of the playable world, from the ceiling (y = 0) down to the bottom. */
export const WORLD_HEIGHT = 640;
/** How tall the ground strip is. The character dies when touching its top edge. */
export const GROUND_HEIGHT = 90;
/** The y position of the ground's top edge (y grows downward on a canvas). */
export const GROUND_Y = WORLD_HEIGHT - GROUND_HEIGHT;

// ---- Character ----

/** How far from the left edge the character flies. It never moves sideways. */
export const PLAYER_X = 110;
/** Where the character bobs before the first flap (roughly mid-sky). */
export const PLAYER_START_Y = 260;
/** Radius of the character's round head as drawn. */
export const PLAYER_RADIUS = 24;
/**
 * Hitbox size as a fraction of the drawn size. Smaller than 1 so a near miss
 * feels lucky instead of unfair: you only "touch" something when it's clearly
 * overlapping the character.
 */
export const HITBOX_SCALE = 0.75;

// ---- Physics ----

/** Downward pull, in units per second per second. Higher = falls faster. */
export const GRAVITY = 1500;
/**
 * Upward speed set by each fart, in units per second (negative = up).
 * A flap *sets* the speed rather than adding to it, so every tap gives the same
 * hop no matter how fast you were falling. That's what makes it predictable.
 */
export const FLAP_VELOCITY = -430;
/** Fastest the character can fall, so long drops stay catchable. */
export const MAX_FALL_SPEED = 650;
/** How much the character tilts with its speed (radians per unit/second). */
export const TILT_PER_SPEED = 0.0012;
/** Most the character can tilt nose-down or nose-up, in radians. */
export const MAX_TILT = 0.5;

// ---- Ready screen bobbing ----

/** How far up and down the character bobs while waiting for the first flap. */
export const BOB_HEIGHT = 10;
/** Bobs per second. */
export const BOB_SPEED = 1.2;

// ---- Scrolling ----

/** How fast the ground moves left, in units per second. */
export const SCROLL_SPEED = 130;
/** Clouds move slower than the ground, which makes them look far away. */
export const CLOUD_SPEED_FACTOR = 0.25;
/** Hills sit between clouds and ground in distance, so a speed in between. */
export const HILL_SPEED_FACTOR = 0.5;

// ---- Game flow ----

/**
 * After a crash, taps are ignored for this long. Kids tap fast, and without this
 * a tap meant for flying would instantly restart and they'd miss the game over.
 */
export const RESTART_DELAY = 0.7;
/** How long the "squeeze" pose lasts after each fart (used more in slice 5). */
export const FLAP_POSE_TIME = 0.5;

// ---- Engine ----

/**
 * Physics runs this many times per second, no matter the screen's refresh rate,
 * so the game plays the same on 60Hz and 120Hz phones.
 */
export const PHYSICS_STEPS_PER_SECOND = 120;
/**
 * If a frame takes longer than this (the phone hiccupped), pretend it didn't,
 * instead of running a huge burst of physics that could teleport the character.
 */
export const MAX_FRAME_TIME = 0.25;
