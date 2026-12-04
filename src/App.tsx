import { useEffect, useRef, useState, useCallback } from 'react';

// ============================================
// L'ALCHIMISTA NOTTURNO - Game Engine
// ============================================

// --- TYPES ---
type GamePhase = 'DAY' | 'NIGHT';
type GameScreen = 'TITLE' | 'PLAYING' | 'DIALOGUE' | 'CRAFTING' | 'QTE';

interface Position {
  x: number;
  y: number;
}

interface Ingredient {
  id: string;
  name: string;
  variant: 'pure' | 'agitated';
  color: string;
  icon: string;
}

interface Potion {
  id: string;
  name: string;
  ingredients: string[];
  color: string;
  value: number;
}

interface InventoryItem {
  ingredient: Ingredient;
  quantity: number;
}

interface NPC {
  name: string;
  request: string;
  wantedPotion: string;
  patience: number;
  reward: number;
}

interface WorldObject {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'wall' | 'furniture' | 'ingredient' | 'cauldron' | 'door' | 'npc';
  data?: any;
}

// --- CONSTANTS ---
const TILE_SIZE = 32;
const PLAYER_SPEED = 3;
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// --- RECIPES ---
const RECIPES: Record<string, Potion> = {
  'speed_pure': {
    id: 'speed_pure',
    name: 'Pozione di Velocità Pura',
    ingredients: ['fungo_puro', 'erba_pura'],
    color: '#00ff88',
    value: 50,
  },
  'speed_agitated': {
    id: 'speed_agitated',
    name: 'Pozione di Velocità Agitata',
    ingredients: ['fungo_agitato', 'erba_agitata'],
    color: '#00cc66',
    value: 25,
  },
  'heal_pure': {
    id: 'heal_pure',
    name: 'Pozione di Cura Pura',
    ingredients: ['cristallo_puro', 'erba_pura'],
    color: '#ff4488',
    value: 75,
  },
  'heal_agitated': {
    id: 'heal_agitated',
    name: 'Pozione di Cura Agitata',
    ingredients: ['cristallo_agitato', 'erba_agitata'],
    color: '#cc3366',
    value: 35,
  },
  'fire_pure': {
    id: 'fire_pure',
    name: 'Pozione di Fuoco Pura',
    ingredients: ['cristallo_puro', 'fungo_puro'],
    color: '#ff8800',
    value: 60,
  },
  'fire_agitated': {
    id: 'fire_agitated',
    name: 'Pozione di Fuoco Agitata',
    ingredients: ['cristallo_agitato', 'fungo_agitato'],
    color: '#cc6600',
    value: 30,
  },
};

// --- INGREDIENT DEFINITIONS ---
const INGREDIENT_DEFS: Record<string, { name: string; color: string; icon: string }> = {
  'fungo': { name: 'Fungo', color: '#8B4513', icon: '🍄' },
  'erba': { name: 'Erba', color: '#228B22', icon: '🌿' },
  'cristallo': { name: 'Cristallo', color: '#9966FF', icon: '💎' },
};

// --- GAME STATE ---
interface GameState {
  screen: GameScreen;
  phase: GamePhase;
  player: Position;
  playerDir: number; // 0=down, 1=left, 2=up, 3=right
  playerFrame: number;
  frameTimer: number;
  coins: number;
  reputation: number;
  day: number;
  inventory: InventoryItem[];
  potions: { potion: Potion; quantity: number }[];
  cauldronSlots: Ingredient[];
  npc: NPC | null;
  npcPosition: Position;
  npcServed: boolean;
  worldObjects: WorldObject[];
  nightIngredients: WorldObject[];
  dialogueText: string;
  dialogueTimer: number;
  qteActive: boolean;
  qtePosition: number;
  qteDirection: number;
  qteTarget: { start: number; end: number };
  qteIngredient: string;
  qteResult: string | null;
  message: string;
  messageTimer: number;
  keys: Set<string>;
  interactCooldown: number;
  nightTransition: number;
  particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[];
}

function createInitialState(): GameState {
  return {
    screen: 'TITLE',
    phase: 'DAY',
    player: { x: 400, y: 350 },
    playerDir: 0,
    playerFrame: 0,
    frameTimer: 0,
    coins: 10,
    reputation: 0,
    day: 1,
    inventory: [],
    potions: [],
    cauldronSlots: [],
    npc: null,
    npcPosition: { x: 600, y: 200 },
    npcServed: false,
    worldObjects: [],
    nightIngredients: [],
    dialogueText: '',
    dialogueTimer: 0,
    qteActive: false,
    qtePosition: 0,
    qteDirection: 1,
    qteTarget: { start: 0.35, end: 0.65 },
    qteIngredient: '',
    qteResult: null,
    message: '',
    messageTimer: 0,
    keys: new Set(),
    interactCooldown: 0,
    nightTransition: 0,
    particles: [],
  };
}

// --- HELPER FUNCTIONS ---
function createIngredient(type: string, variant: 'pure' | 'agitated'): Ingredient {
  const def = INGREDIENT_DEFS[type];
  return {
    id: `${type}_${variant}`,
    name: `${def.name} ${variant === 'pure' ? 'Puro' : 'Agitato'}`,
    variant,
    color: variant === 'pure' ? def.color : shiftColor(def.color, -30),
    icon: def.icon,
  };
}

function shiftColor(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 0xff) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function addToInventory(state: GameState, ingredient: Ingredient) {
  const existing = state.inventory.find(i => i.ingredient.id === ingredient.id);
  if (existing) {
    existing.quantity++;
  } else {
    state.inventory.push({ ingredient, quantity: 1 });
  }
}

function removeFromInventory(state: GameState, ingredientId: string): Ingredient | null {
  const idx = state.inventory.findIndex(i => i.ingredient.id === ingredientId);
  if (idx === -1) return null;
  const item = state.inventory[idx];
  const ingredient = { ...item.ingredient };
  item.quantity--;
  if (item.quantity <= 0) {
    state.inventory.splice(idx, 1);
  }
  return ingredient;
}

function generateNPC(day: number): NPC {
  const names = ['Merlino', 'Gandalf', 'Morgana', 'Elara', 'Thorin', 'Luna', 'Rex'];
  const potions = ['speed_pure', 'speed_agitated', 'heal_pure', 'heal_agitated', 'fire_pure', 'fire_agitated'];
  const wantedPotion = potions[Math.floor(Math.random() * Math.min(potions.length, 2 + day))];
  const recipe = RECIPES[wantedPotion];
  return {
    name: names[Math.floor(Math.random() * names.length)],
    request: `Cerco una ${recipe.name}`,
    wantedPotion,
    patience: 100,
    reward: recipe.value + Math.floor(Math.random() * 20),
  };
}

function generateDayShop(): WorldObject[] {
  return [
    // Walls
    { x: 0, y: 0, width: CANVAS_WIDTH, height: TILE_SIZE, type: 'wall' },
    { x: 0, y: CANVAS_HEIGHT - TILE_SIZE, width: CANVAS_WIDTH, height: TILE_SIZE, type: 'wall' },
    { x: 0, y: 0, width: TILE_SIZE, height: CANVAS_HEIGHT, type: 'wall' },
    { x: CANVAS_WIDTH - TILE_SIZE, y: 0, width: TILE_SIZE, height: CANVAS_HEIGHT, type: 'wall' },
    // Cauldron
    { x: 350, y: 100, width: 64, height: 64, type: 'cauldron' },
    // Shelves (furniture)
    { x: 50, y: 50, width: 96, height: 32, type: 'furniture' },
    { x: 200, y: 50, width: 96, height: 32, type: 'furniture' },
    { x: 550, y: 50, width: 96, height: 32, type: 'furniture' },
    // Counter
    { x: 500, y: 180, width: 128, height: 32, type: 'furniture' },
    // Door to night
    { x: 370, y: CANVAS_HEIGHT - TILE_SIZE - 10, width: 60, height: 42, type: 'door' },
  ];
}

function generateNightArea(): WorldObject[] {
  const walls: WorldObject[] = [];
  // Border walls
  for (let x = 0; x < CANVAS_WIDTH; x += TILE_SIZE) {
    walls.push({ x, y: 0, width: TILE_SIZE, height: TILE_SIZE, type: 'wall' });
    walls.push({ x, y: CANVAS_HEIGHT - TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE, type: 'wall' });
  }
  for (let y = 0; y < CANVAS_HEIGHT; y += TILE_SIZE) {
    walls.push({ x: 0, y, width: TILE_SIZE, height: TILE_SIZE, type: 'wall' });
    walls.push({ x: CANVAS_WIDTH - TILE_SIZE, y, width: TILE_SIZE, height: TILE_SIZE, type: 'wall' });
  }
  // Some rocks/trees
  const obstacles = [
    { x: 150, y: 150 }, { x: 300, y: 100 }, { x: 500, y: 200 },
    { x: 200, y: 400 }, { x: 600, y: 350 }, { x: 450, y: 450 },
  ];
  obstacles.forEach(pos => {
    walls.push({ x: pos.x, y: pos.y, width: TILE_SIZE, height: TILE_SIZE, type: 'wall' });
  });
  // Door back to shop (sollevata di un tile rispetto al bordo mappa per
  // renderla raggiungibile: prima era incastrata nel muro inferiore)
  walls.push({ x: 370, y: CANVAS_HEIGHT - 2 * TILE_SIZE, width: 60, height: TILE_SIZE, type: 'door' });
  return walls;
}

function generateNightIngredients(obstacles: WorldObject[]): WorldObject[] {
  const types = ['fungo', 'erba', 'cristallo'];
  const ingredients: WorldObject[] = [];
  const count = 5 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i++) {
    let x, y;
    let valid = false;
    let attempts = 0;
    while (!valid && attempts < 50) {
      x = 64 + Math.floor(Math.random() * (CANVAS_WIDTH - 128));
      y = 64 + Math.floor(Math.random() * (CANVAS_HEIGHT - 128));
      valid = true;
      // Check distance from other ingredients
      for (const ing of ingredients) {
        if (Math.abs(ing.x - x) < 50 && Math.abs(ing.y - y) < 50) {
          valid = false;
          break;
        }
      }
      // Check collision with obstacles/walls (no ingredients inside rocks/trees)
      if (valid) {
        const candidate = { x, y, width: 24, height: 24 };
        for (const obs of obstacles) {
          if (obs.type === 'wall' || obs.type === 'furniture') {
            if (rectsOverlap(candidate, obs)) {
              valid = false;
              break;
            }
          }
        }
      }
      attempts++;
    }
    if (valid) {
      ingredients.push({
        x: x!,
        y: y!,
        width: 24,
        height: 24,
        type: 'ingredient',
        data: { ingredientType: types[Math.floor(Math.random() * types.length)] },
      });
    }
  }
  return ingredients;
}

function rectsOverlap(a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
    a.y < b.y + b.height && a.y + a.height > b.y;
}

function distance(a: Position, b: Position): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

// --- MAIN COMPONENT ---
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const animFrameRef = useRef<number>(0);
  const [, forceUpdate] = useState(0);

  const showMessage = useCallback((msg: string, duration: number = 120) => {
    const state = stateRef.current;
    state.message = msg;
    state.messageTimer = duration;
  }, []);

  const startGame = useCallback(() => {
    const state = stateRef.current;
    state.screen = 'PLAYING';
    state.phase = 'DAY';
    state.worldObjects = generateDayShop();
    state.player = { x: 400, y: 350 };
    state.npc = generateNPC(state.day);
    state.npcPosition = { x: 600, y: 200 };
    state.npcServed = false;
    showMessage(`Giorno ${state.day} - Benvenuto nella bottega!`);
  }, [showMessage]);

  const switchToNight = useCallback(() => {
    const state = stateRef.current;
    state.phase = 'NIGHT';
    state.worldObjects = generateNightArea();
    state.nightIngredients = generateNightIngredients(state.worldObjects);
    // Spawn del giocatore spostato più in alto per non sovrapporsi alla porta notturna
    state.player = { x: 400, y: CANVAS_HEIGHT - 120 };
    state.nightTransition = 60;
    showMessage('🌙 La notte cala... Raccogli ingredienti!');
  }, [showMessage]);

  const switchToDay = useCallback(() => {
    const state = stateRef.current;
    state.phase = 'DAY';
    state.day++;
    state.worldObjects = generateDayShop();
    state.player = { x: 400, y: 350 };
    state.npc = generateNPC(state.day);
    state.npcPosition = { x: 600, y: 200 };
    state.npcServed = false;
    state.cauldronSlots = [];
    state.nightTransition = 60;
    showMessage(`☀️ Giorno ${state.day} - Un nuovo giorno alla bottega!`);
  }, [showMessage]);

  const startQTE = useCallback((ingredientType: string) => {
    const state = stateRef.current;
    state.screen = 'QTE';
    state.qteActive = true;
    state.qtePosition = 0;
    state.qteDirection = 1;
    state.qteIngredient = ingredientType;
    state.qteResult = null;
    // Random target zone (dimensione ridotta: 20% della barra, era 24%)
    const center = 0.3 + Math.random() * 0.4;
    const size = 0.10;
    state.qteTarget = { start: Math.max(0, center - size), end: Math.min(1, center + size) };
  }, []);

  const resolveQTE = useCallback(() => {
    const state = stateRef.current;
    const pos = state.qtePosition;
    const { start, end } = state.qteTarget;
    let variant: 'pure' | 'agitated';
    if (pos >= start && pos <= end) {
      variant = 'pure';
      state.qteResult = '✨ Raccolta Delicata! Ingrediente PURO';
    } else {
      variant = 'agitated';
      state.qteResult = '💥 Raccolta Brutale! Ingrediente AGITATO';
    }
    const ingredient = createIngredient(state.qteIngredient, variant);
    addToInventory(state, ingredient);
    // Remove from night ingredients
    // Find the closest ingredient object
    let closestIdx = -1;
    let closestDist = Infinity;
    state.nightIngredients.forEach((obj, idx) => {
      const d = distance(state.player, { x: obj.x + 12, y: obj.y + 12 });
      if (d < closestDist) {
        closestDist = d;
        closestIdx = idx;
      }
    });
    if (closestIdx >= 0) {
      // Add particles
      const obj = state.nightIngredients[closestIdx];
      for (let i = 0; i < 8; i++) {
        state.particles.push({
          x: obj.x + 12,
          y: obj.y + 12,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 30,
          color: variant === 'pure' ? '#ffdd44' : '#ff4444',
        });
      }
      state.nightIngredients.splice(closestIdx, 1);
    }
    state.qteActive = false;
    state.screen = 'PLAYING';
    state.interactCooldown = 20;
    showMessage(state.qteResult!, 90);
  }, [showMessage]);

  const tryCraft = useCallback(() => {
    const state = stateRef.current;
    if (state.cauldronSlots.length !== 2) {
      showMessage('Servono esattamente 2 ingredienti!');
      return;
    }
    const ids = state.cauldronSlots.map(s => s.id).sort();
    // Find matching recipe
    let found: Potion | null = null;
    for (const key of Object.keys(RECIPES)) {
      const recipe = RECIPES[key];
      const recipeIds = [...recipe.ingredients].sort();
      if (recipeIds[0] === ids[0] && recipeIds[1] === ids[1]) {
        found = recipe;
        break;
      }
    }
    if (found) {
      // Remove from cauldron
      state.cauldronSlots = [];
      // Add potion
      const existing = state.potions.find(p => p.potion.id === found!.id);
      if (existing) {
        existing.quantity++;
      } else {
        state.potions.push({ potion: found, quantity: 1 });
      }
      // Particles
      for (let i = 0; i < 12; i++) {
        state.particles.push({
          x: 382, y: 132,
          vx: (Math.random() - 0.5) * 5,
          vy: -Math.random() * 4,
          life: 40,
          color: found.color,
        });
      }
      showMessage(`🧪 Creata: ${found.name}!`);
    } else {
      showMessage('❌ Ricetta non valida! Ingredienti incompatibili.');
      state.cauldronSlots = [];
    }
    state.screen = 'PLAYING';
  }, [showMessage]);

  const trySellToNPC = useCallback(() => {
    const state = stateRef.current;
    if (!state.npc || state.npcServed) {
      showMessage('Il cliente ha già ricevuto la sua pozione.');
      return;
    }
    const wantedId = state.npc.wantedPotion;
    const potionIdx = state.potions.findIndex(p => p.potion.id === wantedId);
    if (potionIdx === -1) {
      showMessage(`Il cliente vuole: ${RECIPES[wantedId].name}`);
      return;
    }
    // Sell!
    const potion = state.potions[potionIdx];
    const reward = state.npc.reward;
    state.coins += reward;
    state.reputation += 10;
    potion.quantity--;
    if (potion.quantity <= 0) state.potions.splice(potionIdx, 1);
    state.npcServed = true;
    showMessage(`💰 Venduta per ${reward} monete! +10 Reputazione`);
    // NPC leaves
    state.dialogueText = `${state.npc.name}: "Grazie mille! Arrivederci!"`;
    state.dialogueTimer = 120;
  }, [showMessage]);

  // --- INPUT HANDLING ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = stateRef.current;
      // Impedisce il default del browser per i tasti usati dal gioco
      // (Spazio fa scroll della pagina, ESC può aprire dialoghi nativi)
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'escape'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
      state.keys.add(e.key.toLowerCase());

      if (state.screen === 'TITLE') {
        if (e.key === 'Enter' || e.key === ' ') {
          startGame();
        }
        return;
      }

      if (state.screen === 'QTE') {
        if (e.key === ' ' || e.key === 'Enter') {
          resolveQTE();
        }
        return;
      }

      if (state.screen === 'CRAFTING') {
        if (e.key === 'Enter') {
          tryCraft();
        }
        if (e.key === 'Escape' || e.key === 'e') {
          // Remove last ingredient from cauldron back to inventory
          if (state.cauldronSlots.length > 0) {
            const removed = state.cauldronSlots.pop()!;
            addToInventory(state, removed);
          } else {
            state.screen = 'PLAYING';
          }
        }
        // Number keys to add ingredients
        if (e.key >= '1' && e.key <= '9') {
          const idx = parseInt(e.key) - 1;
          if (idx < state.inventory.length && state.cauldronSlots.length < 2) {
            const item = state.inventory[idx];
            const removed = removeFromInventory(state, item.ingredient.id);
            if (removed) {
              state.cauldronSlots.push(removed);
            }
          }
        }
        return;
      }

      // Interact
      if (e.key === 'e' || e.key === ' ') {
        if (state.interactCooldown > 0) return;

        if (state.phase === 'DAY') {
          // Check cauldron proximity
          const cauldron = state.worldObjects.find(o => o.type === 'cauldron');
          if (cauldron && distance(state.player, { x: cauldron.x + 32, y: cauldron.y + 32 }) < 70) {
            if (state.inventory.length > 0) {
              state.screen = 'CRAFTING';
              state.cauldronSlots = [];
            } else {
              showMessage('Non hai ingredienti! Vai a raccoglierli di notte.');
            }
            return;
          }
          // Check NPC proximity
          if (distance(state.player, state.npcPosition) < 70) {
            trySellToNPC();
            return;
          }
          // Check door
          const door = state.worldObjects.find(o => o.type === 'door');
          if (door && distance(state.player, { x: door.x + 30, y: door.y + 20 }) < 60) {
            switchToNight();
            return;
          }
        } else {
          // Night phase - check ingredients
          for (const obj of state.nightIngredients) {
            if (distance(state.player, { x: obj.x + 12, y: obj.y + 12 }) < 50) {
              startQTE(obj.data.ingredientType);
              return;
            }
          }
          // Check door back
          const door = state.worldObjects.find(o => o.type === 'door');
          if (door && distance(state.player, { x: door.x + 30, y: door.y + 16 }) < 60) {
            switchToDay();
            return;
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startGame, startQTE, resolveQTE, tryCraft, trySellToNPC, switchToNight, switchToDay, showMessage]);

  // --- GAME LOOP ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const gameLoop = () => {
      const state = stateRef.current;

      // UPDATE
      if (state.screen === 'PLAYING' || state.screen === 'QTE') {
        // Player movement
        if (state.screen === 'PLAYING') {
          let dx = 0, dy = 0;
          if (state.keys.has('w') || state.keys.has('arrowup')) { dy = -PLAYER_SPEED; state.playerDir = 2; }
          if (state.keys.has('s') || state.keys.has('arrowdown')) { dy = PLAYER_SPEED; state.playerDir = 0; }
          if (state.keys.has('a') || state.keys.has('arrowleft')) { dx = -PLAYER_SPEED; state.playerDir = 1; }
          if (state.keys.has('d') || state.keys.has('arrowright')) { dx = PLAYER_SPEED; state.playerDir = 3; }

          if (dx !== 0 || dy !== 0) {
            // Normalize diagonal
            if (dx !== 0 && dy !== 0) {
              dx *= 0.707;
              dy *= 0.707;
            }
            const newX = state.player.x + dx;
            const newY = state.player.y + dy;
            const playerRect = { x: newX - 10, y: newY - 10, width: 20, height: 20 };

            // Check collisions
            let canMove = true;
            for (const obj of state.worldObjects) {
              if (obj.type === 'wall' || obj.type === 'furniture') {
                if (rectsOverlap(playerRect, obj)) {
                  canMove = false;
                  break;
                }
              }
            }
            if (canMove) {
              state.player.x = newX;
              state.player.y = newY;
            }

            // Animation
            state.frameTimer++;
            if (state.frameTimer >= 8) {
              state.frameTimer = 0;
              state.playerFrame = (state.playerFrame + 1) % 4;
            }
          }
        }

        // QTE update
        if (state.screen === 'QTE' && state.qteActive) {
          state.qtePosition += state.qteDirection * 0.02;
          if (state.qtePosition >= 1) { state.qtePosition = 1; state.qteDirection = -1; }
          if (state.qtePosition <= 0) { state.qtePosition = 0; state.qteDirection = 1; }
        }

        // Cooldowns
        if (state.interactCooldown > 0) state.interactCooldown--;
        if (state.messageTimer > 0) state.messageTimer--;
        if (state.dialogueTimer > 0) state.dialogueTimer--;
        if (state.nightTransition > 0) state.nightTransition--;

        // Update particles
        state.particles = state.particles.filter(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.1;
          p.life--;
          return p.life > 0;
        });
      }

      // RENDER
      render(ctx, state);

      animFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animFrameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  // Force re-render for UI overlay
  useEffect(() => {
    const interval = setInterval(() => forceUpdate(n => n + 1), 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      width: '100vw', height: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#0a0a0f',
    }}>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          border: '2px solid #333',
          imageRendering: 'pixelated',
          cursor: 'default',
        }}
      />
      <HUD state={stateRef.current} />
    </div>
  );
}

// --- HUD OVERLAY ---
function HUD({ state }: { state: GameState }) {
  if (state.screen === 'TITLE') return null;

  return (
    <div style={{
      position: 'fixed', bottom: 10, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', gap: 20, color: '#fff', fontFamily: 'monospace', fontSize: 14,
      background: 'rgba(0,0,0,0.8)', padding: '8px 16px', borderRadius: 8,
      border: '1px solid #444',
    }}>
      <span>💰 {state.coins}</span>
      <span>⭐ {state.reputation}</span>
      <span>📅 Giorno {state.day}</span>
      <span>{state.phase === 'DAY' ? '☀️ Giorno' : '🌙 Notte'}</span>
      <span>🎒 {state.inventory.reduce((s, i) => s + i.quantity, 0)} ingredienti</span>
      <span>🧪 {state.potions.reduce((s, p) => s + p.quantity, 0)} pozioni</span>
    </div>
  );
}

// --- RENDER FUNCTION ---
function render(ctx: CanvasRenderingContext2D, state: GameState) {
  ctx.imageSmoothingEnabled = false;

  if (state.screen === 'TITLE') {
    renderTitle(ctx, state);
    return;
  }

  // Background
  if (state.phase === 'DAY') {
    renderDayShop(ctx, state);
  } else {
    renderNightArea(ctx, state);
  }

  // World objects
  renderWorldObjects(ctx, state);

  // Night ingredients
  if (state.phase === 'NIGHT') {
    renderNightIngredients(ctx, state);
  }

  // NPC
  if (state.phase === 'DAY' && state.npc && !state.npcServed) {
    renderNPC(ctx, state);
  }

  // Player
  renderPlayer(ctx, state);

  // Particles
  renderParticles(ctx, state);

  // Night transition overlay
  if (state.nightTransition > 0) {
    const alpha = state.nightTransition / 60;
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  // Message
  if (state.messageTimer > 0) {
    renderMessage(ctx, state.message, state.messageTimer);
  }

  // Dialogue
  if (state.dialogueTimer > 0) {
    renderDialogue(ctx, state.dialogueText);
  }

  // QTE overlay
  if (state.screen === 'QTE') {
    renderQTE(ctx, state);
  }

  // Crafting overlay
  if (state.screen === 'CRAFTING') {
    renderCraftingUI(ctx, state);
  }

  // Interaction hints
  if (state.screen === 'PLAYING') {
    renderHints(ctx, state);
  }
}

function renderTitle(ctx: CanvasRenderingContext2D, state: GameState) {
  // Dark background with stars
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Stars
  const time = Date.now() * 0.001;
  for (let i = 0; i < 50; i++) {
    const x = (i * 137.5) % CANVAS_WIDTH;
    const y = (i * 97.3) % CANVAS_HEIGHT;
    const brightness = 0.3 + 0.7 * Math.sin(time + i);
    ctx.fillStyle = `rgba(255,255,200,${brightness})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Moon
  ctx.fillStyle = '#ffffcc';
  ctx.beginPath();
  ctx.arc(650, 100, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0a1a';
  ctx.beginPath();
  ctx.arc(665, 90, 35, 0, Math.PI * 2);
  ctx.fill();

  // Title
  ctx.fillStyle = '#ffcc00';
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'center';
  ctx.fillText("L'ALCHIMISTA NOTTURNO", CANVAS_WIDTH / 2, 220);

  // Subtitle
  ctx.fillStyle = '#aaaaff';
  ctx.font = '16px monospace';
  ctx.fillText('Gestionale diurno + Roguelite notturno', CANVAS_WIDTH / 2, 260);

  // Potion icon
  ctx.font = '48px serif';
  ctx.fillText('🧪', CANVAS_WIDTH / 2, 340);

  // Instructions
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px monospace';
  ctx.fillText('WASD/Frecce = Muovi | E/Spazio = Interagisci', CANVAS_WIDTH / 2, 420);
  ctx.fillText('Giorno: gestisci la bottega e vendi pozioni', CANVAS_WIDTH / 2, 445);
  ctx.fillText('Notte: esplora e raccogli ingredienti', CANVAS_WIDTH / 2, 470);

  // Start prompt
  const blink = Math.sin(time * 3) > 0;
  if (blink) {
    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('Premi ENTER o SPAZIO per iniziare', CANVAS_WIDTH / 2, 530);
  }
  ctx.textAlign = 'left';
}

function renderDayShop(ctx: CanvasRenderingContext2D, state: GameState) {
  // Wood floor
  for (let x = 0; x < CANVAS_WIDTH; x += TILE_SIZE) {
    for (let y = 0; y < CANVAS_HEIGHT; y += TILE_SIZE) {
      const shade = ((x + y) / TILE_SIZE) % 2 === 0 ? '#8B6914' : '#7A5C12';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      // Wood grain
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(x, y + 10, TILE_SIZE, 2);
      ctx.fillRect(x, y + 22, TILE_SIZE, 1);
    }
  }
  // Warm lighting overlay
  const gradient = ctx.createRadialGradient(400, 300, 50, 400, 300, 400);
  gradient.addColorStop(0, 'rgba(255,200,100,0.1)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function renderNightArea(ctx: CanvasRenderingContext2D, state: GameState) {
  // Dark grass
  for (let x = 0; x < CANVAS_WIDTH; x += TILE_SIZE) {
    for (let y = 0; y < CANVAS_HEIGHT; y += TILE_SIZE) {
      const shade = ((x + y) / TILE_SIZE) % 2 === 0 ? '#1a3a1a' : '#153015';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      // Grass blades
      ctx.fillStyle = '#2a5a2a';
      const seed = (x * 7 + y * 13) % 5;
      ctx.fillRect(x + seed * 5, y + 8, 2, 6);
      ctx.fillRect(x + seed * 3 + 10, y + 15, 2, 5);
    }
  }
  // Dark overlay
  ctx.fillStyle = 'rgba(0,0,30,0.4)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Player light
  const gradient = ctx.createRadialGradient(state.player.x, state.player.y, 10, state.player.x, state.player.y, 150);
  gradient.addColorStop(0, 'rgba(255,200,100,0.15)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function renderWorldObjects(ctx: CanvasRenderingContext2D, state: GameState) {
  for (const obj of state.worldObjects) {
    switch (obj.type) {
      case 'wall':
        if (state.phase === 'DAY') {
          ctx.fillStyle = '#4a3520';
          ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
          ctx.fillStyle = '#5a4530';
          ctx.fillRect(obj.x + 2, obj.y + 2, obj.width - 4, obj.height - 4);
        } else {
          ctx.fillStyle = '#2a2a2a';
          ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
          ctx.fillStyle = '#3a3a3a';
          ctx.fillRect(obj.x + 2, obj.y + 2, obj.width - 4, obj.height - 4);
          // Moss
          ctx.fillStyle = '#1a4a1a';
          ctx.fillRect(obj.x + 4, obj.y + obj.height - 6, 8, 4);
        }
        break;
      case 'furniture':
        ctx.fillStyle = '#5a3a1a';
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        ctx.fillStyle = '#6a4a2a';
        ctx.fillRect(obj.x + 2, obj.y + 2, obj.width - 4, obj.height - 4);
        // Items on shelf
        if (state.phase === 'DAY') {
          ctx.fillStyle = '#ff4444';
          ctx.fillRect(obj.x + 10, obj.y + 4, 8, 12);
          ctx.fillStyle = '#44ff44';
          ctx.fillRect(obj.x + 30, obj.y + 4, 8, 12);
          ctx.fillStyle = '#4444ff';
          ctx.fillRect(obj.x + 50, obj.y + 4, 8, 12);
        }
        break;
      case 'cauldron':
        // Cauldron body
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.ellipse(obj.x + 32, obj.y + 45, 28, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.ellipse(obj.x + 32, obj.y + 35, 24, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        // Bubbling liquid
        const time = Date.now() * 0.003;
        ctx.fillStyle = state.cauldronSlots.length > 0 ? '#884488' : '#446644';
        ctx.beginPath();
        ctx.ellipse(obj.x + 32, obj.y + 35, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        // Bubbles
        for (let i = 0; i < 3; i++) {
          const bx = obj.x + 22 + Math.sin(time + i * 2) * 10;
          const by = obj.y + 30 + Math.cos(time + i * 3) * 5;
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        // Legs
        ctx.fillStyle = '#333';
        ctx.fillRect(obj.x + 12, obj.y + 50, 6, 12);
        ctx.fillRect(obj.x + 46, obj.y + 50, 6, 12);
        break;
      case 'door': {
        // Apertura (vano) dietro la porta così non copre il muro/passaggio sottostante
        ctx.fillStyle = state.phase === 'DAY' ? '#120a04' : '#0d150d';
        ctx.fillRect(obj.x + 4, obj.y + 4, obj.width - 8, obj.height - 4);
        // Cornice
        ctx.strokeStyle = state.phase === 'DAY' ? '#6a4a2a' : '#3a5a3a';
        ctx.lineWidth = 3;
        ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
        // Handle
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(obj.x + obj.width - 14, obj.y + obj.height / 2, 4, 4);
        // Label
        ctx.fillStyle = '#fff';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(state.phase === 'DAY' ? '→ Notte' : '→ Bottega', obj.x + obj.width / 2, obj.y - 5);
        ctx.textAlign = 'left';
        break;
      }
    }
  }
}

function renderNightIngredients(ctx: CanvasRenderingContext2D, state: GameState) {
  const time = Date.now() * 0.003;
  for (const obj of state.nightIngredients) {
    const type = obj.data.ingredientType;
    const def = INGREDIENT_DEFS[type];
    const bobY = Math.sin(time + obj.x) * 3;

    // Glow
    ctx.fillStyle = `rgba(${hexToRgb(def.color)},0.3)`;
    ctx.beginPath();
    ctx.arc(obj.x + 12, obj.y + 12 + bobY, 16, 0, Math.PI * 2);
    ctx.fill();

    // Icon
    ctx.font = '18px serif';
    ctx.textAlign = 'center';
    ctx.fillText(def.icon, obj.x + 12, obj.y + 18 + bobY);
    ctx.textAlign = 'left';
  }
}

function hexToRgb(hex: string): string {
  const num = parseInt(hex.slice(1), 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

function renderNPC(ctx: CanvasRenderingContext2D, state: GameState) {
  const { x, y } = state.npcPosition;
  const time = Date.now() * 0.002;
  const bob = Math.sin(time) * 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#4444aa';
  ctx.fillRect(x - 10, y - 10 + bob, 20, 24);

  // Head
  ctx.fillStyle = '#ffcc88';
  ctx.fillRect(x - 8, y - 22 + bob, 16, 14);

  // Hat (wizard)
  ctx.fillStyle = '#2222aa';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 22 + bob);
  ctx.lineTo(x, y - 38 + bob);
  ctx.lineTo(x + 10, y - 22 + bob);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#000';
  ctx.fillRect(x - 4, y - 18 + bob, 3, 3);
  ctx.fillRect(x + 2, y - 18 + bob, 3, 3);

  // Name tag
  ctx.fillStyle = '#fff';
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(state.npc!.name, x, y - 42 + bob);

  // Request bubble
  if (!state.npcServed) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const bubbleX = x - 60;
    const bubbleY = y - 75;
    roundRect(ctx, bubbleX, bubbleY, 120, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = '9px monospace';
    ctx.fillText(state.npc!.request.substring(0, 22), bubbleX + 60, bubbleY + 13);
    ctx.fillText(state.npc!.request.substring(22), bubbleX + 60, bubbleY + 24);
    // Bubble pointer
    ctx.beginPath();
    ctx.moveTo(x - 5, bubbleY + 30);
    ctx.lineTo(x + 5, bubbleY + 30);
    ctx.lineTo(x, bubbleY + 38);
    ctx.fill();
  }
  ctx.textAlign = 'left';
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderPlayer(ctx: CanvasRenderingContext2D, state: GameState) {
  const { x, y } = state.player;
  const dir = state.playerDir;
  const frame = state.playerFrame;
  const isMoving = state.keys.size > 0 && state.screen === 'PLAYING';
  const walkOffset = isMoving ? Math.sin(frame * Math.PI / 2) * 2 : 0;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body (robe)
  ctx.fillStyle = '#6633aa';
  ctx.fillRect(x - 9, y - 6, 18, 20);

  // Head
  ctx.fillStyle = '#ffcc88';
  ctx.fillRect(x - 7, y - 18, 14, 13);

  // Hat (pointed wizard hat)
  ctx.fillStyle = '#4411aa';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 18);
  ctx.lineTo(x + 2, y - 34);
  ctx.lineTo(x + 9, y - 18);
  ctx.fill();
  // Hat brim
  ctx.fillStyle = '#5522bb';
  ctx.fillRect(x - 11, y - 19, 22, 4);

  // Eyes based on direction
  ctx.fillStyle = '#000';
  if (dir === 0) { // down
    ctx.fillRect(x - 4, y - 12, 3, 3);
    ctx.fillRect(x + 2, y - 12, 3, 3);
  } else if (dir === 2) { // up
    // No eyes visible
  } else if (dir === 1) { // left
    ctx.fillRect(x - 5, y - 12, 3, 3);
  } else { // right
    ctx.fillRect(x + 3, y - 12, 3, 3);
  }

  // Legs animation
  ctx.fillStyle = '#442288';
  if (isMoving) {
    ctx.fillRect(x - 6, y + 14 + walkOffset, 5, 6);
    ctx.fillRect(x + 2, y + 14 - walkOffset, 5, 6);
  } else {
    ctx.fillRect(x - 6, y + 14, 5, 6);
    ctx.fillRect(x + 2, y + 14, 5, 6);
  }

  // Boots
  ctx.fillStyle = '#553311';
  ctx.fillRect(x - 7, y + 18, 6, 3);
  ctx.fillRect(x + 2, y + 18, 6, 3);
}

function renderParticles(ctx: CanvasRenderingContext2D, state: GameState) {
  for (const p of state.particles) {
    const alpha = p.life / 40;
    ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
}

function renderMessage(ctx: CanvasRenderingContext2D, message: string, timer: number) {
  const alpha = Math.min(1, timer / 30);
  ctx.fillStyle = `rgba(0,0,0,${0.8 * alpha})`;
  roundRect(ctx, 150, 520, 500, 40, 8);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,204,0,${alpha})`;
  ctx.lineWidth = 2;
  roundRect(ctx, 150, 520, 500, 40, 8);
  ctx.stroke();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.font = '13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(message, 400, 545);
  ctx.textAlign = 'left';
}

function renderDialogue(ctx: CanvasRenderingContext2D, text: string) {
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  roundRect(ctx, 50, 500, 700, 60, 8);
  ctx.fill();
  ctx.strokeStyle = '#6644aa';
  ctx.lineWidth = 2;
  roundRect(ctx, 50, 500, 700, 60, 8);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, 400, 535);
  ctx.textAlign = 'left';
}

function renderQTE(ctx: CanvasRenderingContext2D, state: GameState) {
  // Overlay
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Title
  ctx.fillStyle = '#ffcc00';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🎯 RACCOLTA! Premi SPAZIO al momento giusto!', CANVAS_WIDTH / 2, 200);

  // Ingredient name
  const def = INGREDIENT_DEFS[state.qteIngredient];
  ctx.font = '16px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(`${def.icon} ${def.name}`, CANVAS_WIDTH / 2, 240);

  // QTE Bar
  const barX = 200;
  const barY = 280;
  const barW = 400;
  const barH = 30;

  // Bar background
  ctx.fillStyle = '#333';
  roundRect(ctx, barX, barY, barW, barH, 6);
  ctx.fill();

  // Target zone (green)
  const targetX = barX + state.qteTarget.start * barW;
  const targetW = (state.qteTarget.end - state.qteTarget.start) * barW;
  ctx.fillStyle = 'rgba(0,255,100,0.4)';
  ctx.fillRect(targetX, barY, targetW, barH);
  ctx.strokeStyle = '#00ff66';
  ctx.lineWidth = 2;
  ctx.strokeRect(targetX, barY, targetW, barH);

  // Moving indicator
  const indicatorX = barX + state.qtePosition * barW;
  ctx.fillStyle = '#ff4444';
  ctx.fillRect(indicatorX - 3, barY - 5, 6, barH + 10);
  ctx.fillStyle = '#fff';
  ctx.fillRect(indicatorX - 1, barY - 3, 2, barH + 6);

  // Instructions
  ctx.fillStyle = '#aaa';
  ctx.font = '12px monospace';
  ctx.fillText('Zona verde = Puro (migliore) | Fuori = Agitato', CANVAS_WIDTH / 2, 340);
  ctx.fillText('Premi SPAZIO per raccogliere!', CANVAS_WIDTH / 2, 365);

  ctx.textAlign = 'left';
}

function renderCraftingUI(ctx: CanvasRenderingContext2D, state: GameState) {
  // Overlay
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Panel
  ctx.fillStyle = '#1a1a2e';
  roundRect(ctx, 100, 50, 600, 500, 12);
  ctx.fill();
  ctx.strokeStyle = '#6644aa';
  ctx.lineWidth = 3;
  roundRect(ctx, 100, 50, 600, 500, 12);
  ctx.stroke();

  // Title
  ctx.fillStyle = '#ffcc00';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('⚗️ ALAMBICCO', 400, 90);

  // Cauldron slots
  ctx.fillStyle = '#333';
  roundRect(ctx, 250, 110, 130, 60, 8);
  ctx.fill();
  roundRect(ctx, 420, 110, 130, 60, 8);
  ctx.fill();

  for (let i = 0; i < 2; i++) {
    if (state.cauldronSlots[i]) {
      const slot = state.cauldronSlots[i];
      ctx.font = '24px serif';
      ctx.fillText(slot.icon, i === 0 ? 315 : 485, 148);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#ccc';
      ctx.fillText(slot.name.substring(0, 14), i === 0 ? 315 : 485, 165);
    } else {
      ctx.fillStyle = '#666';
      ctx.font = '12px monospace';
      ctx.fillText('Vuoto', i === 0 ? 315 : 485, 145);
    }
  }

  // Plus sign
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('+', 400, 145);

  // Inventory
  ctx.fillStyle = '#ffcc00';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('Inventario (premi 1-9 per aggiungere):', 400, 210);

  if (state.inventory.length === 0) {
    ctx.fillStyle = '#888';
    ctx.font = '14px monospace';
    ctx.fillText('Nessun ingrediente. Vai di notte a raccogliere!', 400, 250);
  } else {
    state.inventory.forEach((item, idx) => {
      const y = 240 + idx * 35;
      if (y > 450) return;
      ctx.fillStyle = idx < 9 ? 'rgba(100,100,200,0.2)' : 'rgba(50,50,50,0.2)';
      roundRect(ctx, 150, y - 10, 500, 30, 4);
      ctx.fill();

      ctx.font = '18px serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(item.ingredient.icon, 170, y + 10);
      ctx.font = '13px monospace';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(`${idx + 1}. ${item.ingredient.name}`, 200, y + 8);
      ctx.fillStyle = '#aaa';
      ctx.fillText(`x${item.quantity}`, 500, y + 8);
      ctx.textAlign = 'center';
    });
  }

  // Buttons info
  ctx.fillStyle = '#aaa';
  ctx.font = '12px monospace';
  ctx.fillText('[ENTER] Combina | [ESC/E] Rimuovi/Chiudi', 400, 520);

  // Recipe hint
  ctx.fillStyle = '#888';
  ctx.font = '11px monospace';
  if (state.cauldronSlots.length === 2) {
    const ids = state.cauldronSlots.map(s => s.id).sort();
    let found = false;
    for (const key of Object.keys(RECIPES)) {
      const recipe = RECIPES[key];
      const recipeIds = [...recipe.ingredients].sort();
      if (recipeIds[0] === ids[0] && recipeIds[1] === ids[1]) {
        ctx.fillStyle = '#00ff88';
        ctx.fillText(`→ ${recipe.name}`, 400, 490);
        found = true;
        break;
      }
    }
    if (!found) {
      ctx.fillStyle = '#ff4444';
      ctx.fillText('→ Nessuna ricetta valida!', 400, 490);
    }
  }

  ctx.textAlign = 'left';
}

function renderHints(ctx: CanvasRenderingContext2D, state: GameState) {
  if (state.phase === 'DAY') {
    // Cauldron hint
    const cauldron = state.worldObjects.find(o => o.type === 'cauldron');
    if (cauldron && distance(state.player, { x: cauldron.x + 32, y: cauldron.y + 32 }) < 80) {
      ctx.fillStyle = 'rgba(255,204,0,0.9)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] Usa Alambicco', cauldron.x + 32, cauldron.y - 10);
      ctx.textAlign = 'left';
    }
    // NPC hint
    if (distance(state.player, state.npcPosition) < 80 && !state.npcServed) {
      ctx.fillStyle = 'rgba(255,204,0,0.9)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] Parla/Vendi', state.npcPosition.x, state.npcPosition.y + 35);
      ctx.textAlign = 'left';
    }
    // Door hint
    const door = state.worldObjects.find(o => o.type === 'door');
    if (door && distance(state.player, { x: door.x + 30, y: door.y + 20 }) < 70) {
      ctx.fillStyle = 'rgba(255,204,0,0.9)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] Esci di notte', door.x + 30, door.y - 15);
      ctx.textAlign = 'left';
    }
  } else {
    // Night hints
    for (const obj of state.nightIngredients) {
      if (distance(state.player, { x: obj.x + 12, y: obj.y + 12 }) < 60) {
        ctx.fillStyle = 'rgba(255,204,0,0.9)';
        ctx.font = '11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('[E] Raccogli', obj.x + 12, obj.y - 10);
        ctx.textAlign = 'left';
      }
    }
    const door = state.worldObjects.find(o => o.type === 'door');
    if (door && distance(state.player, { x: door.x + 30, y: door.y + 16 }) < 70) {
      ctx.fillStyle = 'rgba(255,204,0,0.9)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] Torna alla bottega', door.x + 30, door.y - 10);
      ctx.textAlign = 'left';
    }
  }
}
