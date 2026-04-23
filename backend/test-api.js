const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api';

// Test results storage
const results = {
  passed: [],
  failed: [],
  errors: []
};

// Helper function to make requests
async function makeRequest(method, endpoint, data = null, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method,
    url,
    headers: { 'Content-Type': 'application/json' },
    ...options
  };

  if (data && method !== 'GET') {
    config.data = data;
  }

  try {
    const response = await axios(config);
    return {
      success: true,
      status: response.status,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 0,
      error: error.response?.data || error.message
    };
  }
}

// Color codes for output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name, passed, details = '') {
  if (passed) {
    results.passed.push(name);
    log(`  ✓ ${name}`, 'green');
  } else {
    results.failed.push(name);
    log(`  ✗ ${name}`, 'red');
    if (details) log(`    Details: ${details}`, 'yellow');
  }
}

// ============================================
// TEST 1: POST /api/verify-carbon
// ============================================
async function testVerifyCarbon() {
  log('\n========================================', 'cyan');
  log('TEST: POST /api/verify-carbon', 'cyan');
  log('========================================', 'cyan');

  // --- Valid Data Tests ---
  log('\n[Valid Data Tests]', 'blue');

  // Test 1.1: Valid reforestation project
  let result = await makeRequest('post', '/verify-carbon', {
    location: 'tropical rainforest',
    projectType: 'Reforestation',
    areaSqMeters: 50000,
    sensorData: { averageTemperature: 25, humidity: 80 }
  });
  logTest('Valid reforestation project',
    result.success && result.data.success && result.data.data.estimatedCarbonKg > 0,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.2: Valid solar project
  result = await makeRequest('post', '/verify-carbon', {
    location: 'temperate region',
    projectType: 'Solar',
    areaSqMeters: 100000
  });
  logTest('Valid solar project',
    result.success && result.data.success,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.3: Valid wind project
  result = await makeRequest('post', '/verify-carbon', {
    location: 'coastal area',
    projectType: 'Wind',
    areaSqMeters: 75000
  });
  logTest('Valid wind project',
    result.success && result.data.success, 'Wind project verified');

  // Test 1.4: Valid ocean project
  result = await makeRequest('post', '/verify-carbon', {
    location: 'coastal',
    projectType: 'Ocean',
    areaSqMeters: 30000
  });
  logTest('Valid ocean project',
    result.success && result.data.success, 'Ocean project verified');

  // Test 1.5: Valid methane capture project
  result = await makeRequest('post', '/verify-carbon', {
    location: 'default',
    projectType: 'Methane Capture',
    areaSqMeters: 20000
  });
  logTest('Valid methane capture project',
    result.success && result.data.success, 'Methane capture verified');

  // --- Invalid Data Tests ---
  log('\n[Invalid Data Tests]', 'blue');

  // Test 1.6: Missing projectType
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    areaSqMeters: 1000
  });
  logTest('Missing projectType returns 400',
    result.status === 400 || (result.data && !result.data.success),
    result.error || `Expected 400, got ${result.status}`);

  // Test 1.7: Missing areaSqMeters
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    projectType: 'Reforestation'
  });
  logTest('Missing areaSqMeters returns 400',
    result.status === 400 || (result.data && !result.data.success),
    result.error || `Expected 400, got ${result.status}`);

  // Test 1.8: Empty body
  result = await makeRequest('post', '/verify-carbon', {});
  logTest('Empty body returns 400',
    result.status === 400 || (result.data && !result.data.success),
    result.error || `Expected 400, got ${result.status}`);

  // --- Edge Cases ---
  log('\n[Edge Cases]', 'blue');

  // Test 1.9: Very small area
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    projectType: 'Reforestation',
    areaSqMeters: 1
  });
  logTest('Very small area (1 sq meter)',
    result.success && result.data.success,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.10: Very large area
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    projectType: 'Reforestation',
    areaSqMeters: 10000000
  });
  logTest('Very large area (10M sq meters)',
    result.success && result.data.success,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.11: Zero area
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    projectType: 'Reforestation',
    areaSqMeters: 0
  });
  logTest('Zero area handling',
    result.success && result.data.success,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.12: Unknown project type
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    projectType: 'UnknownType',
    areaSqMeters: 5000
  });
  logTest('Unknown project type (uses default)',
    result.success && result.data.success,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.13: Negative area
  result = await makeRequest('post', '/verify-carbon', {
    location: 'test',
    projectType: 'Reforestation',
    areaSqMeters: -100
  });
  logTest('Negative area handling',
    result.success && result.data.success,
    result.error || `Got: ${result.data?.data?.estimatedCarbonKg} kg`);

  // Test 1.14: Special characters in location
  result = await makeRequest('post', '/verify-carbon', {
    location: 'São Paulo, Br@zil #2024',
    projectType: 'Reforestation',
    areaSqMeters: 5000
  });
  logTest('Special characters in location',
    result.success && result.data.success,
    result.error || 'Special chars handled');

  // Test 1.15: Missing location (should use default)
  result = await makeRequest('post', '/verify-carbon', {
    projectType: 'Reforestation',
    areaSqMeters: 5000
  });
  logTest('Missing location (uses default)',
    result.success && result.data.success,
    result.error || 'Default location used');
}

// ============================================
// TEST 2: POST /api/upload-ipfs
// ============================================
async function testUploadIpfs() {
  log('\n========================================', 'cyan');
  log('TEST: POST /api/upload-ipfs', 'cyan');
  log('========================================', 'cyan');

  // Create a test file
  const testFilePath = path.join(__dirname, 'uploads', 'test-file.txt');
  const testContent = 'Test carbon credit verification document';

  // Ensure uploads directory exists
  if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads', { recursive: true });
  }
  fs.writeFileSync(testFilePath, testContent);

  // --- Valid Data Tests ---
  log('\n[Valid Data Tests]', 'blue');

  // Test 2.1: Valid text file upload
  const formData = new FormData();
  formData.append('file', fs.createReadStream(testFilePath));

  let result = await makeRequest('post', '/upload-ipfs', formData, {
    headers: formData.getHeaders()
  });
  logTest('Valid text file upload',
    result.success && result.data.success && result.data.data.ipfsHash,
    result.error || `Got hash: ${result.data?.data?.ipfsHash}`);

  // Test 2.2: Valid PDF file (create dummy)
  const pdfPath = path.join(__dirname, 'uploads', 'test.pdf');
  fs.writeFileSync(pdfPath, '%PDF-1.4 dummy pdf content');
  const formData2 = new FormData();
  formData2.append('file', fs.createReadStream(pdfPath));

  result = await makeRequest('post', '/upload-ipfs', formData2, {
    headers: formData2.getHeaders()
  });
  logTest('Valid PDF file upload',
    result.success && result.data.success && result.data.data.ipfsHash,
    result.error || `Got hash: ${result.data?.data?.ipfsHash}`);

  // Test 2.3: Valid image file (create dummy)
  const imgPath = path.join(__dirname, 'uploads', 'test.png');
  fs.writeFileSync(imgPath, Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
  const formData3 = new FormData();
  formData3.append('file', fs.createReadStream(imgPath));

  result = await makeRequest('post', '/upload-ipfs', formData3, {
    headers: formData3.getHeaders()
  });
  logTest('Valid PNG file upload',
    result.success && result.data.success && result.data.data.ipfsHash,
    result.error || `Got hash: ${result.data?.data?.ipfsHash}`);

  // --- Invalid Data Tests ---
  log('\n[Invalid Data Tests]', 'blue');

  // Test 2.4: No file uploaded
  result = await makeRequest('post', '/upload-ipfs', new FormData(), {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  logTest('No file returns 400',
    result.status === 400 || (result.data && !result.data.success),
    result.error || `Expected 400, got ${result.status}`);

  // Test 2.5: Empty file
  const emptyPath = path.join(__dirname, 'uploads', 'empty.txt');
  fs.writeFileSync(emptyPath, '');
  const formData4 = new FormData();
  formData4.append('file', fs.createReadStream(emptyPath));

  result = await makeRequest('post', '/upload-ipfs', formData4, {
    headers: formData4.getHeaders()
  });
  logTest('Empty file handling',
    result.success && result.data.success,
    result.error || 'Empty file processed');

  // --- Edge Cases ---
  log('\n[Edge Cases]', 'blue');

  // Test 2.6: Very large file (create 5MB file)
  const largePath = path.join(__dirname, 'uploads', 'large.txt');
  fs.writeFileSync(largePath, 'x'.repeat(5 * 1024 * 1024));
  const formData5 = new FormData();
  formData5.append('file', fs.createReadStream(largePath));

  result = await makeRequest('post', '/upload-ipfs', formData5, {
    headers: formData5.getHeaders(),
    timeout: 30000
  });
  logTest('Large file (5MB) upload',
    result.success && result.data.success,
    result.error || 'Large file handled');

  // Test 2.7: File with special characters in name
  const specialPath = path.join(__dirname, 'uploads', 'test @#$ file.txt');
  fs.writeFileSync(specialPath, 'content');
  const formData6 = new FormData();
  formData6.append('file', fs.createReadStream(specialPath), { filename: 'test @#$ file.txt' });

  result = await makeRequest('post', '/upload-ipfs', formData6, {
    headers: formData6.getHeaders()
  });
  logTest('File with special characters in name',
    result.success && result.data.success,
    result.error || 'Special chars in filename handled');

  // Test 2.8: Very long filename
  const longName = 'a'.repeat(200) + '.txt';
  const longPath = path.join(__dirname, 'uploads', longName);
  fs.writeFileSync(longPath, 'content');
  const formData7 = new FormData();
  formData7.append('file', fs.createReadStream(longPath), { filename: longName });

  result = await makeRequest('post', '/upload-ipfs', formData7, {
    headers: formData7.getHeaders()
  });
  logTest('Very long filename handling',
    result.success && result.data.success,
    result.error || 'Long filename handled');

  // Cleanup
  try {
    fs.unlinkSync(testFilePath);
    fs.unlinkSync(pdfPath);
    fs.unlinkSync(imgPath);
    fs.unlinkSync(emptyPath);
    fs.unlinkSync(largePath);
    fs.unlinkSync(specialPath);
    fs.unlinkSync(longPath);
  } catch (e) {
    // Ignore cleanup errors
  }
}

// ============================================
// TEST 3: GET /api/credits/metadata/:ipfsHash
// ============================================
async function testCreditsMetadata() {
  log('\n========================================', 'cyan');
  log('TEST: GET /api/credits/metadata/:ipfsHash', 'cyan');
  log('========================================', 'cyan');

  // --- Valid Data Tests ---
  log('\n[Valid Data Tests]', 'blue');

  // Test 3.1: Valid IPFS hash format
  let result = await makeRequest('get', '/credits/metadata/QmX7Kd9fJ3pL2mN8qR5tU6vW9xY1zA2bC3dE4fG5hI6jK');
  logTest('Valid IPFS hash format',
    result.success && result.data.success && result.data.data,
    result.error || 'Metadata returned');

  // Test 3.2: Different valid IPFS hash
  result = await makeRequest('get', '/credits/metadata/QmY8Le0gK4qM3nO9rS6uV7wX0yZ2aB3cD4eF5gH6iJ7kL');
  logTest('Different IPFS hash',
    result.success && result.data.success,
    result.error || 'Metadata returned');

  // --- Invalid Data Tests ---
  log('\n[Invalid Data Tests]', 'blue');

  // Test 3.3: Empty hash
  result = await makeRequest('get', '/credits/metadata/');
  logTest('Empty hash handling',
    result.status === 404 || !result.success,
    result.error || `Got status ${result.status}`);

  // Test 3.4: Invalid hash format (too short)
  result = await makeRequest('get', '/credits/metadata/Qm123');
  logTest('Short invalid hash',
    result.success && result.data.success, // Should return mock data
    result.error || 'Mock data returned for invalid hash');

  // Test 3.5: Invalid characters in hash
  result = await makeRequest('get', '/credits/metadata/Qm@#$%^&*()');
  logTest('Invalid characters in hash',
    result.success && result.data.success, // Should return mock data
    result.error || 'Mock data returned');

  // --- Edge Cases ---
  log('\n[Edge Cases]', 'blue');

  // Test 3.6: Very long hash
  result = await makeRequest('get', '/credits/metadata/' + 'Qm'.padEnd(100, 'a'));
  logTest('Very long hash',
    result.success && result.data.success,
    result.error || 'Long hash handled');

  // Test 3.7: Hash with special URL characters
  result = await makeRequest('get', '/credits/metadata/QmTest%20Hash%2BPlus');
  logTest('URL-encoded hash',
    result.success && result.data.success,
    result.error || 'URL encoding handled');

  // Test 3.8: Numeric-only hash
  result = await makeRequest('get', '/credits/metadata/123456789');
  logTest('Numeric-only hash',
    result.success && result.data.success,
    result.error || 'Numeric hash handled');
}

// ============================================
// TEST 4: GET /api/market-stats
// ============================================
async function testMarketStats() {
  log('\n========================================', 'cyan');
  log('TEST: GET /api/market-stats', 'cyan');
  log('========================================', 'cyan');

  // --- Valid Data Tests ---
  log('\n[Valid Data Tests]', 'blue');

  // Test 4.1: Basic market stats request
  let result = await makeRequest('get', '/market-stats');
  logTest('Basic market stats request',
    result.success && result.data.success && result.data.data,
    result.error || 'Stats returned');

  // Test 4.2: Verify response structure
  const hasRequiredFields =
    result.data.data.avgPricePerTon &&
    result.data.data.totalVolumeTraded &&
    result.data.data.topProjects &&
    result.data.data.marketTrends;
  logTest('Response has required fields',
    hasRequiredFields,
    hasRequiredFields ? 'All fields present' : 'Missing fields');

  // Test 4.3: Multiple rapid requests (caching test)
  const requests = Array(5).fill(null).map(() => makeRequest('get', '/market-stats'));
  const responses = await Promise.all(requests);
  const allSuccessful = responses.every(r => r.success && r.data.success);
  logTest('Multiple rapid requests',
    allSuccessful,
    allSuccessful ? 'All 5 requests succeeded' : 'Some failed');

  // --- Invalid Data Tests ---
  log('\n[Invalid Data Tests]', 'blue');

  // Test 4.4: POST to GET-only endpoint
  result = await makeRequest('post', '/market-stats', {});
  logTest('POST to market-stats (should fail)',
    result.status === 404 || result.status === 405,
    result.error || `Got status ${result.status}`);

  // --- Edge Cases ---
  log('\n[Edge Cases]', 'blue');

  // Test 4.5: Query parameters (should be ignored)
  result = await makeRequest('get', '/market-stats?test=value');
  logTest('Query parameters handling',
    result.success && result.data.success,
    result.error || 'Query params ignored');

  // Test 4.6: Very long query string
  result = await makeRequest('get', '/market-stats?' + 'a'.repeat(1000));
  logTest('Very long query string',
    result.success && result.data.success,
    result.error || 'Long query handled');
}

// ============================================
// TEST 5: GET /api/health
// ============================================
async function testHealth() {
  log('\n========================================', 'cyan');
  log('TEST: GET /api/health', 'cyan');
  log('========================================', 'cyan');

  // --- Valid Data Tests ---
  log('\n[Valid Data Tests]', 'blue');

  // Test 5.1: Basic health check
  let result = await makeRequest('get', '/health');
  logTest('Basic health check',
    result.success && result.data.success && result.data.status === 'healthy',
    result.error || `Status: ${result.data?.status}`);

  // Test 5.2: Verify health response structure
  const hasRequiredFields =
    result.data.data?.status &&
    result.data.data?.timestamp &&
    result.data.data?.version;
  logTest('Health response has required fields',
    hasRequiredFields,
    hasRequiredFields ? 'status, timestamp, version present' : 'Missing fields');

  // Test 5.3: Multiple health checks
  const results = [];
  for (let i = 0; i < 3; i++) {
    results.push(await makeRequest('get', '/health'));
  }
  const allHealthy = results.every(r => r.data.data?.status === 'healthy');
  logTest('Consistent health status',
    allHealthy,
    allHealthy ? 'All checks returned healthy' : 'Inconsistent results');

  // --- Invalid Data Tests ---
  log('\n[Invalid Data Tests]', 'blue');

  // Test 5.4: POST to health endpoint
  result = await makeRequest('post', '/health', {});
  logTest('POST to health (should fail)',
    result.status === 404 || result.status === 405,
    result.error || `Got status ${result.status}`);

  // Test 5.5: PUT to health endpoint
  result = await makeRequest('put', '/health', {});
  logTest('PUT to health (should fail)',
    result.status === 404 || result.status === 405,
    result.error || `Got status ${result.status}`);

  // Test 5.6: DELETE to health endpoint
  result = await makeRequest('delete', '/health');
  logTest('DELETE to health (should fail)',
    result.status === 404 || result.status === 405,
    result.error || `Got status ${result.status}`);

  // --- Edge Cases ---
  log('\n[Edge Cases]', 'blue');

  // Test 5.7: Health with query params
  result = await makeRequest('get', '/health?verbose=true');
  logTest('Health with query params',
    result.success && result.data.success,
    result.error || 'Query params handled');

  // Test 5.8: Health with body (unusual but should work)
  result = await makeRequest('get', '/health', { test: 'data' });
  logTest('Health with body data',
    result.success && result.data.success,
    result.error || 'Body ignored');
}

// ============================================
// TEST 6: Error Handling
// ============================================
async function testErrorHandling() {
  log('\n========================================', 'cyan');
  log('TEST: Error Handling', 'cyan');
  log('========================================', 'cyan');

  // --- Invalid Routes ---
  log('\n[Invalid Routes]', 'blue');

  // Test 6.1: Non-existent endpoint
  let result = await makeRequest('get', '/nonexistent');
  logTest('Non-existent GET endpoint',
    result.status === 404,
    result.error || `Got status ${result.status}`);

  // Test 6.2: Non-existent POST endpoint
  result = await makeRequest('post', '/api/nonexistent', {});
  logTest('Non-existent POST endpoint',
    result.status === 404,
    result.error || `Got status ${result.status}`);

  // --- Malformed Requests ---
  log('\n[Malformed Requests]', 'blue');

  // Test 6.3: Invalid JSON body
  try {
    const response = await axios.post(`${BASE_URL}/verify-carbon`, 'invalid json', {
      headers: { 'Content-Type': 'application/json' }
    });
    logTest('Invalid JSON body', false, `Should have failed, got ${response.status}`);
  } catch (error) {
    logTest('Invalid JSON body',
      error.response?.status === 400 || error.code === 'ERR_BAD_REQUEST',
      error.message);
  }
}

// ============================================
// MAIN TEST RUNNER
// ============================================
async function runAllTests() {
  log('\n╔════════════════════════════════════════╗', 'cyan');
  log('║   CARBON CREDIT API TEST SUITE        ║', 'cyan');
  log('╚════════════════════════════════════════╝', 'cyan');
  log(`\nBase URL: ${BASE_URL}`);
  log(`Started at: ${new Date().toLocaleString()}`);

  try {
    await testVerifyCarbon();
    await testUploadIpfs();
    await testCreditsMetadata();
    await testMarketStats();
    await testHealth();
    await testErrorHandling();
  } catch (error) {
    log(`\nTest suite error: ${error.message}`, 'red');
    results.errors.push(error.message);
  }

  // Print summary
  log('\n\n╔════════════════════════════════════════╗', 'cyan');
  log('║              TEST SUMMARY              ║', 'cyan');
  log('╚════════════════════════════════════════╝', 'cyan');

  log(`\nTotal Passed: ${results.passed.length}`, 'green');
  log(`Total Failed: ${results.failed.length}`, 'red');
  log(`Total Errors: ${results.errors.length}`, 'yellow');

  if (results.failed.length > 0) {
    log('\nFailed Tests:', 'red');
    results.failed.forEach(test => log(`  - ${test}`, 'red'));
  }

  if (results.errors.length > 0) {
    log('\nErrors:', 'yellow');
    results.errors.forEach(err => log(`  - ${err}`, 'yellow'));
  }

  const passRate = ((results.passed.length / (results.passed.length + results.failed.length)) * 100).toFixed(1);
  log(`\nPass Rate: ${passRate}%`, results.failed.length === 0 ? 'green' : 'yellow');

  // Save results to file
  const resultsFile = path.join(__dirname, 'test-results.json');
  fs.writeFileSync(resultsFile, JSON.stringify({
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    summary: {
      passed: results.passed.length,
      failed: results.failed.length,
      errors: results.errors.length,
      passRate: `${passRate}%`
    },
    passed: results.passed,
    failed: results.failed,
    errors: results.errors
  }, null, 2));
  log(`\nResults saved to: ${resultsFile}`, 'cyan');
}

// Run tests
runAllTests().catch(console.error);
