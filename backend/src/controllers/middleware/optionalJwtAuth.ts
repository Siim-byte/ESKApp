import type { Request, Response, NextFunction } from "express";
import JWT from "jsonwebtoken";

const optionalJwtAuth = (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.accessToken;
    const secret = process.env.JWT_SECRET;

    if (typeof token === "string" && secret) {
        try {
            const decoded = JWT.verify(token, secret, { algorithms: ["HS256"] });
            if (typeof decoded !== "string" && decoded.sub) {
                res.locals.userId = String(decoded.sub);
            }
        } catch {
            // Invalid or expired token: continue as a guest
        }
    }
    next();
};

export default optionalJwtAuth;