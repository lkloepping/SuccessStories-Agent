# First push to GitHub

Run these commands from the **project root** in your terminal (same folder as this file).

```bash
cd "/Users/lindsay.kloepping/SuccessStories Agent"

# Initialize repo and add remote
git init
git remote add origin https://github.com/lkloepping/SuccessStories-Agent.git

# Stage everything (respects .gitignore)
git add .

# First commit
git commit -m "Initial commit: Success Stories Agent"

# Push to main
git branch -M main
git push -u origin main
```

If GitHub asks for auth, use a [Personal Access Token](https://github.com/settings/tokens) as the password, or sign in with GitHub CLI (`gh auth login`).

After the push, you can delete this file: `rm FIRST_PUSH.md && git add -A && git commit -m "Remove FIRST_PUSH.md" && git push`
