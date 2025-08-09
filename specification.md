# 🎓 Discord Mystery Box Bot

A Discord bot designed for an educational community where **teachers can distribute mystery boxes** to students via commands or QR codes. Students can **open boxes** to receive random rewards such as points, digital baht, or items. All rewards are tracked in each user's inventory.

---

## 📌 Features

- **Teacher Commands**
  - Give mystery boxes to students via command.
  - Generate **unique QR codes** for mystery boxes (batch-printable).
- **Student Commands**
  - Open boxes to get random rewards based on drop rates.
- **Custom Rewards**
  - Points
  - Baht (Thai currency)
  - Items
- **Inventory System**
  - Tracks each user's collected rewards.
- **Lightweight Backend**
  - Reward and drop rate editing via Google Sheets or config file.
- **Bonus**
  - Gamification mechanics and QR code redemption support.

---

## 🛠 Tech Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript
- **Discord Library**: discord.js v14+
- **QR Code Generator**: `qrcode`
- **Database**: JSON file or SQLite (initial), scalable to PostgreSQL
- **Optional Backend Integration**: Google Sheets API

---

## 📁 Folder Structure

```
discord-mystery-box-bot/
├── src/
│ ├── commands/
│ │ ├── giveBox.ts
│ │ ├── openBox.ts
│ │ └── inventory.ts
│ ├── utils/
│ │ ├── rewardGenerator.ts
│ │ ├── inventoryManager.ts
│ │ └── qrCodeGenerator.ts
│ ├── config/
│ │ └── rewards.json
│ ├── index.ts
│ └── types.ts
├── package.json
├── tsconfig.json
├── README.md
└── .env
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/mystery-box-bot
cd mystery-box-bot
```

### 2. Install Dependencies

```bash
# Clone the repository
git clone https://github.com/yourusername/discord-mystery-box-bot.git
cd discord-mystery-box-bot

# Install dependencies
npm install

# Build TypeScript
npm run build

# Start bot
npm run start
```

---

## 📦 Reward Configuration

Located in `src/config/rewards.json` or fetched from Google Sheets:

```json
{
  "rewards": [
    { "type": "points", "min": 10, "max": 50, "dropRate": 0.5 },
    { "type": "baht", "min": 5, "max": 20, "dropRate": 0.3 },
    { "type": "item", "items": ["Pen", "Notebook", "Sticker"], "dropRate": 0.2 }
  ]
}
```

Each reward includes:
- `type`: `"points" | "baht" | "item"`
- `amount` or `name`
- `chance`: Drop rate (0 to 1)

---

## 🔑 Commands

### `/givebox @user [amount]`
> Give mystery boxes to a user.  
**Access:** Teacher only

**Example:**
```
/givebox @habib 3
```

---

### `/openbox`
> Open a mystery box and receive a random reward.  
**Access:** All users

---

### `/inventory`
> View the current inventory (points, baht, items).  
**Access:** All users

---

## 📇 QR Code Integration

QR codes are generated to allow users to redeem mystery boxes. Useful for events, challenges, or printables.

### Example Workflow:
1. `generate.js` creates unique codes linked to box IDs or tokens.
2. Users scan QR → redirected or validated via Discord command.
3. The bot assigns the box to the user upon redemption.

---

## 🧠 Additional Notes

- Add cooldown/timer for opening boxes
- Track reward history per user
- Add a `/leaderboard` based on points or baht
- Future: Web dashboard for managing rewards & stats

---

## ✅ Example Use Case

> Teacher runs an event and gives QR codes to students. Students scan the codes and use `/openbox` to get random educational rewards, which are tracked in their inventory for gamification or class bonuses.

---

## 📜 License

MIT — Feel free to fork, use, and modify.
