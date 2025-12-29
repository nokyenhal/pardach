// Node.js Script to Download Vazir Font Files
// Run with: node download-fonts.js

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@latest/dist/';

const fonts = [
  'Vazir-Thin.woff2',
  'Vazir-Light.woff2',
  'Vazir-Regular.woff2',
  'Vazir-Medium.woff2',
  'Vazir-Bold.woff2',
  'Vazir-Black.woff2',
];

function downloadFile(url, filename) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(filename);
    
    protocol.get(url, (response) => {
      // Handle redirects
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        fs.unlink(filename, () => {});
        return downloadFile(response.headers.location, filename).then(resolve).catch(reject);
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(filename, () => {});
        return reject(new Error(`HTTP ${response.statusCode}`));
      }
      
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      file.close();
      fs.unlink(filename, () => {});
      reject(err);
    });
  });
}

async function downloadFonts() {
  console.log('Downloading Vazir Font Files...\n');
  console.log(`Target directory: ${__dirname}\n`);
  
  for (const font of fonts) {
    const url = BASE_URL + font;
    const filename = path.join(__dirname, font);
    
    // Skip if already exists
    if (fs.existsSync(filename)) {
      console.log(`✓ ${font} already exists, skipping...`);
      continue;
    }
    
    try {
      process.stdout.write(`Downloading ${font}... `);
      await downloadFile(url, filename);
      const stats = fs.statSync(filename);
      console.log(`✓ Success (${(stats.size / 1024).toFixed(2)} KB)`);
    } catch (error) {
      console.log(`✗ Failed: ${error.message}`);
    }
  }
  
  console.log('\nDownload complete!');
  console.log(`All font files are in: ${__dirname}`);
  console.log('\nFont files found:');
  const fontFiles = fs.readdirSync(__dirname).filter(f => f.endsWith('.woff2'));
  if (fontFiles.length > 0) {
    fontFiles.forEach(f => console.log(`  - ${f}`));
  } else {
    console.log('  No font files found. Please download manually or check the URLs.');
  }
}

downloadFonts().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

