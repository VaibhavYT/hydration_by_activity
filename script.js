const fs = require('fs');
const path = './app/page.tsx';

let content = fs.readFileSync(path, 'utf8');

content = content.replace(/className="([^"]*)font-black([^"]*)"/g, 'className="$1font-black font-outfit$2"');
content = content.replace(/className=\{`([^`]*)font-black([^`]*)`\}/g, 'className={`$1font-black font-outfit$2`}');
content = content.replace(/text-4xl sm:text-5xl lg:text-6xl font-black/g, 'text-4xl sm:text-5xl lg:text-6xl font-black font-outfit');
content = content.replace(/font-mono/g, 'font-mono');

let content2 = content.replace(/className="([^"]*)font-mono([^"]*)"/g, 'className="$1font-mono font-[family-name:var(--font-mono)]$2"');
content2 = content2.replace(/className=\{`([^`]*)font-mono([^`]*)`\}/g, 'className={`$1font-mono font-[family-name:var(--font-mono)]$2`}');

fs.writeFileSync(path, content, 'utf8');

console.log("Replaced fonts");
