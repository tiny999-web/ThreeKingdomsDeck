"use strict";

/* ---------- Data ---------- */
const CARD_DATABASE = {
  thrust: { name: "突刺", cost: 1, type: "attack", text: "造成 6 点伤害。", attack: 6 },
  slash: { name: "挥砍", cost: 1, type: "attack", text: "造成 4 点伤害，获得 2 点格挡。", attack: 4, block: 2 },
  assault: { name: "强袭", cost: 2, type: "attack", text: "造成 12 点伤害。", attack: 12 },
  longdan: { name: "龙胆", cost: 1, type: "attack", text: "造成 4 点伤害，抽 1 张牌。", attack: 4, draw: 1 },
  qitan: { name: "七探", cost: 2, type: "attack", text: "造成 8 点伤害，抽 1 张牌。", attack: 8, draw: 1 },
  tiebi: { name: "铁壁", cost: 1, type: "skill", text: "获得 5 点格挡。", block: 5 },
  tongqiang: { name: "铜墙", cost: 2, type: "skill", text: "获得 11 点格挡。", block: 11 },
  jianshou: { name: "坚守", cost: 1, type: "skill", text: "获得 4 点格挡，抽 1 张牌。", block: 4, draw: 1 },
  xuenu: { name: "血怒", cost: 0, type: "attack", text: "造成 7 点伤害，失去 2 点生命。", attack: 7, selfDamage: 2 },
  lianji: { name: "连击", cost: 2, type: "attack", text: "造成 5 点伤害，共 2 次。", attack: 5, hits: 2 },
  weishe: { name: "威慑", cost: 1, type: "skill", text: "获得 4 点格挡，造成 3 点伤害。", block: 4, attack: 3 },
  pojun: { name: "破军", cost: 3, type: "attack", text: "造成 18 点伤害。", attack: 18 },
  yangqi: { name: "养气", cost: 0, type: "skill", text: "抽 2 张牌。", draw: 2 },
  fanji: { name: "反击", cost: 2, type: "skill", text: "获得 8 点格挡，造成 6 点伤害。", block: 8, attack: 6 },
  danqi: { name: "单骑", cost: 1, type: "attack", text: "造成 5 点伤害，获得 3 点格挡。", attack: 5, block: 3 },
};

const STARTER_DECK = [
  "thrust", "thrust", "thrust", "thrust",
  "slash", "slash",
  "tiebi", "tiebi", "tiebi",
  "jianshou",
];

const REWARD_POOL = [
  "assault", "longdan", "qitan", "tongqiang", "xuenu",
  "lianji", "weishe", "pojun", "yangqi", "fanji", "danqi",
];

const SPECIAL_CARD_DATABASE = {
  qinglong: { name: "青龙偃月", cost: 2, type: "attack", text: "造成 16 点伤害，抽 1 张牌。", attack: 16, draw: 1, price: 55 },
  huolin: { name: "火燎连营", cost: 2, type: "attack", text: "造成 12 点伤害，共 2 次。", attack: 12, hits: 2, price: 85 },
  tianyin: { name: "天音守阵", cost: 2, type: "skill", text: "获得 14 点格挡，抽 1 张牌。", block: 14, draw: 1, price: 65 },
  xiuluo: { name: "修罗破阵", cost: 3, type: "attack", text: "造成 26 点伤害。", attack: 26, price: 105 },
  shensu: { name: "神速突袭", cost: 1, type: "attack", text: "造成 8 点伤害，抽 1 张牌。", attack: 8, draw: 1, price: 75 },
  fuyuan: { name: "复原军策", cost: 1, type: "skill", text: "恢复 8 点生命。", heal: 8, price: 60 },
  lianhuan: { name: "连环军令", cost: 1, type: "skill", text: "抽 2 张牌。", draw: 2, price: 65 },
  jinnang: { name: "锦囊妙计", cost: 2, type: "skill", text: "抽 3 张牌。", draw: 3, price: 95 },
  kuobian: { name: "扩编军令", cost: 1, type: "skill", text: "本局手牌上限 +1，随后离开本局牌组。", handSizeBonus: 1, consumeOnPlay: true, price: 70 },
};

const TIER_BOSSES = [
  "黄巾先锋", "西凉骑督", "虎牢校尉", "宛城守将", "徐州车骑",
  "官渡前锋", "白马义从", "荆南洞主", "江东水督", "汉中护军",
  "陇右铁骑", "北地都尉", "合肥守将", "樊城都督", "祁山前锋",
  "渭南精骑", "寿春骁将", "成都卫率", "长安武卫", "乱世霸主",
];
const NORMAL_ENEMIES = ["黄巾兵", "游骑兵", "刀盾手", "长枪兵", "弓队长"];

const MAX_HP = 50;
const MAX_ENERGY = 3;
const HAND_SIZE = 5;
const MAX_HAND_SIZE = 10;
const TOTAL_LEVELS = 100;
const LEVELS_PER_TIER = 5;
const SAVE_SCHEMA_VERSION = 3;
const SAVE_INTEGRITY_KEY = "{{SECRET_v8r4xn72}}";
const BOSS_REWARD_PICKS = 2;
const META_STORAGE_KEY = "three-kingdoms-deck-meta-v1";
const IAP_STORAGE_KEY = "{{SECRET_p9a7fe32}}";
const OPERATOR_AUDIT_KEY = "{{SECRET_wk2u9b0c}}";
const OPERATOR_ACCESS_CODE = "{{SECRET_q7b4mz18}}";

const GOLD_PRODUCTS = [
  { productId: "gold-small", name: "军资 60", priceText: "¥6", gold: 60, bonusGold: 0 },
  { productId: "gold-medium", name: "军资 300", priceText: "¥30", gold: 300, bonusGold: 30 },
  { productId: "gold-large", name: "军资 1000", priceText: "¥98", gold: 1000, bonusGold: 150 },
];
const CONFIG = {
  paymentVerificationUrl: "",
};

function makeLevel(level) {
  const tier = Math.ceil(level / LEVELS_PER_TIER);
  const isBoss = level % LEVELS_PER_TIER === 0;
  const attackScale = 4 + level * 0.17 + tier * 0.25;
  const hp = Math.round((16 + level * 1.75 + tier * 3) * (isBoss ? 1.35 : 1));
  const scaleMove = (move) => {
    const scaled = {};
    if (move.attack) scaled.attack = Math.round(move.attack * (attackScale / 6) * (isBoss ? 1.15 : 1));
    if (move.block) scaled.block = Math.round(move.block * (attackScale / 7));
    return scaled;
  };
  const patterns = [
    [{ attack: 6 }, { attack: 5, block: 2 }, { attack: 7 }],
    [{ attack: 7 }, { attack: 5, block: 3 }, { attack: 8 }],
    [{ attack: 6, block: 2 }, { attack: 8 }, { attack: 5, block: 3 }],
  ];
  const name = isBoss ? TIER_BOSSES[(tier - 1) % TIER_BOSSES.length] : NORMAL_ENEMIES[level % NORMAL_ENEMIES.length];
  return { level, tier, isBoss, name, hp, moves: patterns[(level - 1) % patterns.length].map(scaleMove) };
}

const LEVELS = Array.from({ length: TOTAL_LEVELS }, (_, index) => makeLevel(index + 1));

/* ---------- Meta progression ---------- */
let meta = loadMeta();

function defaultMeta() {
  return { gold: 0, ownedSpecials: [] };
}

function canonicalSaveText(value) {
  return JSON.stringify(value, Object.keys(value).sort());
}

function localIntegrityCode(value) {
  const text = `${SAVE_INTEGRITY_KEY}:${canonicalSaveText(value)}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a-${(hash >>> 0).toString(16)}`;
}

function normalizeMeta(value) {
  const source = value && typeof value === "object" ? value : {};
  const gold = Number.isFinite(source.gold) ? Math.min(Math.max(0, Math.floor(source.gold)), 1000000) : 0;
  const ownedSpecials = Array.isArray(source.ownedSpecials)
    ? [...new Set(source.ownedSpecials.filter((id) => typeof id === "string" && id in SPECIAL_CARD_DATABASE))]
    : [];
  return { gold, ownedSpecials };
}

function loadMeta() {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return defaultMeta();
    const parsed = JSON.parse(raw);
    if (parsed && parsed.schemaVersion === SAVE_SCHEMA_VERSION && parsed.payload && parsed.integrity === localIntegrityCode(parsed.payload)) {
      return normalizeMeta(parsed.payload);
    }
    return normalizeMeta(parsed);
  } catch {
    return defaultMeta();
  }
}

function loadIapTransactions() {
  try {
    const raw = localStorage.getItem(IAP_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === "object") : [];
  } catch {
    return [];
  }
}

function saveMeta() {
  try {
    const safeMeta = normalizeMeta(meta);
    const envelope = {
      schemaVersion: SAVE_SCHEMA_VERSION,
      payload: safeMeta,
      integrity: localIntegrityCode(safeMeta),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    /* Keep gameplay playable in private browsing. */
  }
}

/* ---------- State ---------- */
let state = null;
let iapTransactions = loadIapTransactions();
let operatorAudit = loadOperatorAudit();

function uniqueProductId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function startGoldPurchase(productId) {
  const product = GOLD_PRODUCTS.find((item) => item.productId === productId);
  if (!product) return;
  showPurchaseDialog(product);
}

function showPurchaseDialog(product) {
  const transactionId = uniqueProductId("pending");
  showOverlay(`
    <div class="overlay-title">${product.name}</div>
    <div class="overlay-sub">确认支付 <strong>${product.priceText}</strong>，将获得 ${product.gold + product.bonusGold} 金币${product.bonusGold ? `（含赠 ${product.bonusGold}）` : ""}。</div>
    <div class="commerce-form">
      <label for="purchase-endpoint">验证地址</label>
      <input id="purchase-endpoint" type="url" placeholder="https://server.example.com/verify-purchase" value="${CONFIG.paymentVerificationUrl || ""}">
      <label for="purchase-token">平台购买凭证</label>
      <input id="purchase-token" type="text" placeholder="App Store / Google Play 回传 token">
      <p class="commerce-note">本地原型不会伪造支付结果；只有已验证 token 才发放金币。</p>
      <div class="commerce-actions">
        <button id="purchase-cancel" class="btn-action skip">取消</button>
        <button id="purchase-confirm" class="btn-action" disabled>验证并发放</button>
      </div>
    </div>`);
  const tokenInput = $("purchase-token");
  const confirmButton = $("purchase-confirm");
  tokenInput.addEventListener("input", () => {
    confirmButton.disabled = tokenInput.value.trim().length === 0;
  });
  $("purchase-cancel").addEventListener("click", openCommerce);
  confirmButton.addEventListener("click", async () => {
    confirmButton.disabled = true;
    confirmButton.textContent = "验证中…";
    const result = await completeGoldPurchase(product, tokenInput.value.trim(), transactionId, $("purchase-endpoint").value.trim());
    confirmButton.textContent = result.message;
    if (result.status === "granted") {
      confirmButton.textContent = "已发放";
      setTimeout(openCommerce, 800);
    } else {
      confirmButton.disabled = false;
    }
  });
}

async function completeGoldPurchase(product, purchaseToken, transactionId, endpoint) {
  const before = meta.gold;
  if (!endpoint) return { status: "failed", message: "未配置验证地址" };
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.productId, purchaseToken, transactionId }),
    });
    if (!response.ok) return { status: "failed", message: `验证失败 ${response.status}` };
    const payload = await response.json();
    if (!payload || payload.valid !== true || payload.grantedGold !== product.gold + product.bonusGold) {
      return { status: "failed", message: "服务端拒绝" };
    }
    if (iapTransactions.some((transaction) => transaction.platformTransactionId === payload.platformTransactionId)) {
      return { status: "duplicate", message: "凭证已发放" };
    }
    const platformTransactionId = String(payload.platformTransactionId || transactionId);
    iapTransactions.push({
      productId: product.productId,
      platformTransactionId,
      grantedGold: product.gold + product.bonusGold,
      grantedAt: new Date().toISOString(),
    });
    meta.gold += product.gold + product.bonusGold;
    saveMeta();
    try {
      localStorage.setItem(IAP_STORAGE_KEY, JSON.stringify(iapTransactions));
    } catch { /* keep entitlement in memory if storage is full or blocked */ }
    logSystem(`支付验证成功，获得 ${product.gold + product.bonusGold} 金币。`);
    render();
    return { status: "granted", message: "已发放", before, granted: product.gold + product.bonusGold };
  } catch {
    return { status: "failed", message: "网络错误" };
  }
}

function shuffle(array) {
  const copy = [...array];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function newRun() {
  const startingSpecials = meta.ownedSpecials.filter((cardId) => cardId in SPECIAL_CARD_DATABASE);
  state = {
    deck: shuffle([...STARTER_DECK, ...startingSpecials]),
    discard: [],
    hand: [],
    hp: MAX_HP,
    handSizeBonus: 0,
    block: 0,
    energy: 0,
    levelIndex: 0,
    checkpointTier: 1,
    rewardPool: shuffle(REWARD_POOL),
    phase: "battle",
    enemy: null,
    freeSpecialIds: [],
    selectedRewardIds: [],
  };
  startLevel();
}

function currentLevel() {
  return LEVELS[Math.min(state.levelIndex, LEVELS.length - 1)];
}

function startLevel() {
  const def = currentLevel();
  state.deck = shuffle([...state.deck, ...state.discard, ...state.hand]);
  state.discard = [];
  state.hand = [];
  state.hand = [];
  state.block = 0;
  state.enemy = { ...def, currentHp: def.hp, block: 0, moves: def.moves, moveIndex: 0 };
  logSystem(`第 ${def.level} 关：${def.name}${def.isBoss ? "（阶梯首领）" : ""} 出现！`);
  beginPlayerTurn();
}

function currentHandSize() {
  return Math.min(HAND_SIZE + state.handSizeBonus, MAX_HAND_SIZE);
}

function beginPlayerTurn() {
  state.phase = "battle";
  state.block = 0;
  state.energy = MAX_ENERGY;
  drawTo(currentHandSize());
  render();
}

function drawTo(target) {
  while (state.hand.length < target) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) return;
      state.deck = shuffle(state.discard);
      state.discard = [];
    }
    state.hand.push(state.deck.pop());
  }
}

function playCard(index) {
  if (state.phase !== "battle") return;
  const cardId = state.hand[index];
  const card = CARD_DATABASE[cardId] || SPECIAL_CARD_DATABASE[cardId];
  if (card.cost > state.energy) return;
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  state.discard.push(cardId);

  const bonus = Math.floor(((state.levelIndex + 1) / LEVELS_PER_TIER - 1) * 0.7);
  const hits = card.hits || 1;
  for (let hit = 0; hit < hits; hit += 1) {
    damageEnemy(Math.max(card.attack || 0, 0) + (card.attack ? Math.max(bonus, 0) : 0));
  }
  if (card.block) state.block += card.block + Math.max(bonus, 0);
  if (card.draw) drawTo(state.hand.length + card.draw);
  if (card.handSizeBonus) state.handSizeBonus += card.handSizeBonus;
  if (card.heal) state.hp = Math.min(MAX_HP, state.hp + card.heal);
  if (card.selfDamage) state.hp -= card.selfDamage;
  if (card.consumeOnPlay) {
    const discardIndex = state.discard.lastIndexOf(cardId);
    if (discardIndex >= 0) state.discard.splice(discardIndex, 1);
  }

  logPlayer(`打出【${card.name}】。`);
  if (state.hp <= 0) return gameOver();
  if (state.enemy.currentHp <= 0) return winLevel();
  render();
}

function damageEnemy(amount) {
  if (amount <= 0 || state.enemy.currentHp <= 0) return;
  const absorbed = Math.min(state.enemy.block, amount);
  state.enemy.block -= absorbed;
  state.enemy.currentHp -= amount - absorbed;
}

function endTurn() {
  if (state.phase !== "battle") return;
  enemyTurn();
}

function enemyTurn() {
  const enemy = state.enemy;
  enemy.block = 0;
  const move = enemy.moves[enemy.moveIndex % enemy.moves.length];
  enemy.moveIndex += 1;
  if (move.block) {
    enemy.block += move.block;
    logEnemy(`${enemy.name} 进入防御姿态（格挡 ${move.block}）。`);
  }
  if (move.attack) {
    const absorbed = Math.min(state.block, move.attack);
    state.block -= absorbed;
    const dealt = move.attack - absorbed;
    state.hp -= dealt;
    logEnemy(`${enemy.name} 攻击造成 ${dealt} 点伤害。`);
  }
  if (state.hp <= 0) return gameOver();
  beginPlayerTurn();
}

function winLevel() {
  const def = currentLevel();
  const gold = def.isBoss ? 18 + def.tier * 2 : 6 + def.tier;
  meta.gold += gold;
  saveMeta();
  logSystem(`击败 ${def.name}，获得 ${gold} 金币。`);
  if (def.isBoss) {
    const nextTier = Math.min(def.tier + 1, Math.ceil(TOTAL_LEVELS / LEVELS_PER_TIER));
    state.hp = MAX_HP;
    state.checkpointTier = nextTier;
    state.levelIndex += 1;
    state.phase = def.level === TOTAL_LEVELS ? "final-special" : "special-offer";
    openSpecialShop(
      `第 ${def.tier} 阶梯胜利`,
      `首领战获胜！从特殊卡中免费多选 ${BOSS_REWARD_PICKS} 张。`,
    );
    return;
  }
  state.hp = Math.min(MAX_HP, state.hp + 10);
  state.levelIndex += 1;
  if (state.levelIndex >= LEVELS.length) {
    state.phase = "victory";
    showVictory();
    return;
  }
  state.phase = "reward";
  showReward();
}

function chooseReward(cardId) {
  state.rewardPool = state.rewardPool.filter((id) => id !== cardId);
  state.discard.push(cardId);
  logSystem(`获得卡牌【${CARD_DATABASE[cardId].name}】。`);
  hideOverlay();
  startLevel();
}

function skipReward() {
  logSystem("跳过奖励，轻装上阵。");
  hideOverlay();
  startLevel();
}

function gameOver() {
  state.phase = "defeat";
  showDefeat();
}

function retryCheckpoint() {
  const targetIndex = (state.checkpointTier - 1) * LEVELS_PER_TIER;
  state.deck = shuffle([...state.deck, ...state.discard, ...state.hand]);
  state.discard = [];
  state.hand = [];
  state.hp = MAX_HP;
  state.block = 0;
  state.energy = 0;
  state.levelIndex = targetIndex;
  state.phase = "battle";
  state.freeSpecialId = null;
  startLevel();
}

function ownSpecialCard(cardId, { paid = false, free = false } = {}) {
  const card = SPECIAL_CARD_DATABASE[cardId];
  if (!card || meta.ownedSpecials.includes(cardId)) return false;
  if (paid && meta.gold < card.price) return false;
  if (!paid && !free) return false;
  if (paid) meta.gold -= card.price;
  meta.ownedSpecials.push(cardId);
  state.deck.push(cardId);
  saveMeta();
  logSystem(`${paid ? "购买" : "领取"}特殊卡【${card.name}】。`);
  return true;
}

function grantSpecialRewardCards(cardIds) {
  const granted = [];
  cardIds.forEach((cardId) => {
    if (ownSpecialCard(cardId, { free: true })) granted.push(cardId);
  });
  if (granted.length) saveMeta();
  return granted;
}

/* ---------- Rendering ---------- */
const $ = (id) => document.getElementById(id);

function intentText(move) {
  const parts = [];
  if (move.attack) parts.push(`攻击 ${move.attack}`);
  if (move.block) parts.push(`格挡 ${move.block}`);
  return parts.join(" / ") || "蓄力";
}

function render() {
  const enemy = state.enemy;
  const nextMove = enemy.moves[enemy.moveIndex % enemy.moves.length];
  const bonus = Math.floor(((state.levelIndex + 1) / LEVELS_PER_TIER - 1) * 0.7);
  $("enemy-name").textContent = enemy.name;
  $("enemy-intent").textContent = `意图：${intentText(nextMove)}`;
  $("enemy-hp").textContent = `HP ${Math.max(enemy.currentHp, 0)}/${enemy.hp}`;
  $("enemy-block").textContent = `格挡 ${enemy.block}`;
  $("enemy-hp-fill").style.width = `${Math.max(enemy.currentHp / enemy.hp, 0) * 100}%`;
  $("player-hp").textContent = `HP ${Math.max(state.hp, 0)}/${MAX_HP}`;
  $("player-block").textContent = `格挡 ${state.block}`;
  $("player-energy").textContent = `能量 ${state.energy}/${MAX_ENERGY}`;
  $("player-hp-fill").style.width = `${Math.max(state.hp / MAX_HP, 0) * 100}%`;
  $("deck-count").textContent = `牌堆 ${state.deck.length}`;
  $("discard-count").textContent = `弃牌 ${state.discard.length}`;
  $("battle-progress").textContent = `第 ${Math.min(state.levelIndex + 1, TOTAL_LEVELS)}/${TOTAL_LEVELS} 关`;
  $("player-gold").textContent = `${meta.gold}`;
  $("war-power").textContent = bonus > 0 ? `战意 +${bonus}` : "战意 0";
  $("end-turn").disabled = state.phase !== "battle";
  $("end-turn").classList.toggle("needs-action", state.phase === "battle" && state.hand.length === 0);

  const handElement = $("hand");
  handElement.innerHTML = "";
  state.hand.forEach((cardId, index) => {
    const card = CARD_DATABASE[cardId] || SPECIAL_CARD_DATABASE[cardId];
    const element = document.createElement("button");
    element.className = "card";
    element.disabled = state.phase !== "battle" || card.cost > state.energy;
    element.innerHTML = `
      <span class="card-cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>
      <span class="card-type">${card.type === "attack" ? "攻击" : "技能"}</span>
      <span class="card-text">${card.text}</span>`;
    element.addEventListener("click", () => playCard(index));
    handElement.appendChild(element);
  });
}

function logMessage(text, className) {
  const logElement = $("battle-log");
  const line = document.createElement("div");
  line.className = className;
  line.textContent = text;
  logElement.prepend(line);
  while (logElement.children.length > 30) logElement.removeChild(logElement.lastChild);
}

const logPlayer = (text) => logMessage(text, "log-player");
const logEnemy = (text) => logMessage(text, "log-enemy");
const logSystem = (text) => logMessage(text, "log-system");

/* ---------- Overlays ---------- */
function showOverlay(html) {
  $("overlay-content").innerHTML = html;
  $("overlay").classList.remove("hidden");
}

function hideOverlay() {
  $("overlay").classList.add("hidden");
}

function cardHtml(cardId, footerHtml = "", selected = false) {
  const card = CARD_DATABASE[cardId] || SPECIAL_CARD_DATABASE[cardId];
  return `
    <button class="card reward-card${selected ? " selected" : ""}" data-card="${cardId}">
      <span class="card-cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>
      <span class="card-type">${card.type === "attack" ? "攻击" : "技能"}</span>
      <span class="card-text">${card.text}</span>
      <span class="card-footer">${footerHtml}</span>
    </button>`;
}

function showReward() {
  const choices = shuffle(state.rewardPool).slice(0, 3);
  showOverlay(`
    <div class="overlay-title">战利品</div>
    <div class="overlay-sub">选择一张牌加入牌组，也可以跳过。</div>
    <div class="reward-cards">${choices.map((id) => cardHtml(id)).join("")}</div>
    <button id="reward-skip" class="btn-action skip">跳过</button>`);
  document.querySelectorAll(".reward-card").forEach((element) => {
    element.addEventListener("click", () => chooseReward(element.dataset.card));
  });
  $("reward-skip").addEventListener("click", skipReward);
}

function openSpecialShop(title, subtitle, preserveSelection = false) {
  const isBossReward = ["special-offer", "final-special"].includes(state.phase);
  const shouldReset = isBossReward && !preserveSelection;
  if (shouldReset) {
    state.freeSpecialIds = shuffle(Object.keys(SPECIAL_CARD_DATABASE).filter((cardId) => !meta.ownedSpecials.includes(cardId)))
      .slice(0, BOSS_REWARD_PICKS);
    state.selectedRewardIds = [];
  } else if (!isBossReward) {
    state.freeSpecialIds = [];
    state.selectedRewardIds = [];
  }
  const requiredPicks = Math.min(BOSS_REWARD_PICKS, state.freeSpecialIds.length);
  const cards = Object.entries(SPECIAL_CARD_DATABASE).map(([cardId, card]) => {
    const owned = meta.ownedSpecials.includes(cardId);
    const selected = state.selectedRewardIds.includes(cardId);
    if (owned) return cardHtml(cardId, "已拥有");
    if (isBossReward && state.freeSpecialIds.includes(cardId)) {
      return cardHtml(cardId, selected ? "<strong>已选择</strong>" : "免费可选", selected);
    }
    if (isBossReward) return cardHtml(cardId, "本期未入选");
    return cardHtml(cardId, `金币 ${card.price}`);
  }).join("");
  const continueLabel = state.phase === "defeat"
    ? "返回检查点"
    : isBossReward
      ? `领取 ${state.selectedRewardIds.length}/${requiredPicks} 张`
      : state.phase === "final-special" ? "领取结局" : "继续闯关";
  showOverlay(`
    <div class="overlay-title">${title}</div>
    <div class="overlay-sub">${subtitle} 当前金币：<strong>${meta.gold}</strong></div>
    <div class="reward-cards special-cards">${cards}</div>
    <button id="shop-continue" class="btn-action"${isBossReward && state.selectedRewardIds.length !== requiredPicks ? " disabled" : ""}>${continueLabel}</button>`);
  document.querySelectorAll(".special-cards .reward-card").forEach((element) => {
    element.addEventListener("click", () => {
      const cardId = element.dataset.card;
      if (meta.ownedSpecials.includes(cardId)) return;
      if (isBossReward) {
        if (!state.freeSpecialIds.includes(cardId)) return;
        const selectedIndex = state.selectedRewardIds.indexOf(cardId);
        if (selectedIndex >= 0) state.selectedRewardIds.splice(selectedIndex, 1);
        else if (state.selectedRewardIds.length < requiredPicks) state.selectedRewardIds.push(cardId);
        openSpecialShop(title, subtitle, true);
        return;
      }
      if (meta.gold >= SPECIAL_CARD_DATABASE[cardId].price) {
        ownSpecialCard(cardId, { paid: true });
      } else {
        logSystem("金币不足。");
      }
      openSpecialShop(title, subtitle);
    });
  });
  $("shop-continue").addEventListener("click", () => {
    if (isBossReward) {
      if (state.selectedRewardIds.length !== requiredPicks) return;
      grantSpecialRewardCards(state.selectedRewardIds);
      state.freeSpecialIds = [];
      state.selectedRewardIds = [];
    }
    hideOverlay();
    if (state.phase === "defeat") {
      retryCheckpoint();
    } else if (state.phase === "final-special") {
      state.phase = "victory";
      showVictory();
    } else {
      state.phase = "battle";
      startLevel();
    }
  });
}

function showVictory() {
  showOverlay(`
    <div class="overlay-title">百关大捷</div>
    <div class="overlay-sub">100 关全部攻克，你的名号传遍天下。</div>
    <button id="restart" class="btn-action">再闯一轮</button>`);
  $("restart").addEventListener("click", () => {
    hideOverlay();
    newRun();
  });
}

function openCommerce() {
  const products = GOLD_PRODUCTS.map((product) => `
    <div class="product-card">
      <strong>${product.name}</strong>
      <span>获得 ${product.gold + product.bonusGold} 金币${product.bonusGold ? `（含赠 ${product.bonusGold}）` : ""}</span>
      <button data-buy="${product.productId}">${product.priceText} · 验证后发放</button>
    </div>`).join("");
  showOverlay(`
    <div class="overlay-title">军资补给</div>
    <div class="overlay-sub">当前金币：<strong>${meta.gold}</strong>。金币用于购买特殊卡。</div>
    <div class="product-list">${products}</div>
    <button id="commerce-back" class="btn-action skip">返回</button>`);
  document.querySelectorAll("[data-buy]").forEach((button) => {
    button.addEventListener("click", () => startGoldPurchase(button.dataset.buy));
  });
  $("commerce-back").addEventListener("click", hideOverlay);
}

function loadOperatorAudit() {
  try {
    const raw = localStorage.getItem(OPERATOR_AUDIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === "object") : [];
  } catch {
    return [];
  }
}

function appendOperatorAudit(entry) {
  operatorAudit.unshift(entry);
  operatorAudit = operatorAudit.slice(0, 200);
  try {
    localStorage.setItem(OPERATOR_AUDIT_KEY, JSON.stringify(operatorAudit));
  } catch { /* gameplay must remain playable even when audit storage is full */ }
}

function showOperatorLogin() {
  showOverlay(`
    <div class="overlay-title">运营通道</div>
    <div class="overlay-sub">仅限本地测试与人工补偿。所有变更会写入本机审计。</div>
    <div class="commerce-form">
      <label for="operator-code">访问码</label>
      <input id="operator-code" type="password" autocomplete="off">
      <div class="commerce-actions">
        <button id="operator-cancel" class="btn-action skip">取消</button>
        <button id="operator-enter" class="btn-action">进入</button>
      </div>
    </div>`);
  $("operator-code").focus();
  $("operator-cancel").addEventListener("click", hideOverlay);
  $("operator-enter").addEventListener("click", () => {
    if ($("operator-code").value !== OPERATOR_ACCESS_CODE) {
      $("operator-code").value = "";
      $("operator-code").placeholder = "访问码错误";
      return;
    }
    showOperatorConsole();
  });
}

function showOperatorConsole() {
  const auditRows = operatorAudit.slice(0, 10).map((entry) => `
    <tr>
      <td>${entry.at}</td><td>${entry.reasonCode}</td><td>${entry.amount}</td><td>${entry.before} → ${entry.after}</td><td>${entry.grantId}</td>
    </tr>`).join("");
  showOverlay(`
    <div class="overlay-title">本地充值通道</div>
    <div class="overlay-sub">当前金币：<strong>${meta.gold}</strong>。支持额度 1–100000；同一 grantId 只发放一次。</div>
    <div class="commerce-form">
      <label for="operator-amount">金币数量</label>
      <input id="operator-amount" type="number" min="1" max="100000" step="1">
      <label for="operator-reason">原因编码</label>
      <input id="operator-reason" type="text" value="manual_self_test">
      <label for="operator-grant">发放 ID</label>
      <input id="operator-grant" type="text" placeholder="例如 self-20261202-001">
      <div class="commerce-actions">
        <button id="operator-close" class="btn-action skip">关闭</button>
        <button id="operator-grant-gold" class="btn-action">发放金币</button>
      </div>
      <h3>最近变更</h3>
      <div class="audit-table"><table><thead><tr><th>时间</th><th>原因</th><th>数量</th><th>余额</th><th>ID</th></tr></thead><tbody>${auditRows || '<tr><td colspan="5">暂无记录</td></tr>'}</tbody></table></div>
    </div>`);
  $("operator-close").addEventListener("click", hideOverlay);
  $("operator-grant-gold").addEventListener("click", () => {
    const amount = Number.parseInt($("operator-amount").value, 10);
    const reasonCode = $("operator-reason").value.trim().slice(0, 48) || "manual_self_test";
    const grantId = $("operator-grant").value.trim().slice(0, 64);
    const result = grantOperatorGold(amount, reasonCode, grantId);
    if (result.status === "granted") showOperatorConsole();
    else logSystem(result.message);
  });
}

function grantOperatorGold(amount, reasonCode, grantId) {
  const validAmount = Number.isInteger(amount) && amount >= 1 && amount <= 100000 ? amount : 0;
  const validReason = /^[A-Za-z0-9_-]{3,48}$/.test(reasonCode) ? reasonCode : "";
  if (!validAmount) return { status: "invalid", message: "金币数量必须是 1–100000 的整数。" };
  if (!validReason) return { status: "invalid", message: "原因编码只能是 3–48 位字母、数字、下划线或短横线。" };
  if (!grantId) return { status: "invalid", message: "请输入发放 ID。" };
  const before = meta.gold;
  const normalizedGrantId = `local:${grantId}`;
  const existing = operatorAudit.find((entry) => entry.grantId === normalizedGrantId);
  if (existing) return { status: "duplicate", message: `发放 ID 已存在：${grantId}` };
  meta.gold += validAmount;
  saveMeta();
  const entry = {
    at: new Date().toISOString(),
    reasonCode: validReason,
    amount: validAmount,
    before,
    after: meta.gold,
    grantId: normalizedGrantId,
    source: "operator-local",
  };
  appendOperatorAudit(entry);
  logSystem(`运营发放 ${validAmount} 金币。`);
  render();
  return { status: "granted", ...entry };
}

function showDefeat() {
  showOverlay(`
    <div class="overlay-title">败退</div>
    <div class="overlay-sub">胜败乃兵家常事。回到第 ${state.checkpointTier} 阶梯起点，再战一场。</div>
    <button id="restart" class="btn-action">返回检查点</button>`);
  $("restart").addEventListener("click", () => {
    hideOverlay();
    retryCheckpoint();
  });
}

/* ---------- Start ---------- */
$("end-turn").addEventListener("click", endTurn);
$("open-shop").addEventListener("click", () => {
  if (!state.enemy) return;
  openSpecialShop("特殊卡商店", "用金币购买收藏卡牌；本局立即加入牌组。");
});
$("gold-chip-button").addEventListener("click", openCommerce);
$("operator-entry").addEventListener("click", showOperatorLogin);
$("operator-entry").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    showOperatorLogin();
  }
});
newRun();
