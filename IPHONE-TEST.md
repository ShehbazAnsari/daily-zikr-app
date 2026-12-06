# iPhone test version (Expo SDK 54)

This branch is the same app as `master`, moved back to Expo SDK 54 only so it opens in the
free **Expo Go** app from the App Store (the App Store copy of Expo Go stops at SDK 54).
Use it for testing. Build the store version from `master` (SDK 58).

```bash
git checkout iphone-expo-go
npm install
npx expo start
```
Scan the QR code with the iPhone camera; it opens in Expo Go. iPhone and computer on the
same Wi-Fi, or run `npx expo start --tunnel`.
