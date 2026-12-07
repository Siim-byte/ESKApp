import type { Request, Response } from "express";
import { db } from "../db.ts";
import { connect, sync } from "../db.ts";
import Utilities from "./Utilities.ts";
import { v7 as uuidv7, validate as isUuid } from "uuid";
import {error} from "node:console";
import { Comment } from "../models/comment.ts";

const MAX_COMMENT_LENGTH = 1000;
const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

const parseBoundedInt = (value: unknown, fallback: number, min: number, max: number): number => {
    const parsed = Number.parseInt(String(value), 10);
    return Number.isNaN(parsed) ? fallback : Math.min(Math.max(parsed, min), max);
};
const comments = db.comments;

const UserCommentsController = {
    async GetAll(req: Request, res: Response) {
    try {
        const limit = parseBoundedInt(req.query.limit, DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE);
        const offset = parseBoundedInt(req.query.offset, 0, 0, Number.MAX_SAFE_INTEGER);

        const rows = await db.comments.findAll({
            where: { is_hidden: false },
            include: [{ model: db.users, as: "author", attributes: ["display_name"] }],
            order: [["Created_at", "DESC"]],
            limit,
            offset
        });

        return res.status(200).send(rows.map((row: any) => ({
            commentsID: row.commentsID,
            skateparkID: row.skateparkID,
            content: row.content,
            Created_at: row.Created_at,
            Display_name: row.author?.display_name ?? null
        })));
    } catch (error) {
        console.error("Failed to fetch comments:", error);
        return res.status(500).send({ error: "Internal server error while fetching comments list" });
    }
},

    async getBySkatepark(req: Request, res: Response) {
    try {
        const skateparkID = String(req.params.skateparkId);
        if (!isUuid(skateparkID)) {
            return res.status(400).send({ error: "Invalid skatepark ID" });
        }
        const limit = parseBoundedInt(req.query.limit, DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE);
        const offset = parseBoundedInt(req.query.offset, 0, 0, Number.MAX_SAFE_INTEGER);
        const rows = await db.comments.findAll({
            where: { skateparkID, is_hidden: false },
            include: [{ model: db.users, as: "author", attributes: ["display_name"] }],
            order: [["Created_at", "DESC"]],
            limit,
            offset
        });
        return res.status(200).send(rows.map((row: any) => ({
            commentsID: row.commentsID,
            content: row.content,
            Created_at: row.Created_at,
            Display_name: row.author?.display_name ?? null
        })));
    } catch (error) {
        console.error("Failed to fetch skatepark comments:", error);
        return res.status(500).send({ error: "Internal server error while fetching comments" });
    }
},
async getCommentById(req: Request, res: Response) {
        try {
            const commentId = req.params.id;
            if (!commentId) {
                return res.status(400).send({
                    error: "commentsID missing"
                });
            }
            const idToFind = Array.isArray(commentId) ? commentId[0] : commentId;
            const comment = await db.comments.findByPk(idToFind);
            if (!comment || comment.is_hidden) { 
                return res.status(404).send({
                    error: "Comment not found"
                });
            }
            return res.status(200).send(comment);
        } catch (error) {
            return res.status(500).send({
                error: "Internal server error while fetching comment",
                details: error instanceof Error ? error.message : error
            });
        }
    },
async create(req: Request, res: Response) {
    try {
        const userID = Number(res.locals.userId);
        const { skateparkID } = req.body;
        const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
        if (!Number.isInteger(userID)) {
            return res.status(401).send({ error: "You must be logged in" });
        }
        if (typeof skateparkID !== "string" || !isUuid(skateparkID)) {
            return res.status(400).send({ error: "Invalid skatepark ID" });
        }
        if (content.length === 0 || content.length > MAX_COMMENT_LENGTH) {
            return res.status(400).send({ error: `Content must be 1-${MAX_COMMENT_LENGTH} characters` });
        }
        if (!(await db.skateparks.findByPk(skateparkID))) {
            return res.status(404).send({ error: "Skatepark not found" });
        }
        const createdComment = await db.comments.create({
            commentsID: uuidv7(),
            userID,
            skateparkID,
            content
        });
        return res
            .location(`${Utilities.getBaseURL(req)}/usercomments/${createdComment.commentsID}`)
            .status(201)
            .send({
                commentsID: createdComment.commentsID,
                content: createdComment.content,
                Created_at: createdComment.Created_at
            });
    } catch (error) {
        console.error("Failed to create comment:", error);
        return res.status(500).send({ error: "Internal server error while creating comment" });
    }
},
    async deleteByID(req: Request, res: Response) {
        try {
            const commentId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

            if (!commentId) {
                return res.status(400).send({
                    error: "commentsID missing or invalid"
                });
            }

            const comment = await db.comments.findByPk(commentId);

            if (!comment) {
                return res.status(404).send({
                    error: "Comment not found"
                });
            }

            await comment.destroy();

            return res.status(200).send({
                message: "Comment successfully removed"
            });
        } catch (error) {
            return res.status(500).send({
                error: "Internal server error while deleting comment",
                details: error instanceof Error ? error.message : error
            });
        }
    },
    async modifyByID(req: Request, res: Response) {
        try {
            const commentId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            if (!commentId) {
                return res.status(400).send({
                    error: "commentsID missing or invalid"
                });
            }
            const comment = await db.comments.findByPk(commentId);
            if (!comment) {
                return res.status(404).send({
                    error: "Comment not found"
                });
            }
            const updatedData = {
                content: req.body.content || req.body.Content,
                is_hidden: req.body.is_hidden ?? req.body.Is_hidden
            };
            Object.keys(updatedData).forEach(key => 
                (updatedData as any)[key] === undefined && delete (updatedData as any)[key]
            );
            await comment.update(updatedData);
            return res.status(200).send({
                message: "Comment successfully updated",
                comment
            });
        } catch (error) {
            return res.status(500).send({
                error: "Internal server error while updating comment",
                details: error instanceof Error ? error.message : error
            });
        }
    }
};


export default UserCommentsController;