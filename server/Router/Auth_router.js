import express from 'express'
import {home,registration,login} from '../Controller/Auth_Controller.js'
import { protect,authorize} from '../Middleware/auth_middleware.js'
import { validate } from '../Middleware/validator_middleware.js'
import User from '../validator/Auth_validator.js'

const app = express()


app.route('/').get(home)
app.route('/registration').post(validate(User),registration)
app.route('/login').post(login)


// ADMIN ROUTES
// Get all pending NGOs






export default app;