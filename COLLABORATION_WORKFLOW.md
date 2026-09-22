# Collaboration Workflow

## 🔄 Getting Your Friend's Changes

When a collaborator commits to the repository, follow these steps to get their changes:

### Option 1: Merge Main into Your Branch (Recommended)

If you're working on a feature branch (`ishaans-work`) and want to include friend's changes:

```bash
cd /Users/ishaansharma/projects/RoadIQ

# 1. Fetch latest changes from remote
git fetch origin

# 2. Merge main into your current branch
git merge origin/main

# 3. Resolve any conflicts if they occur
# 4. Push your updated branch
git push origin ishaans-work
```

### Option 2: Switch to Main Branch

If you want to work directly on the main branch:

```bash
cd /Users/ishaansharma/projects/RoadIQ

# 1. Fetch latest changes
git fetch origin

# 2. Switch to main
git checkout main

# 3. Pull latest changes
git pull origin main

# 4. Create a new branch for your work (optional)
git checkout -b your-new-feature
```

### Option 3: Rebase Your Branch on Main

If you want a cleaner history (advanced):

```bash
cd /Users/ishaansharma/projects/RoadIQ

# 1. Fetch latest
git fetch origin

# 2. Rebase your branch on main
git checkout ishaans-work
git rebase origin/main

# 3. Resolve conflicts if any
# 4. Force push (be careful with this!)
git push --force-with-lease origin ishaans-work
```

## 🔍 Checking What Changed

Before merging, you can preview what your friend changed:

```bash
# See commits on main that aren't in your branch
git log origin/main --not ishaans-work --oneline

# See what files changed
git diff ishaans-work origin/main --stat

# See detailed changes
git diff ishaans-work origin/main
```

## ⚠️ Handling Conflicts

If there are merge conflicts:

1. **Git will mark conflicted files** - Look for files with `<<<<<<<`, `=======`, `>>>>>>>` markers

2. **Open the conflicted files** and manually resolve conflicts:
   ```bash
   # Edit the conflicted files
   # Remove conflict markers and keep the correct code
   ```

3. **Stage resolved files:**
   ```bash
   git add <resolved-file>
   ```

4. **Complete the merge:**
   ```bash
   git commit
   ```

## 📋 Quick Reference

```bash
# Daily workflow - get friend's changes
git fetch origin
git merge origin/main

# Or pull main directly if on main branch
git checkout main
git pull origin main

# Create new branch for your work
git checkout -b feature-name
```

## 🚀 Best Practices

1. **Always fetch before merging** - `git fetch origin` updates your view of remote without changing local files
2. **Work on feature branches** - Keep `main` stable, create branches for features
3. **Pull frequently** - Get updates regularly to avoid large conflicts
4. **Communicate** - Let your collaborator know when you're working on shared files
