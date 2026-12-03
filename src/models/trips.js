import trip from "./schemas/trips.js";

export async function getTripById(tripId) {

    return await trip.findOne({ id: tripId}).lean()

    
}

export async function getAllTrips({ filter = {}, page, limit, sort, order}) {

    
    const skip = (page - 1) * limit;
    const sortOptions = { [sort] : order}

    const [ trips, totalTrips ] = await Promise.all([
        trip.find(filter).sort(sortOptions).skip(skip).limit(limit),
        trip.countDocuments(filter)
    ])

    return { trips, totalTrips}
    

    
}