# Code0 AI Activities – SpendWise

## Activity 1: Backend Code Review

Tool: CodeZero AI IDE (Frigga Labs)

Task: Reviewed the SpendWise MERN backend without modifying files.

Areas Reviewed:
- Express server configuration
- MongoDB connection
- Mongoose models
- API routes and controllers
- Input validation
- Error handling
- Security and code quality

Key Findings:
1. Amount validation accepts invalid input types such as booleans and arrays.
2. Category names with different casing can create duplicate category groups.
3. Date parsing has loose validation and timezone-related issues.
4. Transaction API does not support pagination.
5. API has no authentication or rate limiting.
6. Shared utility functions are duplicated across controllers.
7. Backend automated tests, logging, and graceful shutdown handling are missing.

Security Observations:
- Anyone with API access can view or modify shared transaction data because authentication is not implemented.
- Security headers and rate limiting are missing.
- No input escaping issue was found in the category filter.

Independent Verification: Compared the findings with the existing project structure and implementation.

Code Changes: None. This was a read-only review.

Outcome: Identified bugs, security risks, and improvements related to validation, data consistency, performance, and maintainability.




## Activity 2: Frontend Code Review

Tool: CodeZero AI IDE (Frigga Labs), using OpenRouter.

Task: Reviewed the SpendWise React frontend without modifying files.

Areas Reviewed:
- API integration
- React state management
- Form validation
- Loading and error handling
- Component structure

Key Findings:
1. API error handling does not properly distinguish different failures.
2. JSON parsing errors are silently handled.
3. Amount validation accepts some incorrectly formatted values.
4. Income and expense categories are not properly filtered in the transaction form.
5. Multiple API calls repeat similar error-handling logic.
6. Some form states are not reset when closing the form.
7. The Transactions component receives too many props, making it harder to maintain.

Independent Verification: Reviewed the findings against the frontend implementation.

Code Changes: None. This was a read-only review.

Outcome: Identified improvements in form validation, API error handling, state management, and component structure.



## Activity 3: Manual Test Case Generation

Tool: CodeZero AI IDE (Frigga Labs), using OpenRouter.

Task: Asked CodeZero to generate 10 manual test cases for the SpendWise application based on its existing features.

Areas Covered:
- Adding income and expense transactions.
- Editing and deleting existing transactions.
- Checking dashboard calculations for income, expenses, balance, and category breakdown.
- Testing category, date range, and month filters.
- Creating and updating monthly budgets.

Test Case Details:
CodeZero provided step-by-step instructions for each test case along with the expected results. The test cases covered normal user operations and helped identify what should happen after each action.

Independent Verification: Reviewed the generated test cases to check whether the steps and expected results matched the application's implemented features.

Code Changes: None. CodeZero generated test cases only.

Outcome: Created 10 practical manual test cases to help verify the main features of SpendWise, including transaction management, dashboard calculations, filtering, and budget management.



## Activity 4: Security Review

Tool: CodeZero AI IDE (Frigga Labs), using OpenRouter.

Task: Asked CodeZero to review selected SpendWise backend files for security issues without modifying any files.

Files Reviewed:
- backend/server.js
- backend/config/db.js
- backend/middleware/validate.js
- .gitignore

Areas Reviewed:
- Exposed secrets and environment variables
- CORS configuration
- Input validation
- Security headers
- Other important security risks

Key Findings:
1. The .env file is correctly excluded from Git, and no hardcoded secrets were found in the reviewed files.
2. MongoDB connection logs expose some infrastructure details.
3. Production CORS configuration needs better handling when CLIENT_URL is missing.
4. Amount validation accepts certain invalid input types because of JavaScript type coercion.
5. Date validation accepts some loosely formatted date values.
6. Security headers are missing because Helmet is not configured.
7. API rate limiting and authentication are not implemented.
8. The Express request body limit is not explicitly configured.

Independent Verification: Checked the findings against the specified files and existing project configuration.

Code Changes: None. This was a read-only security review.

Outcome: Identified security improvements related to environment variables, CORS, input validation, security headers, rate limiting, and authentication.