import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import mongoose from 'mongoose';
import trip from '../src/models/schemas/trips.js';

describe("GET /api/trips", () => {
    test("returns all the trips available", async () => {
        const response = await request(app).get('/api/trips');

        expect(response.status).toBe(200);
        expect(response.body.data).toBeInstanceOf(Array)
        expect(response.body).toHaveProperty('data')
        expect(response.headers['content-type']).toContain('application/json')

    })

    test('returns the trips from starter data', async () => {
        const response = await request(app).get('/api/trips')

        expect(response.status).toBe(200)
        expect(response.body.data).toHaveLength(6)
        expect(response.body.data).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    "id": "alpine-panorama",
                    "name": "Alpine Panorama Express",
                    "description": "Journey through the Japanese Alps with stunning mountain views and traditional villages.",
                    "region": "central",
                    "startStation": "nagoya",
                    "endStation": "toyama",
                    "duration": "4.5 hours",
                    "distance": 180
                })
            ])
        )
    })
})

describe("GET /api/trips/{id}", () => {
    test('returns 404 when Trip does not exist', async () => {
        const missingId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get(`/api/trips/${missingId}`)

        expect(response.status).toBe(404)
        expect(response.body.message).toContain('No trip found')

    })
})

describe('POST /api/trips', () => {
  
  test("Allows an adminstrator to create a trip", async () => {
    const agent = request.agent(app);
    
    const loginResponse = await agent
        .post('/api/auth/users')
        .send({
            email: "admin@test.com",
            password: process.env.ADMIN_TEST_PASSWORD
        })

    expect(loginResponse.status).toBe(200);

    const response = await agent
      .post('/api/trips')
      .send({
        "id": "test-trip",
        "name": "Test Trip",
        "description": "Test trip Description",
        "region": "test region",
        "startStation": "test station",
        "endStation": "test end station",
        "duration": "4.5 hours",
        "distance": 300,
        "highlights": [
            "Test highlights 1",
            "Test highlights 2",
            "Test highlights 3"
        ],
        "bestSeason": "autumn",
        "operatingMonths": [
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11
        ],
        "imageUrl": "/images/routes/test.png"
      });

      expect(response.status).toBe(201);

      const savedTrip = await trip.findOne({
        _id : response.body.data._id.toString()
      })

      expect(savedTrip).not.toBeNull();
      expect(savedTrip.name).toContain('Test Trip');
  })
});

describe('PUT /api/trips/{id}', () => {
  
  test("Allows an adminstrator to update a trip", async () => {
    const agent = request.agent(app);
    
    const loginResponse = await agent
        .post('/api/auth/users')
        .send({
            email: "admin@test.com",
            password: process.env.ADMIN_TEST_PASSWORD
        })

    expect(loginResponse.status).toBe(200);
    
    const tripId = "coastal-breeze"
    const response = await agent
      .put(`/api/trips/${tripId}`)
      .send({
        "id": "test-updated-trip",
        "name": "Updated Trip",
        "description": "Test Updated Description",
        "region": "test updated region",
        "startStation": "test updated station"})
        

      expect(response.status).toBe(200);

      const savedTrip = await trip.findOne({
        id : response.body.data.id
      })

      expect(savedTrip).not.toBeNull();
      expect(savedTrip.name).toContain('Updated Trip');
  })
});

describe("DELETE /api/trips/{id}", () => {
    test("Allows an administrator to delete a trip", async () => {
        const agent = request.agent(app);
    
    const loginResponse = await agent
        .post('/api/auth/users')
        .send({
            email: "admin@test.com",
            password: process.env.ADMIN_TEST_PASSWORD
        })

    expect(loginResponse.status).toBe(200);
    const tripId = "coastal-breeze"
    const response = await agent
      .delete(`/api/trips/${tripId}`)

    expect(response.status).toBe(200)
    expect(response.body.message)
    .toBe("Trip has been deleted");
    


    })
})

describe("GET /api/trips?region={region}", async () => {
    test("Filter trips by region and apply pagination", async ()=> {

        const response = await request(app)
            .get("/api/trips")
            .query({
                region: "central",
                page: 1,
                limit: 2
            })

        expect(response.status).toBe(200);
        expect(response.body.data.length).toBeLessThanOrEqual(2);
    })

    test("Filter trips by season and apply pagination", async ()=> {

        const response = await request(app)
            .get("/api/trips")
            .query({
                season: "autumn",
                page: 1,
                limit: 2
            })

        expect(response.status).toBe(200);
        expect(response.body.data.length).toBeLessThanOrEqual(2);
    })

    test("Search trip by query", async ()=> {

        const response = await request(app)
            .get("/api/trips")
            .query({
                q: "alpine",
            })

        expect(response.status).toBe(200);
        expect(response.body.data[0].name).toContain("Alpine")
    })

    test("Search trip with no matches", async ()=> {

        const response = await request(app)
            .get("/api/trips")
            .query({
                q: "fuji",
            })

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([])
    })

    test("Request a page containing fewer than the maximum results", async ()=> {

        const response = await request(app)
            .get("/api/trips")
            .query({
                page: 2,
                limit: 5
           });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data.length).toBeLessThan(5);
    })
})

