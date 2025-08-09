# 🎓 Discord Mystery Box Bot

A Discord bot designed for educational communities where **teachers can distribute mystery boxes** to students via commands or QR codes. Students can **open boxes** to receive random rewards such as points, digital baht, or items. All rewards are tracked in each user's inventory.

## 📌 Features

- **Teacher Commands**
  - Give mystery boxes to students via command
  - Generate **unique QR codes** for mystery boxes (batch-printable)
  - View QR code status and management
- **Student Commands**
  - Open boxes to get random rewards based on drop rates
  - View inventory with points, baht, and items
  - Redeem QR codes for mystery boxes
- **Custom Rewards**
  - Points (configurable range)
  - Baht (Thai currency, configurable range)
  - Items (customizable list with emojis)
- **Inventory System**
  - Tracks each user's collected rewards
  - Reward history tracking
  - Beautiful Discord embeds with interactive buttons
- **QR Code System**
  - Generate printable QR codes for events
  - Unique redemption codes
  - Usage tracking and validation
- **Lightweight Backend**
  - JSON file storage (easily upgradeable to database)
  - Configurable reward rates via JSON file

## 🛠 Tech Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript
- **Discord Library**: discord.js v14+
- **QR Code Generator**: `qrcode`
- **Database**: JSON file storage
- **Environment**: dotenv for configuration

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+ installed
- Discord Developer Account
- Discord Server with bot permissions

### 2. Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to "Bot" section and create a bot
4. Copy the bot token
5. **Configure Gateway Intents** (IMPORTANT):
   - In the "Bot" section, scroll down to "Privileged Gateway Intents"
   - **Disable** all three intents: "Presence Intent", "Server Members Intent", and "Message Content Intent"
   - The bot only needs basic "Guilds" intent which is enabled by default
6. Go to "OAuth2" → "URL Generator"
7. Select scopes: `bot`, `applications.commands`
8. Select permissions: `Send Messages`, `Use Slash Commands`, `Attach Files`, `Embed Links`
9. Use the generated URL to invite the bot to your server

### 3. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd discord-mystery-box-bot

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### 4. Configuration

Edit the `.env` file with your bot credentials:

```env
# Discord Bot Configuration
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here

# Optional: Specific guild ID for faster command registration during development
GUILD_ID=your_guild_id_here

# Optional: Teacher Role Configuration
# If set, only users with this role can use teacher commands
TEACHER_ROLE_ID=your_teacher_role_id_here
```

### 5. Customize Rewards (Optional)

Edit `src/config/rewards.json` to customize the reward system:

```json
{
  "rewards": [
    {
      "type": "points",
      "min": 10,
      "max": 50,
      "dropRate": 0.5
    },
    {
      "type": "baht",
      "min": 5,
      "max": 20,
      "dropRate": 0.3
    },
    {
      "type": "item",
      "items": [
        "📝 Premium Pen",
        "📚 Study Notebook",
        "⭐ Achievement Sticker"
      ],
      "dropRate": 0.2
    }
  ]
}
```

### 6. Run the Bot

```bash
# Build TypeScript
npm run build

# Start the bot
npm start

# For development (with auto-reload)
npm run dev
```

## 🎮 Commands

### Student Commands

| Command | Description |
|---------|-------------|
| `/openbox` | Open a mystery box and receive a random reward |
| `/inventory [user]` | View your inventory (or another user's) |
| `/redeemqr <code>` | Redeem a mystery box using a QR code ID |

### Teacher Commands

| Command | Description |
|---------|-------------|
| `/givebox <user> [amount]` | Give mystery boxes to a user |
| `/generateqr [count] [boxes]` | Generate QR codes for mystery boxes |
| `/qrstatus [filter]` | Check QR code usage status |
| `/leaderboard [type]` | View points/baht leaderboard |

## 📱 QR Code System

### Generating QR Codes

Teachers can generate QR codes in two ways:

1. **Single QR Code**: Use `/generateqr` to get a printable QR code image
2. **Batch QR Codes**: Use `/generateqr count:10` to generate multiple codes at once

### QR Code Redemption

Students can redeem QR codes by:
1. Scanning the QR code (or getting the code ID)
2. Using `/redeemqr <code>` in Discord
3. Receiving their mystery boxes automatically

### QR Code Management

Teachers can:
- View all QR codes with `/qrstatus`
- Filter by used/unused status
- Track who redeemed each code

## 🗂 Project Structure

```
discord-mystery-box-bot/
├── src/
│   ├── commands/
│   │   ├── giveBox.ts      # Teacher command to give boxes
│   │   ├── openBox.ts      # Student command to open boxes
│   │   ├── inventory.ts    # View inventory and leaderboard
│   │   └── qrCode.ts       # QR code generation and redemption
│   ├── utils/
│   │   ├── databaseManager.ts    # JSON file database manager
│   │   ├── inventoryManager.ts   # User inventory management
│   │   ├── rewardGenerator.ts    # Random reward generation
│   │   └── qrCodeGenerator.ts    # QR code generation and tracking
│   ├── config/
│   │   └── rewards.json    # Reward configuration
│   ├── types.ts           # TypeScript interfaces
│   └── index.ts          # Main bot file
├── data/                 # Auto-created data storage
│   ├── mystery-box-data.json
│   └── qr-codes.json
├── dist/                # Compiled JavaScript (auto-generated)
├── package.json
├── tsconfig.json
├── README.md
└── .env                # Your configuration
```

## 🎨 Features Showcase

### Interactive Inventory System
- Beautiful Discord embeds with user avatars
- Interactive buttons for actions
- Real-time inventory updates
- Item counting and organization

### Reward Animation
- Opening animation with suspense
- Colorful reward reveals
- Success celebrations with emojis

### Teacher Management Tools
- Permission-based commands
- Batch QR code generation
- Usage analytics and tracking

## 🔧 Customization

### Adding New Reward Types

1. Update the `Reward` interface in `src/types.ts`
2. Modify the reward generator in `src/utils/rewardGenerator.ts`
3. Update the inventory display in `src/utils/inventoryManager.ts`
4. Add new reward types to `src/config/rewards.json`

### Changing Database Backend

The bot uses a modular database system. To switch from JSON to a database:

1. Implement the `DatabaseManager` interface
2. Replace `JSONDatabaseManager` in `src/index.ts`
3. Update connection configuration

### Custom Commands

Add new commands by:
1. Creating a new file in `src/commands/`
2. Following the existing command structure
3. Registering the command in `src/index.ts`

## 🐛 Troubleshooting

### Common Issues

**Bot not responding to commands:**
- Check if bot has proper permissions
- Verify `CLIENT_ID` and `DISCORD_TOKEN` in `.env`
- Ensure commands are registered (check console output)

**"Used disallowed intents" error:**
- Go to Discord Developer Portal → Your Application → Bot section
- Scroll down to "Privileged Gateway Intents"
- **Disable** all three intents: "Presence Intent", "Server Members Intent", and "Message Content Intent"
- The bot only needs the basic "Guilds" intent (enabled by default)
- Restart your bot after making these changes

**QR codes not working:**
- Check file permissions for `data/` directory
- Verify QR code generation didn't fail (check console)

**Permission errors:**
- Verify `TEACHER_ROLE_ID` is correct
- Check if users have the required role

### Debug Mode

Run the bot with additional logging:

```bash
# Enable debug logging
DEBUG=* npm start
```

## 📊 Data Storage

The bot stores data in JSON files in the `data/` directory:

- `mystery-box-data.json`: User inventories and box counts
- `qr-codes.json`: QR code tracking and usage

These files are automatically created and managed by the bot.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📜 License

MIT License - Feel free to fork, use, and modify for your educational community!

## 🆘 Support

If you encounter issues:

1. Check the troubleshooting section
2. Review the console output for errors
3. Ensure all environment variables are set correctly
4. Check Discord permissions

---

**Built with ❤️ for educational communities using TypeScript and discord.js**
