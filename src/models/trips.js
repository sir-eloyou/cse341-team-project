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

export async function createTrip(tripData) {

    return await trip.create(tripData)
    
}

export async function updateTrip(tripId, tripData) {
    return await trip.findOneAndUpdate(
        { id: tripId },
        { $set: tripData },
        {
            new: true,
            runValidators: true
        }
    );
}

export async function deleteTrip(tripId) {
    return trip.findOneAndDelete({id : tripId})
}