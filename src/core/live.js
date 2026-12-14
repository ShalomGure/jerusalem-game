// Links between modules that need each other in both directions.
// A module that is used by a module loaded *before* it, or whose variables are changed
// from other modules, publishes them here with expose(); the others read and write them
// as live.name. Everything else uses ordinary import/export.
export const live = {};
export function expose(o) { Object.defineProperties(live, Object.getOwnPropertyDescriptors(o)) }
