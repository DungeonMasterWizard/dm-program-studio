# DM Program Studio automatic updates

## Public GitHub updates for Studio 2.6 and later

Install the 2.6 portable build once. Studio checks the public DungeonMasterWizard/dm-program-studio release feed at startup and periodically while open. **Project → Updates → Check for updates** triggers that same download and verification immediately.

Studio verifies the release asset's SHA-256 digest from GitHub and every file listed in the package. It stages the new app alongside your profile, then activates it the next time Studio opens. You can keep working while it downloads. **Review update → Restart Studio** lets you apply it when ready. If the app cannot start, Studio can restore the prior release.

To publish the next update, build a Release Template with the next version and put the generated update asset on the GitHub Release with the matching tag. For example, for v2.6.1:

```sh
npm run build:template -- dist/Release-2.6.1 2.6.1
node scripts/build-github-update.mjs dist/Release-2.6.1 dist
```

Attach `DM_Program_Studio_Update_2.6.1.dmsrelease` before publishing the release as latest. Use a new version when changing an update. The platform download archives are for first-time installation or launcher/runtime changes. Exported campaign apps keep their own campaign and save data. Re-export a campaign to deliver a newer client runtime.

## Private signed channels

If Studio already has a custom channel configured, it continues to follow that channel. The steps below apply to private distributions.

## Set up the Publisher

Open **DM Program Studio Owner.exe** on Windows. Restore your existing encrypted issuer backup with **Open issuer backup**, or create an issuer for a new channel. Save an encrypted backup and keep its passphrase. Future releases use the same issuer.

In **Publish updates**, enter your host and click **Save channel file for users**. The channel file contains your public signing key and the feed address. Give users the v2.5 app for their computer and that channel file.

| Destination | What to enter | How to send a batch |
| --- | --- | --- |
| Your public HTTPS file host | The full public folder address ending in `/` | Click **Prepare upload folder**. Upload the versioned `.dmspatch` first and `update.json` last into that same folder. If your host supports atomic deploys, publish both files together. |
| Public GitHub Releases repository | `OWNER/REPOSITORY` | On your Publisher PC, install GitHub CLI and sign in with `gh auth login` using a GitHub account with write access to the initialized repository. Click **Publish to GitHub**. The Publisher uploads both assets to a draft and publishes that release after both uploads succeed. |

Use a dedicated GitHub release repository for Studio updates so its latest release points to the Studio feed. GitHub's download URL uses `/releases/latest/download/update.json`. Older Windows customer launchers that reject HTTP redirects can still install the signed patch manually, or use a direct HTTPS update feed.

## Send the next release

1. Build a Release Template from the updated Studio source. For example, run `npm run build:template -- dist/Release-2.5.1 2.5.1` after installing the source dependencies with `npm ci --ignore-scripts`. Choose a version higher than the one your users are running.
2. In the Publisher, click **Choose release template** and select the resulting folder. Open **Publish updates** and enter the same destination and issuer passphrase.
3. Publish or upload the batch. Keep versioned patch files available while the feed points to them. Uploading a new feed affects the next check for every enrolled Studio installation.

The same signed patch works on Windows x64, Apple silicon and Intel Mac. It updates the Studio application, including the template used to export new DM apps. Re-export a campaign to bring that template into a standalone DM app. A future Electron or launcher change requires a new platform download.

## Connect a Studio installation

1. Open DM Program Studio v2.5.0. On Windows, keep your existing **Studio Data** folder when moving to the new portable build.
2. Use **Project → Updates → Choose update channel**. Open the channel file from your publisher and confirm the displayed address and signing key. Restart Studio.
3. Studio checks shortly after startup and every six hours while it is open. When a verified update is ready, save your work and select **Review update → Restart Studio**. Closing Studio normally also applies the update the next time you open it.

Updates are staged separately from your project and save data. The **Updates** dialog has a manual check and a restore option after an update. A failed check leaves the current app running.

The v2.4 downloads require the one-time v2.5 upgrade to use this channel. The signed patch mechanism preserves the Mac application bundle and its existing signature. Mac v2.5 downloads are personal builds without Apple notarization.
