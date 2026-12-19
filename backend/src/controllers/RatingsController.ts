import type { Request, Response } from "express";
import { db } from "../db.ts";


const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

const parseBoundedInt = (value: unknown, fallback: number, min: number, max: number): number => {
    const parsed = Number.parseInt(String(value), 10);
    return Number.isNaN(parsed) ? fallback : Math.min(Math.max(parsed, min), max);
};

const RATING_ATTRIBUTES = ["ratingID", "userID", "skateparkID", "rating", "Created_at", "Updated_at"];

const notImplemented = (_req: Request, res: Response) =>
    res.status(501).send({ error: "Not implemented" });

const RatingsController = {
        async getAll(req: Request, res: Response) {
        try {
            const limit = parseBoundedInt(req.query.limit, DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE);
            const offset = parseBoundedInt(req.query.offset, 0, 0, Number.MAX_SAFE_INTEGER);

            const rows = await db.ratings.findAll({
                attributes: RATING_ATTRIBUTES,
                order: [["Created_at", "DESC"], ["ratingID", "DESC"]],
                limit,
                offset
            });

            return res.status(200).send(rows.map((row: any) => ({
                ratingID: row.ratingID,
                userID: row.userID,
                skateparkID: row.skateparkID,
                rating: row.rating,
                Created_at: row.Created_at,
                Updated_at: row.Updated_at
            })));
        } catch (error) {
            console.error("Failed to fetch ratings:", error);
            return res.status(500).send({ error: "Internal server error while fetching ratings" });
        }
    }
};

export default RatingsController;