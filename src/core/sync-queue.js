const KEY = 'nihao-sync-queue-v1';

function readQueue() {
  try { const value = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
}
function writeQueue(queue) {
  try { localStorage.setItem(KEY, JSON.stringify(queue.slice(-3))); } catch { /* ignore quota errors */ }
}

export function createProgressSyncQueue() {
  return {
    enqueue(progress) {
      const queue = readQueue();
      queue.push({ queuedAt: new Date().toISOString(), progress });
      writeQueue(queue);
    },
    clear() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } },
    pending() { return readQueue().length; },
    latest() { const queue = readQueue(); return queue[queue.length - 1]?.progress || null; }
  };
}
