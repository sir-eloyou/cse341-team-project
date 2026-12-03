# Feature Set 4: Protected Booking Admin Page Specification

## 1. Goal

The goal of this feature set is to update the existing Booking Admin Page to require authentication and provide secure booking management functionality.

Authenticated administrators must be able to view, update, and delete all bookings in the system.

Authenticated regular users must only be able to view, update, and delete bookings where their email address matches one of the passengers associated with the booking.

The booking list must be retrieved dynamically through client-side JavaScript using the API. After a booking is updated or deleted, the displayed booking list must update without requiring a full page refresh.

The Admin Dashboard must also include a link to the protected Booking Admin Page.

## 2. Access Control and Permissions

The Booking Admin Page and its API endpoints must require authentication.

### Administrator Permissions

Authenticated users with the `admin` role must be able to:

- View all bookings in the system.
- Retrieve any booking by its ID.
- Update any booking.
- Delete any booking.

### Regular User Permissions

Authenticated users without the `admin` role must be able to:

- View bookings where their email address matches one of the passengers.
- Retrieve individual bookings only when they are a passenger.
- Update bookings where they are a passenger.
- Delete bookings where they are a passenger.

### Unauthenticated User Permissions

Unauthenticated users must not be able to access the Booking Admin Page or protected booking API endpoints.

- Page requests must redirect to `/login`.
- API requests must return a JSON response with status `401 Unauthorized`.

## 3. Data Model

Use the existing Booking model and schema.

The existing booking data should support identifying passengers by email address.

The passenger email field must be used to determine whether an authenticated regular user is associated with a booking.

No additional model is required if the existing Booking schema already contains the required passenger information.

## 4. Validation Rules

The booking update and delete operations must follow these rules:

- A valid booking ID is required for update and delete operations.
- The booking must exist before it can be updated or deleted.
- Required booking fields must be validated when updating a booking.
- Passenger information must contain valid email addresses.
- Regular users may only update or delete bookings where their email address matches one of the passengers.
- Administrators may update or delete any booking.
- Regular users must not be able to bypass authorization by manually sending API requests.
- Invalid booking data must return an appropriate error response.
- Invalid booking IDs must be handled without causing server errors.
- Passwords, session information, and other sensitive information must not be exposed in API responses.

## 5. API Routes

The following API endpoints must be implemented or updated.

### GET `/api/bookings`

Retrieve bookings according to the authenticated user's role.

**Administrator:**
- Retrieve all bookings.

**Regular user:**
- Retrieve only bookings where the authenticated user's email matches one of the passengers.

**Authentication:**
- Requires login using `requireApiLogin()`.

**Expected Responses:**
- `200 OK` – Bookings retrieved successfully.
- `401 Unauthorized` – User is not authenticated.
- `500 Internal Server Error` – Unexpected server error.

### GET `/api/bookings/:id`

Retrieve a specific booking by its ID.

**Authorization:**
- Administrators can retrieve any booking.
- Regular users can retrieve a booking only if their email matches one of its passengers.

**Expected Responses:**
- `200 OK` – Booking retrieved successfully.
- `401 Unauthorized` – User is not authenticated.
- `403 Forbidden` – User is not authorized to access the booking.
- `404 Not Found` – Booking does not exist.
- `400 Bad Request` – Invalid booking ID.

### PUT `/api/bookings/:id`

Update an existing booking.

**Authorization:**
- Administrators can update any booking.
- Regular users can update bookings where their email matches one of the passengers.

**Expected Responses:**
- `200 OK` – Booking updated successfully.
- `400 Bad Request` – Invalid booking ID or booking data.
- `401 Unauthorized` – User is not authenticated.
- `403 Forbidden` – User is not authorized to update the booking.
- `404 Not Found` – Booking does not exist.
- `500 Internal Server Error` – Unexpected server error.

### DELETE `/api/bookings/:id`

Delete an existing booking.

**Authorization:**
- Administrators can delete any booking.
- Regular users can delete bookings where their email matches one of the passengers.

**Expected Responses:**
- `200 OK` – Booking deleted successfully.
- `400 Bad Request` – Invalid booking ID.
- `401 Unauthorized` – User is not authenticated.
- `403 Forbidden` – User is not authorized to delete the booking.
- `404 Not Found` – Booking does not exist.
- `500 Internal Server Error` – Unexpected server error.

## 6. Model Functions

Create or update the booking model functions to support booking management.

The following functions are required:

### `getAllBookings()`

- Retrieve all bookings for administrators.
- Retrieve only bookings associated with the authenticated user's email for regular users.
- Use MongoDB queries to filter bookings based on passenger email addresses.

### `getBookingById(id)`

- Retrieve a booking using its MongoDB ID.
- Return the matching booking or an appropriate result when it does not exist.

### `updateBooking(id, bookingData)`

- Update an existing booking using its ID.
- Validate the provided booking data.
- Return the updated booking after a successful update.

### `deleteBooking(id)`

- Delete an existing booking using its ID.
- Return the deleted booking or an appropriate result when it does not exist.

The model functions should handle database operations. Authorization checks must be performed in the controller or a dedicated authorization layer before changes are made.

## 7. API Controllers

Create or update the booking API controllers.

### `getAllBookingsHandler`

- Retrieve the authenticated user's information from the session.
- Determine whether the authenticated user has the `admin` role.
- If the user is an administrator, retrieve all bookings.
- If the user is a regular user, filter bookings using their email address and the passenger information.
- Return the bookings as JSON.

### `getBookingByIdHandler`

- Retrieve the booking ID from the request parameters.
- Retrieve the requested booking.
- Check whether the authenticated user is an administrator or a passenger.
- Return the booking if the user is authorized.
- Return an appropriate error response if the user is not authorized or the booking does not exist.

### `updateBookingHandler`

- Retrieve the booking ID from the request parameters.
- Retrieve the booking data from the request body.
- Find the existing booking.
- Check whether the authenticated user is an administrator or a passenger associated with the booking.
- Validate the submitted booking data.
- Update the booking using the model function.
- Return the updated booking as JSON.

### `deleteBookingHandler`

- Retrieve the booking ID from the request parameters.
- Find the existing booking.
- Check whether the authenticated user is an administrator or a passenger associated with the booking.
- Delete the booking using the model function.
- Return a success response as JSON.

**Important:** All authorization checks must be performed on the server. Hiding buttons in the frontend is not sufficient to protect booking operations.

## 8. API Routing

Update the existing API router to register the protected booking endpoints.

Example routes:

```js
router.get("/bookings", requireApiLogin, getAllBookingsHandler);

router.get("/bookings/:id", requireApiLogin, getBookingByIdHandler);

router.put("/bookings/:id", requireApiLogin, updateBookingHandler);

router.delete("/bookings/:id", requireApiLogin, deleteBookingHandler);
```

All booking API endpoints must require authentication.

The controller functions must enforce the administrator and passenger authorization rules.

## 9. EJS Routes and Controller Routing

Update the existing Booking Admin Page route to require authentication.

### `GET /bookings-admin`

- Render the Booking Admin Page.
- Require authentication using `requirePageLogin()`.
- Redirect unauthenticated users to `/login`.
- Pass the authenticated user's information to the EJS view when needed.

### Booking Admin Page Controller

Create or update the controller function responsible for rendering the Booking Admin Page.

Suggested function name:

`bookingsAdminPage`

Responsibilities:

- Check that the user is authenticated through the page middleware.
- Render the Booking Admin Page.
- Provide the authenticated user's information to the view.

The actual booking data must be loaded dynamically through the API rather than being rendered directly into the page.

## 10. Frontend Implementation

Update the existing Booking Admin Page EJS view.

### Dynamic Booking Retrieval

- Use client-side JavaScript to retrieve bookings from `GET /api/bookings`.
- Include session credentials in the Fetch API request.
- Parse the JSON response.
- Dynamically populate the booking table.
- Display all bookings for administrators.
- Display only the authenticated user's bookings for regular users, as filtered by the backend.

Example:

```js
const response = await fetch('/api/bookings', {
    credentials: 'include'
});

const result = await response.json();
```

The frontend must handle unsuccessful API responses and display appropriate error messages.

### Booking Table

The booking table should display the relevant booking information based on the existing Booking schema.

Suggested columns:

- Booking ID
- Trip
- Schedule
- Passenger Information
- Booking Information
- Actions

The exact columns should follow the fields available in the existing project.

### Update Booking Functionality

- Provide an edit action for each booking the user is authorized to update.
- Open an edit form or dialog when the edit action is selected.
- Populate the form with the selected booking's existing information.
- Submit the updated information using a `PUT` request to `/api/bookings/:id`.
- Include session credentials in the request.
- Display appropriate success or error messages.
- Close the edit form or dialog after a successful update.
- Refresh the booking table dynamically without reloading the page.

### Delete Booking Functionality

- Provide a delete action for each booking the user is authorized to delete.
- Ask for confirmation before deleting a booking.
- Send a `DELETE` request to `/api/bookings/:id`.
- Include session credentials in the request.
- Display an appropriate success or error message.
- Remove the deleted booking from the displayed list or reload the booking data dynamically.
- Do not require a full page refresh.

### Frontend Authorization

- Administrators should see actions for all bookings.
- Regular users should see actions only for bookings associated with their email address.
- The frontend may use the authenticated user's role and email to control the display of actions.
- The backend must independently enforce all authorization rules.

## 11. Admin Dashboard Integration

Update the existing Admin Dashboard page.

- Add a link to the protected Booking Admin Page.
- The link should navigate to `/bookings-admin`.
- Ensure the link is available to authenticated administrators.
- Follow the existing Admin Dashboard layout and styling conventions.

## 12. Swagger Documentation

Update the Swagger documentation to include the booking management endpoints.

Document the following endpoints:

- `GET /api/bookings`
- `GET /api/bookings/{id}`
- `PUT /api/bookings/{id}`
- `DELETE /api/bookings/{id}`

Include:

- Endpoint descriptions.
- Required authentication.
- Path parameters.
- Request body schema for booking updates.
- Successful response examples.
- Error response codes and descriptions.
- Authorization requirements for administrators and passengers.

## 13. Test Plan

### Authentication Tests

- [ ] Verified that unauthenticated users cannot access `/bookings-admin`.
- [ ] Verified that unauthenticated users are redirected to `/login`.
- [ ] Verified that unauthenticated API requests return status `401`.
- [ ] Verified that authenticated administrators can access the Booking Admin Page.
- [ ] Verified that authenticated regular users can access the Booking Admin Page.

### Booking Retrieval Tests

- [ ] Verified that administrators can retrieve all bookings.
- [ ] Verified that regular users can retrieve bookings where their email matches one of the passengers.
- [ ] Verified that regular users cannot retrieve unrelated bookings.
- [ ] Verified that bookings are loaded dynamically through client-side JavaScript.
- [ ] Verified that the booking table displays the correct booking information.
- [ ] Verified that invalid API responses are handled appropriately.

### Booking Update Tests

- [ ] Verified that administrators can update any booking.
- [ ] Verified that regular users can update bookings where their email matches one of the passengers.
- [ ] Verified that regular users cannot update bookings where they are not passengers.
- [ ] Verified that invalid booking IDs are handled appropriately.
- [ ] Verified that nonexistent bookings cannot be updated.
- [ ] Verified that invalid booking data is rejected.
- [ ] Verified that successful updates return the updated booking.
- [ ] Verified that the booking table refreshes after a successful update without a full page reload.

### Booking Delete Tests

- [ ] Verified that administrators can delete any booking.
- [ ] Verified that regular users can delete bookings where their email matches one of the passengers.
- [ ] Verified that regular users cannot delete bookings where they are not passengers.
- [ ] Verified that invalid booking IDs are handled appropriately.
- [ ] Verified that nonexistent bookings cannot be deleted.
- [ ] Verified that successful deletion removes the booking from MongoDB.
- [ ] Verified that the booking table updates after deletion without a full page reload.
- [ ] Verified that a confirmation is requested before deletion.

### Authorization Tests

- [ ] Verified that booking authorization is enforced on the backend.
- [ ] Verified that administrators can manage all bookings.
- [ ] Verified that regular users can manage only bookings associated with their email address.
- [ ] Verified that manually sending unauthorized API requests does not bypass access restrictions.
- [ ] Verified that users cannot access or modify bookings belonging to other passengers unless they are administrators.

### Admin Dashboard Tests

- [ ] Verified that the Admin Dashboard includes a link to `/bookings-admin`.
- [ ] Verified that the link opens the protected Booking Admin Page.
- [ ] Verified that the existing Admin Dashboard functionality remains intact.

### Swagger Documentation Tests

- [ ] Verified that all booking management endpoints are documented.
- [ ] Verified that authentication requirements are documented.
- [ ] Verified that request parameters and request body schemas are correct.
- [ ] Verified that successful and error responses are documented.
- [ ] Verified that Swagger documentation loads successfully.

### Deployment Tests

- [ ] Verified that the application runs successfully in the local environment.
- [ ] Verified that the deployed application connects to MongoDB successfully.
- [ ] Verified that administrators can view all bookings after deployment.
- [ ] Verified that regular users can view only their associated bookings after deployment.
- [ ] Verified that authorized booking updates work after deployment.
- [ ] Verified that authorized booking deletions work after deployment.
- [ ] Verified that unauthorized booking operations are rejected.
- [ ] Verified that the Booking Admin Page works without requiring a full page refresh for booking updates and deletions.

## 14. Deployment Expectations

- The application must run successfully in the local environment.
- The deployed application must connect to MongoDB successfully.
- The Booking Admin Page must require authentication.
- Booking retrieval must respect the user's role and passenger email.
- Booking updates and deletions must enforce the correct authorization rules.
- The booking table must update dynamically after successful operations.
- The Admin Dashboard must link to the protected Booking Admin Page.
- Existing authentication, booking, and dashboard functionality must continue working.

## 15. Notes

This feature set implements Feature Set 4: Protected Booking Admin Page.

The application will provide secure booking management functionality for both administrators and regular users.

Administrators will be able to view, update, and delete all bookings in the system. Regular users will only be able to view, update, and delete bookings where their email address matches one of the passengers.

The Booking Admin Page will use the existing session-based authentication system and dynamically retrieve booking information through the API. Booking updates and deletions will be performed through protected API endpoints, and the displayed booking list will update without requiring a full page refresh.

This feature set builds on the authentication and role-based authorization functionality introduced in Feature Set 1 and the protected administration functionality introduced in the previous feature sets.