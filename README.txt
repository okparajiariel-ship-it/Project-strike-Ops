PROJECT STRIKE - FIREBASE SDK PATCH

This patch adds the Firebase JavaScript SDK dependency and a shared Firebase
initializer for Authentication, Cloud Firestore, and optional Analytics.

FILES IN THIS PATCH
- package.json       Replace the existing package.json at the project root.
- src/firebase.js    Add this new file inside the existing src folder.

IMPORTANT
- Do not replace src/main.js or any existing game files.
- This patch initializes Firebase services but does not yet add login screens,
  player profile writes, or gameplay progression saving.
- Before writing player data, enable the required Firebase Authentication
  provider and create a Firestore database with restrictive Security Rules.
- Never put Firebase service-account JSON, Admin SDK credentials, or private
  server keys in this browser project.

AFTER UPLOADING
The build environment must install dependencies from package.json. If you run
locally, run: npm install
Then build with: npm run build
