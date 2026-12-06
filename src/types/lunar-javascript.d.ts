declare module 'lunar-javascript' {
  interface SolarLike {
    getYear(): number; getMonth(): number; getDay(): number;
    getHour(): number; getMinute(): number; getSecond(): number;
    toYmdHms(): string;
    getLunar(): LunarLike;
  }
  interface EightCharLike {
    getYear(): string; getMonth(): string; getDay(): string; getTime(): string;
    setSect(sect: number): void;
  }
  interface LunarLike {
    getJieQiTable(): Record<string, SolarLike>;
    getEightChar(): EightCharLike;
  }
  export const Solar: {
    fromYmd(y: number, m: number, d: number): SolarLike;
    fromYmdHms(y: number, m: number, d: number, h: number, mi: number, s: number): SolarLike;
  };
}
