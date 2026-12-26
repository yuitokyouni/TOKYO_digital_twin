// The still renders ask the canvas for "Noto Sans CJK JP". When that family
// is not installed, register another Japanese font under the same name so
// the signs in the images stay legible instead of turning into boxes.
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
const {GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
export const family='Noto Sans CJK JP';
export function ensureJapaneseFont(){
 if(GlobalFonts.has(family))return family;
 for(const path of ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf','/usr/share/fonts/truetype/fonts-japanese-gothic.ttf'])
  if(existsSync(path)&&GlobalFonts.registerFromPath(path,family))return path;
 return null
}
ensureJapaneseFont();
