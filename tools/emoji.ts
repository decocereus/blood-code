// Writes shell/emoji.txt: the name of every emoji as screen readers say it, by its code (emojibase-data, MIT). bun tools/emoji.ts <emojibase-data/en/shortcodes/cldr.json>
const all=await Bun.file(process.argv[2]).json(),names=new Map<string,string>()
for(const [code,short] of Object.entries<any>(all)){const key=code.replace(/-(?:FE0F|1F3F[B-F])\b/g,""),name=[short].flat()[0];if(name&&!names.has(key))names.set(key,name.replace(/_tone\d(?:-\d)?$/,"").replaceAll("_"," "))}
await Bun.write(import.meta.dir+"/../shell/emoji.txt",[...names].map(x=>x.join("\t")).join("\n"));console.log(names.size)
