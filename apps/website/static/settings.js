const root=document.documentElement
const ink=new URL(location.href).searchParams.get('ink')
if(['red','bone'].includes(ink))root.dataset.ink=ink
try {root.dataset.paused=localStorage.getItem('bc-pause')==='true'?'true':'false'}catch{}
