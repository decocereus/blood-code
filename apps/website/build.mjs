import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const save = (path, content) => writeFileSync('dist/' + path, content)

rmSync('dist', { recursive: true, force: true })
cpSync('static', 'dist', { recursive: true })
cpSync('src/circulation.blood', 'dist/circulation.blood')

// The gallery ships in groups of 64. Only the first group is needed to render the examples.
const names = JSON.parse(read('static/icons/names.json'))
const first = JSON.parse(read('static/icons/set-0.json'))
const icons = Object.fromEntries(first.map((svg, i) => [names[i], svg]))
const svg = read('src/symbols.html')
const chosen = names.slice(0, 12)
const stamp=(n)=>`<button class="sample" data-icon="${n}" aria-label="Preview ${n}">${icons[n]}<span>${n}</span></button>`
const base='https://bloodcode.dev',git='https://github.com/decocereus/',repo=git+'blood-code',x='https://x.com/decocereus'
const person={'@type':'Person',name:'Amartya Singh',url:'https://www.decocereus.com/',sameAs:[x,git.slice(0,-1)]}
const out='<svg aria-hidden="true"><use href="#out"/></svg>'
const pages=[
 ['', 'Blood Code — Open-source frontend for T3 Code','See your coding agents in one window and review large diffs on your existing T3 Code server. Blood Code is written in Blood and compiled to WebAssembly.','SoftwareApplication','blood-code'],
 ['mono/', 'Blood Mono — Open-source variable font for coding','Test Blood Mono with your own code. Try nine programming ligatures, adjust the weight from 300 to 700, and download the font as TTF or WOFF2.','CreativeWork','blood-mono'],
 ['icons/', 'Blood Icons — 2,234 animated SVG icons','Search 2,234 open-source icons, preview the liquid animations and copy or download the SVGs. Each download includes its own CSS animation.','CollectionPage','blood-icons']
]
const top=`<nav aria-label="Main" class="menu">
<a href="/" aria-label="Blood Code home" class="drop"><img src="/media/icon.svg" width="26" height="32" alt=""></a>
<a class="wide" href="/#interface">Overview</a><a class="wide" href="/#speed">Benchmarks</a><a href="/icons/">Icons</a><a href="/mono/">Mono</a>
<div class="transport"><button type="button" class="sound" aria-pressed="true" aria-label="Sound effects" title="Sound effects"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="off" d="m16 10 5 5m0-5-5 5"/><path class="on" d="M16 8q4 4 0 8M19 5q7 7 0 14"/></svg></button>
<button type="button" id="pause" title="Pause motion" aria-label="Pause motion"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause-shape" d="M8 5v14M16 5v14" stroke-width="3"/><use class="play-shape" href="#play"/></svg></button></div>
<a href="${repo}">GitHub ${out}</a></nav>`
const foot=`<footer id="end">
<div class="maw">
<div class="face" aria-hidden="true"></div>
<button class="swarm" aria-label="Wake the creature" type="button"><canvas aria-hidden="true"></canvas></button>
<div class="bite">
<a class="star-link" href="${repo}"><svg aria-hidden="true"><use href="#ink-star"/></svg><span>Star us <br>on GitHub</span><svg aria-hidden="true"><use href="#ink-star"/></svg></a>
<div class="work-with">
<a class="mail" href="mailto:amartya@decocereus.com" title="amartya@decocereus.com">Work with me</a>
<a class="author" href="${x}" aria-label="@decocereus on X" title="@decocereus on X">
<svg aria-hidden="true" viewBox="0 0 32 36">
<defs><path id="end-x" fill-rule="evenodd" d="M1 2H11.2L17.9 11.9 26.5 2H30.4L19.6 14.3 31 31H20.8L13.4 20.2 4 31H.2L11.7 17.8ZM6 4.6 22.2 28.4H26L9.8 4.6Z"/><clipPath id="x-cut"><use href="#end-x" clip-rule="evenodd"/></clipPath></defs>
<use href="#end-x" fill="currentColor"/>
<g clip-path="url(#x-cut)"><path class="x-wave" fill="var(--blood)" d="M-32 16 Q-28 12 -24 16T-16 16T-8 16T0 16T8 16T16 16T24 16T32 16T40 16T48 16V56H-32Z"/></g>
<path class="x-drip" fill="var(--blood)" d="M21 30H29C25 30 27 35.6 24.5 35.6S24.8 31 21 30Z"/>
</svg>
</a>
</div>
</div>
<svg width="0" height="0" aria-hidden="true" style="position:absolute"><symbol id="ink-star" viewBox="0 0 100 100"><path d="M54 3 63 36 99 43 68 61 75 99 46 74 13 93 28 57 1 34 37 34Z"/></symbol></svg>
</div>
<div class="end-credit"><p>Thanks to the <a href="https://t3.codes/">T3 Code team</a> for making <a href="https://t3.codes/docs/custom-frontends">custom frontends</a> possible.</p>
<span>By <a href="https://www.decocereus.com/">Amartya Singh</a> · <a href="${repo}/blob/main/LICENSE">MIT license</a></span></div>
</footer>`
const questions = [
 ['Do I need the Blood compiler?', 'No. Blood Code comes prebuilt. You only need the compiler to <a href="'+repo+'#build-from-source">build from source</a>.'],
 ['How do I update Blood Code?', 'If you used T3 Extensions, run <code>npx t3extensions update</code> in your terminal.'],
 ['How do I switch back?', 'In T3 Code Desktop, choose <strong>View → Restore Default Frontend</strong>.']
]
const help=`<section class="content faq" id="help" aria-labelledby="help-title">
<h2 id="help-title">Installation help</h2>
<div class="questions" role="tablist" aria-labelledby="help-title" aria-orientation="vertical">
${questions.map(([question],i)=>`<button type="button" role="tab" id="question-${i}" aria-selected="${i===0}" aria-controls="answer-${i}" tabindex="${i===0?0:-1}">${question}</button>`).join('\n')}
</div>
<div class="answers">
${questions.map(([,answer],i)=>`<div role="tabpanel" id="answer-${i}" aria-labelledby="question-${i}" tabindex="0"${i?' inert':''}><p>${answer}</p></div>`).join('\n')}
</div>
<noscript><style>#help .questions,#help .answers{display:none}</style>
<div>${questions.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')}</div></noscript>
</section>`
function page(i,body){
 const [path,title,desc,type,slug]=pages[i],url=base+'/'+path
 const art=base+(i?'/'+path+'social.jpg':'/media/social.jpg')
 const alt=['Blood Code wordmark beside a branching organism in red ink','Blood Mono code sample on a red background','Twelve Blood Icons with liquid red fills'][i]
 const landing=path===''
 const name=['Blood Code','Blood Mono','Blood Icons'][i]
 const ref=id=>({'@id':id})
 const site=base+'/#site',author=base+'/#author',work=url+'#product',webpage=url+'#page'
 const product={
  '@type':i===2?'CreativeWork':type,'@id':work,name,url,description:desc,creator:ref(author),
  mainEntityOfPage:ref(webpage),image:art,license:git+slug+'/blob/main/LICENSE',sameAs:[git+slug],isAccessibleForFree:true
 }
 const pageData={
  '@type':i===2?'CollectionPage':'WebPage','@id':webpage,name:title,url,description:desc,inLanguage:'en',
  isPartOf:ref(site),mainEntity:ref(work),primaryImageOfPage:ref(url+'#image')
 }
 const graph=[
  {...person,'@id':author},
  {'@type':'WebSite','@id':site,url:base+'/',name:'Blood Code',creator:ref(author),inLanguage:'en'},
  {'@type':'ImageObject','@id':url+'#image',url:art,width:1200,height:630,caption:alt},
  pageData,product
 ]
 if(landing){
  Object.assign(product,{
   applicationCategory:'DeveloperApplication',softwareRequirements:'T3 Code Desktop with custom frontend support',
   downloadUrl:repo+'/releases/latest/download/blood-code.tar.gz',installUrl:base+'/#install',
   screenshot:base+'/media/wide-agents.webp',offers:{'@type':'Offer',price:'0',priceCurrency:'USD',url:base+'/#install'},
   featureList:['All agents view','Large diff viewer','Thread usage reports'],video:ref(url+'#launch')
  })
  pageData.hasPart=[ref(url+'#help'),ref(url+'#launch')]
  graph.push(
   {'@type':'VideoObject','@id':url+'#launch',name:'Blood Code in 53 seconds',description:'A tour of the Blood Code frontend for T3 Code, including the performance comparison and Blood Mode.',
    thumbnailUrl:base+'/media/opening.webp',contentUrl:base+'/media/film.mp4',uploadDate:'2026-12-25T11:06:41Z',duration:'PT52.5S',creator:ref(author)},
   {'@type':'FAQPage','@id':url+'#help',name:'Installation help',mainEntity:questions.map(([question,answer])=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer.replace(/<[^>]*>/g,'')}}))}
  )
 }else{
  pageData.breadcrumb=ref(url+'#breadcrumb')
  graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
   {'@type':'ListItem',position:1,name:'Blood Code',item:base+'/'},{'@type':'ListItem',position:2,name,item:url}
  ]})
  if(i===1)product.encoding=['ttf','woff2'].map(ext=>({'@type':'MediaObject',contentUrl:base+'/fonts/BloodMono.'+ext,encodingFormat:'font/'+ext}))
  if(i===2)product.encodingFormat='image/svg+xml'
 }
 const motion=landing?['hero','product','library','setup','scenes','maw']:['library']
 const doc=`<!doctype html>
<html lang="en" id="top"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon.png" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
<meta name="robots" content="index,follow,max-image-preview:large,max-video-preview:-1,max-snippet:-1">
<link rel="preload" href="/fonts/openmono-kinky-400.woff2" as="font" type="font/woff2" crossorigin>
<meta name="theme-color" content="#0b0b0a"><meta name="author" content="Amartya Singh">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}"><meta property="og:image" content="${art}"><meta property="og:site_name" content="Blood Code">
<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@decocereus">
<meta name="twitter:image" content="${art}"><meta property="og:image:alt" content="${alt}"><meta name="twitter:image:alt" content="${alt}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>
<link rel="stylesheet" href="/font.css"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/blood-icons.css"><link rel="stylesheet" href="/print.css"><link rel="stylesheet" href="/edition.css"><link rel="stylesheet" href="/controls.css">
${motion.map(name=>`<link rel="stylesheet" href="/motion/${name}.css">`).join('')}
<script defer src="/config.js"></script><script defer src="/settings.js"></script>
<script defer src="/site.js"></script>${motion.map(name=>`<script defer src="/motion/${name}.js"></script>`).join('')}${i===0?'<script type="module" src="/organism.js"></script>':''}
</head><body class="page-${i}">${svg}<a class="skip" href="#main">Skip to content</a>${top}
<main id="main">${body}</main>${landing?foot:''}
<dialog aria-label="Full size view" id="viewer"><form method="dialog"><button aria-label="Close" autofocus><svg><use href="#close"/></svg></button></form><img alt=""></dialog>
</body></html>`
 save(path+'index.html',doc)
}
const hero=read('src/hero.html')
const overview=`<section id="interface" class="content gallery">
<div class="heading"><h2>Your agents in one window.</h2>
<p>Connect to the T3 Code server you already use. Keep your projects and threads.</p></div>
<div class="themes" role="group" aria-label="App preview">
<button data-view="agents" aria-pressed="true">All agents</button><button data-view="mode" aria-pressed="false">Thread</button><button data-view="usage" aria-pressed="false">Usage</button></div>
<figure><button type="button" class="screen" aria-label="Enlarge sample project in All agents">
<picture><source media="(max-width:670px)" width="1248" height="2430" data-width="phone">
<source media="(max-width:1080px)" width="2640" height="2088" data-width="tablet">
<img width="3840" height="2160" alt="Sample project in Blood Mode with a shortcut decision waiting for input"></picture></button>
<noscript><img src="/media/wide-agents.webp" loading="lazy" alt="Sample project in All agents"></noscript></figure></section>`
const build=`<section id="blood" class="inside">
<button class="vessel" type="button" aria-label="Send a pulse through the vessels"><canvas aria-hidden="true"></canvas></button>
<div class="content"><h2>Written in <a href="https://blood-lang.org/">Blood</a>.<br>Compiled to <span>WebAssembly.</span></h2>
<p>When you open a large diff, Blood Code indexes it once. As you scroll, it draws only the lines in view.</p></div>
</section>`
const groups=[
 ['Reload','344 ms','Blood Code cut reload time by more than half with the cache off.',[['Cold cache',344,744,'ms'],['Warm cache',354,475,'ms']]],
 ['Memory','12 MB','for code and data after a reload. The whole page used 132 MB.',[['After reload',12,57,'MB'],['After navigation',33,78,'MB'],['Whole page',132,179,'MB']]],
 ['Interaction','42 ms','to display a large diff. T3 Code had shorter pauses when typing.',[['Short thread',35,52,'ms'],['Large diff',42,93,'ms'],['Streaming pause',2.7,9.3,'ms'],['Scroll pause',6.2,22,'ms'],['Typing pause',2.2,1.6,'ms']]],
 ['Download','3.6 MB','The first download is 3.6 MB. Another 5 MB loads in the background.',[['Initial download',3.6,3.4,'MB'],['First paint',32,20,'ms']]]
]
const rows=tests=>tests.map(([name,a,b,unit])=>`<tr><th scope="row">${name}</th><td><i style="--a:${100*a/Math.max(a,b)}%;--b:${100*b/Math.max(a,b)}%"></i></td><td>${a}&nbsp;${unit}</td><td>${b}&nbsp;${unit}</td></tr>`).join('')
const speed=`<section id="speed"><div class="content"><h2>Benchmarks</h2>
<div class="bench">
<div class="metrics" role="group" aria-label="Benchmarks">${groups.map(([label],i)=>`<button data-stat="${i}" aria-pressed="${!i}" aria-controls="measure-${i}">${label}</button>`).join('')}</div>
${groups.map(([label,number,summary,tests],i)=>`<div class="measure" id="measure-${i}" ${i?'inert':''}>
<div class="stat"><strong>${number}</strong><p>${summary}</p></div><table aria-label="${label} comparisons"><thead><tr><th scope="col">${i===0?'Long thread':'Test'}</th><th aria-label="Relative amounts"></th><th scope="col">Blood Code</th><th scope="col">T3 Code</th></tr></thead><tbody>${rows(tests)}</tbody></table></div>`).join('')}
</div>
<p class="note">I tested Blood Code and T3 Code Nightly in Chrome on a MacBook Pro with an M4 Pro chip and 22 open threads. These are medians. Results vary by machine and workload. The film shows a separate run. <a href="${repo}#speed">How I tested</a></p></div></section>`
const pitch=`<section class="content samples"><h2>Blood Icons</h2>
<div class="strip">${chosen.slice(0,6).map(stamp).join('')}</div><a class="textlink" href="/icons/">Browse 2,234 icons ${out}</a></section>
<section class="mono-band"><div class="content"><h2>Blood Mono</h2><p>A drop distinguishes zero from the letter O.</p><div class="glyphs" aria-label="Blood Mono sample"></div><label class="quick-weight">Weight <input aria-label="Blood Mono weight" min="300" max="700" value="500" type="range"><output>500</output></label><a class="textlink" href="/mono/">Try Blood Mono ${out}</a></div></section>
<section id="launch" class="content"><h2 id="film-heading">Blood Code in 53 seconds</h2><div id="post"></div><div id="fallback"><video controls playsinline preload="none" aria-label="Blood Code launch film with on-screen captions" data-poster="/media/opening.webp" src="/media/film.mp4"></video>
<button type="button" hidden id="start-film" aria-label="Play Blood Code in 53 seconds"><svg aria-hidden="true" viewBox="0 0 80 80"><circle cx="40" cy="40" r="37"/><path d="M32 26Q32 23 35 25L56 38Q59 40 56 42L35 55Q32 57 32 54Z"/></svg></button>
<p hidden id="play-error" role="status">Can't play the video? <a href="/media/film.mp4">Open the MP4</a>.</p></div><a class="textlink" id="post-link" hidden>Open the post on X ${out}</a></section>`
const install=read('src/install.html')
page(0,'<section class="ts-broadside" id="home">'+hero+'<div class="ts-flow">'+overview+build+speed+pitch+install+help+'</div>')
page(1,`<section class="content typepage"><h1>Blood Mono</h1><p>I drew Blood Mono for my editor. Try it with your own code.</p>
<div class="tester"><textarea aria-label="Type your own sample" id="sample" spellcheck="false" maxlength="1000">fn main() -> i32 {
    let blood = 0
    return blood
}</textarea>
<div class="controls"><label>Weight <output id="wt">500</output><input type="range" min="300" max="700" value="500" id="weight"></label><label>Size <output id="sz">44</output><input type="range" min="14" max="116" value="44" id="size"></label><label><input type="checkbox" id="liga" checked> Ligatures</label><button id="reset">Reset</button></div></div>
<div class="downloads"><a class="ts-button" href="/fonts/BloodMono.ttf" download>Download TTF</a><a href="/fonts/BloodMono.woff2" download>Web font</a><a href="${git}blood-mono">Source ${out}</a></div></section>
<section class="glyph-panel"><div class="content"><h2>Zero or O?</h2><p>The dot in the zero is a tiny drop.</p><div class="alphabet">0O 1lI| rn m i j . : ;<br>→ ← != == &lt;= &gt;= -&gt; =&gt; &lt;- |&gt; ::</div>
<div class="weights">${[300,400,500,600,700].map(n=>`<div><small>${n}</small><span style="font-weight:${n}">0123. i j : ;</span></div>`).join('')}</div>
<p><a href="/fonts/LICENSE-Blood-Mono.txt">MIT license</a> · <a href="/icons/">Explore Blood Icons</a></p></div></section>`)
page(2,`<section class="content iconpage"><h1>Blood Icons</h1><p>2,234 SVGs with liquid inside. The bell swings, the folder opens and the rocket takes off.</p>
<div class="iconlab"><div class="chosen"><div id="display">${icons.rocket}</div><strong id="iconname">rocket</strong><div class="downloads"><button id="copy-svg">Copy SVG</button><a download="rocket.svg" id="save-svg">Download</a></div><span id="iconstatus" role="status"></span></div>
<div class="picker"><input type="search" placeholder="Search 2,234 icons" aria-label="Search icons" id="search"><div class="strip" id="library">${chosen.map(stamp).join('')}</div><div class="pages"><button id="prev" disabled>Previous</button><output id="total"></output><button id="next">Next</button></div></div></div>
<div class="install-icons"><h2>In your app</h2><p>Pasting an SVG into a page? Add the <a download href="/blood-icons.css">stylesheet</a> once. Downloaded files already include it.</p><p><a href="${git}blood-icons">Source and installation ${out}</a></p><p class="note">Based on Lucide, with original icons for Blood Code. Keep the <a href="/BLOOD-ICONS-LICENSE.txt">license and notices</a> with your copy.</p></div></section>`)
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+base+'/'+p[0]+'</loc></url>').join('')+'</urlset>')
save('llms.txt','# Blood Code\n\n> Open-source custom frontend for T3 Code, written in Blood and compiled to WebAssembly. It connects to an existing T3 Code server.\n\nTesting is still limited. [Report bugs on GitHub]('+repo+'/issues). Benchmark medians come from the developer’s tests in Chrome on a MacBook Pro with an M4 Pro chip. Results vary by hardware, workload and cache settings.\n\n## Pages\n\n'+pages.map(([path,title,desc])=>'- ['+title+']('+base+'/'+path+'): '+desc).join('\n')+'\n\n## Installation and source\n\n- [Install Blood Code](https://bloodcode.dev/#install)\n- [Compatibility on T3 Extensions](https://t3extensions.com/decocereus/blood-code)\n- [Manual installation](https://bloodcode.dev/#manual-install)\n- [Installation help](https://bloodcode.dev/#help)\n- [Benchmarks and methodology]('+repo+'#speed)\n- [Source]('+repo+')\n')

if(process.env.VERCEL_ENV==='production'){
 const host=process.env.NEXT_PUBLIC_POSTHOG_HOST
 const token=process.env.NEXT_PUBLIC_POSTHOG_TOKEN
 if(host!=='https://eu.i.posthog.com'||!/^phc_[A-Za-z0-9_-]+$/.test(token??'')){
  throw Error('Set the Ambition EU ingestion host and public project token in Vercel.')
 }
 const path='dist/config.js'
 const base=read(path).trimEnd()
 writeFileSync(path,base+'\n// Production analytics\nif(location.hostname==="bloodcode.dev")window.BLOOD_CODE.posthog='+JSON.stringify({token,host})+'\n')
}
