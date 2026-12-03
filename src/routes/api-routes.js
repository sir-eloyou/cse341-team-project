import express from "express"
import { getAllTrips, getTripById } from "../controllers/trips.js"
import { getSchedulesForTrip } from "../controllers/schedules.js";
import { getAllBookings } from "../controllers/bookings.js";
import { getAllUserBookings , getAllUsersHandler, getUserByIdHandler, deleteUserHandler, updateUserHandler} from "../controllers/users.js";
import {requireApiLogin} from '../middleware/auth.js';



const router = express.Router()


// /**
//  * @openapi
//  * /api/trips:
//  *   get:
//  *     summary: Get all trips with filtering, search, sorting, and pagination
//  *     description: >
//  *       Retrieves a paginated list of trips filtered by optional region, season,
//  *       and full-text search query (`q`), with configurable sorting and sort order.
//  *     tags:
//  *       - Trips
//  *     parameters:
//  *       - in: query
//  *         name: region
//  *         required: false
//  *         schema:
//  *           type: string
//  *         description: Filter trips by exact `region` value.
//  *         example: North
//  *       - in: query
//  *         name: season
//  *         required: false
//  *         schema:
//  *           type: string
//  *         description: Filter trips by `bestSeason` value.
//  *         example: Autumn
//  *       - in: query
//  *         name: q
//  *         required: false
//  *         schema:
//  *           type: string
//  *           minLength: 1
//  *           maxLength: 100
//  *         description: >
//  *           Full-text search string (`$text` search) after trimming whitespace.
//  *           Must be a single string between 1 and 100 characters.
//  *         example: scenic ridge
//  *       - in: query
//  *         name: page
//  *         required: false
//  *         schema:
//  *           type: integer
//  *           minimum: 1
//  *           default: 1
//  *         description: Page number to retrieve (positive integer).
//  *         example: 1
//  *       - in: query
//  *         name: limit
//  *         required: false
//  *         schema:
//  *           type: integer
//  *           minimum: 1
//  *           maximum: 50
//  *           default: 2
//  *         description: Number of trips per page (positive integer, maximum 50).
//  *         example: 10
//  *       - in: query
//  *         name: sort
//  *         required: false
//  *         schema:
//  *           type: string
//  *           default: name
//  *           enum:
//  *             - name
//  *             - region
//  *             - duration
//  *             - distance
//  *             - bestSeason
//  *             - createdAt
//  *         description: Field used to sort results.
//  *         example: name
//  *       - in: query
//  *         name: order
//  *         required: false
//  *         schema:
//  *           type: string
//  *           default: asc
//  *           enum:
//  *             - asc
//  *             - desc
//  *         description: Sort direction (`desc` sorts descending; any other value defaults to ascending).
//  *         example: asc
//  *     responses:
//  *       200:
//  *         description: Paginated list of trips retrieved successfully.
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               required:
//  *                 - data
//  *                 - pagination
//  *               properties:
//  *                 data:
//  *                   type: array
//  *                   items:
//  *                     $ref: '#/components/schemas/Trip'
//  *                 pagination:
//  *                   type: object
//  *                   required:
//  *                     - page
//  *                     - limit
//  *                     - totalTrips
//  *                     - totalPages
//  *                     - hasNextPage
//  *                     - hasPreviousPage
//  *                   properties:
//  *                     page:
//  *                       type: integer
//  *                       example: 1
//  *                     limit:
//  *                       type: integer
//  *                       example: 2
//  *                     totalTrips:
//  *                       type: integer
//  *                       example: 15
//  *                     totalPages:
//  *                       type: integer
//  *                       example: 8
//  *                     hasNextPage:
//  *                       type: boolean
//  *                       example: true
//  *                     hasPreviousPage:
//  *                       type: boolean
//  *                       example: false
//  *       400:
//  *         description: Invalid query parameter (`q`, `page`, `limit`, or `sort`).
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/ValidationErrorResponse'
//  *             examples:
//  *               invalidSearch:
//  *                 value:
//  *                   errors:
//  *                     - field: q
//  *                       message: Search text must be between 1 and 100 characters.
//  *               invalidPagination:
//  *                 value:
//  *                   errors:
//  *                     - field: pagination
//  *                       message: page and limit must be valid positive numbers. Maximum limit is 50.
//  *               invalidSort:
//  *                 value:
//  *                   errors:
//  *                     - field: sort
//  *                       message: sort is not supported.
//  *       500:
//  *         description: Unexpected server or database error.
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 message:
//  *                   type: string
//  *                   example: Server error
//  */
router.get("/trips", getAllTrips);




/**
 * @swagger
 * /api/trips/{id}:
 *  get:
 *      summary: Get a trip by ID
 *      tags: 
 *          - Trips
 *      parameters:
 *          - in: path
 *            name: id
 *            required: true
 *            schema:
 *              type: string
 *            description: MongoDB trip id
 * 
 *      responses:
 *          200:
 *              description: Trip found successfully
 *          404:
 *              description: Trip not found
 *          500:
 *              description: Server error
 */
router.get("/trips/:id", getTripById)


/**
 * @swagger
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Get schedules for a trip
 *     description: Returns all schedules associated with a specific trip. Optionally filter by operating month.
 *     tags:
 *       - Schedules
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique trip ID
 *         example: alpine-panorama
 *
 *       - in: query
 *         name: month
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Optional month number (1-12)
 *         example: 8
 *
 *     responses:
 *       200:
 *         description: Schedules retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 2
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       tripId:
 *                         type: string
 *                         example: alpine-panorama
 *                       departureTime:
 *                         type: string
 *                         example: "08:30"
 *                       arrivalTime:
 *                         type: string
 *                         example: "13:00"
 *                       daysOfWeek:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example:
 *                           - monday
 *                           - tuesday
 *                           - wednesday
 *                       status:
 *                         type: boolean
 *                         example: true
 *
 *       400:
 *         description: Invalid month number
 *
 *       404:
 *         description: Trip not found
 *
 *       500:
 *         description: Internal server error
 */
router.get("/trips/:id/schedules", getSchedulesForTrip);

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Get all bookings
 *     description: Retrieve all bookings from the database.
 *     tags:
 *       - Bookings
 *     responses:
 *       200:
 *         description: Bookings retrieved successfully or no bookings found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Bookings retrieved successfully
 *                 count:
 *                   type: integer
 *                   example: 2
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 6afdab0aa8da61c0cfe319e5
 *                       id:
 *                         type: string
 *                         example: JR2TLDB5V8
 *                       scheduleId:
 *                         type: string
 *                         example: "2"
 *                       tripId:
 *                         type: string
 *                         example: alpine-panorama
 *                       ticketClass:
 *                         type: string
 *                         enum: [first, standard, premium]
 *                         example: premium
 *                       selectedDay:
 *                         type: string
 *                         example: monday
 *                       passengers:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             firstname:
 *                               type: string
 *                               example: John
 *                             lastname:
 *                               type: string
 *                               example: Doe
 *                             email:
 *                               type: string
 *                               example: john@gmail.com
 *                             phone:
 *                               type: string
 *                               example: "09123456789"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Internal server error
 */
router.get("/bookings",getAllBookings)

router.get("/user-bookings", getAllUserBookings)




/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     description: Retrieve all registered users.
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     description: Retrieve a specific user by their MongoDB ID.
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 *
 *   put:
 *     summary: Update user
 *     description: |
 *       Update a user's information.
 *       Regular users can update their own information.
 *       Admin users can update any user.
 *     tags:
 *       - Users
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@gmail.com
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You cannot update another user's information
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 *
 *   delete:
 *     summary: Delete user
 *     description: |
 *       Delete a user account.
 *       Regular users can delete their own account.
 *       Admin users can delete any user.
 *     tags:
 *       - Users
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: You cannot delete another user's account
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get("/users", getAllUsersHandler)
router.get("/users/:id", getUserByIdHandler)
router.put("/users/:id", updateUserHandler)
router.delete("/users/:id" , requireApiLogin, deleteUserHandler)
export default router