// What each icon does when it is pointed at. The first rule that fits wins.
export const DIR = /(?:^|-)(?:arrow|arrows|chevron|chevrons|corner|move|carets?|trending|redo|undo|reply|forward|skip|step|log|rewind|fast|flag|between|panel)?-?(?:.*-)?(up-left|up-right|down-left|down-right|up|down|left|right)(?:-|$)/
const R: [RegExp, string][] = [
  [/^agents$/, "launch"],
  [/^mac-(mini|studio)$/, "press"],
  [/^(image|images|gallery|wallpaper|picture|film|clapperboard)(?=-|$)/, "flap"],
  [/^external-link(?=-|$)/, "press"],
  [/^square-(letter|asterisk|sigma|pi|pilcrow|function|radical|divide|percent|parking|m|code|star|sparkles|library|power|activity)(?=-|$)/, "flip"],
  [/^(square-(dashed|padding|split|round-corner|dimensions|text|list|menu|kanban|chart|equal|square|stack|bottom)|axis-3d|angle|parallelogram|decimals|inspection-panel|pc-case|shelving-unit|rail-symbol|towel-rack|tic-tac-toe|settings-2|scratch-blocks|qr-code|microchip|videotape|ligature|trending-up-down)(?=-|$)/, "stretch"],
  [/^(square|pause|eject|airplay|screen-share|cap|graduation-cap|opacity|handle|unplug)(?=-|$)/, "press"],
  [/^(whistle|biohazard|remove-formatting|mound-shovel|screwdriver|palette|shopping-basket|leather|hole)(?=-|$)/, "wiggle"],
  [/^(houses|persons-holding-hands|groceries|ampersands|radical)(?=-|$)/, "hop"],
  [/^(tower-control|utility-pole|dam|bolt)(?=-|$)/, "guard"],
  [/^(folder|folders|book|binoculars|door|wardrobe|library-big|app-window|suitcase|presentation|cinema|playing-card|playing-cards|mails|messages-square)(?=-|$)/, "open"],
  [/^(file|files|clipboard|sheet|notebook|sticky|shredder|solar-panel|id-card|contact|certificate|land-plot|captions|credit-card|card-sim|hd|ad)(?=-|$)/, "flap"],
  [/^(message|messages|speech|quote|mouth|phone|headset|headphones|headphone|earbuds|languages)(?=-|$)/, "talk"],
  [/^(search|zoom|compass|telescope|globe|earth|parking-meter|scan-search|radius|diameter|drafting-compass|locate)(?=-|$)/, "seek"],
  [/^(shield|vault|fence|brick-wall|hard-hat|football-helmet|octagon|hexagon|pentagon|triangle|bridge|castle|landmark|balcony|engine|container|anvil|stone|tombstone)(?=-|$)/, "guard"],
  [/^(badge|coins|bitcoin|currency|dollar-sign|euro|pound-sterling|japanese-yen|indian-rupee|russian-ruble|turkish-lira|swiss-franc|georgian-lari|saudi-riyal|philippine-peso|nepali-rupee|nigerian-naira|kazakh-tenge|emirati-dirham|bangladeshi-taka|belarusian-ruble|azerbaijani-manat|armenian-dram|copyright|copyleft|creative-commons|contrast|eclipse|blend|cd|tablets|circle-(dollar-sign|euro|pound-sterling|star|percent|letter-[a-z]|parking))(?=-|$)/, "flip"],
  [/^(calendar|calendars|layers|layer)(?=-|$)/, "swing"],
  [/^(check|plus|cross|info|question-mark|dot|circle-(check|alert|help|plus|question-mark|user|user-round|dot|stop))(?=-|$)/, "beat"],
  [/^(clock|circle|circles|gauge|squircle|ellipse|stopwatch|timer)(?=-|$)/, "roll"],
  [/^(zodiac|astroid|octocat|github|gitlab|twitter|twitch|slack|figma|facebook|instagram|linkedin|youtube|trello|framer|codepen|codesandbox|dribbble|pocket)(?=-|$)/, "flicker"],
  [/^(arrow|arrows|chevrons|chevron|carets|equal|ellipsis|grip|link|unlink|stairs|battery|elevator|memory-stick|test-tubes|fingerprint|subscript|superscript|numbers|library)(?=-|$)/, "stretch"],
  [/^(loader|fan|cog|settings$|disc|aperture|life-buoy|ship-wheel|steering|ferris|radiation|snowflake|sun(-dim|-medium)?$|atom|orbit|galaxy|loader-pinwheel|tornado|turntable|washing|shell|lollipop|pinwheel|virus|germ|asterisk|asterism|clover|chromium|volleyball|basketball|baseball|football$|tennis-ball|beach-ball|dribbble|rugby|cookie|donut|torus|citrus|circle-dashed|circle-dotted|radar|crosshair|locate|target|goal|film-reel|component|squirrel-?wheel|recycle|refresh|rotate|iteration|repeat|sync|history|timer-reset|drone|hurricane|wind-arrow-up|wind-arrow-down)(?=-|$)/, "spin"],
  [/refresh|rotate|-sync|history|-backup|rewind-?ccw|recycle/, "spin"],
  [/^(heart|activity|hand-heart|pulse|biceps|venus|mars|transgender|non-binary|droplets?$|droplet|radio|podcast|nfc|vibrate|siren|megaphone|speaker|rss|cast|wifi|signal|volume|audio|mic|ear|broadcast|satellite|antenna|bluetooth|smartphone-nfc|contactless|voicemail|speech|boom-box|drum|webhook|circle-pulse|concierge|alarm-smoke)(?=-|$)/, "beat"],
  [/^(bell|lamp|lightbulb|alarm|award|medal|tag|tags|key|key-round|key-square|lasso|cherry|ribbon|pendant|anchor|grape|plug|cable|earth-lock|lock|watch|id-card-lanyard|stethoscope|shopping-bag|handbag|paper-bag|luggage|backpack|briefcase|baggage|umbrella|parasol|balloon|scale|gavel|crane|metronome|metro|hanger|shirt|jacket|traffic|signpost|milestone|store|torii|banana|pin|map-pin|paperclip|fishing|gem|diamond|pocket|wallet|toolbox|tool-case|first-aid)(?=-|$)/, "swing"],
  [/^(rocket|plane|send|navigation|helicopter|bird|feather|paper-plane|wand|sword|swords|axe|dart|bow|pickaxe|shuttlecock|origami|satellite|telescope|hot-air|zodiac-sagittarius|mouse-pointer|kayak|sparkle$)(?=-|$)/, "launch"],
  [/^(cat|dog|rabbit|squirrel|rat|turtle|snail|panda|piggy|duck|bug|bot|baby|ghost|skull|person|user|users|footprints|paw|accessibility|worm|toy|drama|venetian|face|smile|laugh|frown|meh|angry|annoyed|crown|dices|dice|chess|puzzle|blocks|boxes|box|package|gift|apple|egg|croissant|carrot|cupcake|cake|ice|dessert|popcorn|candy|broccoli|avocado|mango|bean|nut|hop|wheat|salad|soup|sandwich|hamburger|pizza|ham|beef|bacon|drumstick|cheese|chocolate|cooking|chef|toilet|sofa|armchair|rocking|bed|tooth|contact|spade|club|gamepad|joystick|trophy|podium|party|circle-pile|robot|venn|rose|flower|sticker|stamp|shapes|cuboid|cone|cylinder|pyramid|tent|castle|church|mosque|house|home|building|hotel|school|university|hospital|factory|warehouse|landmark|lighthouse|igloo|dome|doghouse|birdhouse)(?=-|$)/, "hop"],
  [/^(car|truck|bus|van|train|tram|bike|motorbike|moped|scooter|tractor|ambulance|caravan|trailer|forklift|ship|sailboat|cable-car|shopping-cart|hand-truck|roller|fuel|ev-charger|traffic|road|person-cycling|shuffle|luggage|ice-skate|sport-shoe)(?=-|$)/, "drive"],
  [/^(flame|zap|sparkles|fire|cloud-lightning|sunrise|sunset|sun|star|moon|flashlight|spotlight|cigarette|cloud-sun|haze|laser|projector|glow|lamp|plug-zap|battery-charging|bomb|construction|tv|monitor|brain|cpu|lightning|gpu|flash)(?=-|$)/, "flicker"],
  [/^(eye|view|glasses|scan|binoculars|webcam|camera|switch-camera|focus|fullscreen|hat|mirror|lens|image|images|gallery|wallpaper|picture|video|camcorder|film|clapperboard|cctv)(?=-|$)/, "blink"],
  [/^(tree|trees|leaf|leafy|sprout|plant|flag|waves?|wind|vegan|cannabis|shrub|park|palmtree|fish|shrimp|big-wave|thermometer|spline|line-squiggle|route|dna|rainbow|infinity|banknote|receipt|scroll|newspaper|map|ticket|tickets|bookmark|feather|swatch|curtains|theater|blinds|sticky|note|notepad|flip|panda|snail)(?=-|$)/, "sway"],
  [/^(cloud|cloudy|balloon|bubbles|ball-wave|mountain|volcano|umbrella|soap|spray|shower|heater|air-vent|bath)(?=-|$)/, "float"],
  [/^(beer|wine|martini|coffee|cup|glass|milk|bottle|flask|beaker|test-tube|syringe|pipette|pill|paint|paintbrush|brush|can|carton|perfume|tube|iv-bag|blender|bowl|popsicle|microwave|refrigerator|amphora|torch|barrel|funnel|filter|hourglass|bucket|spray-can|droplet|fire-extinguisher|faucet|utensils|spool|pocket-knife|bandage|weight)(?=-|$)/, "pour"],
  [/(^|-)(alert|warning|x|ban|off|exclamation|minus|trash|delete|eraser|error|crash|broken|crack|fracture|closed|angry|missed|conflict)(-|$)/, "shake"],
  [/^(hammer|wrench|screw|drill|shovel|trowel|broom|mop|toothbrush|spatula|pen|pencil|highlighter|signature|scissors|slice|ruler|guitar|piano|violin|clef|music|eighth|sixteenth|half-note|thumbs|hand|hands|handshake|grab|pointer|phone|hockey|hiking|table-tennis|bowling|golf|boxing|crop|lectern|microscope|magnet|bone|dumbbell|text-pen|square-pen|type|bold|italic|underline|strikethrough|letter|letters|case|a|languages|whole|spell|omega|pi$|phi|lambda|sigma|section|ampersand|quote|pilcrow|heading|hash|at-sign)(?=-|$)/, "wiggle"],
  [/^(terminal|keyboard|mouse|computer|laptop|calculator|touchpad|printer|toggle|power|square-terminal|cassette|radio-receiver|gamepad|command|option|space|stamp|save|hard-drive|server|database|smartphone|tablet|download|import|inbox|archive|mailbox|mail|dock|circle-power|text-cursor|disc-album|album|vote|webcam|router|usb|hdmi|ethernet|display-port|midi)(?=-|$)/, "press"],
  [/^(align|text|list|menu|rows|columns|table|sheet|grid|layout|panel|panels|kanban|chart|sliders|between|stretch|fold|unfold|expand|shrink|maximize|minimize|scaling|move|separator|gap|margin|line|stroke|gantt|logs|form|summary|tally|barcode|equal|diff|braces|brackets|parentheses|code|variable|regex|binary|percent|divide|infinity|ungroup|group|combine|squares|send-to|bring-to|replace|copy|ruler|proportions|ratio|rectangle|frame|crop|picture|tangent|vector|git|network|waypoints|share|graph|split|merge|workflow|diagram|circuit|cpu|orbit|timeline|baseline|letter-spacing|wrap)(?=-|$)/, "stretch"],
]
export type Dir = "u" | "d" | "l" | "r" | "ul" | "ur" | "dl" | "dr"
const SHORT: Record<string, Dir> = { up: "u", down: "d", left: "l", right: "r", "up-left": "ul", "up-right": "ur", "down-left": "dl", "down-right": "dr" }
export function way(name: string): Dir | undefined {
  if (/^(download|import|log-in|arrow-down-to|save)/.test(name)) return name.startsWith("log") ? "r" : "d"
  if (/^(upload|share$|external-link|log-out|trending-up$)/.test(name)) return name === "external-link" || name === "trending-up" ? "ur" : name === "log-out" ? "r" : "u"
  if (/^(play|step-forward|skip-forward|fast-forward|forward|redo|send-horizontal|merge)/.test(name)) return name === "merge" ? "u" : "r"
  if (/^(rewind|step-back|skip-back|undo|reply)/.test(name)) return "l"
  if (!/(arrow|chevron|move|corner|caret|trending|exit|enter|triangle-right|circle-play)/.test(name)) return
  if (/(up-down|down-up|left-right|right-left|horizontal|vertical|diagonal|from-axis|to-axis)/.test(name)) return
  const all = [...name.matchAll(/(up-left|up-right|down-left|down-right|up|down|left|right)(?=-|$)/g)]; if (!all.length) return
  // `corner-down-right` ends in the way it points; so does `arrow-down-left`.
  const m = /^corner/.test(name) ? name.split("-").at(-1)! : all[0][0]
  return SHORT[m] }
export function body(name: string, alone: boolean): string {
  const w = way(name); if (w && (alone || /^(arrow|skip|step|redo|undo|reply|move|chevron)-/.test(name))) return `go-${w}`
  if (/(-off|slash)$/.test(name)) return "shake"
  for (const [r, m] of R) if (r.test(name)) return m
  return "tilt" }
/// How the loose pieces move. `n` is how many there are, `hub`: they start in the middle of a round one.
export function part(name: string, n: number, hub: boolean): string {
  const w = way(name); if (w && !/^(list|text|calendar-(arrow|chev))/.test(name)) return `go-${w}`
  if (hub && /clock|timer|alarm|watch|gauge|history|compass|circle-gauge|hourglass/.test(name)) return "turn"
  if (/^(cloud-(rain|drizzle|hail|snow|fog|sun-rain|moon-rain)|shower|droplets|spray|shredder|air-vent|alarm-smoke|umbrella|soap|snow)/.test(name)) return "fall"
  if (/^(bell|concierge)/.test(name) && !/-(plus|minus|check|x|dot)/.test(name)) return "clap"
  if (/^(eye|cat|dog|skull|ghost|bot|panda|smile|laugh|frown|meh|angry|annoyed|baby|face|scan-(eye|face)|venetian|rabbit|bird|squirrel|snail|sticker|webcam|view|cctv|camera|rat|turtle|duck|piggy|virus|germ|drama|robot)/.test(name) && !/-(plus|minus|check|x|off)$/.test(name)) return "look"
  if (/^(badge|coins|square-(letter|star|sparkles|percent|asterisk)|circle-(dollar|euro|pound|percent|star))/.test(name) && n <= 2) return "pop"
  if (/plus|(^|-)x(-|$)|diff|asterisk|star|sun|sparkle|cog|settings|snow|loader|percent|badge|wand|zap|party|astroid|laser|flower|gift/.test(name)) return /sparkle|sun|star|wand|party|laser|zap/.test(name) ? "twinkle" : "whirl"
  if (/check|heart|dot|alert|exclamation|question|info|warning|dollar|euro|pound|letter|user|play|pause|stop|lock|key|house|image|ban|code|braces|function|sigma|pi/.test(name) && n <= 2) return "pop"
  if (/wifi|volume|radio|rss|cast|nfc|signal|audio|speech|antenna|vibrate|megaphone|phone-call|bluetooth|podcast|mic|speaker|satellite|smartphone-nfc|chart|tally|barcode|bandwidth|heater|haze|library|kanban/.test(name)) return "pulse"
  if (/list|text|file|receipt|scroll|note|newspaper|logs|menu|captions|terminal|keyboard|book|clipboard|align|form|table|summary|calendar|id-card|server|quote|minus|equal|wind|waves?|align/.test(name)) return "write"
  if (/ellipsis|more|grip|dice|dots|dialpad|message|palette|cookie|calculator/.test(name)) return "bounce"
  if (/^(trash)/.test(name)) return "rattle"
  return n > 1 ? "bounce" : "pop" }
