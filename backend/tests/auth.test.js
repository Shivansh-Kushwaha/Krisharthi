"""
Phase 2: Node.js Backend Tests
Automated tests using Jest + Supertest.

Install deps (run from backend/):
  npm install --save-dev jest supertest mongodb-memory-server

Add to package.json scripts:
  "test": "jest --runInBand --forceExit"

Run:
  npm test
"""
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let app;
let mongod;

// =====================================================================
// SETUP / TEARDOWN
// =====================================================================
beforeAll(async () => {
    // Spin up in-memory MongoDB so tests don't touch production DB
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    process.env.MONGO_URI = uri;
    process.env.JWT_SECRET = 'test_jwt_secret_for_testing_only';
    process.env.NODE_ENV = 'test';
    process.env.FASTAPI_URL = 'http://localhost:8000'; // Will be mocked

    // Import app AFTER setting env vars
    const serverModule = require('../server');
    app = serverModule;
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongod.stop();
});

// Shared test state
let farmerToken = '';
let adminToken = '';
let farmerUserId = '';

// =====================================================================
// HELPER
// =====================================================================
async function registerAndLogin(email, password, role = 'farmer') {
    // Direct DB insertion for admin/expert (bypassing self-registration role lock)
    if (role !== 'farmer') {
        const User = require('../models/User');
        const Profile = require('../models/Profile');
        const AlertPreference = require('../models/AlertPreference');
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        const user = await User.create({ email, password: hashed, role });
        await Profile.create({ user: user._id });
        await AlertPreference.create({ user: user._id });
        const loginRes = await request(app).post('/api/auth/login').send({ email, password });
        return { token: loginRes.body.data.token, userId: loginRes.body.data._id };
    }
    await request(app).post('/api/auth/register').send({ email, password });
    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    return { token: loginRes.body.data.token, userId: loginRes.body.data._id };
}


// =====================================================================
// PHASE 2A — Auth Controller Tests
// =====================================================================
describe('Auth: POST /api/auth/register', () => {
    test('should register a new farmer user successfully', async () => {
        const res = await request(app).post('/api/auth/register').send({
            email: 'farmer@test.com', password: 'password123'
        });
        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.token).toBeDefined();
        expect(res.body.data.role).toBe('farmer');
        farmerToken = res.body.data.token;
        farmerUserId = res.body.data._id;
    });

    test('should reject duplicate email registration', async () => {
        const res = await request(app).post('/api/auth/register').send({
            email: 'farmer@test.com', password: 'password123'
        });
        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('should reject registration without email', async () => {
        const res = await request(app).post('/api/auth/register').send({ password: 'password123' });
        expect(res.statusCode).toBe(400);
    });

    test('should reject registration without password', async () => {
        const res = await request(app).post('/api/auth/register').send({ email: 'new@test.com' });
        expect(res.statusCode).toBe(400);
    });

    test('should reject short password (less than 6 chars)', async () => {
        const res = await request(app).post('/api/auth/register').send({
            email: 'short@test.com', password: '123'
        });
        expect(res.statusCode).toBe(400);
    });

    test('SECURITY: should not allow self-registering as admin', async () => {
        const res = await request(app).post('/api/auth/register').send({
            email: 'hacker@test.com', password: 'hacker123', role: 'admin'
        });
        expect(res.statusCode).toBe(201);
        // Must be forced to 'farmer' role even if admin was requested
        expect(res.body.data.role).toBe('farmer');
    });

    test('SECURITY: should not allow self-registering as super_admin', async () => {
        const res = await request(app).post('/api/auth/register').send({
            email: 'hacker2@test.com', password: 'hacker123', role: 'super_admin'
        });
        expect(res.statusCode).toBe(201);
        expect(res.body.data.role).toBe('farmer');
    });
});

describe('Auth: POST /api/auth/login', () => {
    test('should login with valid credentials', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'farmer@test.com', password: 'password123'
        });
        expect(res.statusCode).toBe(200);
        expect(res.body.data.token).toBeDefined();
        farmerToken = res.body.data.token;
    });

    test('should reject invalid password', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'farmer@test.com', password: 'wrongpassword'
        });
        expect(res.statusCode).toBe(401);
    });

    test('should reject non-existent user', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'nobody@test.com', password: 'password123'
        });
        expect(res.statusCode).toBe(401);
    });

    test('should reject empty body', async () => {
        const res = await request(app).post('/api/auth/login').send({});
        expect(res.statusCode).toBe(400);
    });

    test('SECURITY: error message must not reveal whether user exists', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'nobody@test.com', password: 'password123'
        });
        // Must say "Invalid credentials" not "User not found"
        expect(res.body.error).toBe('Invalid credentials');
    });
});

describe('Auth: GET /api/auth/me', () => {
    test('should return user info with valid token', async () => {
        const res = await request(app).get('/api/auth/me')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.data.email).toBe('farmer@test.com');
    });

    test('SECURITY: should reject request without token', async () => {
        const res = await request(app).get('/api/auth/me');
        expect(res.statusCode).toBe(401);
    });

    test('SECURITY: should reject malformed token', async () => {
        const res = await request(app).get('/api/auth/me')
            .set('Authorization', 'Bearer this.is.invalid');
        expect(res.statusCode).toBe(401);
    });
});

describe('Auth: POST /api/auth/forgot-password', () => {
    test('SECURITY: should return 200 even for non-existent email (user enumeration prevention)', async () => {
        const res = await request(app).post('/api/auth/forgot-password')
            .send({ email: 'nonexistent@test.com' });
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });

    test('should return 200 for existing email too', async () => {
        const res = await request(app).post('/api/auth/forgot-password')
            .send({ email: 'farmer@test.com' });
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });
});


// =====================================================================
// PHASE 2B — Profile Tests
// =====================================================================
describe('Profile: /api/profile', () => {
    test('GET /api/profile should return farmer profile', async () => {
        const res = await request(app).get('/api/profile')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });

    test('PUT /api/profile should update profile fields', async () => {
        const res = await request(app).put('/api/profile')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({ name: 'Test Farmer', village: 'Test Village' });
        expect(res.statusCode).toBe(200);
        expect(res.body.data.name).toBe('Test Farmer');
    });

    test('SECURITY: profile should not be accessible without token', async () => {
        const res = await request(app).get('/api/profile');
        expect(res.statusCode).toBe(401);
    });
});


// =====================================================================
// PHASE 2C — Queries Tests
// =====================================================================
describe('Queries: /api/queries', () => {
    test('GET /api/queries should return empty array for new user', async () => {
        const res = await request(app).get('/api/queries')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('POST /api/queries should reject empty query_text', async () => {
        const res = await request(app).post('/api/queries')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({ query_text: '' });
        expect(res.statusCode).toBe(400);
    });

    test('POST /api/queries should reject missing query_text', async () => {
        const res = await request(app).post('/api/queries')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({});
        expect(res.statusCode).toBe(400);
    });

    test('POST /api/queries should reject too-long query_text', async () => {
        const longText = 'a'.repeat(2001);
        const res = await request(app).post('/api/queries')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({ query_text: longText });
        expect(res.statusCode).toBe(400);
    });

    test('SECURITY: queries should not be accessible without token', async () => {
        const res = await request(app).get('/api/queries');
        expect(res.statusCode).toBe(401);
    });
});


// =====================================================================
// PHASE 2D — Schemes Tests
// =====================================================================
describe('Schemes: /api/schemes', () => {
    let schemeId;

    test('GET /api/schemes should list schemes for authenticated user', async () => {
        const res = await request(app).get('/api/schemes')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        if (res.body.data.length > 0) {
            schemeId = res.body.data[0]._id;
        }
    });

    test('SECURITY: farmer should not be able to create a scheme', async () => {
        const res = await request(app).post('/api/schemes')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({ title: 'Hacker Scheme', description: 'Test', category: 'Other' });
        expect(res.statusCode).toBe(403);
    });

    test('SECURITY: farmer should not be able to delete a scheme', async () => {
        if (!schemeId) return; // Skip if no scheme found
        const res = await request(app).delete(`/api/schemes/${schemeId}`)
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(403);
    });

    test('POST /api/schemes/check-eligibility should return eligible schemes', async () => {
        const res = await request(app).post('/api/schemes/check-eligibility')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({ state: 'Kerala', district: 'Wayanad', landSize: 3, cropType: 'rice', farmerCategory: 'small' });
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
    });
});


// =====================================================================
// PHASE 2E — Admin RBAC Tests
// =====================================================================
describe('Admin: RBAC and route protection', () => {
    test('SECURITY: farmer cannot access /api/admin/stats', async () => {
        const res = await request(app).get('/api/admin/stats')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(403);
    });

    test('SECURITY: farmer cannot access /api/admin/invites', async () => {
        const res = await request(app).get('/api/admin/invites')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(403);
    });

    test('SECURITY: unauthenticated cannot access /api/admin/stats', async () => {
        const res = await request(app).get('/api/admin/stats');
        expect(res.statusCode).toBe(401);
    });
});


// =====================================================================
// PHASE 2F — Expert Query RBAC Tests
// =====================================================================
describe('Expert: RBAC for expert routes', () => {
    test('Farmer can submit expert query', async () => {
        const res = await request(app).post('/api/expert/ask')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({ question: 'What is the best fertilizer for wheat?', aiAnswer: '' });
        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
    });

    test('Farmer can view their own expert queries', async () => {
        const res = await request(app).get('/api/expert/my-queries')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(200);
    });

    test('SECURITY: farmer cannot list ALL expert queries (admin/expert only)', async () => {
        const res = await request(app).get('/api/expert/all')
            .set('Authorization', `Bearer ${farmerToken}`);
        expect(res.statusCode).toBe(403);
    });
});
