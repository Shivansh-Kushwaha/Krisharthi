/**
 * Jest configuration for the Krisharthi Node.js backend test suite.
 */
module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/tests/**/*.test.js'],
    testTimeout: 30000,  // 30s to allow MongoDB Memory Server startup
    verbose: true,
    forceExit: true,
    clearMocks: true,
};
