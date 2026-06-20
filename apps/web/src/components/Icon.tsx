/**
 * Product icons — a curated map of lucide-react icons used for inventory items, keyed
 * by stable string keys stored on the product (assetType.icon). Named imports keep the
 * bundle tree-shaken. Unknown/empty keys fall back to Package. The PRODUCT_ICON_KEYS
 * list drives the icon picker.
 */
import {
  Armchair, Sofa, Bed, Table, Lamp, Presentation, Projector, Tv, Monitor, Laptop, Tablet,
  Smartphone, Keyboard, Mouse, Printer, Webcam, Video, Speaker, Volume2, Mic, Headphones,
  Radio, Music, Cable, Plug, Lightbulb, Flashlight, Wifi, Router, Server, HardDrive, Cpu, Usb,
  Utensils, Coffee, Wine, Beer, Refrigerator, Microwave, ShoppingCart, Package, Boxes, Box,
  Container, Archive, Truck, Trash2, Wrench, Hammer, Ruler, Flag, Tent, Umbrella, Fan,
  Thermometer, Flame, Snowflake, DoorOpen, Building2, Warehouse, Store, Shield, Clock, Calendar,
  Ticket, Shirt, Gift, Flower, Sparkles, Disc, Cctv, PartyPopper, Wind,
  type LucideIcon,
} from 'lucide-react';

export const PRODUCT_ICON_MAP: Record<string, LucideIcon> = {
  chair: Armchair, sofa: Sofa, bed: Bed, table: Table, lamp: Lamp, presentation: Presentation,
  projector: Projector, tv: Tv, monitor: Monitor, laptop: Laptop, tablet: Tablet, phone: Smartphone,
  keyboard: Keyboard, mouse: Mouse, printer: Printer, webcam: Webcam, camera: Cctv, video: Video,
  speaker: Speaker, 'speaker-2': Volume2, mic: Mic, headphones: Headphones, radio: Radio, music: Music,
  cable: Cable, plug: Plug, lightbulb: Lightbulb, flashlight: Flashlight, wifi: Wifi, router: Router,
  server: Server, 'hard-drive': HardDrive, cpu: Cpu, usb: Usb, utensils: Utensils, coffee: Coffee,
  wine: Wine, beer: Beer, fridge: Refrigerator, microwave: Microwave, cart: ShoppingCart,
  package: Package, boxes: Boxes, box: Box, container: Container, archive: Archive, truck: Truck,
  trash: Trash2, wrench: Wrench, hammer: Hammer, ruler: Ruler, flag: Flag, tent: Tent,
  umbrella: Umbrella, fan: Fan, wind: Wind, thermometer: Thermometer, flame: Flame, snowflake: Snowflake,
  door: DoorOpen, building: Building2, warehouse: Warehouse, store: Store, shield: Shield,
  clock: Clock, calendar: Calendar, ticket: Ticket, shirt: Shirt, gift: Gift, flower: Flower,
  party: PartyPopper, disc: Disc, sparkles: Sparkles,
};

/** Stable keys for the picker (also the values stored on the product). */
export const PRODUCT_ICON_KEYS = Object.keys(PRODUCT_ICON_MAP);

export function Icon({ name, size = 18, color = 'currentColor' }: { name?: string | null; size?: number; color?: string }) {
  const Cmp = (name && PRODUCT_ICON_MAP[name]) || Package;
  return <Cmp size={size} color={color} strokeWidth={1.75} />;
}
