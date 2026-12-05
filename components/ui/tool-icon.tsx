const GLYPH_RULES: { test: RegExp; glyph: string }[] = [
  {
    test: /(drill|saw|hammer|wrench|screw|spanner|pliers|ladder|paint|tool|diy|workshop|sander)/i,
    glyph: "🛠️",
  },
  {
    test: /(garden|plant|mower|rake|hedge|soil|shovel|pruner|outdoor|lawn)/i,
    glyph: "🌿",
  },
  {
    test: /(kitchen|cook|bake|blender|mixer|oven|grill|pan\b|pot\b|coffee|kettle|dish)/i,
    glyph: "🍳",
  },
  {
    test: /(camera|lens|photo|tripod|gopro|drone|video|projector|mic\b)/i,
    glyph: "📷",
  },
  {
    test: /(guitar|piano|music|amp\b|speaker|dj|record|synth|ukulele)/i,
    glyph: "🎸",
  },
  {
    test: /(bike|bicycle|scooter|skate|snowboard|ski\b|surf|kayak|canoe)/i,
    glyph: "🚲",
  },
  {
    test: /(ps5|ps4|ps3|xbox|switch|nintendo|console|gaming|video game|gta)/i,
    glyph: "🎮",
  },
  {
    test: /(book|board|puzzle|lego|dice|card|game)/i,
    glyph: "🎲",
  },
  {
    test: /(laptop|computer|projector|tv\b|monitor|tech|cable|charger|printer|router|console)/i,
    glyph: "💻",
  },
  {
    test: /(vacuum|clean|mop|steam|pressure|washer|broom)/i,
    glyph: "🧹",
  },
  {
    test: /(tent|sleep|bag|backpack|hike|fish|camp|binocular)/i,
    glyph: "🏕️",
  },
  {
    test: /(party|event|table|chair|decor|fairy|light|tent|canopy)/i,
    glyph: "🎉",
  },
  {
    test: /(sew|fabric|craft|knit|yarn|glue)/i,
    glyph: "🧵",
  },
  {
    test: /(baby|child|toy|stroller)/i,
    glyph: "🧸",
  },
  {
    test: /(car|auto|jack|tyre|tire|roof|rack)/i,
    glyph: "🚗",
  },
];

const TONES = [
  "bg-[#e7f0e8]",
  "bg-[#fdf1dd]",
  "bg-[#eceef9]",
  "bg-[#f9e9e2]",
  "bg-[#eaf4f1]",
  "bg-[#f3eef8]",
];

const SIZES = {
  sm: "h-10 w-10 text-lg rounded-xl",
  md: "h-12 w-12 text-xl rounded-2xl",
  lg: "h-14 w-14 text-2xl rounded-2xl",
} as const;

function hashText(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 9973;
  }
  return hash;
}

export function toolGlyph(name: string, category: string) {
  const text = `${name} ${category}`;
  const match = GLYPH_RULES.find((rule) => rule.test.test(text));
  return match?.glyph ?? "📦";
}

/** Decorative category glyph for a tool. */
export function ToolAvatar({
  name,
  category,
  size = "md",
  className = "",
}: {
  name: string;
  category: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const tone = TONES[hashText(`${name} ${category}`) % TONES.length];

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center ${tone} ${SIZES[size]} shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] ring-1 ring-inset ring-black/[0.04] ${className}`}
    >
      <span className="translate-y-[0.5px] leading-none">
        {toolGlyph(name, category)}
      </span>
    </span>
  );
}
