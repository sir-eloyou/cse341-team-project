import { getAllTrips as findAllTrips, getTripById as findTripById} from "../models/trips.js";
import { getDb } from '../db/connect.js';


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

        const page = parsePositiveInteger(req.query.page, 1);
        const requestedLimit = parsePositiveInteger(req.query.limit, 2);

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
       

        if (trips.length === 0) {

            return res.status(200).json({
                message: "No trips found"
            })
        }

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

export { getAllTrips, getTripById , detailsPageHandler, listPageHandler} ;