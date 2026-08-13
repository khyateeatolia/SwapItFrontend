# SwapIt Frontend

Vue.js 3 frontend for SwapIt campus marketplace.

**Live:** https://swapitfrontend.onrender.com

---

## Journal and Video Journey from user's POV 

- [User Journey](user-journey.md)
- [Visual Design Study](visual-design-study.md)
- [Video Journey](https://drive.google.com/file/d/13aE7LTTD07KvPih1uPJJ_YzDip3dDlKB/view?usp=sharing)

---

## Setup

```bash
npm install
npm run dev     # Dev server at localhost:3000
npm run build   # Production build to dist/
```

---

## Deployment (Render Static Site)

| Setting           | Value                          |
| ----------------- | ------------------------------ |
| Build Command     | `npm install && npm run build` |
| Publish Directory | `dist`                         |
| Redirect Rule     | `/*` → `/index.html` (Rewrite) |

**Environment Variable:**

```
VITE_API_BASE_URL=https://swapitbackend.onrender.com/api
```

---

## Routes

| Path               | Component         | Auth |
| ------------------ | ----------------- | ---- |
| `/`                | Login             | No   |
| `/feed`            | FeedView          | Yes  |
| `/listing/:id`     | ListingDetailView | Yes  |
| `/profile/:userId` | ProfileView       | Yes  |
| `/messages`        | MessagingView     | Yes  |
| `/create`          | CreateListingView | Yes  |
| `/signup`          | SignUp            | No   |
| `/verify`          | VerifyAccount     | No   |
