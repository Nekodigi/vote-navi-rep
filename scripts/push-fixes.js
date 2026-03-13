import { execSync } from 'child_process'

const run = (cmd) => {
  console.log(`$ ${cmd}`)
  try {
    const out = execSync(cmd, { cwd: '/vercel/share/v0-project', encoding: 'utf8' })
    if (out) console.log(out)
  } catch (e) {
    console.error(e.stdout || e.message)
  }
}

run('git status')
run('git add -A')
run('git diff --cached --stat')
run('git commit -m "fix: inline Kokkai API sync logic, remove sync-to-firestore dependency"')
run('git push origin HEAD:v0/spring2026team02-4488-913d62d0')
run('git log --oneline -n 3')
