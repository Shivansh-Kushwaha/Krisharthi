const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');

describe('Health Check Endpoint', () => {
    afterAll(async () => {
        // Disconnect from database to avoid open handles
        await mongoose.disconnect();
    });

    it('should return 200 OK and running message from root', async () => {
        const response = await request(app).get('/');
        expect(response.status).toBe(200);
        expect(response.text).toBe('Krisharthi API is running...');
    });
});
