/**
 * فحص ما قبل الرفع: يتأكد أن ملفات الأسرار غير متتبَّعة في Git وأن لا مفتاح API مكتوبًا في أي ملف سيُرفع.
 * npm run check:secrets
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'

let files
try { files = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n').filter(Boolean) }
catch { console.error('هذا المجلد ليس مستودع Git بعد. نفّذي: git init'); process.exit(2) }

const badNames = files.filter((f) => /(^|\/)\.env(\.|$)(?!example$)|elevenlabs-key|\.audio-work\/|(^|\/)node_modules\/|(^|\/)dist\//.test(f) && !f.endsWith('.env.example'))
const patterns = [/sk_[A-Za-z0-9]{20,}/, /xi-api-key['"]?\s*:\s*['"][A-Za-z0-9]{16,}/, /ELEVENLABS_API_KEY\s*=\s*\S{8,}/]
const leaks = []
for (const f of files) {
  if (/\.(mp3|png|jpe?g|webp|woff2?|ico)$/i.test(f) || !fs.existsSync(f)) continue
  const t = fs.readFileSync(f, 'utf8')
  if (patterns.some((p) => p.test(t))) leaks.push(f)
}
console.log(`الملفات التي ستُرفع: ${files.length}`)
if (badNames.length) console.log('✗ ملفات لا يجب رفعها:', badNames)
if (leaks.length) console.log('✗ ملفات تبدو فيها مفاتيح:', leaks)
if (!badNames.length && !leaks.length) console.log('✓ لا أسرار ولا ملفات محظورة ضمن ما سيُرفع.')
process.exit(badNames.length || leaks.length ? 1 : 0)
