<p align="center">
  <img src=".github/readme-banner.svg" alt="sketlo banner" width="100%">
</p>

# Sketlo — Version 1

An original Brave new-tab extension in Yash's app design style: lavender dotted paper, white rounded cards, purple pill buttons, pastel accents and a blob mascot. It is inspired by the feature set of BetterTab and couch-tv, but it does not copy BetterTab code or assets.

## Install in Brave

1. Unzip `Sketlo-v1.zip` and keep the extracted folder somewhere permanent.
2. Open `brave://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the extracted `extension` folder, the one containing `manifest.json`.
6. Open a new tab with `Ctrl+T`. If Brave asks, click **Keep it**.
7. Disable Better Tab or Clear Glass if either still controls the new tab. Only one new-tab extension wins.

## Features in Version 1

- Chill and Work modes, plus custom modes. Each mode keeps its own dock, wallpaper, foreground, clock settings, widgets, tasks, quick notes, sticky note and events.
- Large clock behind doodle hills or a custom foreground layer, with date, greeting, small top clock, 12/24-hour time, colour, size, weight, fade, position, night dim, wallpaper blur and dim.
- Four built-in doodle wallpaper themes in the app palette, plus custom photo upload.
- Manual depth editor: upload a photo, use the photo bottom as foreground, paint photo pixels back into the foreground or erase them with adjustable brush and undo, then save so the clock sits between background and foreground.
- Dock in bar or drawer style, add/edit/delete apps, drag reorder, arrow-key navigation, and app folders with children.
- Search for dock apps and the web with Brave, Google, YouTube, GitHub, ChatGPT, Claude, Perplexity and DuckDuckGo. Type anywhere or press `/` to focus search.
- Widgets with show/hide, size cycling, drag reorder in grid layout, and free positioning in free layout: to-do, notes, sticky note, Pomodoro, world clock, weather, calendar, events, app folder, Gmail, GitHub, GitLab, Jira, Pinterest and Keep Watching.
- Notes app overlay with multiple notes, search, star/pin, create/edit/delete and local persistence.
- Keep Watching content scripts for Netflix, Prime Video and JioHotstar. They read only title, episode text when available, poster metadata, page URL and video progress, then save locally. Turning Keep Watching off deletes saved watch data.
- Weather by city or optional geolocation through Open-Meteo.
- Gmail, GitHub, GitLab, Jira and Pinterest connect surfaces using optional host permissions requested only when you connect or refresh. Tokens stay in local extension storage.
- Settings panel, reset, export/import settings JSON, and soft Web Audio pop sounds with a persisted toggle.

## Privacy and permissions

Default permissions are only `storage`, `favicon` and `geolocation`. There is no analytics, account system, tracking, broad all-sites host permission, or server owned by Sketlo.

Streaming content scripts run only on Netflix, Prime Video/Amazon video pages, Hotstar and JioHotstar. Service and weather host access is declared as optional and requested only when you use those features:

- `https://mail.google.com/*` for Gmail inbox feeds
- `https://api.github.com/*` for GitHub
- `https://gitlab.com/*` for GitLab
- `https://*.atlassian.net/*` for Jira Cloud
- `https://api.pinterest.com/*` for Pinterest
- `https://api.open-meteo.com/*` and `https://geocoding-api.open-meteo.com/*` for weather

Settings, apps, notes, tasks, events, wallpapers, foreground masks, service tokens and watch history stay in Brave local extension storage. Exported JSON includes service tokens, so treat backup files as private.

## Honest limitations

- Depth wallpaper is a manual foreground-mask editor in Version 1. It does not run an ML depth model and does not automatically cut out a subject.
- Keep Watching selectors are best-effort. Streaming sites change their page structure, so title, episode, poster or progress may sometimes be missing.
- Gmail reads signed-in inbox Atom feeds after permission. Brave or Google may block a feed for some accounts, and Sketlo cannot sign you in.
- GitHub contribution total needs a personal access token with suitable access. Without a token, the widget shows public profile data only.
- GitLab shows visible projects for the username. Private project visibility depends on the token you provide.
- Jira requires a Jira Cloud site URL, account email and API token. It lists issues assigned to the current user.
- Pinterest requires your own Pinterest access token. Sketlo does not include an OAuth app or client secret.
- Weather needs Open-Meteo permission, and geolocation needs Brave location permission.
- Custom wallpaper upload is capped at 4.5 MB in Version 1 to keep local storage predictable.
- Version 1 is a load-unpacked build, not a Chrome Web Store release. Public release still needs name/trademark checking, store screenshots, privacy disclosure review and device testing in Brave.

## License

Sketlo is open source under the MIT License. See [LICENSE](LICENSE).
