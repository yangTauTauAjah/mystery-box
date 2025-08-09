#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function setup() {
  console.log('🎓 Discord Mystery Box Bot Setup\n');
  console.log('This script will help you configure your bot.\n');

  try {
    // Check if .env already exists
    if (fs.existsSync('.env')) {
      const overwrite = await askQuestion('.env file already exists. Overwrite? (y/N): ');
      if (overwrite.toLowerCase() !== 'y' && overwrite.toLowerCase() !== 'yes') {
        console.log('Setup cancelled.');
        process.exit(0);
      }
    }

    // Gather configuration
    console.log('Please provide the following information:\n');
    
    const discordToken = await askQuestion('Discord Bot Token: ');
    if (!discordToken) {
      console.error('❌ Discord token is required!');
      process.exit(1);
    }

    const clientId = await askQuestion('Discord Client ID: ');
    if (!clientId) {
      console.error('❌ Client ID is required!');
      process.exit(1);
    }

    const guildId = await askQuestion('Guild ID (optional, for faster development): ');
    const teacherRoleId = await askQuestion('Teacher Role ID (optional): ');

    // Create .env content
    let envContent = `# Discord Bot Configuration
DISCORD_TOKEN=${discordToken}
CLIENT_ID=${clientId}
`;

    if (guildId) {
      envContent += `\n# Guild Configuration
GUILD_ID=${guildId}
`;
    }

    if (teacherRoleId) {
      envContent += `\n# Teacher Role Configuration
TEACHER_ROLE_ID=${teacherRoleId}
`;
    }

    // Write .env file
    fs.writeFileSync('.env', envContent);
    console.log('\n✅ .env file created successfully!');

    // Create data directory
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log('✅ Data directory created!');
    }

    // Create initial data files
    const initialData = {
      boxes: {},
      inventory: {}
    };

    const dataPath = path.join(dataDir, 'mystery-box-data.json');
    if (!fs.existsSync(dataPath)) {
      fs.writeFileSync(dataPath, JSON.stringify(initialData, null, 2));
      console.log('✅ Initial database file created!');
    }

    const qrCodePath = path.join(dataDir, 'qr-codes.json');
    if (!fs.existsSync(qrCodePath)) {
      fs.writeFileSync(qrCodePath, '{}');
      console.log('✅ QR codes database file created!');
    }

    console.log('\n🎉 Setup complete!');
    console.log('\nNext steps:');
    console.log('1. Run "npm run build" to compile TypeScript');
    console.log('2. Run "npm start" to start the bot');
    console.log('3. Invite the bot to your Discord server with proper permissions');
    console.log('\nFor more information, check the README.md file.');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

setup();
