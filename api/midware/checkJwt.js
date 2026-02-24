const jwt = require('jsonwebtoken');
const jwtConfiguration = require('../../config/jwtConfig');
const errorHandler = require('../../utils/errorHandler');

module.exports = async function checkJwt(req, res, next) {
    const token = req.headers['authorization'];
    let jwtPayload;
    
    try {
        jwtPayload = jwt.verify(token?.split(' ')[1], jwtConfiguration.config.jwt.secret, {
            complete: true,
            audience: jwtConfiguration.config.jwt.audience,
            issuer: jwtConfiguration.config.jwt.issuer,
            algorithms: ['HS256'],
            clockTolerance: 0,
            ignoreExpiration: false,
            ignoreNotBefore: false
        });
        req.token = jwtPayload;
        next();
    } catch (e) {
        errorHandler(res,e,401);
    }
};