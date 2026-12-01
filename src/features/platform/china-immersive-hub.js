// Unified China Immersive Hub (`china-immersive-hub` tab):
// Clean 3-tab switcher housing:
// 1) 📕 ฟีดโซเชียลจีนจำลอง "เสี่ยวหงชู" (Xiaohongshu 小红书 Feed & AI Creator Replies)
// 2) 🧩 เครื่องสแกนผ่าตัดตัวจีนแบบ LEGO (Hanzi X-Ray & Radical Fusion Forge)
// 3) 🀄 เกมไพ่นกกระจอกผสมคำจีน (Hanzi Mahjong Tile Fusion)

import { renderXiaohongshuFeed } from './xiaohongshu-feed.js';
import { renderHanziXrayStudio } from './hanzi-xray.js';
import { renderHanziMahjongGame } from './hanzi-mahjong.js';

let activeImmersiveTab = 'xhs'; // 'xhs' | 'xray' | 'mahjong'

export function renderChinaImmersiveHub(core, host) {
  let subCleanup = null;

  function runCleanup() {
    if (subCleanup) {
      try { subCleanup.stop?.(); } catch (_) {}
      subCleanup = null;
    }
  }

  function render() {
    if (window.__nihaoOpenImmersiveSub) {
      activeImmersiveTab = window.__nihaoOpenImmersiveSub;
      window.__nihaoOpenImmersiveSub = null;
    }
    runCleanup();

    host.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="ux-hub-tabs" role="tablist" aria-label="โลกโซเชียลจีน ผ่าตัวจีน และไพ่นกกระจอก">
          <button type="button" class="m1-pill ${activeImmersiveTab === 'xhs' ? 'active' : ''}" data-im-tab="xhs">📕 เสี่ยวหงชู 小红书</button>
          <button type="button" class="m1-pill ${activeImmersiveTab === 'xray' ? 'active' : ''}" data-im-tab="xray">🧩 ผ่าตัวจีน LEGO X-Ray</button>
          <button type="button" class="m1-pill ${activeImmersiveTab === 'mahjong' ? 'active' : ''}" data-im-tab="mahjong">🀄 ไพ่นกกระจอกผสมคำ</button>
        </div>
        <div id="china-immersive-stage"></div>
      </div>
    `;

    const stage = host.querySelector('#china-immersive-stage');
    if (activeImmersiveTab === 'xhs') {
      subCleanup = renderXiaohongshuFeed(core, stage);
    } else if (activeImmersiveTab === 'xray') {
      renderHanziXrayStudio(core, stage);
    } else {
      subCleanup = renderHanziMahjongGame(core, stage);
    }

    host.querySelectorAll('[data-im-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeImmersiveTab = b.dataset.imTab || 'xhs';
        render();
      });
    });
  }

  render();
}
