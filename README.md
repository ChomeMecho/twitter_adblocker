# Twitter Ad Blocker Chrome extension

This extension is an ad blocker for x.com (Manifest V3).

Install locally:

1. Open Chrome/Edge and go to chrome://extensions
2. Enable "Developer mode"
3. Click "Load unpacked" and select this folder:
   /home/chome/chromium_extension/twitter_adblocker

Behavior

The content script runs on x.com and hides promoted placements. It looks for elements that indicate promoted/sponsored content and for spans that explicitly contain the text "Ad", then hides the surrounding article/container.

Settings

The extension stores an on/off flag in Chrome storage under `hideEnabled`. You can toggle this programmatically or I can add a simple UI to control it if you want.

UI

After loading the extension, click the extension icon in the toolbar to open a small popup with a checkbox to enable or disable the ad blocker.
