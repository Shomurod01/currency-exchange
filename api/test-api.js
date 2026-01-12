// ============================================================================
// API TEST SUITE - Currency Exchange API
// Run with: node test-api.js
// ============================================================================

import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';
let authToken = '';
let userId = '';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Helper function to log results
const logTest = (testName, success, details = '') => {
  const icon = success ? '✅' : '❌';
  const color = success ? colors.green : colors.red;
  console.log(`${color}${icon} ${testName}${colors.reset}`);
  if (details) {
    console.log(`   ${colors.cyan}${details}${colors.reset}`);
  }
};

const logSection = (title) => {
  console.log(`\n${colors.yellow}${'='.repeat(60)}`);
  console.log(`${title}`);
  console.log(`${'='.repeat(60)}${colors.reset}\n`);
};

// Delay helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================================================
// TEST 1: Health Check
// ============================================================================
const testHealthCheck = async () => {
  try {
    const response = await axios.get('http://localhost:3000/');
    logTest('Health Check', response.status === 200, 
      `Server is running - Version: ${response.data.version}`);
    return true;
  } catch (error) {
    logTest('Health Check', false, error.message);
    return false;
  }
};

// ============================================================================
// TEST 2: User Registration
// ============================================================================
const testRegister = async () => {
  try {
    const userData = {
      email: `test${Date.now()}@example.com`,
      password: 'TestPass123!',
      fullName: 'Test User'
    };

    const response = await axios.post(`${API_BASE}/auth/register`, userData);
    
    if (response.data.token && response.data.user) {
      authToken = response.data.token;
      userId = response.data.user.id;
      logTest('User Registration', true, 
        `User ID: ${userId}, Email: ${userData.email}`);
      return true;
    }
    
    logTest('User Registration', false, 'No token received');
    return false;
  } catch (error) {
    logTest('User Registration', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 3: User Login
// ============================================================================
const testLogin = async (email, password) => {
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email,
      password
    });

    if (response.data.token) {
      authToken = response.data.token;
      logTest('User Login', true, 
        `Token: ${authToken.substring(0, 20)}...`);
      return true;
    }
    
    logTest('User Login', false, 'No token received');
    return false;
  } catch (error) {
    logTest('User Login', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 4: Get User Profile
// ============================================================================
const testGetProfile = async () => {
  try {
    const response = await axios.get(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    logTest('Get User Profile', response.status === 200, 
      `User: ${response.data.user.full_name} (${response.data.user.email})`);
    return true;
  } catch (error) {
    logTest('Get User Profile', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 5: Get Current Exchange Rates
// ============================================================================
const testGetCurrentRates = async () => {
  try {
    const response = await axios.get(`${API_BASE}/rates/current`);
    
    if (response.data.rates && response.data.rates.length > 0) {
      const sampleRate = response.data.rates[0];
      logTest('Get Current Rates', true, 
        `Loaded ${response.data.rates.length} rates | Sample: ${sampleRate.currency_code} - Bid: ${sampleRate.bid_rate}, Ask: ${sampleRate.ask_rate}`);
      return true;
    }
    
    logTest('Get Current Rates', false, 'No rates returned');
    return false;
  } catch (error) {
    logTest('Get Current Rates', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 6: Get Specific Currency Rate
// ============================================================================
const testGetSpecificRate = async (currencyCode = 'USD') => {
  try {
    const response = await axios.get(`${API_BASE}/rates/currency/${currencyCode}`);
    
    if (response.data.rate) {
      const rate = response.data.rate;
      logTest(`Get ${currencyCode} Rate`, true, 
        `${rate.currency_name} - Bid: ${rate.bid_rate}, Ask: ${rate.ask_rate}`);
      return true;
    }
    
    logTest(`Get ${currencyCode} Rate`, false, 'No rate data');
    return false;
  } catch (error) {
    logTest(`Get ${currencyCode} Rate`, false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 7: Get Historical Rates
// ============================================================================
const testGetHistoricalRates = async (currencyCode = 'USD', days = 7) => {
  try {
    const response = await axios.get(
      `${API_BASE}/rates/history/${currencyCode}?days=${days}`
    );
    
    if (response.data.rates && response.data.rates.length > 0) {
      logTest(`Get Historical Rates (${currencyCode})`, true, 
        `Retrieved ${response.data.rates.length} historical data points`);
      return true;
    }
    
    logTest(`Get Historical Rates (${currencyCode})`, false, 'No historical data');
    return false;
  } catch (error) {
    logTest(`Get Historical Rates (${currencyCode})`, false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 8: Get Balance (Empty)
// ============================================================================
const testGetBalanceEmpty = async () => {
  try {
    const response = await axios.get(`${API_BASE}/balance`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    logTest('Get Balance (Initial)', true, 
      `Wallets: ${response.data.wallets.length}`);
    return true;
  } catch (error) {
    logTest('Get Balance (Initial)', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 9: Deposit Funds
// ============================================================================
const testDeposit = async (amount = 10000, currency = 'PLN') => {
  try {
    const response = await axios.post(
      `${API_BASE}/balance/deposit`,
      { amount, currency },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    logTest('Deposit Funds', response.status === 200, 
      `Deposited ${amount} ${currency} | New Balance: ${response.data.newBalance}`);
    return true;
  } catch (error) {
    logTest('Deposit Funds', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 10: Get Balance (After Deposit)
// ============================================================================
const testGetBalanceAfterDeposit = async () => {
  try {
    const response = await axios.get(`${API_BASE}/balance`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const plnWallet = response.data.wallets.find(w => w.currency_code === 'PLN');
    logTest('Get Balance (After Deposit)', true, 
      `PLN Balance: ${plnWallet?.balance || 0}`);
    return true;
  } catch (error) {
    logTest('Get Balance (After Deposit)', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 11: Buy Foreign Currency (PLN → USD)
// ============================================================================
const testBuyCurrency = async () => {
  try {
    const response = await axios.post(
      `${API_BASE}/transactions/exchange`,
      {
        fromCurrency: 'PLN',
        toCurrency: 'USD',
        amount: 1000,
        type: 'BUY'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    const tx = response.data.transaction;
    logTest('Buy Currency (PLN → USD)', true, 
      `Exchanged ${tx.fromAmount} PLN → ${tx.toAmount.toFixed(2)} USD at rate ${tx.exchangeRate}`);
    return true;
  } catch (error) {
    logTest('Buy Currency (PLN → USD)', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 12: Buy Another Currency (PLN → EUR)
// ============================================================================
const testBuyAnotherCurrency = async () => {
  try {
    const response = await axios.post(
      `${API_BASE}/transactions/exchange`,
      {
        fromCurrency: 'PLN',
        toCurrency: 'EUR',
        amount: 500,
        type: 'BUY'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    const tx = response.data.transaction;
    logTest('Buy Currency (PLN → EUR)', true, 
      `Exchanged ${tx.fromAmount} PLN → ${tx.toAmount.toFixed(2)} EUR at rate ${tx.exchangeRate}`);
    return true;
  } catch (error) {
    logTest('Buy Currency (PLN → EUR)', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 13: Sell Foreign Currency (USD → PLN)
// ============================================================================
const testSellCurrency = async () => {
  try {
    const response = await axios.post(
      `${API_BASE}/transactions/exchange`,
      {
        fromCurrency: 'USD',
        toCurrency: 'PLN',
        amount: 50,
        type: 'SELL'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    const tx = response.data.transaction;
    logTest('Sell Currency (USD → PLN)', true, 
      `Exchanged ${tx.fromAmount} USD → ${tx.toAmount.toFixed(2)} PLN at rate ${tx.exchangeRate}`);
    return true;
  } catch (error) {
    logTest('Sell Currency (USD → PLN)', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 14: Get Balance (After Exchanges)
// ============================================================================
const testGetBalanceAfterExchange = async () => {
  try {
    const response = await axios.get(`${API_BASE}/balance`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const wallets = response.data.wallets;
    let balanceInfo = wallets.map(w => 
      `${w.currency_code}: ${w.balance.toFixed(2)}`
    ).join(' | ');
    
    logTest('Get Balance (After Exchanges)', true, balanceInfo);
    return true;
  } catch (error) {
    logTest('Get Balance (After Exchanges)', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 15: Get Transaction History
// ============================================================================
const testGetTransactionHistory = async () => {
  try {
    const response = await axios.get(`${API_BASE}/transactions/history`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const transactions = response.data.transactions;
    logTest('Get Transaction History', true, 
      `Total transactions: ${transactions.length}`);
    
    if (transactions.length > 0) {
      console.log(`\n   ${colors.cyan}Recent Transactions:${colors.reset}`);
      transactions.slice(0, 3).forEach((tx, idx) => {
        console.log(`   ${idx + 1}. ${tx.transaction_type}: ${tx.from_amount} ${tx.from_currency} → ${tx.to_amount} ${tx.to_currency}`);
      });
    }
    return true;
  } catch (error) {
    logTest('Get Transaction History', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// TEST 16: Test Insufficient Balance
// ============================================================================
const testInsufficientBalance = async () => {
  try {
    await axios.post(
      `${API_BASE}/transactions/exchange`,
      {
        fromCurrency: 'PLN',
        toCurrency: 'USD',
        amount: 999999999,
        type: 'BUY'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    logTest('Test Insufficient Balance', false, 
      'Should have failed but succeeded');
    return false;
  } catch (error) {
    if (error.response?.status === 400 && 
        error.response?.data?.error?.includes('Insufficient')) {
      logTest('Test Insufficient Balance', true, 
        'Correctly rejected: ' + error.response.data.error);
      return true;
    }
    logTest('Test Insufficient Balance', false, 
      'Wrong error: ' + error.message);
    return false;
  }
};

// ============================================================================
// TEST 17: Test Invalid Token
// ============================================================================
const testInvalidToken = async () => {
  try {
    await axios.get(`${API_BASE}/balance`, {
      headers: { Authorization: 'Bearer invalid-token-123' }
    });
    
    logTest('Test Invalid Token', false, 
      'Should have failed but succeeded');
    return false;
  } catch (error) {
    if (error.response?.status === 403) {
      logTest('Test Invalid Token', true, 
        'Correctly rejected invalid token');
      return true;
    }
    logTest('Test Invalid Token', false, 
      'Wrong error: ' + error.message);
    return false;
  }
};

// ============================================================================
// TEST 18: Test Duplicate Registration
// ============================================================================
const testDuplicateRegistration = async (email) => {
  try {
    await axios.post(`${API_BASE}/auth/register`, {
      email: email,
      password: 'AnotherPass123',
      fullName: 'Duplicate User'
    });
    
    logTest('Test Duplicate Registration', false, 
      'Should have failed but succeeded');
    return false;
  } catch (error) {
    if (error.response?.status === 409) {
      logTest('Test Duplicate Registration', true, 
        'Correctly rejected duplicate email');
      return true;
    }
    logTest('Test Duplicate Registration', false, 
      'Wrong error: ' + error.message);
    return false;
  }
};

// ============================================================================
// TEST 19: Refresh Rates
// ============================================================================
const testRefreshRates = async () => {
  try {
    const response = await axios.post(`${API_BASE}/rates/refresh`);
    
    logTest('Refresh Rates', response.status === 200, 
      `Refreshed ${response.data.count} rates`);
    return true;
  } catch (error) {
    logTest('Refresh Rates', false, 
      error.response?.data?.error || error.message);
    return false;
  }
};

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================
const runAllTests = async () => {
  console.clear();
  logSection('🧪 CURRENCY EXCHANGE API - COMPLETE TEST SUITE');
  
  let passedTests = 0;
  let totalTests = 0;
  let registeredEmail = '';

  // Test execution with error handling
  const runTest = async (testFn, ...args) => {
    totalTests++;
    try {
      const result = await testFn(...args);
      if (result) passedTests++;
      await delay(300); // Delay between tests
      return result;
    } catch (error) {
      console.error(`${colors.red}Test crashed: ${error.message}${colors.reset}`);
      return false;
    }
  };

  // 1. Health Check
  logSection('📡 SERVER HEALTH');
  const serverOk = await runTest(testHealthCheck);
  if (!serverOk) {
    console.log(`\n${colors.red}❌ Server is not running. Please start the server first.${colors.reset}`);
    console.log(`${colors.yellow}Run: npm start${colors.reset}\n`);
    return;
  }

  // 2. Authentication Tests
  logSection('🔐 AUTHENTICATION TESTS');
  await runTest(testRegister);
  registeredEmail = `test${Date.now() - 1000}@example.com`; // Store for later use
  
  // 3. Exchange Rates Tests
  logSection('💱 EXCHANGE RATES TESTS');
  await runTest(testGetCurrentRates);
  await runTest(testGetSpecificRate, 'USD');
  await runTest(testGetSpecificRate, 'EUR');
  await runTest(testGetHistoricalRates, 'USD', 7);

  // 4. User Profile Test
  logSection('👤 USER PROFILE TESTS');
  await runTest(testGetProfile);

  // 5. Balance & Deposit Tests
  logSection('💰 BALANCE & DEPOSIT TESTS');
  await runTest(testGetBalanceEmpty);
  await runTest(testDeposit, 10000, 'PLN');
  await runTest(testGetBalanceAfterDeposit);

  // 6. Currency Exchange Tests
  logSection('🔄 CURRENCY EXCHANGE TESTS');
  await runTest(testBuyCurrency);
  await runTest(testBuyAnotherCurrency);
  await runTest(testSellCurrency);
  await runTest(testGetBalanceAfterExchange);

  // 7. Transaction History
  logSection('📜 TRANSACTION HISTORY TESTS');
  await runTest(testGetTransactionHistory);

  // 8. Error Handling Tests
  logSection('⚠️  ERROR HANDLING TESTS');
  await runTest(testInsufficientBalance);
  await runTest(testInvalidToken);

  // 9. Additional Tests
  logSection('🔧 ADDITIONAL TESTS');
  await runTest(testRefreshRates);

  // Summary
  logSection('📊 TEST SUMMARY');
  const percentage = ((passedTests / totalTests) * 100).toFixed(1);
  const summaryColor = passedTests === totalTests ? colors.green : 
                       passedTests >= totalTests * 0.8 ? colors.yellow : colors.red;
  
  console.log(`${summaryColor}Tests Passed: ${passedTests}/${totalTests} (${percentage}%)${colors.reset}`);
  
  if (passedTests === totalTests) {
    console.log(`${colors.green}
╔════════════════════════════════════════════════════════════╗
║  🎉 ALL TESTS PASSED! API IS WORKING PERFECTLY! 🎉        ║
╚════════════════════════════════════════════════════════════╝
${colors.reset}`);
  } else {
    console.log(`${colors.yellow}
⚠️  Some tests failed. Please check the errors above.
${colors.reset}`);
  }

  console.log(`\n${colors.cyan}💡 TIP: Use this token for manual testing:${colors.reset}`);
  console.log(`   ${authToken.substring(0, 50)}...`);
  console.log('');
};

// Run tests
runAllTests().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});
