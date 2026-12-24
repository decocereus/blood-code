// Drawings for the few icons the shell puts on the page by itself. Blood sends them while its own icons are worn.
import { extra } from './main.js'
let arts = {}
extra['icon-arts'] = v => { arts = v ? JSON.parse(v) : {} }
// What goes inside the <svg>, and the class it needs first.
export const art = (name, lucide) => arts[name] ?? lucide, worn = () => arts.check ? 'blood-icon ' : ''
