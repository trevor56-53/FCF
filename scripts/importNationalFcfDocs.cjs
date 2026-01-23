const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DOCS_TO_DOWNLOAD = [
  {
    title: "Outstanding Service Award Application",
    url: "https://www.nationalfcf.com/files/applications/FCF%20Outstanding%20Service%20Award%20Application.pdf",
    filename: "FCF-Outstanding-Service-Award-Application.pdf",
    category: "applications"
  },
  {
    title: "Flame of Honor Application",
    url: "https://www.nationalfcf.com/files/applications/Flame%20of%20Honor%20Application.pdf",
    filename: "Flame-of-Honor-Application.pdf",
    category: "applications"
  },
  {
    title: "Flame of Honor Policies & Procedures",
    url: "https://www.nationalfcf.com/files/applications/7.4%20Flame%20of%20Honor%20Policies%20and%20Procedures.pdf",
    filename: "7.4-Flame-of-Honor-Policies-and-Procedures.pdf",
    category: "applications"
  },
  {
    title: "Junior Field Advisor Application (2015)",
    url: "https://www.nationalfcf.com/files/applications/8.10%20Junior%20Field%20Advisor%20Application%202015.pdf",
    filename: "8.10-Junior-Field-Advisor-Application-2015.pdf",
    category: "junior_field_advisor"
  },
  {
    title: "Colonial Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Colonial%20OJF.pdf",
    filename: "Colonial-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Long Hunter Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Long%20Hunter%20OJF.pdf",
    filename: "Long-Hunter-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Military Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Military%20OJF.pdf",
    filename: "Military-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Mountain Man Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Mountainman%20OJF.pdf",
    filename: "Mountainman-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Professional Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Professional%20OJF.pdf",
    filename: "Professional-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Taos Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Taos%20OJF.pdf",
    filename: "Taos-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Voyager Outfit Judging Form",
    url: "https://www.nationalfcf.com/files/outfit/Voyager%20OJF.pdf",
    filename: "Voyager-OJF.pdf",
    category: "outfit_judging"
  },
  {
    title: "Black Powder & Archery Target (2021)",
    url: "https://www.nationalfcf.com/files/misc/Black%20Powder%20-%20Archery%20Target%20v2021.pdf",
    filename: "Black-Powder-Archery-Target-v2021.pdf",
    category: "miscellaneous"
  },
  {
    title: "Campsite Judging Form",
    url: "https://www.nationalfcf.com/files/misc/Campsite%20Judging%20Form.pdf",
    filename: "Campsite-Judging-Form.pdf",
    category: "miscellaneous"
  },
  {
    title: "Cooking Competition Score Sheet",
    url: "https://www.nationalfcf.com/files/misc/Cooking%20Competition%20Score%20Sheet.pdf",
    filename: "Cooking-Competition-Score-Sheet.pdf",
    category: "miscellaneous"
  },
  {
    title: "Knife & Blackpowder Permission Form",
    url: "https://www.nationalfcf.com/files/misc/Knife%20and%20Blackpowder%20Permission%20Form.pdf",
    filename: "Knife-and-Blackpowder-Permission-Form.pdf",
    category: "miscellaneous"
  },
  {
    title: "Frontier Trek Requirements (2024)",
    url: "https://www.nationalfcf.com/files/trek/Frontier%20Trek%20Requirements%20revised%204%20July%202024.pdf",
    filename: "Frontier-Trek-Requirements-2024.pdf",
    category: "miscellaneous"
  }
];

const DEST_DIR = path.join(__dirname, '..', 'client', 'public', 'docs', 'fcf');

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(destPath);
    
    const request = protocol.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        fs.unlinkSync(destPath);
        downloadFile(response.headers.location, destPath)
          .then(resolve)
          .catch(reject);
        return;
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(destPath);
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    });
    
    request.on('error', (err) => {
      file.close();
      if (fs.existsSync(destPath)) {
        fs.unlinkSync(destPath);
      }
      reject(err);
    });
    
    request.setTimeout(30000, () => {
      request.destroy();
      reject(new Error('Timeout'));
    });
  });
}

async function main() {
  if (!fs.existsSync(DEST_DIR)) {
    fs.mkdirSync(DEST_DIR, { recursive: true });
  }
  
  console.log('Downloading FCF documents from nationalfcf.com...\n');
  console.log('%-50s | %-20s | %-10s | %s'.replace(/%/g, '%'), 
    'Title', 'Category', 'Status', 'Size');
  console.log('-'.repeat(100));
  
  const results = [];
  
  for (const doc of DOCS_TO_DOWNLOAD) {
    const destPath = path.join(DEST_DIR, doc.filename);
    
    try {
      await downloadFile(doc.url, destPath);
      const stats = fs.statSync(destPath);
      const sizeKB = Math.round(stats.size / 1024);
      results.push({
        ...doc,
        status: 'OK',
        size: sizeKB,
        localPath: `/docs/fcf/${doc.filename}`
      });
      console.log(`${doc.title.substring(0, 48).padEnd(50)} | ${doc.category.padEnd(20)} | ${'OK'.padEnd(10)} | ${sizeKB} KB`);
    } catch (err) {
      results.push({
        ...doc,
        status: 'FAILED',
        error: err.message
      });
      console.log(`${doc.title.substring(0, 48).padEnd(50)} | ${doc.category.padEnd(20)} | ${'FAILED'.padEnd(10)} | ${err.message}`);
    }
  }
  
  console.log('\n' + '-'.repeat(100));
  const successful = results.filter(r => r.status === 'OK').length;
  const failed = results.filter(r => r.status === 'FAILED').length;
  console.log(`\nDownload complete: ${successful} succeeded, ${failed} failed`);
  
  if (failed > 0) {
    console.log('\nFailed downloads:');
    results.filter(r => r.status === 'FAILED').forEach(r => {
      console.log(`  - ${r.title}: ${r.error}`);
    });
  }
  
  return results;
}

main().catch(console.error);
