const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const LIBRARY_DIR = path.join(__dirname, '..', 'client', 'public', 'library');

const DOCS_TO_SYNC = [
  {
    title: "Outstanding Service Award Application",
    sourceUrl: "https://www.nationalfcf.com/files/applications/FCF%20Outstanding%20Service%20Award%20Application.pdf",
    filename: "FCF-Outstanding-Service-Award-Application.pdf",
    category: "applications",
    accessLevel: "public"
  },
  {
    title: "Flame of Honor Application",
    sourceUrl: "https://www.nationalfcf.com/files/applications/Flame%20of%20Honor%20Application.pdf",
    filename: "Flame-of-Honor-Application.pdf",
    category: "applications",
    accessLevel: "public"
  },
  {
    title: "Flame of Honor Policies & Procedures",
    sourceUrl: "https://www.nationalfcf.com/files/applications/7.4%20Flame%20of%20Honor%20Policies%20and%20Procedures.pdf",
    filename: "7.4-Flame-of-Honor-Policies-and-Procedures.pdf",
    category: "applications",
    accessLevel: "public"
  },
  {
    title: "Junior Field Advisor Application (2015)",
    sourceUrl: "https://www.nationalfcf.com/files/applications/8.10%20Junior%20Field%20Advisor%20Application%202015.pdf",
    filename: "8.10-Junior-Field-Advisor-Application-2015.pdf",
    category: "junior-field-advisor",
    accessLevel: "restricted_high"
  },
  {
    title: "Colonial Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Colonial%20OJF.pdf",
    filename: "Colonial-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Long Hunter Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Long%20Hunter%20OJF.pdf",
    filename: "Long-Hunter-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Military Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Military%20OJF.pdf",
    filename: "Military-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Mountain Man Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Mountainman%20OJF.pdf",
    filename: "Mountainman-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Professional Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Professional%20OJF.pdf",
    filename: "Professional-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Taos Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Taos%20OJF.pdf",
    filename: "Taos-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Voyager Outfit Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/outfit/Voyager%20OJF.pdf",
    filename: "Voyager-OJF.pdf",
    category: "outfit-judging",
    accessLevel: "restricted_high"
  },
  {
    title: "Black Powder & Archery Target (2021)",
    sourceUrl: "https://www.nationalfcf.com/files/misc/Black%20Powder%20-%20Archery%20Target%20v2021.pdf",
    filename: "Black-Powder-Archery-Target-v2021.pdf",
    category: "misc",
    accessLevel: "restricted_high"
  },
  {
    title: "Campsite Judging Form",
    sourceUrl: "https://www.nationalfcf.com/files/misc/Campsite%20Judging%20Form.pdf",
    filename: "Campsite-Judging-Form.pdf",
    category: "misc",
    accessLevel: "restricted_high"
  },
  {
    title: "Cooking Competition Score Sheet",
    sourceUrl: "https://www.nationalfcf.com/files/misc/Cooking%20Competition%20Score%20Sheet.pdf",
    filename: "Cooking-Competition-Score-Sheet.pdf",
    category: "misc",
    accessLevel: "restricted_high"
  },
  {
    title: "Knife & Blackpowder Permission Form",
    sourceUrl: "https://www.nationalfcf.com/files/misc/Knife%20and%20Blackpowder%20Permission%20Form.pdf",
    filename: "Knife-and-Blackpowder-Permission-Form.pdf",
    category: "misc",
    accessLevel: "restricted_high"
  },
  {
    title: "Frontier Trek Requirements (2024)",
    sourceUrl: "https://www.nationalfcf.com/files/trek/Frontier%20Trek%20Requirements%20revised%204%20July%202024.pdf",
    filename: "Frontier-Trek-Requirements-2024.pdf",
    category: "misc",
    accessLevel: "restricted_high"
  }
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function downloadFile(url, destPath, attempt = 1, maxAttempts = 3) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const protocol = urlObj.protocol === 'https:' ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/pdf,*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'identity',
        'Connection': 'keep-alive',
        'Referer': 'https://www.nationalfcf.com/'
      },
      timeout: 30000
    };
    
    const request = protocol.request(options, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302 || response.statusCode === 307 || response.statusCode === 308) {
        const redirectUrl = response.headers.location;
        if (redirectUrl) {
          const fullRedirectUrl = redirectUrl.startsWith('http') 
            ? redirectUrl 
            : `${urlObj.protocol}//${urlObj.host}${redirectUrl}`;
          downloadFile(fullRedirectUrl, destPath, attempt, maxAttempts)
            .then(resolve)
            .catch(reject);
          return;
        }
      }
      
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
        return;
      }
      
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => {
        const buffer = Buffer.concat(chunks);
        
        if (buffer.length < 10240) {
          reject(new Error(`File too small: ${buffer.length} bytes`));
          return;
        }
        
        const pdfSignature = buffer.slice(0, 4).toString('ascii');
        if (pdfSignature !== '%PDF') {
          reject(new Error(`Invalid PDF signature: ${pdfSignature}`));
          return;
        }
        
        fs.writeFileSync(destPath, buffer);
        resolve({ size: buffer.length });
      });
      response.on('error', reject);
    });
    
    request.on('error', reject);
    request.on('timeout', () => {
      request.destroy();
      reject(new Error('Request timeout'));
    });
    
    request.end();
  });
}

async function downloadWithRetry(url, destPath, maxAttempts = 3) {
  const backoffDelays = [1000, 3000, 8000];
  let lastError;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await downloadFile(url, destPath, attempt, maxAttempts);
      return { success: true, ...result };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        const delay = backoffDelays[attempt - 1] || 8000;
        await sleep(delay);
      }
    }
  }
  
  return { success: false, error: lastError.message };
}

async function main() {
  console.log('Syncing FCF documents from nationalfcf.com to local storage...\n');
  
  for (const category of ['applications', 'junior-field-advisor', 'outfit-judging', 'misc']) {
    const dir = path.join(LIBRARY_DIR, category);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  
  const results = [];
  const colWidths = { title: 45, status: 12, saved: 8, bytes: 10, error: 30 };
  
  console.log(
    'Title'.padEnd(colWidths.title) + ' | ' +
    'Status'.padEnd(colWidths.status) + ' | ' +
    'Saved'.padEnd(colWidths.saved) + ' | ' +
    'Bytes'.padEnd(colWidths.bytes) + ' | ' +
    'Error'
  );
  console.log('-'.repeat(120));
  
  for (const doc of DOCS_TO_SYNC) {
    const destDir = path.join(LIBRARY_DIR, doc.category);
    const destPath = path.join(destDir, doc.filename);
    const localPath = `/library/${doc.category}/${doc.filename}`;
    
    const result = await downloadWithRetry(doc.sourceUrl, destPath);
    
    const row = {
      title: doc.title,
      sourceUrl: doc.sourceUrl,
      localPath,
      category: doc.category,
      accessLevel: doc.accessLevel,
      success: result.success,
      bytes: result.size || 0,
      error: result.error || null
    };
    
    results.push(row);
    
    const statusStr = result.success ? 'OK' : 'FAILED';
    const savedStr = result.success ? 'YES' : 'NO';
    const bytesStr = result.size ? `${Math.round(result.size / 1024)}KB` : '-';
    const errorStr = result.error || '';
    
    console.log(
      doc.title.substring(0, colWidths.title).padEnd(colWidths.title) + ' | ' +
      statusStr.padEnd(colWidths.status) + ' | ' +
      savedStr.padEnd(colWidths.saved) + ' | ' +
      bytesStr.padEnd(colWidths.bytes) + ' | ' +
      errorStr.substring(0, colWidths.error)
    );
  }
  
  console.log('\n' + '-'.repeat(120));
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  console.log(`\nSync complete: ${successful} succeeded, ${failed} failed`);
  
  if (failed > 0) {
    console.log('\nFailed downloads (will use external fallback):');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  - ${r.title}: ${r.error}`);
    });
  }
  
  const outputPath = path.join(__dirname, 'sync-results.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nResults saved to: ${outputPath}`);
  
  return results;
}

main().catch(err => {
  console.error('Sync failed:', err);
  process.exit(1);
});
