# Finance Dashboard Backend

A comprehensive backend for a Finance Dashboard System. Built entirely using the robust **MERN Stack** (Backend specific: MongoDB, Express, Node.js + TypeScript). 

## API Structure

### Public Endpoints
- `GET /` - Root health check
- `POST /api/auth/register` - Create a new user
- `POST /api/auth/login` - Authenticate and get JWT

### Admin Endpoints (Requires `Admin` role)
- `GET /api/users/` - Get all users
- `PUT /api/users/:id/role` - Update a user's role
- `PUT /api/users/:id/status` - Update a user's status
- `POST /api/records/` - Create a new financial record
- `PUT /api/records/:id` - Update an existing record
- `DELETE /api/records/:id` - Delete a record

### Analyst Endpoints (Requires `Analyst` or `Admin` role)
- `GET /api/records/` - Get all financial records
- `GET /api/records/:id` - Get details of a single record

### Viewer Endpoints (Requires `Viewer`, `Analyst`, or `Admin` role)
- `GET /api/dashboard/summary` - Get aggregated dashboard metrics

## Getting Started

Ensure you have Node.js installed.
1. Run `npm install` to load all packages.
2. Run `npm run dev` to start the development server using `ts-node-dev`.

### Database Mechanism
This application uses an **in-memory MongoDB database** powered by `mongodb-memory-server`. Therefore, you do not need to boot up a local mongo instance or have internet for a cluster—everything spins up on its own on `npm run dev`! *Note: stopping the server resets all data.*

We automatically trigger `src/utils/seeder.ts` to provision a **Default System Admin**:
- **Email:** `admin@finance.local`
- **Password:** `password123`
Use these credentials against `POST /api/auth/login` to begin receiving a JWT Token!

---

## Source Code Structure Review

### 1. `src/index.ts`
**Role:** The entry point of the entire application.
**Description:** Initializes the Express application, applies global CORS and JSON parser middlewares, triggers the MongoDB instance start block, binds our defined Express routes (`auth`, `users`, `records`, `dashboard`), and sets up fallback global error catching.

### 2. `src/config/db.ts`
**Role:** Database connection establishment.
**Description:** Generates an ephemeral memory URI utilizing `MongoMemoryServer` and connects it via Mongoose. It ensures smooth application connectivity and implicitly fires our seeding function when ready.

### 3. Database Models (`src/models/`)
**Role:** Defining NoSQL schema structure using Mongoose.
- **`User.ts`:** Manages schema for end users. Contains fields for user roles (Viewer, Analyst, Admin) and statuses (active, inactive). Includes a `pre('save')` algorithmic hook to explicitly hash user passwords utilizing `bcryptjs` so plaintext passwords never rest in the database.
- **`Record.ts`:** The schema that houses all financial data. Maintains fields like amount, type (Income/Expense), grouping categories, timestamp dates, text notes, and the user entity ObjectId who submitted the post.

### 4. API Controllers (`src/controllers/`)
**Role:** Contains the core functional business logic. Maps out behaviors for API endpoints.
- **`auth.controller.ts`:** Implements `register` and `login` handlers securely checking the database vs password input strings and issuing encoded JWT tokens via the util logic.
- **`dashboard.controller.ts`:** Houses advanced pipeline commands! Uses the Mongoose `$aggregate` functionality to bundle thousands of potential loose records into neat summaries (calculating category distributions, netting balances, tracing monthly metrics) necessary for displaying visually without choking up client RAM.
- **`record.controller.ts`:** The standard CRUD implementations for transactional queries, providing filtering (fetching records only matching query dates/types) and validation.
- **`user.controller.ts`:** Core implementations for administrators controlling application platform access (fetching all enrolled users, updating privileges, shutting down rowdy user accounts).

### 5. Routers (`src/routes/`)
**Role:** Structuring the URLs for Express binding maps. Links URL paths (`/register`, `/summary`) to our controller logics.
- **`auth.routes.ts`**: Unprotected paths exposing Identity methods.
- **`dashboard.routes.ts`**: Protected. Evaluates paths fetching summarized metrics. 
- **`record.routes.ts`**: Protected routes defining CRUD ops on singular transactions.
- **`user.routes.ts`**: Over-protected route meant explicitly only for Admins tweaking identity state.

### 6. Middlewares (`src/middlewares/`)
**Role:** Logic checks running chronologically *Before* a controller completes operation. Protects the API.
- **`auth.middleware.ts`**: `protect()` function intercepting all incoming HTTP Headers looking for the `Authorization: Bearer <Token>` format, utilizing the `jwt` package to decode and append the identified user against `req.user`. It denies inactive tokens!
- **`role.middleware.ts`**: `authorize()` guards routes to check if the incoming HTTP user belongs to the required elevated user groups.
- **`validate.middleware.ts`**: A powerful bridge that allows Zod format-checking logic to halt the flow if unformatted JSON data enters a system payload requirement list.
- **`error.middleware.ts`**: Intercepts structural 404s/500s or MongoDB duplicative-key/casting-crash errors mapping them down into legible JSON responses instead of crashing the server instance runtime.

### 7. Data Validators (`src/validators/`)
**Role:** Validation schema configuration via the robust `Zod` logic handler natively written in TypeScript.
- **Descriptions:** `auth.validator.ts`, `record.validator.ts`, and `user.validator.ts` structure rigid shapes defining strings must meet explicit requirements (i.e. 'Email validation checks, negative number rejection, valid ObjectID formatting') enforcing strict payload hygiene.

### 8. System Utilities (`src/utils/`)
**Role:** Helper logics abstracted safely away from core implementation details.
- **`jwt.ts`**: Simple wrapper handling cryptographic JWT token generation formats safely typed to our payload shapes based on a development secret.
- **`seeder.ts`**: Automatically invoked on boot injecting hardcoded `User` and `Record` components permitting seamless UI demonstrations on freshly initialized project runs without extensive Postman setups.

---

## Testing with Hoppscotch

To test these endpoints using Hoppscotch (or Postman), ensure your server is running via `npm run dev` and accessible at `http://localhost:5000`.

### 1. Extract your JWT Token (Login)
Before hitting protected routes, you need to grab an authentication token.
1. Open Hoppscotch.
2. Change the method to **POST**.
3. Set the URL to: `http://localhost:5000/api/auth/login`
4. Go to the **Body** tab, select **application/json** as the Content Type.
5. In the raw text area, enter the default admin credentials:
```json
{
  "email": "admin@finance.local",
  "password": "password123"
}
```
6. Click **Send**.
7. In the response box below, you will see a `token` inside the JSON `data` object. **Copy this token string** (without the quotes).

### 2. Testing Protected Endpoints (e.g., fetching Dashboard Summary)
Now that you have the token, you can make authorized requests to other routes.
1. Create a new Hoppscotch tab.
2. Change the method to **GET**.
3. Set the URL to: `http://localhost:5000/api/dashboard/summary`
4. Go to the **Authorization** tab, select "Bearer", and paste the token there (Hoppscotch will automatically inject the `Authorization: Bearer <token>` header for you).
5. Click **Send**.
6. You will successfully receive the aggregated JSON dashboard data points!

### 3. Creating a new Record (POST Request)
To add custom transaction data:
1. Change the Method to **POST** and URL to `http://localhost:5000/api/records`
2. Ensure you still have the token in the **Authorization** tab.
3. Switch to the **Body** tab (`application/json`) and enter:
```json
{
  "amount": 100,
  "type": "expense",
  "category": "Food"
}
```
4. Hit **Send** to inject your new record. Run the Dashboard Summary GET request again to see the aggregated totals update automatically!
