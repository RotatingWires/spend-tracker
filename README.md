> [!WARNING]
> This project is fully vibecoded, probably inefficient, but it does what I wanted lol

# SpendTracker v1.6.1

A self-hosted personal spending tracker with a Windows 95-style interface, built to replace a spending spreadsheet.

**[Full manual](MANUAL.md)** — concepts, every statistic's definition, data files, backup/restore, API, and troubleshooting.

SpendTracker only reports what you record. It never guesses categories, auto-tags purchases, or estimates missing data; every statistic is a defined calculation over your own entries, and its definition is one hover or tap away.

## Quickstart

Requires the **.NET 10 SDK**. Nothing else needs to be installed; SQLite is included through the `Microsoft.Data.Sqlite` package.

```sh
git clone https://github.com/RotatingWires/spend-tracker.git
cd spend-tracker
dotnet run
```

SpendTracker listens on **http://127.0.0.1:8715** unless `--urls` (or `ASPNETCORE_URLS`) chooses another address. Open it in a browser. Enter the setup token printed in the server console, choose and confirm a password of at least 8 characters, then start adding transactions.

A new database starts with you ("Me") and three payment methods: Cash, Credit Card, and Debit Card. Rename, add, or archive them on the **People** and **Payment Methods** tabs.

All data lives in the `data/` folder next to the project (`data/spendtracker.db`); logs go to `logs/console.log`. Use **File > Import/Export... > Download Backup** regularly, or **File > Automatic Backups...** to have SpendTracker save one to a folder on the server every hour, day, or week, keeping the newest few. See [Data and backups](MANUAL.md#import-and-export) and [Automatic backups](MANUAL.md#automatic-backups).

An iPhone can add purchases too: **File > iPhone Shortcut...** turns on an endpoint for an Apple Pay automation and a Quick Add Shortcut, which keep entries on the phone until SpendTracker can be reached and never add one twice. Merchant aliases turn names like `BURGER KING #1234` into your merchant. See [iPhone Shortcut](MANUAL.md#iphone-shortcut).

To free disk space later, **File > Fresh Start...** clears only what you pick (archived entries, every entry, unused labels, change history, or pre-restore recovery backups) and compacts the database. Download a backup first if you might want that data back. See [Fresh Start](MANUAL.md#fresh-start).

## Security and privacy

SpendTracker holds personal financial data. Recommended deployment:

- keep the default loopback address, or use LAN, VPN, or a private reverse proxy
- use HTTPS across untrusted networks
- firewall the port to the devices that need it
- keep `data/`, downloaded and automatic backups, and CSV exports private

The quickstart uses plain HTTP on loopback. HTTP does not encrypt passwords, session cookies, or spending data in transit. For LAN access, start it with `dotnet run --urls "http://0.0.0.0:8715"` and connect using the server's actual address; use HTTPS across untrusted networks.

- **Passwords:** salted PBKDF2-HMAC-SHA256 with 600,000 iterations in `data/auth.json`; the plaintext password is never stored. The setup token is printed to the console only and is not written to the log file.
- **Sessions:** HttpOnly, SameSite=Strict cookies lasting up to 30 days, marked Secure when the request uses HTTPS. Setup/login allow 5 attempts per source IP per minute.
- **No third parties:** SpendTracker makes no outbound network requests. Nothing is cached for offline use, like NewsReview.
- **iPhone Shortcut:** its key is stored only as a SHA-256 hash, can only add entries, and can be replaced or turned off in File > iPhone Shortcut....
- **Database encryption:** run as the systemd service with the `spendtracker-database-key` credential (one command, in the [manual](MANUAL.md#encrypted-database-on-linux)), `data/spendtracker.db` is encrypted with ChaCha20-Poly1305 (SQLite3 Multiple Ciphers), so a copied data folder or disk is unreadable. On Windows it is encrypted automatically with a DPAPI-protected key. Started from a terminal without a key, it stays unencrypted.
- **Backups** are ZIPs holding a copy of the database with every entry and the full history, but never the password hash or the Shortcut key. A downloaded backup is not encrypted, so any SpendTracker can restore it; keep it private.

See the manual for [authentication](MANUAL.md#authentication), [statistics definitions](MANUAL.md#statistics), [configuration](MANUAL.md#configuration-and-running), and [troubleshooting](MANUAL.md#troubleshooting).

## Sibling apps

TaskList, TaskList Stats, NewsReview, and SpendTracker are four small self-hosted apps with the same Windows 95 look, sign-in, backups, and keyboard use. Each runs on its own and keeps its own data.

- [TaskList](https://github.com/RotatingWires/task-list): tasks, nested subtasks, and lists.
- [TaskList Stats](https://github.com/RotatingWires/task-list-stats): statistics and history for TaskList, read without changing it.
- [NewsReview](https://github.com/RotatingWires/news-review): a personal news reader with AI review of your sources.
- [SpendTracker](https://github.com/RotatingWires/spend-tracker): purchases, refunds, shared costs, and paybacks.

## Credits

**View > Use Retro Font** uses [Good Old DOS](https://www.dafont.com/good-old-dos.font) by Vasily Draigo, bundled in `wwwroot/fonts/` under the SIL Open Font License 1.1 (`wwwroot/fonts/OFL.txt`).
