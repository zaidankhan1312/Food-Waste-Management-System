export const validate = (schema) => (req, res, next) => {
  try {
    // Validate request body using Zod schema
    const parsedData = schema.parse(req.body);

    // Attach validated data to req object
    req.body = parsedData;

    // Continue to next middleware/controller
    next();
  } catch (err) {


  // show the response of zod in error 
  res.status(500).json({ msg: 'validation error'});
}

};
