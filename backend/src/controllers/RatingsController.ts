import type { Request, Response } from "express";
import { db } from "../db.ts";
import { UniqueConstraintError, ForeignKeyConstraintError } from "sequelize";
import { v7 as uuidv7, validate as isUuid } from "uuid";
import Utilities from "./Utilities.ts";


const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;
const MIN_RATING = 1;
const MAX_RATING = 5;

const parseBoundedInt = (value: unknown, fallback: number, min: number, max: number): number => {
    const parsed = Number.parseInt(String(value), 10);
    return Number.isNaN(parsed) ? fallback : Math.min(Math.max(parsed, min), max);
};

const RATING_ATTRIBUTES = ["ratingID", "userID", "skateparkID", "rating", "Created_at", "Updated_at"];

const notImplemented = (_req: Request, res: Response) =>
    res.status(501).send({ error: "Not implemented" });

const isValidRating = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value >= MIN_RATING && value <= MAX_RATING;

const toRatingResponse = (row: any) => ({
    ratingID: row.ratingID,
    userID: row.userID,
    skateparkID: row.skateparkID,
    rating: row.rating,
    Created_at: row.Created_at,
    Updated_at: row.Updated_at
});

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
    },
async create(req: Request, res: Response) {
        try {
            const userID = Number(res.locals.userId);
            const { skateparkID, rating } = req.body;

            if (!Number.isInteger(userID)) {
                return res.status(401).send({ error: "You must be logged in" });
            }
            if (typeof skateparkID !== "string" || !isUuid(skateparkID)) {
                return res.status(400).send({ error: "Invalid skatepark ID" });
            }
            if (!isValidRating(rating)) {
                return res.status(400).send({ error: `Rating must be an integer ${MIN_RATING}-${MAX_RATING}` });
            }
            if (!(await db.skateparks.findByPk(skateparkID))) {
                return res.status(404).send({ error: "Skatepark not found" });
            }
            if (await db.ratings.findOne({ where: { userID, skateparkID }, attributes: ["ratingID"] })) {
                return res.status(409).send({ error: "You have already rated this skatepark" });
            }

            const created = await db.ratings.create({ ratingID: uuidv7(), userID, skateparkID, rating });

            return res
                .location(`${Utilities.getBaseURL(req)}/ratings/${created.ratingID}`)
                .status(201)
                .send(toRatingResponse(created));
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                return res.status(409).send({ error: "You have already rated this skatepark" });
            }
            if (error instanceof ForeignKeyConstraintError) {
                return res.status(401).send({ error: "User for this session no longer exists" });
            }
            console.error("Failed to create rating:", error);
            return res.status(500).send({ error: "Internal server error while creating rating" });
        }
    },
    async getById(req: Request, res: Response) {
        try {
            const ratingID = String(req.params.id);
            if (!isUuid(ratingID)) {
                return res.status(400).send({ error: "Invalid rating ID" });
            }

            const rating = await db.ratings.findByPk(ratingID, { attributes: RATING_ATTRIBUTES });
            if (!rating) {
                return res.status(404).send({ error: "Rating not found" });
            }

            return res.status(200).send(toRatingResponse(rating));
        } catch (error) {
            console.error("Failed to fetch rating:", error);
            return res.status(500).send({ error: "Internal server error while fetching rating" });
        }
    },
async modifyByID(req: Request, res: Response) {
        try {
            const ratingID = String(req.params.id);
            const userID = Number(res.locals.userId);
            const { rating } = req.body;

            if (!Number.isInteger(userID)) {
                return res.status(401).send({ error: "You must be logged in" });
            }
            if (!isUuid(ratingID)) {
                return res.status(400).send({ error: "Invalid rating ID" });
            }
            if (!isValidRating(rating)) {
                return res.status(400).send({ error: `Rating must be an integer ${MIN_RATING}-${MAX_RATING}` });
            }

            const existing = await db.ratings.findByPk(ratingID);
            if (!existing) {
                return res.status(404).send({ error: "Rating not found" });
            }
            if (existing.userID !== userID) {
                return res.status(403).send({ error: "You can only edit your own ratings" });
            }

            await existing.update({ rating }, { fields: ["rating"] });

            return res.status(200).send(toRatingResponse(existing));
        } catch (error) {
            console.error("Failed to update rating:", error);
            return res.status(500).send({ error: "Internal server error while updating rating" });
        }
    },
        async deleteById(req: Request, res: Response) {
        try {
            const ratingID = String(req.params.id);
            const userID = Number(res.locals.userId);

            if (!Number.isInteger(userID)) {
                return res.status(401).send({ error: "You must be logged in" });
            }
            if (!isUuid(ratingID)) {
                return res.status(400).send({ error: "Invalid rating ID" });
            }

            const existing = await db.ratings.findByPk(ratingID);
            if (!existing) {
                return res.status(404).send({ error: "Rating not found" });
            }
            if (existing.userID !== userID) {
                return res.status(403).send({ error: "You can only delete your own ratings" });
            }

            await existing.destroy();

            return res.status(204).send();
        } catch (error) {
            console.error("Failed to delete rating:", error);
            return res.status(500).send({ error: "Internal server error while deleting rating" });
        }
    },
async getBySkatepark(req: Request, res: Response) {
        try {
            const skateparkID = String(req.params.skateparkId);
            if (!isUuid(skateparkID)) {
                return res.status(400).send({ error: "Invalid skatepark ID" });
            }
            if (!(await db.skateparks.findByPk(skateparkID, { attributes: ["id"] }))) {
                return res.status(404).send({ error: "Skatepark not found" });
            }

            const limit = parseBoundedInt(req.query.limit, DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE);
            const offset = parseBoundedInt(req.query.offset, 0, 0, Number.MAX_SAFE_INTEGER);

            const rows = await db.ratings.findAll({
                where: { skateparkID },
                attributes: RATING_ATTRIBUTES,
                order: [["Created_at", "DESC"], ["ratingID", "DESC"]],
                limit,
                offset
            });

            return res.status(200).send(rows.map(toRatingResponse));
        } catch (error) {
            console.error("Failed to fetch skatepark ratings:", error);
            return res.status(500).send({ error: "Internal server error while fetching skatepark ratings" });
        }
    }
};

export default RatingsController;