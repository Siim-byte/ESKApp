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

const isAdminUser = async (userId: unknown): Promise<boolean> => {
    if (!userId) return false;
    const user = await db.users.findByPk(String(userId));
    return user?.role === "admin";
};

const parseBoundedInt = (value: unknown, fallback: number, min: number, max: number): number => {
    const parsed = Number.parseInt(String(value), 10);
    return Number.isNaN(parsed) ? fallback : Math.min(Math.max(parsed, min), max);
};
const comments = db.comments;

const normalizeContent = (raw: unknown): string | null => {
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    return trimmed.length > 0 && trimmed.length <= MAX_COMMENT_LENGTH ? trimmed : null;
};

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
        const includeHidden = await isAdminUser(res.locals.userId);
        const rows = await db.comments.findAll({
            where: includeHidden ? { skateparkID } : { skateparkID, is_hidden: false },
            include: [{ model: db.users, as: "author", attributes: ["display_name"] }],
            order: [["Created_at", "DESC"]],
            limit,
            offset
        });

        return res.status(200).send(rows.map((row: any) => ({
            commentsID: row.commentsID,
            UserID: row.userID,
            content: row.content,
            Created_at: row.Created_at,
            Updated_at: row.Updated_at,
            Display_name: row.author?.display_name ?? null,
            Is_hidden: Boolean(row.is_hidden)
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
            const commentId = String(req.params.id);
            const userID = Number(res.locals.userId);

            if (!isUuid(commentId)) {
                return res.status(400).send({ error: "Invalid comment ID" });
            }

            const comment = await db.comments.findByPk(commentId);
            if (!comment || comment.is_hidden) {
                return res.status(404).send({ error: "Comment not found" });
            }
            if (comment.userID !== userID) {
                return res.status(403).send({ error: "You can only delete your own comments" });
            }
            await comment.update({ is_hidden: true });

            return res.status(204).send();
        } catch (error) {
            console.error("Failed to delete comment:", error);
            return res.status(500).send({ error: "Internal server error while deleting comment" });
        }
    },
    async modifyByID(req: Request, res: Response) {
        try {
            const commentId = String(req.params.id);
            const userID = Number(res.locals.userId);

            if (!isUuid(commentId)) {
                return res.status(400).send({ error: "Invalid comment ID" });
            }
            const content = normalizeContent(req.body.content);
            if (content === null) {
                return res.status(400).send({ error: `Content must be 1-${MAX_COMMENT_LENGTH} characters` });
            }

            const comment = await db.comments.findByPk(commentId);
            if (!comment || comment.is_hidden) {
                return res.status(404).send({ error: "Comment not found" });
            }
            if (comment.userID !== userID) {
                return res.status(403).send({ error: "You can only edit your own comments" });
            }

            await comment.update({ content });

            return res.status(200).send({
                commentsID: comment.commentsID,
                content: comment.content,
                Updated_at: comment.Updated_at
            });
        } catch (error) {
                console.error("Failed to update comment:", error);
                return res.status(500).send({ error: "Internal server error while updating comment" });
        }
        
    },
    async hardDeleteByID(req: Request, res: Response) {
    try {
        const commentId = String(req.params.id);

        if (!isUuid(commentId)) {
            return res.status(400).send({ error: "Invalid comment ID" });
        }
        if (!(await isAdminUser(res.locals.userId))) {
            return res.status(403).send({ error: "Access denied. Admin only" });
        }

        const comment = await db.comments.findByPk(commentId);
        if (!comment) {
            return res.status(404).send({ error: "Comment not found" });
        }

        await comment.destroy();
        console.info(`Admin ${res.locals.userId} permanently deleted comment ${commentId}`);

        return res.status(204).send();
    } catch (error) {
        console.error("Failed to hard delete comment:", error);
        return res.status(500).send({ error: "Internal server error while deleting comment" });
    }
},
    
};


export default UserCommentsController;