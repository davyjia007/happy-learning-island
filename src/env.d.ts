/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module "@lucide/vue" {
  import type { DefineComponent } from "vue";
  type IconComponent = DefineComponent<
    Record<string, unknown>,
    Record<string, unknown>,
    unknown
  >;
  export const ArrowLeft: IconComponent;
  export const BarChart3: IconComponent;
  export const BookOpen: IconComponent;
  export const Brain: IconComponent;
  export const CaseUpper: IconComponent;
  export const Check: IconComponent;
  export const CheckCircle2: IconComponent;
  export const CircleDot: IconComponent;
  export const Cloud: IconComponent;
  export const ChevronRight: IconComponent;
  export const Clock3: IconComponent;
  export const Coins: IconComponent;
  export const Flame: IconComponent;
  export const Flower2: IconComponent;
  export const Gamepad2: IconComponent;
  export const Gauge: IconComponent;
  export const Gift: IconComponent;
  export const Gem: IconComponent;
  export const Grid3x3: IconComponent;
  export const Hand: IconComponent;
  export const Heart: IconComponent;
  export const Home: IconComponent;
  export const Image: IconComponent;
  export const Lightbulb: IconComponent;
  export const ListOrdered: IconComponent;
  export const Lock: IconComponent;
  export const LockKeyhole: IconComponent;
  export const Play: IconComponent;
  export const Puzzle: IconComponent;
  export const RotateCcw: IconComponent;
  export const Shapes: IconComponent;
  export const Shield: IconComponent;
  export const ShieldCheck: IconComponent;
  export const ShoppingBag: IconComponent;
  export const Sparkles: IconComponent;
  export const Star: IconComponent;
  export const TextCursorInput: IconComponent;
  export const Target: IconComponent;
  export const Trash2: IconComponent;
  export const TrendingUp: IconComponent;
  export const Trophy: IconComponent;
  export const Volume2: IconComponent;
  export const VolumeX: IconComponent;
  export const Languages: IconComponent;
}
