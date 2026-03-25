export const POST_LANES = ['poem', 'story', 'lyrics'];
export const DEFAULT_POST_LANE = 'poem';

export const isValidPostLane = (lane) => POST_LANES.includes(lane);
