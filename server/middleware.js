export const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} request to ${req.url}`);
    if (Object.keys(req.body).length) {
        console.log(`Payload:`, req.body);
    }
    next();
};