// Background course/start-level refreshes must not replace a live adventure.
// Explicit exit and switching to another course still render Today normally.
export function hasActiveWindward(core, host) {
  return core.activeCourse === 'en' && host?.querySelector('.windward-game[data-session-active="true"]') != null;
}
