import type { Request, Response } from "express";

const notImplemented = (_req: Request, res: Response) =>
    res.status(501).send({ error: "Not implemented" });

const RatingsController = {
    getAll: notImplemented
};

export default RatingsController;