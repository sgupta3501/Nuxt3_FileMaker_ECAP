# Nuxt3_FileMaker_ECAP

## 📌 Overview

This repository is a **fully independent copy** of the original:

```
August-Mack / august-mack-ecap
```

It was created to:

* safely experiment and develop
* avoid breaking the original production repo
* allow independent testing, migration, and improvements

---

## 🎯 Key Outcome

This repo is:

* ✅ Independent from original repo
* ✅ Safe for development/testing
* ❌ NOT linked to original repo
* ❌ Changes here do NOT affect original

---

## 🧠 How This Repo Was Created

Instead of cloning directly, we used a **ZIP-based approach**:

1. Downloaded ZIP from original repo
2. Extracted locally
3. Initialized a new Git repo
4. Connected to a new GitHub repository
5. Pushed code

👉 This creates a **clean, independent project**

---

## 📂 Local Project Path

```
E:\Git_Nuxt3_FileMaker_ECAP\august-mack-ecap-main
```

---

# 🚀 Step-by-Step Commands (With Explanation)

## 🔹 Step 1: Navigate to project folder

```powershell
cd "E:\Git_Nuxt3_FileMaker_ECAP\august-mack-ecap-main"
```

### 👉 What it does:

* Moves terminal into your project folder
* Required before running Git commands

---

## 🔹 Step 2: Initialize Git

```bash
git init
```

### 👉 What it does:

* Creates a `.git` folder
* Turns your folder into a Git repository
* Starts version control

---

## 🔹 Step 3: Add all files

```bash
git add .
```

### 👉 What it does:

* Stages ALL files for commit
* `.` means "everything in this folder"

### ⚠️ Note:

You saw warnings like:

```
LF will be replaced by CRLF
```

👉 This is **Windows line-ending warning** — safe to ignore

---

## 🔹 Step 4: Create first commit

```bash
git commit -m "Initial commit - copied from original repo"
```

### 👉 What it does:

* Saves a snapshot of your code
* `-m` = message describing the commit

---

## 🔹 Step 5: Connect to GitHub repo

```bash
git remote add origin https://github.com/sgupta3501/Nuxt3_FileMaker_ECAP.git
```

### 👉 What it does:

* Links local repo → GitHub repo
* `origin` = name of remote

---

## 🔹 Step 6: Set main branch

```bash
git branch -M main
```

### 👉 What it does:

* Renames branch to `main`
* GitHub default branch is `main`

---

## 🔹 Step 7: Verify remote connection

```bash
git remote -v
```

### 👉 What it does:

* Shows linked GitHub repo
* Confirms connection is correct

---

## 🔹 Step 8: Check status

```bash
git status
```

### 👉 What it does:

* Shows current state of repo
* Confirms everything is committed

Expected:

```
nothing to commit, working tree clean
```

---

## 🔹 Step 9: Push to GitHub

```bash
git push -u origin main
```

### 👉 What it does:

* Uploads code to GitHub
* `-u` sets default tracking branch

Expected result:

```
main -> main
branch set to track origin/main
```

---

# 🎉 Final Result

Your repo is now live at:

```
https://github.com/sgupta3501/Nuxt3_FileMaker_ECAP
```

And contains:

* full Nuxt3 project
* server APIs
* FileMaker integration code

---

# 🔥 Independence Explained

This repo is independent because:

* It was created from ZIP (not cloned)
* It has its own Git history
* It is NOT linked to original repo

### That means:

| Action               | Effect                      |
| -------------------- | --------------------------- |
| Change this repo     | ❌ does NOT affect original  |
| Original repo update | ❌ does NOT auto update here |
| Push here            | ✅ only affects this repo    |

---

# 🧠 Git Concepts (Simple)

| Term       | Meaning                      |
| ---------- | ---------------------------- |
| Repository | Project with version control |
| Commit     | Saved snapshot of code       |
| Branch     | Version of code              |
| Remote     | GitHub repo                  |
| Push       | Upload code                  |
| Pull       | Download updates             |

---

# 🔄 Daily Workflow (Important)

### After making changes:

```bash
git add .
git commit -m "your message"
git push
```

---

# ⚠️ Important Notes

## 🔐 .env file

Make sure `.env` is NOT pushed:

```bash
echo .env >> .gitignore
```

👉 prevents leaking:

* passwords
* API keys
* secrets

---

## 🧾 Git Identity

Set once:

```bash
git config --global user.name "Shivam Gupta"
git config --global user.email "sgupta@augustmack.com"
```

---

## 🔧 Line Ending Fix (Optional)

```bash
git config --global core.autocrlf true
```

---

# 🚀 Recommended Next Steps

## 1. Create branches

```bash
git checkout -b dev
```

👉 for development work

---

## 2. Keep main stable

* `main` = production
* `dev` = development

---

## 3. Setup deployment (PM2)

Later you can:

* auto deploy from GitHub
* run with PM2
* integrate with IIS

---

## 4. Optional: connect original repo

```bash
git remote add upstream https://github.com/August-Mack/august-mack-ecap.git
```

Then:

```bash
git pull upstream main
```

---

# 🏁 Summary

You successfully:

* created independent repo
* uploaded full project
* set up Git properly
* established safe development workflow

---

## 🙌 Author

Shivam Gupta
