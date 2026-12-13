# 💜 FeelTok

A small social media app for sharing how you feel about the people around you.

Every post is tagged with one of six feelings (love, gratitude, apology, appreciation, mindfulness or thankfulness) and gets that feeling's colors. People can post a caption with an optional photo, browse everyone's posts, visit each other's profiles, and report posts or users. A separate admin web app lets moderators see sign-up and post numbers, ban users, delete posts and resolve reports.

The repository has two apps:

- **CLIENT APP**: the mobile app for iOS and Android, built with Expo and React Native.
- **ADMIN APP**: the moderator dashboard, a Next.js web app that runs locally.

<img width="225" alt="FeelTok sign-in screen" src="https://github.com/user-attachments/assets/52d5fac0-a5e5-48ef-8589-7ee2334f38d0">
<img width="225" alt="FeelTok home feed" src="https://github.com/user-attachments/assets/8f2f8d9c-0126-4c7e-b7bc-67c8a1d92da5">
<img width="225" alt="FeelTok profile" src="https://github.com/user-attachments/assets/abc111e5-7f98-41f9-8bc3-f3e1a0e7192b">

<br />

<img width="400" alt="FeelTok admin dashboard" src="https://github.com/user-attachments/assets/b6048138-8bf0-4928-ad20-bc560324a3ed">
<img width="400" alt="FeelTok admin users page" src="https://github.com/user-attachments/assets/f6ca2b5d-13af-4002-a43a-b94a1c34c815">

<br>

## How it works

### Mobile app

**Accounts**

- Sign up with a name, username, email, password and an optional profile picture. A verification email is sent straight away.
- Sign in with email and password, or **Continue with Google**. The app keeps you signed in the next time you open it.
- **Two-step sign-in (optional):** turn it on in Edit Profile. After signing in, a 6-digit code is emailed to you (through EmailJS) and you enter it to continue.

**Tabs**

| Tab         | What it's for                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------------- |
| **Home**    | Every post, with pull to refresh. Tap a post's author to open their profile.                        |
| **Create**  | Pick one of the six feelings, write a caption, and optionally add a square photo from your gallery. |
| **Profile** | Your details and your own posts. The gear opens Settings.                                           |

The header shows how long you've had the app open, and after an hour it suggests taking a break.

**Posts and profiles**

- The **⋯** menu on a post lets you delete it (if it's yours) or report it with a reason.
- On someone else's profile you can see their posts and report them.

**Settings**

- **Edit Profile:** name, username, email, password, profile picture, bio, gender and two-step sign-in. Saving asks for your password (or your Google account) again. Changing your email or password signs you out; a new email only takes effect after you confirm it from the link sent there.
- **Sign Out.**
- **Delete Account:** after confirming your password (or your email, for Google accounts), deletes your account, your posts and your images.

### Admin app

Sign in with the **client email** and **private key ID** of the Firebase service account the app runs with.

| Page      | What it's for                                                                                                                                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Home**  | Total posts and users, and a graph of new users and posts per year.                                                                                                                                                               |
| **Users** | Every user (picture, name, username, email, sign-up date, last sign-in, provider, two-step status, verified email). Search by UID. **Ban** or **Unban** a user (disables their Firebase account). User reports, with **Resolve**. |
| **Posts** | Every post. Search by post ID. **Delete** a post and its image. Post reports, with **Resolve**.                                                                                                                                   |

**Log Out** returns to the sign-in page and ends the session.

<br>

## Tech stack

| Part        | What                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| Mobile app  | Expo SDK 52, React Native 0.76, Expo Router, TypeScript                                              |
| Admin app   | Next.js 15 (App Router, route handlers), React 19, Recharts                                          |
| Auth        | Firebase Authentication (email and password, Google Sign-In)                                         |
| Database    | Cloud Firestore (the mobile app through React Native Firebase, the admin app through Firebase Admin) |
| Images      | Cloudinary (signed uploads and deletes)                                                              |
| Email codes | EmailJS                                                                                              |

```
FeelTok/
├─ CLIENT APP/
│  ├─ app/
│  │  ├─ index.tsx           # welcome screen, restores your session
│  │  ├─ (auth)/             # sign in, sign up, two-step code
│  │  ├─ (tabs)/             # home, create, profile
│  │  ├─ profile/            # settings, edit, delete, re-enter password
│  │  └─ otherProfile/[uid]  # someone else's profile
│  ├─ components/            # posts, feelings, menus, inputs, timer
│  ├─ utils/                 # Firestore, Cloudinary, Google sign-in, two-step codes
│  └─ builds/                # development builds (.app for the iOS simulator, .apk for Android)
└─ ADMIN APP/
   └─ src/
      ├─ app/
      │  ├─ page.tsx         # sign-in page
      │  ├─ dashboard/       # home, users, posts
      │  └─ api/             # sign-in and moderation routes
      ├─ components/         # tables, stat cards, graph
      └─ utils/              # Firebase Admin, Cloudinary, admin session
```

### Data model

Firestore:

| Collection            | Fields                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| `users/{uid}`         | `fullName`, `username`, `email`, `profilePicture`, `bio`, `gender`, `otpStatus`, `otp`, `userSince` |
| `users/{uid}/reports` | `author` (who reported), `reason`                                                                   |
| `posts/{id}`          | `author` (uid), `feeling`, `caption`, `image`, `createdAt`                                          |
| `posts/{id}/reports`  | `author`, `reason`                                                                                  |

Images are stored on Cloudinary as `user-<uid>` (profile pictures) and `post-<postId>` (post photos), so a new upload replaces the old one. Uploads use the cloud name from the environment; deleting and checking images use the cloud name `feeltok`, which is written in the code.

Firestore security rules are set in the Firebase console; they aren't in this repository.

### Admin API

All routes need the admin session cookie, except signing in.

| Method        | Path                      | Does                                           |
| ------------- | ------------------------- | ---------------------------------------------- |
| POST / DELETE | `/api/signIn`             | `{ "clientEmail", "privateKeyID" }` / sign out |
| POST          | `/api/listAllUsers`       | Every user, or one with `{ "uid" }`            |
| POST          | `/api/toggleUser`         | `{ "uid", "status" }`: ban or unban            |
| GET           | `/api/listAllUserReports` | Every user report                              |
| POST          | `/api/resolveUserReport`  | `{ "targetUID", "reportID" }`: remove a report |
| POST          | `/api/listAllPosts`       | Every post, or one with `{ "id" }`             |
| DELETE        | `/api/deletePost`         | `{ "id" }`: delete a post and its image        |
| GET           | `/api/listAllPostReports` | Every post report                              |
| POST          | `/api/resolvePostReport`  | `{ "targetPostID", "id" }`: remove a report    |

### Security (admin app)

- The service account file stays on the server. The sign-in form is checked by the server, in constant time.
- Signing in sets an HMAC-signed session cookie (`HttpOnly`, `SameSite=Strict`, and `Secure` over HTTPS) that lasts 8 hours. Opening the sign-in page or pressing Log Out ends it.
- Every API route rejects requests without a valid session, and the dashboard pages send you back to the sign-in page.

<br>

## Running it locally

Requires **Node 18.18+** and a Firebase project with Authentication (email and Google), Firestore, and a Cloudinary account.

### Mobile app

The app uses native Firebase modules, so it runs in a development build, not in Expo Go.

1. Install dependencies:

   ```bash
   cd "CLIENT APP"
   npm install
   ```

2. Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS) from your Firebase project into `CLIENT APP/`. Both are git-ignored.
3. Create `CLIENT APP/.env`:

   | Variable                            | What it is                                                       |
   | ----------------------------------- | ---------------------------------------------------------------- |
   | `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`  | The web client ID from Firebase Google sign-in                   |
   | `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name                                       |
   | `EXPO_PUBLIC_CLOUDINARY_API_KEY`    | Cloudinary API key                                               |
   | `EXPO_PUBLIC_CLOUDINARY_API_SECRET` | Cloudinary API secret                                            |
   | `EXPO_PUBLIC_EMAILJS_PUBLIC_KEY`    | EmailJS public key                                               |
   | `EXPO_PUBLIC_EMAILJS_SERVICE_ID`    | EmailJS service ID                                               |
   | `EXPO_PUBLIC_EMAILJS_TEMPLATE_ID`   | EmailJS template, which receives `otp`, `to_name` and `to_email` |

   ```bash
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
   EXPO_PUBLIC_CLOUDINARY_API_KEY=your-api-key
   EXPO_PUBLIC_CLOUDINARY_API_SECRET=your-api-secret
   EXPO_PUBLIC_EMAILJS_PUBLIC_KEY=your-public-key
   EXPO_PUBLIC_EMAILJS_SERVICE_ID=your-service-id
   EXPO_PUBLIC_EMAILJS_TEMPLATE_ID=your-template-id
   ```

   Every `EXPO_PUBLIC_` value is built into the app and can be read from it, so only use a Cloudinary key you're prepared to rotate.

4. Install a development build: unzip `builds/FeelTokiOS.zip` and drag the `.app` onto an iOS simulator, or install the `.apk` from `builds/FeelTokAndroid.zip` on an Android device or emulator. To build your own instead, run `npx expo run:ios` or `npx expo run:android` (or the `development` profile in `eas.json`).
5. Start the dev server and open the installed app:

   ```bash
   npx expo start
   ```

### Admin app

1. Install dependencies:

   ```bash
   cd "ADMIN APP"
   npm install --legacy-peer-deps
   ```

2. In the Firebase console, go to **Project settings → Service accounts**, generate a private key, and save it as `ADMIN APP/serviceAccount.json`. It's git-ignored. Never commit it.
3. Create `ADMIN APP/.env.local`:

   ```bash
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

4. Start it:

   ```bash
   npm run dev      # http://localhost:3000
   ```

   Sign in with `client_email` and `private_key_id` from `serviceAccount.json`.

### Other commands

```bash
# CLIENT APP
npm run lint
npm test            # Jest in watch mode (jest-expo); there are no tests yet

# ADMIN APP
npm run build
npm start
```
