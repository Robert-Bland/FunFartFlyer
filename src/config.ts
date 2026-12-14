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
/**
 * How fast the tilt can change, in radians per second. Tilting gradually (not
 * snapping) matters for fairness: the body hitbox swings with the tilt, and a
 * sudden swing on a fart could push the body into the grass and end the run.
 */
export const TILT_SPEED = 5;

// ---- Ready screen bobbing ----

/** How far up and down the character bobs while waiting for the first flap. */
export const BOB_HEIGHT = 10;
/** Bobs per second. */
export const BOB_SPEED = 1.2;

/**
 * A second, smaller hitbox for the shirt and shorts, so the body can't slide
 * through a toilet. Given relative to the head center, in head radii, before
 * tilting. The legs and shoes have no hitbox: grazing with feet is a lucky miss.
 */
export const BODY_HITBOX_OFFSET_X = -0.75;
export const BODY_HITBOX_OFFSET_Y = 0.85;
export const BODY_HITBOX_RADIUS = 0.42;

// ---- Difficulty (gets harder with each obstacle cleared) ----
// Difficulty follows obstacles cleared, not the score, so beans are a pure
// reward: grabbing them never makes the game harder.

/** Scroll speed at the start of a run, in units per second. */
export const START_SPEED = 130;
/** Extra speed for each obstacle cleared. */
export const SPEED_PER_OBSTACLE = 3.7;
/**
 * Speed never goes above this, so the game stays playable. With the numbers
 * above, top speed arrives after about 60 obstacles: (350 - 130) / 3.7 = 59.5.
 * With beans that's up to about 140 points (if you grab every bean).
 */
export const MAX_SPEED = 350;

/** Height of the gap between toilet paper and water at the start of a run. */
export const START_GAP = 190;
/** How much the gap shrinks for each obstacle cleared. */
export const GAP_PER_OBSTACLE = 1.5;
/** The gap never gets smaller than this. (The head hitbox is 36 units tall.) */
export const MIN_GAP = 140;

// ---- Obstacles ----

/**
 * Distance between one obstacle and the next at normal speeds. Up to speed ~220
 * this stays fixed, so going faster means obstacles come more often.
 */
export const OBSTACLE_SPACING = 230;
/**
 * At high speed, obstacles are spaced out so at least this many seconds pass
 * between them. Without it, top speed leaves too little time to drop to a much
 * lower gap, and the game would become impossible. Kicks in above speed ~220.
 */
export const MIN_SECONDS_BETWEEN_OBSTACLES = 1.05;
/**
 * How far ahead of the character the first obstacle appears when a run starts.
 * At the starting speed this is about 4 seconds of warm-up flying.
 */
export const FIRST_OBSTACLE_DISTANCE = 520;
/**
 * The biggest change in gap height from one obstacle to the next, so you're
 * never asked to climb or drop farther than you can in time.
 */
export const MAX_GAP_SHIFT = 150;
/** The gap's top edge stays at least this far below the ceiling. */
export const MIN_PAPER_LENGTH = 70;
/** At least this much water shows between the toilet and the gap. */
export const MIN_WATER_HEIGHT = 30;
/** Units shaved off every side of obstacle hitboxes, for fair near misses. */
export const OBSTACLE_HITBOX_INSET = 4;

/** Toilet size (front view), sitting on the grass. */
export const TOILET_WIDTH = 64;
export const TOILET_HEIGHT = 58;
/** Height of the bowl rim above the grass, where the water comes out. */
export const TOILET_RIM_HEIGHT = 44;
/** Width of the water column spouting out of the toilet. */
export const WATER_WIDTH = 30;
/** Width of the hanging toilet paper sheet. */
export const PAPER_WIDTH = 40;

// ---- Beans ----

/** Points for a regular bean. */
export const BEAN_POINTS = 2;
/** Points for a golden bean. */
export const GOLDEN_BEAN_POINTS = 5;
/** Chance (0 to 1) that an obstacle comes with a bean. */
export const BEAN_CHANCE = 0.6;
/** Chance that a bean is golden instead of regular. */
export const GOLDEN_BEAN_CHANCE = 0.1;
/**
 * Chance that a regular bean sits halfway between two obstacles (at a height
 * between their gaps) instead of inside a gap. Golden beans are always in a gap.
 */
export const BEAN_BETWEEN_CHANCE = 0.3;
/**
 * Beans in a gap stay at least this far from the gap's top and bottom edges,
 * so grabbing one never forces you into the paper or the water.
 */
export const BEAN_EDGE_MARGIN = 40;
/**
 * Regular beans sit near the middle of the gap: at most this fraction of the
 * allowed range away from the center. Golden beans sit further out (riskier,
 * but always inside the safe range).
 */
export const REGULAR_BEAN_SPREAD = 0.4;
/** Drawn size of a bean (half its width). */
export const BEAN_RADIUS = 11;
/**
 * Pickup reach. Bigger than the drawing on purpose (the opposite of obstacles):
 * grazing a bean should still count, so near misses feel lucky.
 */
export const BEAN_PICKUP_RADIUS = 17;
/** How long the floating "+2" / "+5" stays on screen, in seconds. */
export const POPUP_TIME = 0.8;

// ---- Fart clouds ----

/** Fewest and most cloud puffs per fart. */
export const PUFFS_MIN = 5;
export const PUFFS_MAX = 7;
/** How long a puff lasts before it has faded away, in seconds. */
export const PUFF_LIFETIME = 0.55;
/** Puff size when it appears and when it's gone. */
export const PUFF_START_RADIUS = 7;
export const PUFF_END_RADIUS = 18;
/** How fast puffs shoot backward out of the shorts, in units per second. */
export const PUFF_SPEED = 90;
/** Soft cartoon colors: mint and white. Silly, never gross. */
export const PUFF_COLORS = ['#dff7d8', '#ffffff', '#c8efd6', '#eefbe9'];

// ---- Sound ----

/** Overall loudness, from 0 (silent) to 1 (full). */
export const SOUND_VOLUME = 0.8;
/** How many different generated fart sounds to make. */
export const FART_VARIANT_COUNT = 10;

// ---- Faces ----

/** Most faces a player can save. */
export const MAX_FACES = 8;
/** Longest face name, in characters. */
export const MAX_FACE_NAME_LENGTH = 12;
/** Saved face images are this many pixels square. */
export const FACE_IMAGE_SIZE = 256;
/** JPEG quality for saved faces (0 to 1). 0.85 keeps them around 20 KB. */
export const FACE_IMAGE_QUALITY = 0.85;
/**
 * Photos bigger than this (longest side, in pixels) are shrunk before
 * cropping, so dragging stays smooth on phones.
 */
export const CROP_WORKING_SIZE = 1600;
/** How far in the crop can zoom, as a multiple of the starting zoom. */
export const CROP_MAX_ZOOM = 6;
/**
 * Where the eyes and mouth sit on a face, in head radii from the center. The
 * crop screen shows a guide at these spots, and the squeeze cartoon is drawn
 * at the same spots, so lining your face up with the guide makes them match.
 */
export const FACE_EYE_Y = -0.15;
export const FACE_EYE_X = 0.36;
export const FACE_MOUTH_Y = 0.45;
export const FACE_MOUTH_WIDTH = 0.55;

// ---- Scrolling ----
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
/** How long the "squeeze" pose lasts after each fart (also used by photo faces in slice 5). */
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
