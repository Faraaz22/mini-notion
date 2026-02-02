# Workspace membership – implementation guide

## How it already works (backend)

- **Add member:** `POST /workspaces/:id/members` (body: `{ userId, role? }`) or **invite by email:** `POST /workspaces/:id/members/invite` (body: `{ email, role? }`). Only OWNER/ADMIN can add.
- **List members:** `GET /workspaces/:id/members` – returns members with `id`, `role`, `joinedAt`, and `user` (id, email, name). Any member can list.
- **Remove member:** `DELETE /workspaces/:id/members/:memberId` (memberId = **userId** of the member to remove). Only OWNER/ADMIN; cannot remove OWNER.
- **Dashboard visibility:** `GET /workspaces` already returns only workspaces where the current user is a member. So when you add someone by email, they will see that workspace on their dashboard as soon as they call `fetchWorkspaces()` (e.g. on login or refresh). No extra backend change needed for “workspace visible to added members”.

---

## What you need to build (frontend)

### 1. Where to put the UI

- **Option A:** Workspace sidebar – e.g. “Members” or “Invite” in the sidebar header or a collapsible section.
- **Option B:** Dedicated page – e.g. `/workspace/[workspaceId]/settings` or `/workspace/[workspaceId]/members` with a link from the sidebar.

### 2. Invite by email

- Form: **Email** (required), **Role** (dropdown: Member / Admin). Only show to OWNER/ADMIN (you can get role from `GET /workspaces/:id/members` and find current user’s role, or add a `GET /workspaces/:id/me` that returns current user’s role).
- On submit: `POST /workspaces/[workspaceId]/members/invite` with `{ email, role }`.
- On success: refresh the members list (or add the new member to local state). Show a short success message.
- On error (e.g. 404 “No user with this email”): show “No account found for this email. They need to sign up first.”

### 3. List members

- On load (of the members section or page): `GET /workspaces/[workspaceId]/members`.
- Render a list: avatar/initial, name (or email), role, and “Remove” (only for OWNER/ADMIN and only for non-OWNER members). Use the `id` of each **WorkspaceMember** (or the user id depending on what the API returns) for the remove endpoint. Check your API: remove uses **userId** (number) in the URL – so the param is `memberId` but the value you send should be the **user.id** of that member (the backend uses it as userId). Confirm in your backend: `@Param('memberId')` and `Number(memberId)` – so the backend expects the **user id** (number) in the URL. So for “Remove” you call `DELETE /workspaces/:id/members/:userId` where `userId` is the member’s user id.

### 4. Optional: current user’s role

- To show/hide “Invite” and “Remove” only to OWNER/ADMIN, you need the current user’s role. Options:
  - From list: after `GET /workspaces/:id/members`, find the entry where `user.id === currentUser.id` and use its `role`.
  - Or add a small endpoint like `GET /workspaces/:id/me` that returns `{ role }` for the current user (and 404 if not a member).

### 5. Dashboard

- No change needed. `fetchWorkspaces()` already calls `GET /workspaces`, which returns only workspaces the user is a member of. So when you add a user by email, the next time they load the dashboard they’ll see that workspace.

---

## Quick start checklist

1. **Backend (done)**  
   - [x] `POST /workspaces/:id/members/invite` with `{ email, role? }`  
   - [x] `GET /workspaces/:id/members`  
   - [x] `POST /workspaces/:id/members` (userId) and `DELETE /workspaces/:id/members/:memberId` (memberId = userId)

2. **Frontend**  
   - [ ] Page or section: “Members” (e.g. in sidebar or `/workspace/[id]/members`)  
   - [ ] Form: invite by email + role → call invite API  
   - [ ] List: fetch members, display name/email, role, remove (with correct userId in URL)  
   - [ ] Optional: get current user role from members list to show “Invite” / “Remove” only to OWNER/ADMIN  

3. **Testing**  
   - Create workspace as User A, invite User B by email (they must already be registered).  
   - Log in as User B, open dashboard → workspace should appear.  
   - As User A, open members list → User B should appear; remove works with User B’s **user id** in the URL.

---

## API summary

| Method | Endpoint | Body | Who |
|--------|----------|------|-----|
| POST | `/workspaces/:id/members/invite` | `{ email, role? }` | OWNER/ADMIN |
| GET | `/workspaces/:id/members` | - | Any member |
| POST | `/workspaces/:id/members` | `{ userId, role? }` | OWNER/ADMIN |
| DELETE | `/workspaces/:id/members/:memberId` | - | OWNER/ADMIN (memberId = user id of member to remove) |

---

# Dashboard – additional feature ideas

- **Recent / quick access** – “Recent pages” or “Continue editing” (last 5–10 pages across workspaces) with links.
- **Workspace cards** – Show more than name: member count, last active, thumbnail or icon; “Settings” / “Members” link on the card.
- **Search** – Search workspaces by name; later extend to search pages/blocks.
- **Favorites / pinned workspaces** – Let users pin workspaces to the top or mark as favorite (stored in user prefs or a small API).
- **Notifications / activity** – “Someone invited you”, “Page X was updated”; requires a simple notifications or activity table and a small API + UI.
- **Onboarding** – First-time empty state: “Create a workspace” or “Join one via invite” with a clear CTA.
- **Keyboard shortcut** – e.g. Cmd/Ctrl+K to open “Quick switcher” (workspaces + pages) for power users.
- **Theme / layout** – Toggle light/dark; optional sidebar collapse and remember preference.
- **Profile & account** – Link to profile (name, email, avatar) and logout in the dashboard header or sidebar.

You can start with “Recent pages” and “Members link on workspace” – they add a lot of value with limited scope.
