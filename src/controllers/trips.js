import { getAllTrips as findAllTrips, getTripById as findTripById, createTrip, updateTrip, deleteTrip} from "../models/trips.js";
import { getDb } from '../db/connect.js';
import { request } from "express";


const allowedSortFields = ['name', 'region', 'duration', 'distance', 'bestSeason', 'createdAt'];

const parsePositiveInteger = (value, defaultValue) => {
  if (value === undefined) {
    return defaultValue;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null;
  }

  return parsed;
};

const getAllTrips = async (req, res) => {

    try {

        const query = {}
        if (req.query.region) {
            query.region = req.query.region;
        }

        if (req.query.season) {
            query.bestSeason = req.query.season;
        }

        if (req.query.q !== undefined) {
            if (typeof req.query.q !== 'string') {
                return res.status(400).json({
                errors: [{ field: 'q', message: 'Search text must be a single string.' }]
                });
            }

            const searchText = req.query.q.trim();

            if (!searchText || searchText.length > 100) {
                return res.status(400).json({
                errors: [{ field: 'q', message: 'Search text must be between 1 and 100 characters.' }]
                });
            }

            query.$text = { $search: searchText };
            }

        const page = parsePositiveInteger(req.query.page, 1);
        const requestedLimit = parsePositiveInteger(req.query.limit, 10);

        if (!page || !requestedLimit || requestedLimit > 50) {
            return res.status(400).json({
                errors: [{ field: 'pagination', message: 'page and limit must be valid positive numbers. Maximum limit is 50.' }]
         });
        }

        const limit = requestedLimit;

        if (req.query.sort && !allowedSortFields.includes(req.query.sort)) {
        return res.status(400).json({
            errors: [{ field: 'sort', message: 'sort is not supported.' }]
        });
        }

        const sort = req.query.sort || 'name';
        const order = req.query.order === 'desc' ? -1 : 1;

        const { trips , totalTrips } = await findAllTrips({
            filter: query,
            page,
            limit,
            sort,
            order
        });
       


        return res.status(200).json({
            data: trips,
            pagination: {
                page,
                limit,
                totalTrips,
                totalPages: Math.ceil(totalTrips / limit),
                hasNextPage: page * limit < totalTrips,
                hasPreviousPage: page > 1 
            }
        })

    } catch(error) {
        console.error( "Error getting all trips: ", error.message)
        return res.status(500).json({
            message: "Server error"
        })
    }
}

const getTripById = async (req, res) => {

    try {

        const tripId = req.params.id;

        const trip = await findTripById(tripId)

        if (!trip) {
            return res.status(404).json({
                message: "No trip found"
            })
        }

        return res.status(200).json(trip)

    } catch(error) {
        console.error( "Error getting a trip: ", error.message)
        return res.status(500).json({
            message: "Server error"
        })
    }
    
}

const detailsPageHandler = async (req, res) => {
    const { tripId } = req.params;
    const details = await findTripById(tripId);

    res.render('trips/details', {
        title: 'Trip Details',
        details
    });
};

const listPageHandler = async (req, res) => {
    const db = getDb();
    const [regions, seasons] = await Promise.all([
        db.collection('trips').distinct('region'),
        db.collection('trips').distinct('bestSeason')
    ]);

    res.render('trips/list', {
        title: 'Scenic Train Trips',
        regions,
        seasons,
        query : req.query
    });
};

const createTripHandler = async (req, res) => {
    try {

        const tripData = req.body

        
        
        const createdTrip = await createTrip(tripData)

        return res.status(201).json({
            message: "Trip has been added",
            data: createdTrip
        })
    } catch(error) {
        console.error( "Error creating a trip: ", error.message)
        return res.status(500).json({
            message: "Server error"
        })
    }

}

const updateTripHandler = async (req, res) => {
    try {
        const id = req.params.id
        const tripData = req.body
        
        
        const updatedTrip = await updateTrip(id, tripData)

        if (!updatedTrip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        return res.status(200).json({
            message: "Trip has been updated",
            data: updatedTrip
        })
    } catch(error) {
        console.error( "Error updating a trip: ", error.message)
        return res.status(500).json({
            message: "Server error"
        })
    }

}


const deleteTripHandler = async (req, res) => {
    try {
        const id = req.params.id
        
        
        const deletedTrip = await deleteTrip(id)

        return res.status(200).json({
            message: "Trip has been deleted",
            data: deletedTrip
        })
    } catch(error) {
        console.error( "Error deleting a trip: ", error.message)
        return res.status(500).json({
            message: "Server error"
        })
    }

}
export { getAllTrips, getTripById , detailsPageHandler, listPageHandler, createTripHandler, updateTripHandler, deleteTripHandler} ;