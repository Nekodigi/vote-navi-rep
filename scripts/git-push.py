import subprocess
import sys

def run(cmd):
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True, cwd='/vercel/share/v0-project')
    print(f"$ {cmd}")
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print(result.stderr, file=sys.stderr)
    return result

# Stage all changes
run("git add -A")

# Check status
status = run("git status")

# Commit
run('git commit -m "fix: inline sync logic to resolve Turbopack module export error"')

# Push to current branch and main
run("git push origin HEAD")
run("git push origin HEAD:main")

print("Done.")
