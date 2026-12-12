# Android signing, in plain words

## What it is

Every Android app has to be signed with a private key. The key is a file called a keystore. Android uses it to check that an update really comes from the same person who made the first version.

## Why it matters here

- A debug build is signed with a throwaway key that changes. Android will not install a new one over an old one, so you must uninstall first and lose app data.
- A release build signed with your own keystore installs over the top as a normal update. The Play Store also needs this.
- If you lose the keystore you can never update that app again. Keep two backups, off the laptop, and never put it in git.

## How to make one (you run this, on your own laptop)

Open a normal (not admin) PowerShell and run:

    keytool -genkeypair -v -keystore yggdrasil-release.jks -alias yggdrasil -keyalg RSA -keysize 2048 -validity 10000

It asks for a password and some name fields. Remember the password. Then make the base64 text of the file:

    [Convert]::ToBase64String([IO.File]::ReadAllBytes("yggdrasil-release.jks")) | Set-Clipboard

## How to hand it to the build

In the GitHub repo go to Settings, then Secrets and variables, then Actions, and add four secrets:

- ANDROID_KEYSTORE_BASE64 : the clipboard text from above
- ANDROID_KEYSTORE_PASSWORD : the keystore password
- ANDROID_KEY_ALIAS : yggdrasil
- ANDROID_KEY_PASSWORD : the key password (the same as the keystore one if you pressed Enter)

Then run the "Build Android app" workflow. If the secrets exist it builds a signed release. If not, it falls back to the debug build as before.

## Honest status

The signed path has not been run yet, because it needs your secrets. The debug path is unchanged and still works. If the first signed run fails, the log will say which step, and the fix is usually a wrong secret name or password.
